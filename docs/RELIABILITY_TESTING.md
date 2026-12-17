# Bounded frontend reliability

Run npm run test:browser with TEST_OVERVIEW=mock for the explicit preview and omit it on the separate disabled server. Use TEST_BROWSER=chrome, firefox, webkit sequentially and --workers=1. Use CAPTURE_QUALITY=1 only to refresh reviewed Chrome images. Keep Playwright traces local.

The history case changes theme four times, uses keyboard route activation, goes back and forward and checks header identity. Mock cases interrupt a slow read with failure, retry, refresh three times, change four role selections and five search values, open and dismiss the same dialog four times with keyboard focus restoration, and reach a confirmation at 320 × 420. A direct audit record returns via its breadcrumb. The navigation runners exercise repeated chart mounting and search. See [measurements](PERFORMANCE_RESULTS.md).

## Isolated page selection

Node, 30 samples per size alternating first and final pages. The runner clones fixture records with distinct IDs, checks ten rows per page and checks a separate filtered total. Fixtures used by development remain unchanged.

|  Rows | Median ms | p95 ms | Heap snapshot bytes |
| ----: | --------: | -----: | ------------------: |
|  1000 |      0.34 |   1.43 |            17259488 |
|  5000 |      1.35 |   2.18 |            22541512 |
| 10000 |      2.73 |   3.65 |            22540968 |

Heap includes the runtime and GC timing. This measures filtering, counts, sorting and page projection. Browser tests render real bounded pages of ordinary fixtures. Rendering 10,000 DOM rows was NOT RUN. Keep pagination, require server-side filtering and stable ordering for real records, and reconsider virtualization only if profiling shows large visible pages cause frame loss. No concurrency claim.
