# Dashboard data architecture

## Implemented Overview boundaries

1. The development server page at `src/app/(preview)/dashboard/page.dev.tsx` first requires development. It reads the validated server configuration and renders Preview only for explicit mock mode. The disabled branch creates no query client and calls no provider. It shows configuration guidance, unconfigured health and shortcuts. No client parameter selects the mode.
2. The development composition component `src/features/overview/preview.tsx` supplies the simulated provider, a fixed reporting cutoff and a scenario-specific QueryProvider. Presentation components know only the provider interface and typed view data. Fixtures stay in `src/mocks/overview`. No backend, storage, polling or authorization is involved.
3. `contracts.ts` defines the PROPOSED Zod schemas and derives types. The read interface accepts a DateRange and AbortSignal and returns unknown data. `queries.ts` validates the request, forwards cancellation, parses the response and rejects the wrong period. The provider also rejects unsupported runtime environments and fixture boundaries.
4. `utils.ts` supplies display and comparison helpers. `src/lib/api/errors.ts` normalizes cancellation, invalid data and unavailability. UI messages omit raw errors. A failed overview read has a manual retry separate from the dashboard rendering error boundary.

## Query lifecycle

A new TanStack Query client belongs to each mounted scenario. No module-level client is shared between server requests. Each key contains overview, scenario, days, inclusive start and exclusive end. The mock provider identity is fixed for that scope. A scenario change remounts the client and returns to 30 days. Changing periods selects a separate cache entry and aborts an unused in-flight request. Aborting clears the provider delay. Delayed responses cannot populate a different key.

Results remain fresh for one minute. Inactive entries have a five-minute garbage collection timeout. There is no persistence plugin, developer panel, polling, automatic retry, focus refresh or reconnect refresh. Refresh explicitly refetches the same range while the previous successful view remains visible during the read. The fixture timestamp stays fixed. Failed reads hide the earlier values. See TanStack's [cancellation guide](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation) and [cache defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults).

## PROPOSED contract

The [schemas](../src/features/overview/contracts.ts) describe the following proposed shape. No real response or transport exists.

| Field                         | Rules                                                                                                                                                           |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| range                         | ISO calendar dates, UTC, half-open interval of 7, 30 or 90 days                                                                                                 |
| freshness                     | ISO timestamp in UTC with Z suffix, source synthetic or service, at or after the reporting cutoff                                                               |
| metrics                       | Null denotes an empty result. Otherwise required fields must validate.                                                                                          |
| registered, items, categories | Snapshot counts. Distinct category names and reconciled item sum                                                                                                |
| current, previous             | Distinct active users, generated recommendations, successful and failed requests for adjacent equal periods                                                     |
| daily                         | One ordered record per UTC day for active users, registrations, generated and saved recommendations. Saves cannot exceed generated.                             |
| services                      | Three unique service names, successful and failed counts, weighted mean inference milliseconds or explicit missingness. Service totals reconcile when provided. |
| health                        | Named snapshot states for backend, database, AI and weather. Supported states are Operational, Degraded, Unavailable, Unknown and Not configured.               |
| activity                      | Up to ten timestamped, categorized entries, no later than the snapshot                                                                                          |

Counts are non-negative safe integers. Percentage values use 0–100 units. Relative changes are signed and may exceed 100 percent. A measured zero is valid. Unknown means the value was not established. Unavailable means it could not be retrieved. Not applicable means the metric has no definition here, including a rate with no observations. Unknown, unavailable and not-applicable values have explicit labels. Never coerce these to zero. Missing required data or invalid totals reject the read.

## PROPOSED HTTP migration

Agree first on [API contracts](API_INTEGRATION.md), reporting semantics, aggregation accuracy, freshness tolerances, privacy and permissions. A possible future read is `GET /api/admin/overview?start=YYYY-MM-DD&endExclusive=YYYY-MM-DD&days=30`. A separate `GET /api/admin/health` could return snapshot information. Neither exists. A server-only HTTP adapter should derive identity from a verified session, use fixed approved origins, enforce resource scope and minimum fields, validate responses as unknown, propagate cancellation, impose timeouts and prevent shared caching. Map transport failures to safe categories. Never fall back to fixtures.

Require independent backend authorization for each read. Split or omit protected sections if metrics, activity and health need different grants. Deny when identity or policy is missing. Avoid leaking identities or bearer credentials in cache keys. Use an opaque non-secret scope and an isolated client for each signed-in context. Cancel outstanding reads, clear queries and mutations and discard the client before logout, revocation, identity changes or permission changes. Never reuse a previous user's results while a new context loads. Invalidate affected aggregates after authorized changes. Test direct denial, expiry and cross-account isolation before rollout.

## User Management

[Users](USER_MANAGEMENT.md) reuses the query defaults but owns a separate provider and client within each mounted scenario. The list key contains the scenario, page, size, literal search, status, registration window and sort field and direction. The detail key includes the scenario and ID. Query functions validate unknown pages and verify requested pagination or identity. Signals cancel superseded reads. Mutations check version and transition, cancel conflicting queries, replace the detail and invalidate or evict list pages. Switching scenarios or leaving Users discards this scope. The same future authenticated lifecycle above applies to both modules.

Overview account and wardrobe totals are snapshots. Active users are distinct per period. Recommendation requests include failures. Generated counts measure outputs and saved counts measure outputs saved at least once. Only this fixture pairs one generated result with each successful outfit request. The 64-account directory is independent. See [metric definitions](DASHBOARD_OVERVIEW.md#implemented-metric-definitions).

## Wardrobes

[WardrobeSource](../src/features/wardrobes/provider.ts) couples a scenario to an adapter. Read keys start with `["wardrobes", scope]` followed by summary, taxonomy, item plus validated ID, or directory/review plus the full parsed request. The catalog loads before dependent views. Its stable IDs keep current label resolution consistent after renames. Signals cancel timers on abandoned reads. Shared defaults apply without polling or automatic retries.

Strict response validation checks identity or page coordinates, count bounds and shape. The synthetic adapter validates taxonomy relationships and writes against its current snapshot. A future adapter must validate references against the authorized catalog version and handle cross-request version drift. Never trust an ID because it parsed successfully.

Review responses must match the target, expected transition and a newer version. Cancel detail reads and install the validated result. Evict inactive directory, queue, summary and taxonomy queries and invalidate active ones. The catalog carries reference information for archive decisions. A taxonomy write cancels outstanding catalog reads and replaces that snapshot. Current rows resolve IDs during rendering. Prediction text remains independent. Failed writes leave the previous result intact. Mutation retries are off and unused mutation entries have zero retention.

Search terms, filters and mock changes live only inside the mounted scenario. Never persist these queries. Future authenticated clients must segregate tenant, principal, effective grants and session generation. Cancel work and discard caches on logout, session expiry, scope changes or loss of access. Prevent late responses from rehydrating a previous scope.

## Operations lifecycle

The scope is one QueryClient per module and selected scenario. Weather keys include days. Directory keys include module and the complete parsed request. Detail keys include module and validated ID. A 300 ms debounce applies valid literal searches. Filters combine with AND. The provider sorts the filtered population and returns one page with unfiltered status counts. Equal values use ascending ID. The shared table handles visibility and rendering. Scenario changes discard all local state.

AbortSignal stops pending read timers. The first read fails once in Provider failure. Use explicit retry. The normal read delay is 180 ms and writes wait 450 ms. A lock blocks duplicate clicks. Versions are checked after the delay. Successful commands cancel active reads, set the detail, remove inactive list pages and invalidate active lists. Errors preserve saved data. Conflicts require closing and refreshing. No polling, persistence or automatic retries. A production adapter must replace sample cache scopes with authenticated identity and resource scopes, clear on revocation and split list summaries from restricted details.

## Administration

See [strict local DTOs](../src/features/administration/contracts.ts) and [query options](../src/features/administration/queries.ts). The scenario boundary recreates providers and caches together. List keys include module, search, actor, category, state, window, page, size and ordering. Details include module and ID. Analytics keys include day count. System history and settings have independent keys. All reads pass AbortSignal. Changing filters selects a new query without showing old results. Provider results are parsed and checked against request identity.

Writes use explicit action unions, input bounds, a synchronous UI lock, a provider lock, version comparison and no automatic retry. No optimistic replacement occurs. A successful response cancels affected reads, replaces the changed detail, removes inactive pages and invalidates active lists, or replaces the preferences snapshot. Conflict and generic failure have safe local messages. A scenario failure is injected once. Switching scenarios resets edits. No cache is serialized. All UI-domain constraints require separate backend enforcement.

## Preview read timing

Normal first reads yield asynchronously without simulated network latency. Users and overview retain delayed subsequent reads to exercise refresh. Slow scenarios and local writes retain explicit latency. Analytics validates independent feedback and weather reads together. Directory search waits 200 ms after the last edit and discards inactive term queries. See [cache boundaries](NAVIGATION_ARCHITECTURE.md).
