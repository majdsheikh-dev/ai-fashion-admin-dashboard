# Architecture

## Decisions for Phase 01

- Use the Next.js App Router. File-based routes and nested layouts fit the planned authentication and dashboard areas. Server Components allow data access to stay on the server and keep browser JavaScript small. Next.js can later mediate browser sessions while the separately owned Node.js backend enforces access.
- Keep this app independently runnable. The only production page is a public, statically rendered foundation page. It reads a public title and local assets. There are no protected routes, mutations, remote fonts, API calls or credentials.
- TypeScript checks code at compile time. Zod checks values that enter the program. The public configuration selects browser-safe fields explicitly. Server configuration is guarded by `server-only`. The Next config also validates the data mode when starting a server or building.
- Use Tailwind via PostCSS and small global styles for the page. The visible status text conveys the same information as the check icon. Phase 01 needed no application Client Component.
- Use npm with exact direct versions and a committed lockfile when the parent repository is established. Use Node's test runner for pure configuration tests.

## Phase 02 decisions

The public foundation remains a static Server Component. The root layout supplies a next-themes provider and a small interactive selector is shared by the two pages. The development route owns its examples, tooltip context and transient toasts. Avoid adding those to unrelated routes.

The showcase uses `page.dev.tsx`. Only development adds `dev.tsx` to Next.js [page extensions](https://nextjs.org/docs/app/api-reference/config/next-config-js/pageExtensions). The server component also calls `notFound()` outside development. The original server check alone denied requests but still emitted an unused client chunk. Keep both safeguards and test the HTTP response and production bundle markers when changing routing.

The project uses the [existing Next.js project guidance](https://ui.shadcn.com/docs/installation/next) and [manual shadcn/ui installation](https://ui.shadcn.com/docs/installation/manual). We reviewed the New York button, card and dialog patterns, kept local source and adapted them to the semantic theme and Radix primitives. `components.json` maps the project aliases. Components are grouped by purpose. Review future registry additions in a diff to avoid creating competing modules or replacing the theme. No CLI runtime or template is required.

Playwright runs component and interaction checks in installed Chrome. Axe tests the rendered DOM. Vitest 5.1.2 and React Testing Library 16.3.3 support the runtime and React line respectively, but a second test runner and simulated DOM would duplicate current coverage. Keep the existing Node suite for pure checks.

## Phase 03 decisions

The [development route map](NAVIGATION.md) is a typed registry. Static parameter generation, exact route resolution, page metadata, module descriptions and client navigation all use the same public definitions. Do not put permissions, private fields or data loaders in this registry.

The `(preview)` group owns a server layout. It passes the public application title and server-rendered children to the interactive shell. The dashboard segment owns the loading state and client retry boundary. Phase 05 split the former optional catch-all into a dedicated Overview page and a required catch-all for unfinished modules. This keeps the shell mounted on dashboard transitions. The public root and showcase remain outside the group.

Layouts, loading and error use the development extension. The Users and Wardrobes detail pages use the narrower mock-only development extension. The layout and page also check the server runtime. Retain the production manifest, static chunk and direct HTTP regression checks when changing extensions or upgrading Next.js. The future authenticated application needs independent server and backend permission checks before any route becomes public to authorized administrators.

## Phase 06 decisions

Users has explicit server pages for the directory and details. A disabled detail route with an empty static parameter list returned HTTP 200 with a streamed Next.js not-found UI. Restricting `page.mock.tsx` discovery to development with server-validated mock mode gives an actual 404 in disabled mode. Keep the runtime and identifier guards as well. Catch-all generation and resolution both exclude Users. In mock mode the existing preview layout supplies UsersBoundary. It mounts the scenario and QueryClient only within Users, so links inside the module share changes. A second layout at a development-only path caused incompatible global LayoutProps between generated production and development types. Reusing the existing layout preserves both type checks and avoids a second shell. Path awareness controls composition only. Server checks still decide route availability.

## Phase 05 decisions

The server reads data mode at the dedicated dashboard page. Disabled mode has no provider. Explicit mock mode mounts a feature-scoped client boundary with TanStack Query, Recharts and an isolated synthetic provider. Chart code and cache lifetimes stay out of the public root. [Data architecture](DATA_ARCHITECTURE.md) documents validation, aborts, cache scope and the proposed migration. The existing nested error boundary still handles rendering failures separately from data errors.

## Phase 04 decisions

The sibling `(auth)` route group has a development-only server AuthLayout and eight explicit server pages. Shared presentation and Zod checks live in `src/features/auth`. The client form has no transport. Proposed backend shapes remain separate from validation and are never used to grant access. See [authentication](AUTHENTICATION.md).

Keep the dashboard catch-all for unfinished modules. When a module is ready, add its explicit development page in the same segment, exclude that path from catch-all generation and resolution, retain registry metadata and test precedence, deep reloads, missing children and denial in production. Migrate one module at a time into a separately guarded authenticated tree only after approval and independent server checks. Never promote the whole catch-all.

The error recovery test intercepts the first development document request with a dedicated header. A server render throws inside the dashboard boundary. The test verifies its alert, presses Try again and checks the restored module. Retry makes a fresh request without the header. No shared switch, cookie or alternate endpoint is used. Keep the fixture and its marker out of production. The earlier Chrome resource 404 has no confirmed root cause. Retain console and location diagnostics.

## Phase 01 review

- The initial inventory was 29 project files, excluding generated artifacts. The lockfile and direct versions matched. TypeScript strict mode, environment validation, the server-only boundary, response headers, startup rejection of mock mode and the existing tests were retained.
- On Windows, npm 11.11.0 lists three extraneous entries even after a clean install. They are optional lockfile dependencies. Sharp's FreeBSD and WebContainers adapters use `@img/sharp-wasm32`, which depends on `@emnapi/runtime` and transitively `tslib`. Tailwind's WASM adapter also references the latter two. They are not direct dependencies or evidence of a broken application install. Do not delete these files by hand.
- The original TSX lint configuration enabled Next.js, TypeScript and Hooks checks. Dedicated React and accessibility checks were missing. Added selected React X rules, targeted JSX selectors and an invalid-source regression test. The jsx-a11y 6.10.2 peer range stops at ESLint 9. Use axe for rendered semantics and keep manual review in scope.
- The team must choose between a shared parent Git repository and separate repositories. No nested repository was initialized.

## Module boundaries

Use `@/*` for `src/*`. Keep routing and composition in `src/app` and environment handling in `src/config`. Create the following directories only with their first consumer.

| Planned location under src                                | Responsibility                                                                                                                     |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `app/(auth)`, `app/(dashboard)`                           | Route composition, layouts, loading and error boundaries. Route groups confer no access rights.                                    |
| `features/<module>`                                       | Feature-specific components, schemas, use cases and data interfaces. Import other features through deliberate public exports only. |
| `components/ui`, `components/layout`, `components/shared` | Accessible primitives, shell and shared presentation. No transport details or fixtures.                                            |
| `lib/api`, `lib/security`, `lib/validation`, `lib/utils`  | Shared transport, server guards, parsers and narrowly scoped utilities. Keep backend credentials server-only.                      |
| `mocks`                                                   | Synthetic fixtures and development/test implementations of approved feature interfaces.                                            |
| `hooks`, `providers`, `types`                             | Cross-feature hooks, client contexts and genuinely shared types. Prefer feature-local code until reuse exists.                     |

Dependency direction is route → feature → shared code. Select implementations at a server composition boundary. Pass only minimal serializable values to interactive components. See [API integration](API_INTEGRATION.md).

## Provisional choices

Backend ownership, data shapes, transport, permission model, session lifecycle, database, pagination and integration timing require team review. Overview has only a synthetic adapter. [User Management](USER_MANAGEMENT.md) uses [TanStack Table](DATA_TABLE.md) for a single page at a time. Form state and future transport choices remain open. See the [roadmap](ROADMAP.md).

## Phase 07 boundaries

Explicit Wardrobes development pages share a server view that renders disabled guidance unless mock mode is configured. Only the mock extension exposes the item page. Its parameter list, syntax check and fixture membership guard exclude unknown records. The catch-all omits Wardrobes. Keep real identifiers out of static route enumeration.

The preview layout retains DashboardShell and mounts feature boundaries only under the server's mock decision. Each boundary provides data only inside its own path. A scenario change replaces its QueryClient and adapter. The directory and queue have separate request state and share one catalog and record set. Users keeps its own request state across details. No dashboard state wraps authentication. See [data flow](DATA_ARCHITECTURE.md), [taxonomy ownership](FASHION_TAXONOMY.md) and [image privacy](SECURITY.md).

## Phase 09

Three explicit page.dev.tsx entries delegate to a shared server guard. The catch-all excludes each path in both enumeration and resolution. A disabled page mounts no mock provider. Production excludes the development extension entirely. The existing shell owns navigation. Dialog details avoid exposing case IDs in URLs and preserve list controls. Unregistered descendants return 404.

The weather, feedback and notifications domain files own their allowlists. Operations contracts combine the two editable record types. Components receive adapters through a scenario-specific composition root. Fixtures and simulated delays stay under src/mocks/operations. No service credential or browser location API is involved. Phase 08 remains deferred.

## Phase 10

Six thin development pages enter a shared server guard and disabled state. Only explicit mock mode mounts the scenario boundary, scoped QueryProvider and feature views. A separate mock extension and static ID enumeration protect audit details. Administrator and event dialogs retain the active directory session. The shared viewport hook detaches scroll and resize handlers. Feature contracts live beside their views. Composition injects development providers from src/mocks/administration. No route handler, persistent identity, database or live client exists.
