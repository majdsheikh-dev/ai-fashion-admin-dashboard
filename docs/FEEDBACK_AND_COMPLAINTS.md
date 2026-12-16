# Feedback and Complaints

[Open the support directory](http://127.0.0.1:3000/dashboard/feedback). Explicit mock development supplies 32 independent cases. No sample corresponds to an account. Counts cover the whole local collection. Filters affect only the table. Use the first-column subject button to open the record without losing filters or paging. Escape or Close returns to the list. There are no public case URLs.

## Provisional rules

Category options cover application, clothing recognition, recommendation, account and weather issues plus general feedback. Priority is Low, Normal or High. Status controls offer only the transitions below.

| Current   | Allowed next status |
| --------- | ------------------- |
| Open      | In review           |
| In review | Open or Resolved    |
| Resolved  | In review or Closed |
| Closed    | None                |

Closed ends status transitions. Staff may still update priority, annotate or prepare a response in this sample. Review the current status and proposed new value in the dialog before confirming. Details include UTC creation and update timestamps and an activity disclosure. Internal notes are staff-only in intent. A response draft replaces the previous local draft and is explicitly unsent. Plain text accepts 3–500 trimmed characters on one line without controls or angle brackets. The sample holds up to 50 notes and 150 history entries. It contains no identity, conversation import, attachments or permanent deletion.

## Exercises

Search for saved, choose a category, priority, status or 7/30-day creation window, then open a record. Change status and confirm the counts update. Use Partial for an unavailable first description. Missing detail rejects a read. Mutation failure rejects the first write and allows a manual retry. Version conflict requires closing and refreshing. Slow, Empty and Provider failure cover delayed, empty and recoverable reads. An unmatched search exercises filtered emptiness. Reload or switch scenario to discard all edits.

See [data lifecycle](DATA_ARCHITECTURE.md), [future permissions](AUTHORIZATION.md) and [PROPOSED operations](API_INTEGRATION.md#proposed-operations). A real support agent needs a current assignment and authorized purpose for each resource. Keep internal notes outside any customer projection.
