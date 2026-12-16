# User Management

[Users](http://127.0.0.1:3000/dashboard/users) and [Amber Loom](http://127.0.0.1:3000/dashboard/users/usr_a7c3d914) are local previews. No account is real. Only development recognizes the pages. The default disabled list explains setup and detail URLs return 404. See [development setup](DASHBOARD_OVERVIEW.md#enable-the-local-preview) for the shared server setting. A query string cannot enable mock data.

## Implemented

- The explicit list (page.dev.tsx) and detail (page.mock.tsx) pages in `src/app/(preview)/dashboard/users` guard the runtime and mode. The server validates opaque IDs against the finite development sample. Unknown and malformed paths return 404. Static enumeration is only a development constraint and must never be used to publish real IDs.
- The server layout mounts the client boundary only in mock mode. Inside Users the scenario owns one provider and one QueryClient across list and detail links. The view imports no fixtures. The [table](DATA_TABLE.md) receives only the requested page. The dashboard shell retains theme, navigation and breadcrumbs. The existing development render probe still exercises the dashboard retry boundary separately.
- The sample pairs eight colors with eight textile terms, reserved example.invalid mailboxes and stable opaque IDs. Its 64 accounts (53 active and 11 suspended) are independent of Overview. Summary cards count all accounts in this sample even while filtering. Account status indicates eligibility in the simulation. It says nothing about recent use or email verification. No verification data is requested.
- Select a name or Details to see the account, registration and latest activity dates, wardrobe count, generated and saved totals. No access to individual items, photos, messages, credentials, locations or sessions is provided. There is no impersonation, export, bulk action or deletion.

## Scenarios and lifecycle

| Choice              | Behavior                                                              |
| ------------------- | --------------------------------------------------------------------- |
| Normal              | Deterministic rows and short asynchronous reads                       |
| Slow loading        | Five-second cancellable reads                                         |
| Empty dataset       | Zero records, distinct from filters with no matches                   |
| Failure then retry  | First completed read fails. Try again recovers.                       |
| Details unavailable | List loads but a known detail read fails                              |
| Mutation failure    | Confirmation returns an error and leaves the original state unchanged |

In details choose Suspend account or Reactivate account. Cancel or Escape dismisses the confirmation before submission. Use synthetic text only. Pending submissions lock the form. Only the matching current status and version may change. The provider checks them immediately before updating its private copy. It increments the version and discards the reason. No notification or real audit entry is produced. Query mutations use no automatic retries. Confirmed responses must identify the target, new status and a newer version. Cancel pending reads, replace that detail, remove inactive list pages and invalidate active pages. Failed requests leave the cached status intact.

Changes survive navigation between Users and details within the same mounted scenario. Switching scenarios, leaving Users, opening a separate tab or reloading starts a fresh sample. The mounted scenario retains the applied search, filters, sorting, page and page size across detail visits. Column visibility and uncommitted typing remain local. Empty pages after a change return to an available page. Active accounts count eligible records, independently of Overview's activity window. Queries are memory-only and use the [shared lifecycle](DATA_ARCHITECTURE.md). Keys include users, scenario, operation and either the validated ID or the full parsed list request. No secret goes into a key. Never reuse this sample key strategy for sensitive search terms in diagnostics, browser storage or telemetry.

## PROPOSED data and API

[Zod definitions](../src/features/users/contracts.ts) are provisional. Strict objects reject extra fields. Every listed field is required. Only lastActiveAt may be null, meaning no activity recorded. ISO timestamps use UTC with Z. Display uses UTC calendar dates. Counts are non-negative safe integers. No stored values represent authentication or permissions.

| Shape   | Fields and rules                                                                                                                                                                                                             |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Summary | id matching `^usr_[a-z0-9]{8}$`, name, email, status (active or suspended), registeredAt, lastActiveAt no earlier than registration, wardrobeItems, recommendations with generated and saved counts, saved at most generated |
| Detail  | Summary plus positive integer version                                                                                                                                                                                        |
| List    | page, pageSize, filters (search, status, period), sort (field and direction)                                                                                                                                                 |
| Page    | Requested page and pageSize, filtered total, unfiltered scoped accounts (active and suspended), unique summary rows limited to the exact page length                                                                         |
| Change  | id, from, to, current version, trimmed reason (3–120 characters, no controls). Only active to suspended or the reverse.                                                                                                      |
| Result  | updated detail, including the new version                                                                                                                                                                                    |

- Search is a trimmed, case-insensitive literal substring over each display name, mailbox and ID. Input is limited to 80 characters of letters, digits, spaces and `._@+-`. Expressions and URL syntax fail validation. A 300 ms debounce commits valid search. Invalid text leaves the last applied search in place with a warning.
- Status allows all, active or suspended. Registration periods use all or the last 7, 30 or 90 complete UTC days before December 1, 2026 at 00:00 UTC. Start inclusive, end exclusive. Combine predicates with AND. The server must define its own authoritative reporting cutoff.
- Sort fields are name, status, registeredAt, lastActiveAt, wardrobeItems and generated. Use asc or desc. Default is newest registrations. Missing activity sorts last in both directions. Equal values use ID ascending. Page numbers start at 1 and are bounded at 1,000,000. Sizes are 10, 20 and 50. Changing filters, ordering or size resets the page. Clear filters preserves sort and size.

See [proposed operations](API_INTEGRATION.md#proposed-user-operations), [permissions](AUTHORIZATION.md) and [privacy controls](SECURITY.md) before introducing a real adapter. The preview has no authorization boundary.

## Verification

Run `npm test` and the full `npm run test:browser` with development running. Set `TEST_OVERVIEW=mock` in the test terminal for all mock features only when the server is using mock data. Leave it unset for disabled tests. For focused checks use `npm run test:browser -- tests/users.spec.ts`. Use `TEST_BROWSER=firefox` and `TEST_BROWSER=webkit` with the corresponding Playwright installations in addition to Chrome. Use `CAPTURE_USERS=1` for intentional Chrome replacements of [Phase 06 screenshots](screenshots/phase-06/) in both modes. Keep traces in local test output. They can include DOM snapshots and network details. Run production checks against a fresh disabled build.
