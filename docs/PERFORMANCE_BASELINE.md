# Local navigation baseline

At 558a918, chrome 155.0.8059.86 on the same Windows host, Next 16.5.1 dev on loopback, normal synthetic data. Original server stayed open. Fresh isolated compilation output, new browser context, 1440 × 960, reduced motion. Benchmark scripts were added after the base revision. Copy the two navigation runners into its tests directory for a historical comparison.

Run a fresh development instance on 127.0.0.1 port 3107 with explicit mock mode. Use Node 24 and installed Chrome. From the project root in PowerShell run

```powershell
$env:TEST_PORT='3107'
node tests/navigation-benchmark.mts
node tests/navigation-interaction.mts
node tests/table-benchmark.mts
```

The first instrument records dashboard startup, visits each implemented sidebar destination once then five more times, opens module search ten times and reloads three times. Each transition checks the same header node. Read the capture-phase click mark to the matching H1, then to the first module-specific visible data marker including chart rendering where applicable. Polling, orchestration and dev tooling add time. The second instrument repeats four cycles in another context, checking a data marker and actual focus on an enabled control in the same frame. It samples CDP after forced GC. Focus readiness does not time the completion of a mutation. Percentiles use nearest rank. Twelve first transitions include a return to the already visited Overview.

Initial 7,718 ms, 38 resources, 1,772,268 transferred JS bytes, 1,170 ms excess long-task duration, LCP 5,448 ms, non-input shift sum 0.0441. Warm data p95 1,236 ms. Normal waits of 180–450 ms compounded with multiple reads on Analytics. See [paired results](PERFORMANCE_RESULTS.md).
