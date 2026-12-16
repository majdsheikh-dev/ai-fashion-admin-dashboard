# Notification administration

[Open Notifications](http://127.0.0.1:3000/dashboard/notifications). Explicit mock mode starts with 32 fictional examples independent of all account and wardrobe totals. Status totals include all records. Search by title or ID and filter by status, category and date. Open the first-column title for details or use New draft.

## Composer and lifecycle

- Enter a 3–80 character title and a 3–320 character message. Both are trimmed single-line text without control characters or angle brackets. Choose System announcement, Application update, Wardrobe reminder or General information.
- The provisional audience list is All sample accounts, Reminder opt-ins or Preview testers. Each is just a label. There is no address, device token, rule editor, group membership lookup or estimated reach.
- The mobile preview mirrors the current input. Save draft creates a local record. Use a distinct title for new drafts. Open a Draft to change it. An optional wall time is interpreted explicitly as UTC regardless of browser time zone. Use a minute after December 1, 2026 at 00:00 UTC and before January 1, 2028. The native field follows browser locale. The preview and confirmation show English UTC and never convert local wall time. This fixed synthetic window makes examples reproducible. Live validation must use authoritative server time.
- Save the time and reopen the saved draft. Select Schedule preview, check audience and UTC timestamp and confirm. A scheduled preview is read-only except for Cancel schedule, which requires confirmation. Cancelled preview is terminal. A draft can have a proposed time without being scheduled.
- The snapshot does not run a clock or dispatch messages. No actual delivery, external calls, push service, email, SMS, background scheduler or credentials exist. Changes reset on scenario change, leaving the page or reload.

Slow, Empty, Provider failure and Missing detail exercise reads. Try again recovers the first failed read. Mutation failure and Version conflict preserve saved data. Partial telemetry belongs to Weather and partial descriptions to support cases. No partial message can be saved.

See [future permissions](AUTHORIZATION.md) and [PROPOSED operations](API_INTEGRATION.md#proposed-operations). A real mass communication flow requires independent approval, consent enforcement, audience limits and delivery safeguards.
