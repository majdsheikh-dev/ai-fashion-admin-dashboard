# PROPOSED administrative authorization

All roles, permissions and scopes below need team approval. There is no runtime policy, administrator, identity provider or role-based navigation in this phase. The preview does not grant access.

Use explicit grants with default denial, following [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html). Each resource key below defines separate `.read` and `.write` capabilities where applicable. R means scoped read. W permits the listed change only. A dash means no access. Monitoring, metrics and logs have no direct editing permission. Aggregates must omit personal details.

| Resource and permitted change                  | Super Admin | Admin | AI Manager | Support | Viewer |
| ---------------------------------------------- | ----------- | ----- | ---------- | ------- | ------ |
| metrics                                        | R           | R     | R          | —       | R      |
| users · approved account changes               | R/W         | R/W   | —          | R       | —      |
| wardrobe.classification · correct labels       | R/W         | R     | R/W        | —       | —      |
| ai.monitoring                                  | R           | R     | R          | —       | —      |
| recommendations.rules · draft changes          | R/W         | R     | R/W        | —       | —      |
| weather.monitoring                             | R           | R     | R          | —       | —      |
| reports · save report definitions              | R/W         | R/W   | R          | —       | R      |
| feedback · update assigned cases               | R/W         | R/W   | —          | R/W     | —      |
| notifications · draft messages                 | R/W         | R/W   | —          | —       | —      |
| administrators · propose grants or revocations | R/W         | —     | —          | —       | —      |
| security.events · acknowledge alerts           | R/W         | R     | —          | —       | —      |
| audit.logs                                     | R           | —     | —          | —       | —      |
| settings · propose configuration changes       | R/W         | —     | —          | —       | —      |

## PROPOSED enforcement

- Resolve the verified principal, current grants, action and target on the server. Check authorization at every read, mutation, bulk job and export. The Node.js service independently checks policy even when called through Next.js. Client roles, links and submitted IDs cannot establish authority.
- Scope database queries and response fields to approved objects and organizational boundaries. Support may access only assigned cases and minimal linked identity fields. AI Manager classification access covers approved samples only. Viewer reports are aggregate-only. Validate every member of a bulk request. Prevent unauthorized ownership changes and membership inference.
- Require separate grants for export, publishing, sending notifications and approving changes. The matrix grants none of these implicitly. Require a second authorized person for privileged role, factor override and critical configuration changes. Require recent MFA, prohibit self-approval and self-elevation, limit delegated grants and protect the final active administrator. Super Admin has no blanket bypass.
- Recheck permissions immediately before commit. Expire stale grants and revoke affected sessions on role changes. Audit approvals, changes and denials without raw credentials. Restrict audit access independently and prevent administrators from editing their own history.
- Before enabling a module, test each role against allowed and denied actions, foreign objects, stale or revoked sessions, missing privileges, bulk operations and direct API calls. Deny on policy failure. Review least privilege regularly with the project team.

## PROPOSED User Management grants

Split the provisional users row into independent `users:list`, `users:read`, `users:suspend` and `users:reactivate` grants. A list result confers no right to open or change a target. Scope every operation and count to the authorized organization and object. Support reads only minimal linked data within assigned cases. Deny broad directory access and status changes to support by default. Exports, bulk operations and administrative grants require separate policy. No preview control implements any permission or proves identity.

## PROPOSED wardrobe permissions

The broad classification row above needs separate grants. No role mapping is approved. Deny by default and evaluate session, organization, assigned purpose, resource and operation independently on every request.

| Permission            | Restricted operation                                                              |
| --------------------- | --------------------------------------------------------------------------------- |
| `wardrobes:summary`   | Aggregate authorized records                                                      |
| `garments:list`       | Search and list scoped summaries                                                  |
| `garments:read`       | Read allowed metadata for one target                                              |
| `garments:review`     | Read assigned review work, confirm or reopen a target                             |
| `garments:correct`    | Change approved labels on a reviewable target                                     |
| `taxonomy:read`       | Read an authorized catalog                                                        |
| `taxonomy:create`     | Create an allowed entry                                                           |
| `taxonomy:update`     | Rename a permitted entry                                                          |
| `taxonomy:archive`    | Archive an eligible entry                                                         |
| `taxonomy:restore`    | Restore an eligible entry                                                         |
| `garment-images:read` | Obtain separately authorized temporary access to one image for a specific purpose |

Require list and review permissions for the queue, read and review for decisions, and an additional correct grant for corrections. Evaluate catalog permissions separately. Neither account access nor metadata review implies image access. Recheck scope inside each write transaction and record outcomes. The preview implements no grants. See [security requirements](SECURITY.md).

## PROPOSED operations grants

- Weather uses weather:metrics, weather:requests and weather:configuration for distinct read projections.
- Cases use feedback:list, feedback:read, feedback:status, feedback:priority, feedback:notes:read, feedback:notes:create and feedback:response-draft. Enforce tenant, active assignment and purpose per record. Staff notes must never enter a user-facing projection. Drafting confers no sending rights.
- Notifications use notifications:list, notifications:read, notifications:create, notifications:edit, notifications:schedule and notifications:cancel. Check audience scope and individual resource access independently. Reserve approval and dispatch for separate authorities with audited limits.

All grants remain unimplemented. Reject unknown operations and prevent privilege changes through DTO fields.

## PROPOSED administration checks

The [preview matrix](ADMIN_MANAGEMENT.md) illustrates the broad table above. Require separate analytics:read and reports:export grants. Split administrators into list, read, invite-draft, propose-role, suspend and reactivate. Restrict roles:inspect independently. For security events separate list, read, acknowledge, review and append-note. Audit list and detail each require explicit grants. Use health:read for safe observations only and settings:read or settings:propose for approved fields. Deny all unspecified grants including health access until mapped. Reauthorize at commit time, bind assignment scope, prevent self-escalation and self-approval, and require recent MFA and independent approval for sensitive mutations. Treat aggregate counts as scoped reads.
