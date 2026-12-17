# Security Center

`/dashboard/security` presents fictional event observations. It has no detection, scanning or enforcement capability. All-event counts cover failed sign-ins, lockout examples and pending reviews. The last seven UTC days have a separate chart and numeric table. Directory filters affect only the table.

## Sample severity policy

| Level         | Triage meaning                                                |
| ------------- | ------------------------------------------------------------- |
| Informational | Routine observation                                           |
| Low           | Minor exception for routine review                            |
| Medium        | Unexpected outcome worth investigating                        |
| High          | Potentially significant access change needing priority review |
| Critical      | Highest-priority exercise for a sensitive change              |

Severity is an assigned exercise priority independent of outcome, category and review disposition. No threshold or real incident is inferred. Categories cover authentication, account protection, session management, authorization and administrative changes. No IP, device or location is recorded.

## Review

Open an event to inspect the recorded time, result, ID, category and severity. Acknowledge Pending before marking Acknowledged as Reviewed. There is no reverse transition. Append up to eight distinct fictional notes of 3–160 characters without markup delimiters or control characters. Confirm each operation. Notes and disposition belong to a separate assessment. Changes increment its enclosing version and preserve the original facts. The simulation has no blocking, lockout or revocation controls.

See [PROPOSED review API](API_INTEGRATION.md#proposed-phase-10-contracts). Live review requires scoped permission and a separate server audit event.
