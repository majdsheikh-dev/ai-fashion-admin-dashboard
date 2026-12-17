# Future system testing · PROPOSED · NOT RUN

Requires an integrated backend, approved model services, dedicated isolated environment and explicit test authorization. Current frontend samples give no concurrent-user capacity.

## Reproducible environment

Record revision, build flags, topology, region, network latency, client versions, CPU and RAM, GPU model and memory, drivers, model revision, batch limits, database version, indexes, pool sizes, storage tier, scaling limits, cache state, job workers and queue limits. Use synthetic tenants with a recorded distribution of account sizes, garment counts, image dimensions and formats. Record quota and timeout policies. Replace external weather and messaging with authorized test doubles. Prevent real deliveries. Check clocks and load generator headroom.

Instrument per-route request rates, successful throughput, p50/p95/p99, error classes and saturation alongside browser readiness. Correlate sanitized traces with query plans, slow queries, lock and pool waits, cache hit rates, file throughput, inference queue time and CPU/GPU utilization. Monitor retries, queue depth, oldest job age and dead letters. Keep an independent correctness ledger of accepted writes, audit entries and completed jobs.

## Workload sequence

1. **Load** — establish single-flow timings, then ramp virtual sessions in measured steps using agreed mixes of login, MFA, lists, search, details, reviews, uploads, scheduled jobs and reporting. Hold each step for 15 minutes after warmup. Compare cold and warm caches. Record sustainable throughput at each step.
2. **Stress** — in bounded increments find the first breached objective and stop escalation. Vary pool size, image storage concurrency, inference batches and worker count independently. Check backpressure, rate limits, bounded memory and fairness between tenants.
3. **Spike** — test a session renewal burst, upload batch and simultaneous scheduled jobs at an approved multiple of measured normal demand. Verify predictable throttling and queue drain. Reject oversized uploads before expensive processing.
4. **Soak** — hold below the measured limit for an agreed multi-hour window covering session expiry and scheduled jobs. Compare post-GC memory, open resources, listener counts, pool occupancy and GPU allocations over time.
5. **Recovery** — in disposable staging interrupt a worker, simulate weather timeout, storage failure, database failover and model unavailability. Check deadlines, capped backoff with jitter and idempotent replay. Restore an encrypted backup into an isolated environment, verify counts, referential integrity, object access and audit continuity. Rehearse rollback to the last compatible application and schema, verify health and measure recovery time and data loss.

Run authorized security integration cases for expired sessions, missing MFA, denied roles and objects, invalid CSRF proof, revoked access, conflicting writes and redacted errors throughout. Ensure retries never duplicate a notice, status change or review. Stop on cross-tenant exposure, integrity loss, uncontrolled queue growth, agreed resource ceiling or missing monitoring. Stop producers first, preserve evidence and notify the responsible test lead.

## Provisional acceptance, pending approval

- Zero authorization escapes, missing accepted writes, duplicate side effects or unexplained audit gaps. Every accepted job must be accounted for.
- At the agreed load, propose under 1% unexpected failures and p95 under 500 ms for ordinary list reads. Report deliberate denials and throttles separately. Set independent objectives for authentication, uploads, asynchronous completion and inference after profiling.
- No sustained pool exhaustion or unbounded queue growth. Propose recovery to the pre-spike latency band within ten minutes of normal traffic. Validate backup recovery against owner-approved RPO and RTO before sign-off.
- Repeat comparable steps at least three times. Report run variation, bottleneck, highest passing workload and headroom with raw evidence. Never extrapolate guaranteed capacity from a single run.
