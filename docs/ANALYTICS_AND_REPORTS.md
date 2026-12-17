# Analytics and Reports

At `/dashboard/analytics` choose 7 or 30 complete UTC days ending just before December 1, 2026. Refresh re-reads the same fixed snapshot. Scenario changes restart the view. Each chart has a daily table. No model quality or accuracy is inferred.

| Sample   | Measurement                  | Interpretation                                                                                                                                                                      |
| -------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Overview | Registrations and registered | Sum new accounts during the period. Registered includes the earlier base and all registrations through the snapshot.                                                                |
| Overview | Active                       | Distinct users across the period from the existing aggregate. Daily uniques overlap. Never add them together.                                                                       |
| Overview | Wardrobe usage               | Stored garments at snapshot, broken down by category. This measures inventory, with no inference about owners, uploads or wearing frequency.                                        |
| Overview | Generated and saved          | Sum daily outfit outputs and saved outputs separately. These count outputs. One missing save count makes the period total unknown.                                                  |
| Cases    | Feedback and complaints      | Count General feedback separately from all other issue categories in the independent initial case sample by creation date. Local edits in another view do not change these figures. |
| Weather  | Attempts and failures        | Sum request attempts including failures, then show the failure subset from the Weather example. No location or forecast is included.                                                |

The Operations banner identifies the navigation group. Partial mode identifies missing saved counts. Wardrobe shares divide each category by total snapshot inventory and round independently to one decimal place. A zero denominator shows a dash. A literal zero is measured. Unknown data has a text label. Empty Overview suppresses the report. Provider failure requires explicit retry. The three populations have no shared denominator.

## Local export

Choose Summary or Category breakdown and a single group or All. Breakdown expands wardrobe totals with five approved category rows. Preview records browser time in UTC. Changing report inputs clears the preview. The CSV contains sample, group, metric, definition, aggregate value, range and snapshot. Its fixed filename includes only a validated day count. Counts use US grouping in the UI and export. Import the quoted Value field using an en-US locale to interpret `"149,600"` as one number. Cells are quoted, embedded quotes doubled and formula-leading or control-prefixed fields neutralized. No arbitrary columns, identities, log rows, SQL, PDF, delivery or remote generation are supported.

See [PROPOSED contracts](API_INTEGRATION.md#proposed-phase-10-contracts). Require independent export permission, bounded queries and audited delivery before any live data is considered.
