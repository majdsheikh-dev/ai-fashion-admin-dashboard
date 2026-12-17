# Roadmap

Phase 01 established the independently runnable foundation. Phase 02 added the [design system](DESIGN_SYSTEM.md), synthetic component showcase and browser tests. Phase 03 added [dashboard navigation](NAVIGATION.md) and 15 development placeholders. Phase 04 added [authentication previews](AUTHENTICATION.md) and [PROPOSED roles](AUTHORIZATION.md). Phase 05 added a development-only [Overview](DASHBOARD_OVERVIEW.md) and [data layer](DATA_ARCHITECTURE.md). Phase 06 added opt-in [user list and detail previews](USER_MANAGEMENT.md) and [reusable tables](DATA_TABLE.md). Phase 07 adds [garment metadata](WARDROBE_MANAGEMENT.md), [provisional labels](FASHION_TAXONOMY.md) and [classification review](CLASSIFICATION_REVIEW.md) in development. Confirm the label mapping and version policy with mobile and AI teams before integration. Agree on a separate image access policy and resolve outstanding browser diagnostics. Review status transitions, resource scope and API pagination before integration. Confirm metrics, provider boundaries and cache isolation before real integration. Stop for architecture, accessibility and security review. Each later phase needs an explicit scope and a separate review.

## Current order

Phases 01–07 and Git setup are accepted. Phase 08 remains incomplete and postponed until the actual models and input/output contracts arrive. Virtual Try-On remains under development elsewhere. Phase 09 is an accepted development milestone with local weather monitoring, complaint handling and notification previews. No AI placeholder or model interface changes. Phases 10 through 11.2 are [integrated](FRONTEND_INTEGRATION_REVIEW.md). Phase 11 QA covers implemented modules only. Overall frontend validation awaits Phase 08 and its regression suite. No live access, backend or database exists.

## Sequence

1. While the mobile frontend is being completed separately, review the shell, follow the [approved repository boundaries](GIT_WORKFLOW.md) and plan screen-reader, zoom and physical device checks across browsers. Track [nonce-based CSP](SECURITY.md) before protected access.
2. **Implement the main Node.js backend after the mobile frontend is completed.** Coordinate database selection, schemas, identity, authorization and PROPOSED contracts with the backend team. Keep AI services and weather credentials outside the dashboard.
3. Integrate approved operations incrementally. Verify access denial, audit coverage, privacy, error handling and performance before enabling protected functionality. Feature order depends on approved contracts.

## Planned modules

| #   | Module                          | Feature directory under src/features |
| --- | ------------------------------- | ------------------------------------ |
| 01  | Dashboard Overview              | overview                             |
| 02  | User Management                 | users                                |
| 03  | Wardrobe Management             | wardrobes                            |
| 04  | Clothing Recognition Monitoring | clothing-recognition                 |
| 05  | Outfit Recommendations          | recommendations                      |
| 06  | Color and Style Matching        | color-style                          |
| 07  | Weather Integration             | weather                              |
| 08  | Analytics and Reports           | analytics                            |
| 09  | Feedback and Complaints         | feedback                             |
| 10  | Notifications                   | notifications                        |
| 11  | Admin Management                | admins                               |
| 12  | Security Center                 | security                             |
| 13  | Audit Logs                      | audit                                |
| 14  | System Health                   | system                               |
| 15  | Settings                        | settings                             |

The `auth` feature contains UI and proposals only. Review session, factor, recovery and authorization contracts with the backend team before connecting any interface. Keep all placeholders development-only. Real modules require server-enforced authorization, approved contracts and separate implementation scopes.

## Later UI and testing work

Apply the established tokens, themes, focus states and feedback components to future pages. Verify localization, RTL behavior, assistive technology and loading, empty, error and success states for feature forms and tables.

Use the local shadcn/ui and Radix primitives with Playwright and axe checks. Reuse TanStack Table. Evaluate React Hook Form with Zod and MSW only when a feature requires them. Revisit Vitest and React Testing Library if feature logic requires isolated DOM tests.
