# Dashboard Overview

[Open Overview](http://127.0.0.1:3000/dashboard) in local development. The data source defaults to disabled. [User Management](USER_MANAGEMENT.md) has its own independent sample. [Wardrobes](WARDROBE_MANAGEMENT.md) also uses an independent sample. Operations previews are also independent. Nine modules remain placeholders. No authentication or backend is available.

## Enable the local preview

Stop the development instance for this checkout before restarting it with a different environment. In PowerShell from the dashboard directory run the following commands.

```powershell
$env:DASHBOARD_DATA_MODE = 'mock'
npm.cmd run dev
```

Alternatively put `DASHBOARD_DATA_MODE=mock` in the private `.env.local` file and restart. To return to disabled mode remove that entry or set it to disabled and remove the process override with `Remove-Item Env:DASHBOARD_DATA_MODE` if set. Restart the server. Keep mock mode off during build and production. No URL or browser preference enables the provider.

## Controls and scenarios

The synthetic notice remains visible above the content. Select the last 7, 30 or 90 complete UTC days. The default 30-day range covers November 1–30, 2026. Dates are relative to the **fixed sample cutoff of December 1, 2026 at 00:00 UTC**. The first date is inclusive and the cutoff is exclusive. A manual refresh reads the same sample and preserves the actual data timestamp.

| Scenario            | Expected behavior                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Normal              | Six cards, five charts, unconfigured integrations and example activity                                                 |
| Slow loading        | Five-second cancellable wait. Change the range or scenario to supersede the read.                                      |
| Empty               | No period metrics or activities. Health and navigation remain available.                                               |
| Partial data        | Saved counts read Unknown and the saved series is omitted.                                                             |
| Unavailable service | The AI breakdown is unavailable. Historical aggregate counts remain valid. The simulation marks AI health unavailable. |
| Failure then retry  | The first completed attempt fails. Try again reads the sample successfully.                                            |

Changing scenarios resets the reporting range. Refresh and retry never perform an administrative action. The disabled view has no scenario control or synthetic measurements.

## Implemented metric definitions

The sample contains 180 deterministic daily rows. The comparison window is the same number of days immediately before the selected period. There are no real records, identities, operational events or service probes.

| Indicator              | Calculation                                                                                                                                                                                                                                                          |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Registered users       | Fixture opening population plus all 180 days of registrations, independent of filters                                                                                                                                                                                |
| Active users           | Distinct accounts with at least one app interaction during the interval. Synthetic daily groups are overlapping intervals starting 103 units apart. Their union length is the largest end minus the smallest start. No user IDs or daily-count summation are needed. |
| Wardrobe items         | Sum of five snapshot category counts                                                                                                                                                                                                                                 |
| Outfit recommendations | Sum of daily generated recommendations. This sample models one outfit per successful outfit request.                                                                                                                                                                 |
| AI requests            | Sum of successful and failed requests across the three services                                                                                                                                                                                                      |
| AI success rate        | Successful requests divided by all requests, multiplied by 100. Measures request completion only. No classification accuracy or confidence claim.                                                                                                                    |

Recommendation requests include successful and failed calls to the recommendation service. Generated outfits count outputs. Only the sample assumes one output per successful request. Confirm real batching, retry and deduplication semantics independently. Neither measure is a user count. Distinct active users describe interactions in the period, independent of the Users preview's account status.

Relative change is 100 × (current − prior) / prior. A zero prior count yields no comparable baseline. Rate changes use percentage points (pp). A zero request volume makes the rate not applicable. Delta arrows show arithmetic direction. They convey no service quality judgment.

## Reading the charts

Recharts draws SVGs with local theme tokens. Daily activity is an area plot and registrations use columns. The category donut has a labelled item list. Request columns stack success below failure. The accompanying figures and data table give counts, success and error percentages and mean inference latency weighted by request volume. P95 is omitted because daily means cannot establish a percentile. The engagement chart compares generated and saved counts using solid and dashed lines. A saved count represents generated recommendations saved at least once on that day's sample.

Time-series count axes start at zero, with dates shown in UTC. Hover a mark to inspect it. Use focus and arrow keys where supported by the chart. Every chart includes a keyboard-operable View data disclosure with labelled rows and numerical values. Tables scroll within their card. Charts do not animate. Check both themes at 320, 390, 768, 1024, 1280, 1440 and 1920 CSS pixels. Human screen-reader, zoom and device checks remain necessary.

Health and recent activity reflect the sample snapshot regardless of period. The dashboard keeps six internal shortcuts and Browse modules in either data mode.

## Verification

Run the complete browser suite against disabled mode first. With a mock development server running, use this second PowerShell terminal.

```powershell
$env:TEST_OVERVIEW = 'mock'
npm.cmd run test:browser -- tests/overview.spec.ts
Remove-Item Env:TEST_OVERVIEW
```

TEST_OVERVIEW selects test expectations only. TEST_PORT selects the loopback browser or HTTP test port. Set TEST_BROWSER to firefox or webkit for those Playwright engines. Chrome uses temporary output to preserve the [Phase 05 captures](screenshots/phase-05/). Run production checks only after a fresh build with disabled data. See [data architecture](DATA_ARCHITECTURE.md) for cancellation, validation and future prerequisites.
