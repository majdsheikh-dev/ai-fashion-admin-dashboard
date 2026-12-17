# Administrator management

Open `/dashboard/admins` in mock development. Search sample staff by name, ID or reserved example.invalid address. Filter by role and account state. The summary covers all staff and drafts. Active and suspended exclude drafts. The final card counts active Super Admins. Mobile users have a separate directory and identifier space. No staff session, identity or authentication status is known.

## Local workflow

- Select a row to inspect role and account details. Use a short fictional alphabetic alias to draft an invitation. The provider assigns an inert address. Duplicate aliases are refused. No account, secret, link or email is created.
- Confirm a proposed change, suspension or reactivation in the dialog. Drafts cannot act as accounts. Both Suspend and Confirm suspension use the destructive button variant. Missing details expose only Close and the simulation refuses writes to unavailable records. The designated fictional actor adm_001 cannot suspend itself or change its own role, including promotion to Super Admin. The last active Super Admin cannot be suspended or reassigned. The initial sample demonstrates both protections separately.
- A version check inside the simulated write prevents stale edits. A conflict requires closing and refreshing. Ordinary failure permits retry. Pending submissions are locked. Reload or switch scenarios to reset all changes.

## PROPOSED authority

Inspect all five roles together or isolate one column on a phone. R indicates scoped read. W permits only the named change. A dash means no grant. Follow the [resource matrix](AUTHORIZATION.md) and its finer operation-specific restrictions. The UI neither evaluates identity nor grants authority. A real grant proposal needs an independently authorized reviewer, recent MFA, bounded delegation, transactional last-admin protection and auditing. No unrestricted editor or permanent deletion is offered.
