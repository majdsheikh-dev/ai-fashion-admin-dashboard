# Audit Logs

`/dashboard/audit-logs` lists a deterministic, independent read-only sample. Filter by action, fictional actor, outcome and UTC period, or search event name, identifier or resource reference. Open `/dashboard/audit-logs/aud_001` to see an example. Only known sample IDs resolve in mock development. No historical activity is attributed to the person using the preview. Local writes elsewhere do not generate audit records.

## PROPOSED shared event

Use an opaque event ID, server UTC time, pseudonymous actor reference, action family and operation, scoped resource type and reference, outcome, optional correlation ID and bounded safe summary. Separate decisions and later review notes from original facts. Allowlist families for account state, classification review, taxonomy, complaint updates, notification drafts, schedule previews, administrator roles, security reviews and settings. Mark preview operations explicitly. The current example covers a subset.

Generate authoritative events on the backend, atomically with successful writes or via a transactional outbox. Record denials separately. Scope reads and audit the readers. Isolate append privileges, verify integrity with protected storage and independent checkpoints, restrict retention by approved purpose and handle expiry under separate authority. Exclude credentials, headers, raw bodies, private notes and query text. Encode structured fields and reject control characters. Never provide dashboard deletion or editing. Browser memory offers no tamper resistance.
