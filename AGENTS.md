# Instructions for coding agents

## Scope

- Read the current request, inspect existing files and Git status, then work only inside `admin-dashboard`. Preserve unrelated work and sibling applications.
- Implement only the explicitly requested phase. Stop for review. Do not automatically commit, push or deploy.
- Read [architecture](docs/ARCHITECTURE.md), [security](docs/SECURITY.md) and [API integration](docs/API_INTEGRATION.md) before changing boundaries. Update affected docs and [changelog](docs/CHANGELOG.md) with the change.

## Code

- Read [the design system](docs/DESIGN_SYSTEM.md) before UI work. Use semantic Tailwind tokens, local shadcn/ui components and Radix primitives. Keep overlay focus, keyboard controls, readable labels, reduced motion and both themes intact.
- Keep synthetic examples in the server-guarded development showcase or the explicitly enabled development [Overview](docs/DASHBOARD_OVERVIEW.md), [Users](docs/USER_MANAGEMENT.md), [Wardrobes](docs/WARDROBE_MANAGEMENT.md) Phase 09 operations and Phase 10 administration previews. Keep [tables](docs/DATA_TABLE.md) provider-paged. Invalidate affected queries after status changes. Read [data architecture](docs/DATA_ARCHITECTURE.md) before changing providers. Keep UI independent of fixtures, validate requests and responses, forward AbortSignal and include every filter in query keys. Preserve the production 404 and the server-only configuration boundary. Store only non-sensitive theme preferences locally.
- Read [navigation](docs/NAVIGATION.md) before shell changes. Keep the route map in `src/config/navigation.ts`. Use only registered destinations in search. Preserve the development-only extensions (including mock-only detail discovery), server guards and production denial tests for every preview.
- Use npm and the lockfile. Install only necessary supported packages. Use strict TypeScript, `@/*` for source imports, PascalCase components and camelCase functions. Avoid `any`, suppressed diagnostics and unjustified lint exceptions.
- Keep routes thin, business logic feature-local and generic components free of data sources. Prefer Server Components. Add client boundaries only for interaction or browser APIs. Preserve accessibility, responsive behavior and semantic markup.
- Keep local development independent of backend availability. Mark all future API contracts PROPOSED until approved and implemented. Validate external data using Zod. Keep synthetic fixtures and mock adapters isolated from the UI and live transport. Never include personal data or use mocks for authorization.

- Preserve [taxonomy](docs/FASHION_TAXONOMY.md) reference integrity and [review](docs/CLASSIFICATION_REVIEW.md) history. Never replace original predictions, infer ownership from sample counts or grant image access through a metadata permission.

- Phase 08 remains postponed. Preserve AI placeholders. Keep weather disconnected and all complaint and notification actions in memory. Never include private case content, location, recipients or delivery credentials in previews or public evidence.

## Security

- Review [authentication](docs/AUTHENTICATION.md) and [authorization](docs/AUTHORIZATION.md) before identity changes. Keep previews development-only. Never submit or persist entered values. Use only synthetic test data. Preserve Phase 02 and 03 screenshots and run the authentication checks at all seven widths in both themes.

- Never hardcode credentials, print environment values or expose secrets through public variables, client modules or logs. Keep server reads in server-only code. Do not store tokens in localStorage.
- Fail closed. Never add a production authentication bypass, trust frontend-only access checks, build a fake production API or connect the dashboard to a database. Require real server authorization before exposing protected functionality.
- Preserve security controls. Investigate advisories and avoid forced dependency changes.

## Verification and handoff

- For interactive changes, run `npm run test:browser` against development with Chrome and inspect regenerated screenshots. Preserve Phase 02–07 and 09 captures. Use CAPTURE_ADMIN only for intentional synthetic Phase 10 evidence. Keep audit samples independent, administrator previews separate from mobile users and all policy and health claims explicitly scoped. Use CAPTURE_OPS only to regenerate reviewed synthetic operations screenshots. Use CAPTURE_WARDROBES only for intentional synthetic Phase 07 captures. Run engines sequentially with one worker and unique test output directories. Use CAPTURE_USERS only to intentionally regenerate Phase 06 with synthetic data. Exercise both disabled and explicitly enabled mock modes with the Overview guide. Check the six showcase widths and all seven dashboard widths through 1920px in both themes. Repeat dashboard tests in Firefox and WebKit when available. Run `npm run test:production` against a fresh production build. Stop any servers you start.
- Follow the [independent repository strategy](docs/GIT_WORKFLOW.md) for dashboard, backend, mobile and each AI model or service. Integration comes later. The dashboard repository is public. Review every file for public disclosure and obtain owner approval before future commits and uploads. Public visibility grants no redistribution license. Group reviewed and validated changes in meaningful Conventional Commits.

- Add or update tests for behavior changes. Run `npm ci` when installing, then `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`, `npm run build` and `npm audit`. Verify local startup and the affected pages, response headers and error behavior.
- Review the final change set. Report created and modified files, commands, actual PASS / FAIL / NOT RUN results with explanations, unresolved issues and assumptions. Distinguish implemented controls from proposed work.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
