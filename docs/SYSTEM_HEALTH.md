# System Health

`/dashboard/system` separates actual configuration from illustrative history. Node.js, database, AI services, clothing recognition, outfit recommendations, color and style, weather, notifications and optional image storage are logical capabilities. All remain unconfigured here. Deployment topology is undecided. There are no probes, uptime claims, host names or operational controls.

## PROPOSED observation

The [schema](../src/features/system/domain.ts) pairs a capability identifier with configuration availability, state, nullable UTC observation time, freshness, nullable safe error category and optional evidence. Milliseconds can be zero or unknown. An incident reference and uptime window in hours are optional. Runtime and deployment metadata may be omitted and must be separately approved.

| State          | Meaning                           |
| -------------- | --------------------------------- |
| Not configured | No approved integration           |
| Not observed   | Configured without an observation |
| Healthy        | Fresh observed success            |
| Degraded       | Observed partial impairment       |
| Unavailable    | Observed unavailability           |
| Unknown        | Evidence insufficient to classify |

The examples show status at observation time. Stale or missing telemetry cannot establish current health. A sample timeout has an incident reference. Partial mode withholds duration. Empty history makes no availability assertion. The future backend owns freshness thresholds and safe error mapping. Never accept dashboard-supplied endpoints.
