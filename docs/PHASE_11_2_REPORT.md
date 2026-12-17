# Phase 11.2 · Architecture and readiness

## Implemented and reviewed

The App Router uses a persistent dashboard shell and development-only page extensions. Feature directories own contracts, query functions, view models and screens. Shared tables accept rows, definitions and callbacks. ResizeObserver disconnects on cleanup. Theme preference is the intentional browser preference. No sensitive persistent cache was introduced.

Zod guards configuration and feature DTOs. The mode defaults to disabled and production rejects mock. Local providers remain separate from future server transport. Abortable queries, scoped clients, non-retried writes, version checks, list invalidation and safe error states support the previews. Directory search cleanup is tested. The mock staff and audit stores are intentionally independent. Neither implements security enforcement.

Strict compilation and package audit passed. npm ls lists two extraneous optional runtime packages, @emnapi/runtime and @img/sharp-wasm32. Leave the live dependency tree intact and verify a clean lockfile install in an isolated CI workspace on the next dependency change. No new dependency. No runtime architecture change warranted in this review.

## Decisions for the team

[Integration readiness](BACKEND_INTEGRATION_READINESS.md) reconciles identity, grants, ownership, paging, versioning and operations. Agree tenant boundaries, data lifetimes, MFA, cache purge, stale-write recovery and audit guarantees before an adapter. Enforce full CSP before authenticated integration. Keep development providers unavailable on live requests. Model interfaces and database selection remain open.

[Checklist](FRONTEND_QUALITY_CHECKLIST.md) distinguishes passed checks from remaining work. [Load plan](SYSTEM_LOAD_TESTING_PLAN.md) defines future measurements. No backend, deployment or AI work.
