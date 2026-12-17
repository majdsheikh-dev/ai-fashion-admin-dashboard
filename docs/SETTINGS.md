# Settings

`/dashboard/settings` separates four boundaries.

- Appearance uses the existing theme provider and local theme preference. Motion follows the device. No additional storage is introduced.
- A 7 or 30 day reporting default and daily, weekly or disabled digest demonstrate a versioned in-memory save. These fields do not affect analytics or deliver messages. Reload resets them. Failure preserves the last good selection in cache.
- Security and privacy policy text is PROPOSED. See [Phase 04](AUTHENTICATION.md) for password rules, MFA, absolute and idle expiry, rate limits and account protection. Audit retention requires approval. Minimize collected fields. No security control can be weakened here.
- Integration configuration is unavailable. The dashboard never accepts secrets or service destinations. Sensitive configuration belongs in an authorized server-side process.

The [PROPOSED application preferences API](API_INTEGRATION.md#proposed-phase-10-contracts) requires a scoped allowlist and an audit record. Treat real policy changes as separate privileged operations.
