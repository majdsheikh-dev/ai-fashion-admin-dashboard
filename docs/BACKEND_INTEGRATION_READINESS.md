# Integration readiness and decisions

**Implemented** — server-selected development routes, validated local providers, feature queries and mutations, proposed identity schemas and disabled states. The mock staff protections help demonstrate behavior. There is no live authentication, trusted enforcement, backend adapter, delivery, scheduled job, storage or database.

**Confirmed live contracts** — none. Everything below is PROPOSED and requires team review. The [operation tables](API_INTEGRATION.md) and [authorization matrix](AUTHORIZATION.md) give the per-feature inputs and grants. Resolve differences with signed-off request and response examples before building an adapter.

## PROPOSED endpoint inventory

Prefixes are candidates. Under /api/auth use POST login, mfa/verify, recovery, reset and sessions/revoke, plus GET session. Bind verification to an expiring challenge and the intended operation. Keep recovery responses uniform. Do not automatically log in after reset.

Under /api/admin consider the following resources.

| Owner           | Reads (GET)                                               | Changes                                                             |
| --------------- | --------------------------------------------------------- | ------------------------------------------------------------------- |
| Reporting       | overview, analytics, health                               | POST reports/preview and reports/export with separate export grant  |
| User service    | users, users/:id                                          | POST users/:id/suspend or reactivate with expected state and reason |
| Wardrobe        | wardrobes/summary, garments and garment detail            | POST garments/:id/review with garment and catalog versions          |
| Catalog         | taxonomy, classification-reviews                          | POST taxonomy, PATCH taxonomy/:id, POST archive or restore          |
| Weather adapter | weather/metrics, requests and configuration under weather | None from dashboard                                                 |
| Support         | feedback and case detail                                  | PATCH case status or priority, POST notes                           |
| Messaging       | notifications and detail                                  | POST draft, PATCH draft, POST schedule or cancel                    |
| Identity        | administrators and detail, roles and role permissions     | POST invitation drafts, role proposals, suspension or reactivation  |
| Security        | security-events and detail, audit-events and detail       | POST security-event reviews only                                    |
| Operations      | system/observations, settings/preferences                 | PATCH permitted preferences only                                    |

Reconcile overview health and system observations before designing duplicate endpoints. Define metric windows and freshness in UTC. Reports require row-level scoping, export expiry, formula-safe encoding, download authorization and an audit record.

## PROPOSED trust and ownership

- The server authenticates every request. Use expiring opaque sessions in secure HttpOnly cookies, approved SameSite policy, CSRF and origin checks, rotation after login and privilege changes, idle and absolute deadlines and immediate revocation. Require MFA for staff, fresh proof for sensitive changes, recovery controls, attempt limits and one-use challenges. Approve allowed factors and assurance periods.
- Default deny by operation, role, organization, assigned case and object ownership. Filter before counting and check identifiers individually. Recheck grants within writes. Serialize last active Super Admin checks, forbid self suspension and self role changes, and revoke affected sessions atomically. Keep audit readers separate from administrators with write grants.
- Candidate entities include account, organization, membership, permission, session, MFA challenge, garment, private media object, taxonomy revision, prediction reference, review decision, case, note, notice, delivery attempt, weather aggregate, observation, preference, export and audit event. Identify an owning service, retention period and erasure policy per class. Store corrections separately from immutable source predictions. The team must approve tenancy and database technology.
- Record actor, effective scope, operation, resource reference, outcome, expected and resulting version, server UTC and correlation ID. Commit an append-only event or transactional outbox with the write. Restrict readers, verify integrity independently and audit exports. Never include credentials, raw media, private notes or reset proofs in diagnostics.
- Validate uploads by type, decoded content, dimensions and size. Quarantine before release, remove metadata, encrypt private objects and grant short-lived scoped access. Define deletion propagation, thumbnail access and consent. The browser never decides ownership.
- Weather credentials stay server-side. Minimize location precision, bound retries, cache by approved granularity, expose freshness and degrade to unknown. Notifications require consent, audience validation at delivery, timezone rules, idempotency, cancellation, delivery receipts and bounded dead-letter handling.
- AI inputs, supported labels, confidence semantics, model versions, latency, retention and error behavior are unknown. Await actual model specifications and privacy approval. Preserve lineage and human corrections. No model-specific payload is assumed.

## PROPOSED transport acceptance

Use server-only composition, allowlisted origins and Zod validation in both directions. Reject extra properties, invalid IDs, inconsistent totals, unapproved sorts and oversized requests. Keep unknown numbers nullable. For existing numbered tables agree bounded page/pageSize, filtered total and stable unique tie-breaker. For high-churn streams approve opaque scoped cursors with expiry and a snapshot watermark. Decide how UI page jumps work before adopting cursors.

Normalize failures to a safe code, optional allowlisted field errors, correlation ID and optional retry delay. Map validation to 400/422, unauthenticated to 401, denied to 403 or policy-driven 404, conflicts to 409, throttling to 429 and unavailable to 503. On conflict fetch the current version and reconfirm intent. Require idempotency for retryable writes. Propagate abort and deadlines, distinguish cancellation from timeout and clear scoped state on identity changes.

Track latency histograms, failures by operation, saturation, queue ages and audit delivery lag using redacted traces. Agree alert owners, privacy boundaries, retention, recovery objectives and access review. Require enforced CSP hardening, adapter contract tests, denied-object tests and [load testing](SYSTEM_LOAD_TESTING_PLAN.md) before release.
