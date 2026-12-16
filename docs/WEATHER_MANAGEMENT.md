# Weather monitoring

[Open Weather](http://127.0.0.1:3000/dashboard/weather) in development. Disabled mode has no provider. With explicit mock mode the service card always reports Not configured and Not connected. The sample represents request telemetry only. It has no location, observations, forecast, quota, provider endpoint or API key. It is independent of Overview.

Choose 7, 14 or 30 complete UTC days ending just before December 1, 2026. Each date has total requests, failed requests and an optional synthetic mean latency in milliseconds. Successful requests equal total minus failures. Success rate divides the sum of successes by total traffic. Latency weights daily means by daily traffic. Missing measurements suppress the aggregate mean. A period without records displays an empty state.

The outcome bar uses the same successful and failed counts as its numeric labels. The volume chart and Daily data table cover the selected range. Recent requests is a separate eight-row sample at the snapshot boundary. It shows UTC times, outcomes and optional latency. Safe failure labels are Timeout, Unavailable and Invalid response. Never infer service health from this sample.

Refresh re-reads the snapshot. Slow waits four seconds per read. Empty removes both collections. Partial removes latency. Provider failure fails the first read and Try again recovers. Switching scenarios creates a new client and cancels abandoned reads.

## PROPOSED integration

The Node.js backend would aggregate redacted operational events and own provider credentials, service selection, deadlines, cache policy and abuse limits. An approved recommendation service could consume only the necessary backend-provided context under a separate future agreement. No AI input or output contract is defined. The dashboard should receive only the [monitoring projections](API_INTEGRATION.md#proposed-operations).
