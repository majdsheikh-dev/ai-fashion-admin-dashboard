# API integration

See [integration readiness](BACKEND_INTEGRATION_READINESS.md) for proposed resource ownership, authorization and open decisions.

**PROPOSED** applies to every contract and convention below until the backend team approves and implements it. No endpoint, authentication flow or response format exists yet. The initial page requires no transport or seed data.

## PROPOSED data flow

1. A feature defines its own narrow operation interface. A possible TypeScript signature is `(input: Input, options: { signal?: AbortSignal }) => Promise<Result<Output>>`. Infer input and output types from Zod schemas. Keep domain types independent of wire naming.
2. The server composition layer supplies that interface to the use case. UI consumes validated view models and safe error states. It never selects a transport, reads a fixture or constructs backend URLs.
3. For local work, implement the same interface under `src/mocks` with synthetic fixtures only. Validate fixtures against the same schemas. Require explicit mock mode in development or tests and visibly label simulated screens. Exercise empty, delayed, cancelled, failed and successful results. Consider MSW only for tests that need real request behavior.
4. After approval, implement a server-only HTTP adapter under `src/lib/api`. Validate its base origin from server configuration, use fixed approved paths, check authorization for each operation and request the minimum fields. Keep private responses out of shared caches. Use Next.js route handlers or actions only where browser interaction requires them.
5. Switch implementations at composition time. Missing configuration, an unavailable backend or an invalid session must deny protected operations. Never fall back to fixtures on a live request. No synthetic data mode can grant access.

## PROPOSED transport conventions

- Validate request fields before sending. Treat response bodies as unknown, check status and content type, then parse with Zod before mapping to domain values. Reject invalid payloads.
- Use a shared discriminated result for success and failure. Normalize validation, unauthenticated, forbidden, unavailable, rate-limited, timeout, cancellation and unexpected failures in one place. Show safe messages and optionally a non-sensitive correlation ID. Never forward raw exceptions or backend bodies.
- Combine caller cancellation and a bounded timeout using `AbortSignal.any` and `AbortSignal.timeout`. Cancel stale requests and distinguish cancellation from timeout. Do not retry mutations automatically.
- For lists, propose a bounded positive `limit`, opaque optional `cursor`, stable ordering and validated filters. Return `items` and nullable `nextCursor`. Confirm sorting, limits, totals and expiry with the backend team.
- Before enabling a real adapter, agree on session and CSRF handling, permission checks, versioning, error mapping, pagination and privacy rules. Run the same contract tests against both adapters and test denied access with the backend.

## Current guard

`DASHBOARD_DATA_MODE` defaults to `disabled`. Only `development` and `test` can accept `mock`, which enables the local synthetic Overview, Users, Wardrobes, Operations and Administration previews. No real mode is accepted. Authentication and authorization remain separate backend responsibilities.

## PROPOSED Overview operations

[Overview contracts](../src/features/overview/contracts.ts) describe validated daily counts, two period summaries, snapshots, services, activity and freshness. A future server adapter might read `GET /api/admin/overview` with UTC date boundaries and a preset length, plus `GET /api/admin/health`. Neither exists. Agree on identity scope, per-section grants, latency aggregation, deduplication, reporting cutoffs and missing values before enabling transport. See [data architecture](DATA_ARCHITECTURE.md).

## PROPOSED identity operations

The [typed proposals](../src/features/auth/contracts.ts) have no adapter. The browser preview never calls these operations. Treat every input as untrusted. Validate externally supplied values at the server boundary, including the Zod response union. Do not copy raw input into logs, URLs, telemetry or errors. Agree on transport, routes, assurance policy and schemas with the backend team first.

| PROPOSED operation  | Input                                                             | Result                                                                                                |
| ------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Login               | ProposedLoginRequest with email and password                      | ProposedAuthResponse, requiring a challenge before privileged access                                  |
| MFA                 | ProposedVerification with challenge ID, method and code           | Consume a bound ProposedChallenge and return ProposedAuthResponse                                     |
| Recovery initiation | ProposedRecoveryRequest with email                                | Uniform acceptance message regardless of account existence                                            |
| Password reset      | ProposedResetRequest with restricted reset proof and new password | Generic outcome without automatic sign-in                                                             |
| Session read        | Server-verified cookie                                            | ProposedSession with ProposedIdentity, verification time and deadlines. No bearer credential in JSON. |
| Revocation          | ProposedRevocation with current or all scope                      | Invalidate authorized sessions and expire the cookie                                                  |

| HTTP | ProposedError   | Safe presentation                                                  |
| ---- | --------------- | ------------------------------------------------------------------ |
| 400  | invalid_request | Correct input format without echoing secrets.                      |
| 401  | unauthenticated | Ask for sign-in without identifying the failed factor or account.  |
| 403  | forbidden       | Deny the operation without disclosing protected resources.         |
| 429  | rate_limited    | Invite a later retry, respecting a safe Retry-After value.         |
| 5xx  | unavailable     | Show generic unavailability. Do not retry mutations automatically. |

Status pages are static previews. Future responses require [session and MFA controls](AUTHENTICATION.md) and [object authorization](AUTHORIZATION.md).

## PROPOSED user operations

No endpoints or network adapter exist. See [strict schemas and field semantics](USER_MANAGEMENT.md#proposed-data-and-api). Receive HTTP values as unknown. Validate path, decode query parameters into the typed request, reject duplicate, unrecognized and out-of-range values and validate responses. Do not copy raw URLs into outgoing requests.

| Method and path                          | Request                                                  | Result                                                         | Grant            |
| ---------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------- | ---------------- |
| GET /api/admin/users                     | page, pageSize, search, status, period, field, direction | One page of summaries, scoped status counts and filtered total | users:list       |
| GET /api/admin/users/:userId             | Opaque ID                                                | Detail with version                                            | users:read       |
| POST /api/admin/users/:userId/suspend    | Expected active, version, bounded reason                 | Updated suspended detail                                       | users:suspend    |
| POST /api/admin/users/:userId/reactivate | Expected suspended, version, bounded reason              | Updated active detail                                          | users:reactivate |

Derive ID and target from the verified route. Reject conflicts with supplied fields. Require server identity, CSRF defenses, case and object authorization and an explicit action grant before any change. Enforce the expected status and version atomically. Use 409 or 412 for conflicts, then refetch and require a new confirmation. Define an idempotency key scoped to actor, target and action with a request digest, expiry and replay semantics before enabling retries. Never retry a write on an ambiguous timeout without reconciliation.

Map invalid input to 400, unauthenticated to 401, denied to 403 or policy-consistent opaque 404, missing to 404, throttled to 429 and unavailable to 5xx. Return sanitized codes and non-sensitive correlation IDs. Cancellation is a local outcome. Avoid disclosing whether a forbidden ID exists. Redact search from proxy and application logs. Consider a body-based search contract before allowing sensitive input. Require auditable changes and denials as described in [security](SECURITY.md).

## PROPOSED wardrobe operations

Every operation below is a design proposal. There are no handlers, live DTOs, credentials or network adapters. The dashboard would call only the approved authenticated backend. The backend owns database and AI service access.

| Method and path                              | Request                                                                                 | Successful response                                 |
| -------------------------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------- |
| GET `/api/admin/wardrobes/summary`           | Authorized scope from server                                                            | Summary                                             |
| GET `/api/admin/garments`                    | List request                                                                            | Page of garment summaries                           |
| GET `/api/admin/garments/:garmentId`         | Opaque garment ID                                                                       | Garment details                                     |
| GET `/api/admin/taxonomy`                    | Authorized catalog                                                                      | Catalog                                             |
| POST `/api/admin/taxonomy`                   | Catalog version, kind, label, parent, hex                                               | Updated catalog                                     |
| PATCH `/api/admin/taxonomy/:entryId`         | Version and display label                                                               | Updated catalog                                     |
| POST `/api/admin/taxonomy/:entryId/archive`  | Version                                                                                 | Updated catalog                                     |
| POST `/api/admin/taxonomy/:entryId/restore`  | Version                                                                                 | Updated catalog                                     |
| GET `/api/admin/classification-reviews`      | List request within assigned review population                                          | Page with reason, prediction, confidence and status |
| POST `/api/admin/garments/:garmentId/review` | Decision, garment version, catalogVersion, reason and correction metadata when required | Updated garment details                             |

### PROPOSED DTOs

Use [strict schemas](../src/features/wardrobes/contracts.ts) as proposals for review. Reject extra properties and conflicting path and body IDs. The adapter can derive the provider action and ID from the endpoint. Writes return an object containing `updated`. All timestamps use ISO 8601 UTC with Z. Counts are nonnegative safe integers, versions positive safe integers.

- Summary carries total, classified, pending and asOf. Each subtotal is bounded by the scoped population. See [definitions](WARDROBE_MANAGEMENT.md#read-the-sample).
- Garment summary carries id matching `^gmt_[a-z0-9]{8}, name (2–40), current metadata, source (model, manual or unknown), status (pending, confirmed or corrected), review reason, nullable prediction, nullable confidence from 0 to 1, createdAt and updatedAt in chronological order. Only model records have a prediction. Details add version and nullable reviewed metadata. No owners, private paths or image URLs are part of either response.
- Metadata carries nullable category and subcategory IDs plus colors, seasons, occasions and styles. Predictions preserve historical labels. See [vocabulary, bounds and integrity](FASHION_TAXONOMY.md). Catalog includes version, entries and referenced IDs. A real service should expose only authorized archive eligibility and enforce hidden dependencies internally.
- List request contains page, pageSize, sort (field and direction) and filters (search, category, color, season, occasion, source, status, days). Apply the [allowlists, dates and tie rules](WARDROBE_MANAGEMENT.md#read-the-sample) after resource authorization. Page echoes page and pageSize with total matches, population and unique rows of the exact requested slice. Agree on query encoding, reporting cutoff and snapshot consistency before integration.
- Review action is confirm, correct or return with a trimmed 3–120 character reason. Only correct accepts metadata. Preserve prediction history. See [review transitions](CLASSIFICATION_REVIEW.md). Error categories are invalid, duplicate, referenced, conflict, unavailable, missing, denied and cancelled. Normalize validation, authorization, absence, conflicts and transient errors to safe messages. Do not expose whether unauthorized resources exist.

### PROPOSED write guarantees

Verify [resource permissions](AUTHORIZATION.md#proposed-wardrobe-permissions) for every read and change. In one transaction check the expected versions, transition, immutable fields, dependency graph, active references and uniqueness before committing and incrementing versions. Signal stale versions with a conflict and require reload. Bind an idempotency key to actor, operation, scoped resource and body digest. Return the original result for an identical replay and reject key reuse with a different payload. Never blindly retry an ambiguous write.

Record restricted audit events with actor, scope, operation, target, time, change in version, outcome and correlation ID. Require minimized projections, safe query binding, bounded requests, denial monitoring, CSRF defenses and [separate image access](SECURITY.md#garment-metadata-and-images). Decide retention, consent, redaction and audit policy before collecting any genuine review reason.

## PROPOSED operations

All paths below are relative to /api/admin. None is implemented. An authenticated Node.js backend must own provider calls and changes.

| Method and path                 | Request                                      | Response                                                                |
| ------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------- |
| GET weather/metrics             | days in 7, 14, 30                            | UTC cutoff, daily date, total, failures at most total, nullable mean ms |
| GET weather/requests            | bounded recent limit                         | UTC time, allowlisted outcome, nullable duration                        |
| GET weather/configuration       | scoped service                               | configured and connected flags only                                     |
| GET feedback                    | list request                                 | scoped page of case summaries                                           |
| GET feedback/:id                | fb_ plus eight lowercase hex characters      | case, nullable description, permitted activity and notes                |
| PATCH feedback/:id/status       | version, allowed transition                  | updated case                                                            |
| PATCH feedback/:id/priority     | version, priority                            | updated case                                                            |
| POST feedback/:id/notes         | version, bounded staff text                  | updated case                                                            |
| PUT feedback/:id/response-draft | version, bounded response text               | updated case                                                            |
| GET notifications               | list request                                 | scoped page of notice summaries                                         |
| GET notifications/:id           | nt_ plus eight lowercase hex characters      | permitted notification detail                                           |
| POST notifications              | validated draft                              | new draft and version                                                   |
| PATCH notifications/:id         | version and draft                            | updated draft                                                           |
| POST notifications/:id/schedule | version and approved audience/time reference | updated schedule status                                                 |
| POST notifications/:id/cancel   | version                                      | updated cancellation status                                             |

Summaries contain ID, title or subject, category, status, UTC timestamps and priority or provisional audience. A page has rows, filtered total and unfiltered authorized counts by status. Page starts at 1 and is capped at 10,000. Sizes are 10, 20 and 50. Search allows 64 letters, numbers, spaces, apostrophes, underscores or hyphens. Status, category and case priority use exact enum values or All. Created window is All or 7/30 days before the snapshot. Sort by title, category, status or created in asc or desc order with ascending ID ties. Reject unknown fields and bind parameters. Minimize actual server projections beyond the synthetic DTOs.

See [weather](WEATHER_MANAGEMENT.md), [case rules](FEEDBACK_AND_COMPLAINTS.md) and [draft fields](NOTIFICATION_MANAGEMENT.md). Require valid UTC and positive versions, immutable IDs and transactional compare-and-set. Validate scheduling against server time and approved policy. Bind idempotency keys to principal, target, operation and payload digest. Replay identical results and reject incompatible reuse. Distinguish invalid, denied, missing, conflict, unavailable, throttled and cancelled outcomes without exposing internals. Audit actor, scope, target, timestamp, outcome, version and correlation ID. Require [granular authorization](AUTHORIZATION.md) on every operation.

## PROPOSED Phase 10 contracts

All routes below are proposals relative to the future authorized Node.js administrative API. No HTTP adapter exists. Use strict DTOs derived from the [directory contracts](../src/features/administration/contracts.ts) and linked domains. Replace demonstration IDs and sample windows with approved opaque identifiers and policy-bound UTC ranges. Never accept scenario selectors on a live API.

| Operation                                                                | Input                                                            | Minimal result                                                                                             |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| GET /analytics                                                           | 7 or 30 complete UTC days                                        | [Overview, cases and weather](ANALYTICS_AND_REPORTS.md) with separate source, freshness and missing states |
| POST /reports/preview or /reports/export                                 | Same range, summary or category breakdown, approved metric group | Scoped aggregate rows, definitions, generation time and sample window or authorized CSV                    |
| GET /administrators or /administrators/{id}                              | Page or staff ID                                                 | Staff summary or [administrator detail](ADMIN_MANAGEMENT.md) with account state, role and version          |
| POST /administrators/invitation-drafts                                   | Validated recipient reference and role                           | Draft ID and version, no delivery                                                                          |
| POST /administrators/{id}/role-proposals, /suspensions or /reactivations | Expected version and allowed action, role only for proposal      | Versioned decision                                                                                         |
| GET /roles or /roles/{role}/permissions                                  | Approved role                                                    | Explicit grants, scopes and restrictions                                                                   |
| GET /security-events or /security-events/{id}                            | Page or event ID                                                 | [Facts and separate assessment](SECURITY_CENTER.md)                                                        |
| POST /security-events/{id}/reviews                                       | Expected version and acknowledge, review or bounded note         | Updated assessment with version                                                                            |
| GET /audit-events or /audit-events/{id}                                  | Page or event ID                                                 | [Read-only event projection](AUDIT_LOGS.md)                                                                |
| GET /system/observations                                                 | Approved component set and window                                | [Typed observation history](SYSTEM_HEALTH.md)                                                              |
| GET or PATCH /settings/preferences                                       | Read or expected version, digest and window only                 | [Approved preferences](SETTINGS.md) and version                                                            |

For lists allow pages 1–10000 and sizes 10, 20 or 50. Return rows, scoped total and separately labelled summary counts. Sort title, category, status or event creation time ascending or descending with ID tie-break. Limit search to 64 approved characters. Allow domain-specific role/account, category/severity or action/actor/outcome filters and event windows of 7 or 30 days. Revalidate every enum, identifier, projection and response. Use a summary DTO without sensitive detail fields.

Enforce [resource grants](AUTHORIZATION.md#proposed-administration-checks) on every operation. Apply per-principal and organizational limits with stricter write and export budgets. Verify recent MFA for sensitive proposals, changes and exports. Require idempotency keys bound to principal, target and normalized payload, optimistic version preconditions and atomic checks. Return validation, unauthenticated, denied, missing, conflict, rate-limited or unavailable errors with safe correlation IDs. Never retry a write blindly. Audit privileged reads, exports, changes and denials. Restrict retention and delete temporary reports at approved expiry. Exclude credentials and private records from all aggregate outputs.
