# Phase 07 · Wardrobe management and classification review

December 16, 2026 · Local frontend review · [Screenshots](screenshots/phase-07/) · [Operator guide](WARDROBE_MANAGEMENT.md)

## 1. Phase 06 Follow-up Review

Reviewed [Phase 06](PHASE_06_REPORT.md), project instructions, routing, authentication isolation, security, provider boundaries, fixtures, Users, tables, query lifecycle and prior diagnostics before proceeding. The baseline unit suite passed 25/25 and a Chrome Users run passed 6/6 in 39.4 seconds. No deterministic critical regression was established. The prior 7/7 focused recovery did not resolve the earlier full-suite failures.

Users validates targets and versions, cancels conflicting reads, updates the matching detail and invalidates active lists. Inactive pages are removed so returning to an old key cannot reintroduce a stale status. Added a test with an active observer alongside inactive cached data. The layout mounts mock contexts only after the server selects mock mode. Invalid targets stay unavailable. Authentication is a separate preview group. No credentials, account changes, queries or review notes are persisted. Theme is the only intentional browser preference.

## 2. User Management Improvements

Active accounts now distinguishes account status from Overview activity. A conditional scroll hint appears when table content exceeds the region. The first-column link remains accessible on narrow screens. Applied search, filters, sort, size and page survive a detail visit in the same scenario. An empty page after a mutation is clamped. Breadcrumbs retain the module and current detail. Existing loading and retry states remain. No evidence warranted a new loading system.

## 3. Browser Stability Investigation

- Reopened prior Playwright network traces under `test-results/finalchrome`, `finalfirefox` and `finalwebkit`. Chrome showed a 273 ms dashboard response and a pending Users document. Firefox showed a 54,743 ms login request followed by a 550 ms login, plus a 355 ms dashboard and pending Users request in another trace. WebKit showed list and detail requests of 345 and 442 ms followed by a pending list request. A negative status/time at trace end gives no completed HTTP duration or root cause.
- The previous two undefined WebKit exceptions lack a causal stack. React's installed development build contains an “Interrupted Hydration” performance timestamp. Its presence does not diagnose a DOM mismatch. Kept the console, page error, response and external request checks, plus failure traces. A checked theme control provides an observable hydration milestone.
- Slow filesystem warnings remain an environmental lead. No storage benchmark isolated security scanning, filesystem, compiler, browser or application as the cause. The existing Next process logged multiple warnings about 11 close listeners on ServerResponse. The local UI and server pages register no such response listeners. Next includes several response-close hooks including in pipe-readable.js, next-dev-server.js and router-server.js. Registration sites alone cannot identify a leak.
- Used a single warmed mock server, separate output directories and serial engines. No concurrent cold servers, automatic retries, timeout increases, listener-limit changes, exception exclusions, test skips added to bypass failures or OS protection changes.

## 4. Performance Measurements

One-off local wall times in milliseconds include scheduling overhead. Node HTTP probes read the entire response. The first directory request after adding routes on the existing development server took 4,583 ms and the second 116 ms. First detail, taxonomy and queue probes took 1,571, 756 and 622 ms. These are HTTP measurements and include more than compilation. On a warmed pass the directory took 108 and 107 ms, detail 153 ms, taxonomy 155 ms and queue 189 ms. Unknown, malformed and extra paths returned 404 in 103, 110 and 79 ms.

| Warm Chrome document | Response start | Response end | Load event end | Playwright goto | First checked theme frame | Row visible |
| -------------------- | -------------: | -----------: | -------------: | --------------: | ------------------------: | ----------: |
| Users                |            175 |          180 |            512 |             521 |                       720 |       1,147 |
| Wardrobes            |            191 |          198 |            374 |             379 |                       504 |       1,356 |
| Wardrobes again      |            115 |          117 |            270 |             275 |                       377 |       1,236 |

The first three timings come from Navigation Timing. A requestAnimationFrame probe observed the first checked header radio after the client enabled theme selection. This measures hydration of that control. Exact completion of every streamed boundary was not instrumented. Row visibility includes synthetic reads and Playwright observation. Clicking through to a visible correction action took 443 ms and returning to a cached table row 45 ms. Suite durations appear separately below.

With an isolated empty Next cache on 127.0.0.1:3107 in disabled development, Next reported ready in 1,481 ms and a slow filesystem benchmark of 682 ms. Measured compilation separately using the Next dev trace's compile-path spans. The first request for each path follows the previous path's warm request.

| Path                 | First HTTP | First compile-path | Second HTTP |
| -------------------- | ---------: | -----------------: | ----------: |
| /dashboard/wardrobes |      6,862 |              6,022 |         124 |
| /dashboard/users     |        797 |                663 |         121 |
| /login               |        740 |                559 |          78 |

The existing mock server trace also had a 4,244 ms Wardrobes compile span and a 56,773 ms Users compile span. These observations show that cold compilation can consume much of the test budget. They do not prove the cause of earlier pending requests.

Next working set sampled on the original PID 11984 went from about 734 MiB at inspection to 1,146 MiB at the end of the sequence, with variation between samples. Cumulative CPU time increased from 253.64 s during the Chrome check to 436.92 s after WebKit. Example test browser process-tree working set sums were 869 MiB for Chrome, 952 MiB for Firefox and 562 MiB for WebKit. These are individual samples from Playwright processes and descendants, with potentially shared pages. They are neither peak values nor proof of a leak. MaxListeners warning count in the existing development log rose from 21 during the focused run to 40 by the end. The isolated disabled server emitted no such warning in the selected checks. After restarting it in mock mode with --trace-warnings, two warnings appeared during HTTP warmup near the item requests. Both stacks show ServerResponse.once via Next's compiled compression wrapper and pipeToNodeResponse in app-page-turbo.runtime.dev.js, followed by RenderResult and sendRenderResult. These stacks identify the registration crossing the threshold. They do not identify all previous listeners or establish a leak. The same mock test copy started in 729 ms with a previously populated cache.

## 5. Temporary File Cleanup Status

Inspected `D:\AI-Fashion-Assistant\admin-dashboard\node_modules\.cache\phase06-ci`. This resolved directory belongs to the local workspace account. It held 31,596 files totaling 995,671,393 bytes, including .next, a nested npm installation, src, public, project configuration and manifests. No running process command line inspected referenced it. This does not exclude every open handle. Deletion NOT RUN because the requested approval was absent. The prior blocked cleanup was not retried. Preserved live node_modules, previous screenshots and failure evidence.

To preserve the user's active server and avoid a second npm installation, copied only src, public, tsconfig.json, next.config.ts, package.json and postcss.config.mjs into a temporary workspace directory under test-results. It inherited the existing dependencies. Started one isolated Next dev process at a time there with `node --trace-warnings <workspace>/node_modules/next/dist/bin/next dev -H 127.0.0.1 -p 3107` and inherited warning tracing in the child. Ran disabled mode first, then mock diagnostics using the same Next cache after stopping the disabled instance. Stopped the task-owned test servers. The automatic execution review blocked recursive removal of the new test-only copy at `D:\AI-Fashion-Assistant\admin-dashboard\test-results\p07-disabled-app` by policy. No further deletion was attempted. Moved that verified temporary copy intact to `D:\AI-Fashion-Assistant\admin-dashboard\node_modules\.cache\p07-disabled-app` to exclude its duplicate TypeScript sources from project-wide type checking. It contains 570 files totaling 374,522,694 bytes, including Next cache and diagnostic traces. The disabled compile trace is retained separately at `test-results/p07-disabled-next.trace`. The user development server remained on 3000.

## 6. Implementation Summary

Development now includes a garment directory, detail comparison, taxonomy editor and review queue. All changes affect an isolated synthetic sample. The dashboard can run with data disabled. There are no new production screens, endpoints, database connections, real images, uploads, AI operations or background jobs.

## 7. Wardrobe Management Architecture

Thin server pages decide availability before rendering feature views. A path-scoped boundary owns scenario state, one synthetic adapter and one QueryClient. Components consume validated data through the feature interface. The query layer parses unknown responses. Taxonomy validation and review transition logic are pure functions. The mock provider controls delays, version checks, paging and writes. The shared DataTable remains data-source independent. [Architecture decisions](ARCHITECTURE.md) and [data flow](DATA_ARCHITECTURE.md) describe the separation.

## 8. Dedicated Route Map

| Actual local address                                                            | Availability in development     |
| ------------------------------------------------------------------------------- | ------------------------------- |
| [Directory](http://127.0.0.1:3000/dashboard/wardrobes)                          | Disabled notice or mock list    |
| [Garment details](http://127.0.0.1:3000/dashboard/wardrobes/items/gmt_8cad31fe) | Mock only, known ID             |
| [Taxonomy](http://127.0.0.1:3000/dashboard/wardrobes/taxonomy)                  | Disabled notice or mock catalog |
| [Review queue](http://127.0.0.1:3000/dashboard/wardrobes/review)                | Disabled notice or mock queue   |

Wardrobes stays selected in DashboardShell. Local links and breadcrumbs distinguish the current view. The catch-all excludes the module. The mock-only detail uses dynamicParams false, finite parameters, strict syntax and membership. This avoids a streamed not-found UI returning a successful status. All four routes are excluded in production.

## 9. Proposed Garment Contracts

[Strict Zod definitions](../src/features/wardrobes/contracts.ts) are PROPOSED. A garment has a `gmt_` ID with eight lowercase alphanumerics, bounded label, current labels, source, status, flag, optional prediction and confidence, and UTC created and updated times. Detail adds version and reviewed metadata. Missing labels use null or empty sets. Unclassified records remain valid. Missing model scores are unknown. Non-model scores are inapplicable. Strict DTOs reject unknown fields, invalid ranges, inconsistent page counts and malformed timestamps. See [field definitions](API_INTEGRATION.md#proposed-dtos).

## 10. Fashion Taxonomy Architecture

One versioned catalog supplies stable IDs for seven roots and optional child categories, colors, seasons, occasions and styles. Sporty and Training describe style and use independently of garment type. Other is distinct from unknown. [Mapping and governance](FASHION_TAXONOMY.md) require mobile, backend and AI team decisions on tokens, hierarchy, localization and version migration.

## 11. Development Data Provider

The deterministic 48-record sample has no user links, photos or cross-module totals. Normal reads wait 200 ms. Slow loading waits five seconds per read. Other scenarios cover no data, one failed catalog read then recovery, missing detail, partial metadata, a failed correction and a version conflict. An unmatched search produces filtered emptiness. Scenario changes, leaving Wardrobes or reloading reset the sample. Production provider construction is rejected.

## 12. Wardrobe Overview and Directory

All-sample metrics start at 48 garments, 43 with a category and 29 pending. The latter groups overlap. Refresh refetches the same source. The December 1, 2026 UTC snapshot advances one synthetic minute per successful garment write. Columns include name and ID, category, primary color, review state, source, dates and optional seasons and prediction information. No meaningful wardrobe count exists in this sample.

## 13. Search, Filters, Sorting and Pagination

A 300 ms debounce applies literal name or ID search up to 64 characters. Category, color, season, occasion, review status, source and 7/30/90-day creation windows combine in the provider. Six allowed sort fields use ID tie-breaking and missing scores last. Each request yields one page of up to 10, 20 or 50 records. Changed filters, order and size reset the page. Directory and queue retain separate requests on return. See [operator instructions](WARDROBE_MANAGEMENT.md#read-the-sample).

## 14. Garment Details

The comparison shows prediction labels, current metadata, review status, source, flag, optional score, UTC times and version. Name and ID are synthetic. Links return to the directory or queue. A generic shirt icon needs no file access. No downloads or image links are available.

## 15. Taxonomy Management

Create, rename, archive and restore require explicit submission. Labels are compared after normalization within kind and parent. IDs are immutable. Entries append in display order. Manual reordering is omitted. Hex colors require six RGB digits. Two-level validation rejects cycles, invalid parents and incorrect kinds. Active references or children block archive. Historical predictions retain text when current display labels change. No delete, cascade or propagation to mobile occurs.

## 16. Classification Review Queue

All sample records have a flag. Pending is the initial filter. Confirmed and corrected rows remain discoverable. Missing categories, unknown colors, reported issues, conflicting tags and low confidence are illustrative. The 0.60 fixture rule provides no evidence about accuracy or model capability.

## 17. Synthetic Classification Corrections

Confirm or change valid pending metadata. Return completed decisions to pending before revising them. Require an assigned category, primary color and bounded fictional reason for corrections. A dialog supports cancellation, pending feedback, submission locking and explicit recovery. A stale version preserves the last valid record. Original predictions remain unchanged, reviewed IDs are stored separately and reopening preserves the last review. The free-text reason is discarded. [Decision rules](CLASSIFICATION_REVIEW.md) govern each transition.

## 18. Query and Mutation Architecture

Scoped keys cover summary, catalog, item ID and distinct list requests. Reads forward AbortSignal. Freshness is one minute and inactive retention five minutes. No automatic retries, polling or persisted cache. On a successful review, cancel stale detail reads, replace that detail, evict inactive affected collections and invalidate active pages, counts and references. Catalog writes replace the validated snapshot. Label resolution uses IDs. Future auth changes require cancellation and cache disposal per session and scope.

## 19. Proposed API Endpoints

All ten [PROPOSED operations and DTOs](API_INTEGRATION.md#proposed-wardrobe-operations) cover summary, garment list and detail, catalog read, create, update, archive, restore, review list and decision. The authenticated Node.js backend would own validation, object checks, atomic version checks, idempotency, rate limits and auditing. No endpoint exists here.

## 20. Privacy and Image Security

Only text and generic icons are rendered. Validated hex strings supply decorative colors. No user markup or remote URL is rendered. CSP is unchanged. Before image use, require private objects, purpose-bound temporary access, minimized derivatives, EXIF removal, file and decoded-size validation, no arbitrary URL fetching, private no-store delivery and restricted access auditing. [Security requirements](SECURITY.md#garment-metadata-and-images) include full CSP hardening and protection against object-level authorization failures, privilege escalation, overexposure, mass assignment and stored XSS.

## 21. Proposed Permissions

[Eleven independent grants](AUTHORIZATION.md#proposed-wardrobe-permissions) cover summary, list, detail, review, correction, five catalog operations and separate resource-scoped image access. These proposals confer no rights. Every real operation must be independently authorized by the server.

## 22. Responsive Verification

The mock matrix covers directory, detail, taxonomy and queue at 320, 390, 768, 1024, 1280, 1440 and 1920 CSS pixels in light and dark. Playwright checks headings, selected module, breadcrumb text, content visibility and document overflow. A 320 px assertion verifies the first record link is in the viewport. The first Chrome attempt exposed a vertical density problem. Shortening the notice and description, keeping the refresh name accessible and grouping compact filters exposed two records at 320 × 844. The original viewport assertion remains. Screenshots are a subset of the tested combinations.

## 23. Accessibility Implementation

Semantic tables use named controls, keyboard-operable sort buttons, aria-sort and keyboard paging. A focusable scroll region contains wide rows. Text identifies colors and decisions. Radix provides focus trapping and dismissal. Saving and success use status text, errors use alerts, and a lock guards repeat submission. The test context requests reduced motion. WCAG 2.2 AA remains the target. Manual accessibility work remains open.

## 24. Installed and Updated Dependencies

None. Node 24.14.1, npm 11.11.0, Next.js 16.5.1 and Playwright 1.66.0 were already present. No changes to package.json, package-lock.json or Playwright configuration. Dependency inspection PASS. The same three optional WASM dependencies are listed as extraneous by npm on this installation, as [previously documented](ARCHITECTURE.md). Clean `npm ci` NOT RUN because no dependency changed.

## 25. Created and Modified Files

Created the four Wardrobes route files, fourteen feature files, two mock files and two tests listed below. Added [WARDROBE_MANAGEMENT.md](WARDROBE_MANAGEMENT.md), [FASHION_TAXONOMY.md](FASHION_TAXONOMY.md), [CLASSIFICATION_REVIEW.md](CLASSIFICATION_REVIEW.md), this report and the 18 PNGs in section 34.

Modified files by directory follow.

- Root — `README.md`, `AGENTS.md`
- `src/app/(preview)` — `layout.dev.tsx`, `dashboard/[...segments]/page.dev.tsx`
- `src/components` — `data-table/controls.tsx`, `data-table/data-table.tsx`, `layout/dashboard-shell.tsx`
- `src/features/users` — `preview.tsx`, `components/user-list.tsx`
- `tests` — `dashboard.spec.ts`, `production.mts`, `users.spec.ts`, `users.test.mts`
- `docs` — `ARCHITECTURE.md`, `DATA_ARCHITECTURE.md`, `API_INTEGRATION.md`, `DESIGN_SYSTEM.md`, `DATA_TABLE.md`, `NAVIGATION.md`, `SECURITY.md`, `AUTHORIZATION.md`, `ROADMAP.md`, `CHANGELOG.md`, `USER_MANAGEMENT.md`, `DASHBOARD_OVERVIEW.md`

## 26. Final Directory Tree

Relevant additions are shown below. Existing shared files are listed in section 25.

```text
admin-dashboard/
  src/
    app/(preview)/dashboard/wardrobes/
      page.dev.tsx
      items/[garmentId]/page.mock.tsx
      taxonomy/page.dev.tsx
      review/page.dev.tsx
    features/wardrobes/
      contracts.ts
      mutations.ts
      page.tsx
      preview.tsx
      provider.ts
      queries.ts
      taxonomy.ts
      components/
        change-dialog.tsx
        details.tsx
        directory.tsx
        labels.tsx
        navigation.tsx
        taxonomy.tsx
        view.tsx
    mocks/wardrobes/
      fixtures.ts
      provider.ts
  tests/
    wardrobes.spec.ts
    wardrobes.test.mts
  docs/
    WARDROBE_MANAGEMENT.md
    FASHION_TAXONOMY.md
    CLASSIFICATION_REVIEW.md
    PHASE_07_REPORT.md
    screenshots/phase-07/
```

## 27. Commands Executed

Commands below use the Windows npm executable. Playwright output paths were unique to retain older evidence. Git status FAIL because the workspace has no Git repository. Compared before and after file hashes instead. No repository initialization, commit, push or deployment.

```powershell
git status --short
node -v
npm.cmd -v
npm.cmd ls --depth=0
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run format:check
npm.cmd test
npm.cmd run test:smoke
npm.cmd run build
npm.cmd run test:production
npm.cmd audit
```

Used targeted Prettier writes, PowerShell file, ACL and process inspection, Node fetch and Navigation Timing probes, local trace ZIP inspection and image dimension checks. Production used a freshly built Next start process on 127.0.0.1:3108 with TEST_PORT set to 3108. The mock rejection subprocess targeted 3109.

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH="$PWD\node_modules\.cache\phase03-browsers"
$env:TEST_OVERVIEW='mock'
$env:TEST_BROWSER='chrome'
npm.cmd run test:browser -- tests/users.spec.ts --workers=1 --output=test-results/p07-baseline
$env:CAPTURE_WARDROBES='1'
npm.cmd run test:browser -- tests/wardrobes.spec.ts --workers=1 --output=test-results/p07-focuschrome
npm.cmd run test:browser -- tests/wardrobes.spec.ts tests/users.spec.ts --workers=1 --output=test-results/p07-checkchrome
$env:CAPTURE_WARDROBES=$null
foreach ($engine in @('chrome','firefox','webkit')) {
  $env:TEST_BROWSER=$engine
  npm.cmd run test:browser -- --workers=1 --output=test-results/p07-full-$engine
}
$env:TEST_PORT='3107'
$env:TEST_OVERVIEW=$null
$env:CAPTURE_WARDROBES='1'
npm.cmd run test:smoke
foreach ($engine in @('chrome','firefox','webkit')) {
  $env:TEST_BROWSER=$engine
  npm.cmd run test:browser -- tests/wardrobes.spec.ts tests/users.spec.ts tests/overview.spec.ts --output=test-results/p07-disabled-$engine --workers=1
}
```

## 28. Unit and Integration Test Results

| Check                                      | Result                                                                          |
| ------------------------------------------ | ------------------------------------------------------------------------------- |
| ESLint with zero warnings allowed          | PASS                                                                            |
| Next type generation and strict TypeScript | PASS                                                                            |
| Prettier                                   | PASS                                                                            |
| Node unit and integration suite            | PASS 35/35 in 9.26 s, including nine Wardrobes cases and a new Users cache test |
| Mock development HTTP smoke                | PASS 2/2                                                                        |
| Disabled development HTTP smoke            | PASS 2/2                                                                        |
| Disabled startup and mock startup          | PASS                                                                            |
| Fresh production build                     | PASS                                                                            |

Coverage includes strict DTOs, unknown and archived references, duplicates, cycles, stable pagination, missing metadata, status transitions, duplicate writes, isolation of unrelated records, prediction history, version conflicts, aborts, production rejection, active observers and inactive cache eviction.

## 29. Full Browser Regression Results

Serial headless runs against the same warmed development server on 127.0.0.1:3000 in mock mode. One worker, zero retries, 60 s per test, standard 5 s assertions, reduced motion and trace retention on failure. Default viewport 1280 × 940, changed within individual tests. No Playwright configuration changes. Browser installations were Chrome channel 155.0.8059.86, Firefox 162.0 (1586) and WebKit 27.2 (2405).

| Full mock run | Result     | Duration | Wardrobes subset |
| ------------- | ---------- | -------- | ---------------- |
| Chrome        | PASS 52/52 | 4.5 min  | PASS 10/10       |
| Firefox       | PASS 52/52 | 6.4 min  | PASS 10/10       |
| WebKit        | PASS 52/52 | 6.3 min  | PASS 10/10       |

All 156 cases passed on these warmed runs. The previous exceptions and hydration failures were not observed by the retained checks. Full disabled regression NOT RUN. The changed disabled boundaries were tested separately. The npm process also reported a NO_COLOR and FORCE_COLOR preference warning from the runner.

## 30. New Feature Browser Test Results

The first focused mock Chrome run was FAIL 8/10. The light and dark 320 px tests found the first link below the viewport. After compacting mobile controls the focused Chrome run was PASS 17/17 in 1.8 minutes, including 10 Wardrobes and 7 Users tests. The full suites are separate runs.

| Focused disabled run | Result   | Duration | Wardrobes subset |
| -------------------- | -------- | -------- | ---------------- |
| Chrome               | PASS 5/5 | 11.8 s   | PASS 2/2         |
| Firefox              | PASS 5/5 | 14.7 s   | PASS 2/2         |
| WebKit               | PASS 5/5 | 11.7 s   | PASS 2/2         |

The disabled selection included Overview, Users and Wardrobes. It covered scenario URL rejection, hidden mock controls, denied details and invalid IDs. An additional disabled Chrome navigation run passed 1/1 in 9.2 s with `tests/dashboard.spec.ts --grep "dark navigation"`. The traced mock Chrome diagnostic run on port 3107 passed 7/7 in 50.6 s. It used `tests/users.spec.ts tests/wardrobes.spec.ts --grep "list state|dark responsive|queue confirmation|cancel, guard" --output=test-results/p07-trace-nav --workers=1`. The listener warnings in section 4 are server diagnostics and remain unresolved.

## 31. Accessibility Test Results

PASS for the configured axe assertions. Each full mock engine ran Wardrobes scans on four views at 320 and 1440 in both themes, plus creation and correction dialogs. Each disabled selection included a Wardrobes directory scan. The tests use WCAG 2 A/AA, 2.1 A/AA and 2.2 AA tags. Reviewed the Chrome evidence and regenerated regression screenshots. Real assistive technology, physical touch devices and a full accessibility audit were NOT RUN. These results do not certify WCAG conformance.

## 32. Production Security Test Results

PASS 55/55 in 1.64 s against the fresh production build. Preserved 44 checks and added 11 URL cases. Checked direct denials for the directory, known-looking, malformed and unknown IDs, nested paths, taxonomy, review, scenario and mode query strings. The public foundation and 404 headers passed. Authentication, dashboard and design-system previews remain unavailable. A production startup with mock mode was rejected.

Manifest and bundle inspection PASS. Checked app-path-routes, server app-paths, routes and prerender manifests. Scanned JavaScript in .next/static/chunks and .next/server for selected fixture, ID, dialog, mutation, preview and data-tool markers. Finite string checks can miss renamed, encoded, split or dynamically generated content. Repeat build inspection and authorization testing before any real integration.

## 33. Dependency Audit Results

PASS. `npm.cmd audit` reported zero known vulnerabilities. No forced fix or dependency upgrade was run. This finding is limited to this dependency graph and registry response.

## 34. Actual Screenshot Locations

[Chrome captures](screenshots/phase-07/) are stored outside public assets. Full-page heights can exceed the viewport. Dialog captures use the viewport. Dimensions below are encoded PNG width × height in pixels.

| Capture                                                                                   | Dimensions  |
| ----------------------------------------------------------------------------------------- | ----------- |
| Directory desktop dark · [directory-dark.png](screenshots/phase-07/directory-dark.png)    | 1440 × 1292 |
| Directory desktop light · [directory-light.png](screenshots/phase-07/directory-light.png) | 1440 × 1292 |
| Directory mobile dark · [mobile-dark.png](screenshots/phase-07/mobile-dark.png)           | 390 × 1653  |
| Directory mobile light · [mobile-light.png](screenshots/phase-07/mobile-light.png)        | 390 × 1653  |
| Filtered results · [filtered.png](screenshots/phase-07/filtered.png)                      | 1280 × 940  |
| Garment details dark · [details-dark.png](screenshots/phase-07/details-dark.png)          | 1440 × 960  |
| Garment details light · [details-light.png](screenshots/phase-07/details-light.png)       | 1440 × 960  |
| Taxonomy · [taxonomy.png](screenshots/phase-07/taxonomy.png)                              | 1440 × 1343 |
| Create color · [taxonomy-create.png](screenshots/phase-07/taxonomy-create.png)            | 1280 × 940  |
| Confirm archive · [archive.png](screenshots/phase-07/archive.png)                         | 1280 × 940  |
| Review queue · [review.png](screenshots/phase-07/review.png)                              | 1440 × 1190 |
| Correction dialog · [correction.png](screenshots/phase-07/correction.png)                 | 1280 × 940  |
| Corrected metadata · [corrected.png](screenshots/phase-07/corrected.png)                  | 1280 × 940  |
| Version conflict · [conflict.png](screenshots/phase-07/conflict.png)                      | 1280 × 940  |
| Loading · [loading.png](screenshots/phase-07/loading.png)                                 | 1280 × 940  |
| No matches · [empty-results.png](screenshots/phase-07/empty-results.png)                  | 1280 × 940  |
| Provider error and retry · [error-retry.png](screenshots/phase-07/error-retry.png)        | 1280 × 940  |
| Disabled data mode · [disabled.png](screenshots/phase-07/disabled.png)                    | 1280 × 940  |

## 35. Known Issues and Limitations

The initial mobile visibility failure was corrected. Warning investigation remains open. Browser history includes unexplained exceptions and variable cold timings. One successful serial pass per engine cannot establish long-term reliability. No operating-system security setting was changed.

All metrics, versions, scores, timings and decisions represent a local exercise. The provider has no durable audit or event history, authenticated session, live storage, true multi-actor concurrency, model mapping or production cache isolation. There is no real backend, image handling, classification, training, weather service or recommendation logic. Catalog ordering is assigned on creation. No owner relationship or cross-module count is inferred.

## 36. Local Development Instructions

In the project directory, use `npm.cmd run dev` with the server setting absent for the disabled view. For mock development in a separate shell session before starting Next, use the commands below. Reuse an existing server on the same port when it already has the desired mode. Keep mock mode out of production build and start environments.

```powershell
$env:DASHBOARD_DATA_MODE='mock'
npm.cmd run dev
```

Visit [Wardrobes](http://127.0.0.1:3000/dashboard/wardrobes), [Users](http://127.0.0.1:3000/dashboard/users) or [Overview](http://127.0.0.1:3000/dashboard). Use the scenario selector and fictional text only. Open a row, compare labels and submit or cancel a review. Reload to reset the sample. Use the other links in section 8 for direct navigation.

## 37. Future Backend Integration Requirements

Approve [API operations](API_INTEGRATION.md#proposed-wardrobe-operations), session and resource checks, data minimization, audit retention, CSRF defenses, throttling, transactional concurrency, stable pagination and revocation tests. Keep all transport behind an approved authenticated backend. Approve an independent image access policy and dataset governance before any real media or training use. Finish CSP hardening before protected access.

## 38. Phase 07 Completion Status

Implemented Phase 07 frontend scope for review. Verification passed on the final warmed mock suites and selected disabled checks. Development warnings and pending security controls remain documented. The pre-existing 3000 server was preserved. No Phase 08 work, commits, pushes or deployment.

## 39. Recommended Next Steps

Review the synthetic workflow, taxonomy and model mapping assumptions with mobile and AI teams. Confirm the permission matrix and backend contract with security and backend owners. Reproduce remaining development warnings with trace evidence, repeat cold runs on a controlled host and complete manual screen-reader, zoom and device checks. Await a separate scope decision.
