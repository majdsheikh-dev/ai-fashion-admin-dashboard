# AI Fashion Assistant · Admin Dashboard

The dashboard has its own public repository, `ai-fashion-admin-dashboard`. Mobile, the Node.js backend and each AI model or service have separate repositories. Final integration comes later. See [Git workflow](docs/GIT_WORKFLOW.md) for branches, Conventional Commits and the proposed development preview baseline, and [setup findings](docs/GIT_SETUP_REPORT.md) for historical preparation findings. Phase 07.6 supersedes the earlier private visibility plan. This development preview is not production-ready. No open-source license is granted by publishing this repository.

Phase 10 adds [analytics and CSV reports](docs/ANALYTICS_AND_REPORTS.md), [administrators](docs/ADMIN_MANAGEMENT.md), [security reviews](docs/SECURITY_CENTER.md), [audit logs](docs/AUDIT_LOGS.md), [health examples](docs/SYSTEM_HEALTH.md) and [settings](docs/SETTINGS.md). Start with [Analytics](http://127.0.0.1:3000/dashboard/analytics) in mock development. Only theme preferences persist. See the [local review report](docs/PHASE_10_REPORT.md).

[Weather](docs/WEATHER_MANAGEMENT.md), [Feedback and Complaints](docs/FEEDBACK_AND_COMPLAINTS.md) and [Notifications](docs/NOTIFICATION_MANAGEMENT.md) are independent Phase 09 previews. Phase 08 remains postponed pending model artifacts and contracts. All administrative operations use fictional data and reset on reload.

Phase 07 added the [Wardrobes directory](http://127.0.0.1:3000/dashboard/wardrobes), [details](http://127.0.0.1:3000/dashboard/wardrobes/items/gmt_8cad31fe), [taxonomy](http://127.0.0.1:3000/dashboard/wardrobes/taxonomy) and [review queue](http://127.0.0.1:3000/dashboard/wardrobes/review). Enable local mock mode for 48 independent metadata samples. There are no photos, live services or saved changes. See [Wardrobe Management](docs/WARDROBE_MANAGEMENT.md), [screenshots](docs/screenshots/phase-07/) and [verification report](docs/PHASE_07_REPORT.md).

Phase 06 added the development-only [user directory](http://127.0.0.1:3000/dashboard/users), [account details](http://127.0.0.1:3000/dashboard/users/usr_a7c3d914) and [reusable tables](docs/DATA_TABLE.md). Explicit mock mode enables a separate 64-account sample. Status changes reset on reload. See [User Management](docs/USER_MANAGEMENT.md) and [actual screenshots](docs/screenshots/phase-06/).

Phase 05 added a dedicated [Overview](http://127.0.0.1:3000/dashboard). The default view has no active data source. To see the synthetic dashboard, restart development from PowerShell with `$env:DASHBOARD_DATA_MODE = 'mock'` followed by `npm.cmd run dev`. Return to disabled mode before building. See [Overview setup and verification](docs/DASHBOARD_OVERVIEW.md), [query and data architecture](docs/DATA_ARCHITECTURE.md) and [the screenshots](docs/screenshots/phase-05/).

Phase 04 added eight local [authentication previews](docs/AUTHENTICATION.md). Open [sign in](http://127.0.0.1:3000/login) with synthetic values only. Forms check format locally. There are no sessions, emails or permission decisions. See [PROPOSED permissions](docs/AUTHORIZATION.md).

Phase 03 added a development-only [dashboard](http://127.0.0.1:3000/dashboard) with 15 planned modules. Explore the sidebar, try Ctrl+K or Cmd+K and reload a [nested preview](http://127.0.0.1:3000/dashboard/ai/recommendations). No backend, account, database or API key is required. The public home page still displays **Admin Dashboard** and **Foundation ready**. This only confirms that the page rendered.

## Local development

Use Node.js 24 LTS and npm 11 from the `admin-dashboard` directory. The lockfile records the dependency tree. With PowerShell, use `npm.cmd` if script execution policy blocks the npm shim.

```sh
npm ci
npm run dev
```

Open [the local page](http://127.0.0.1:3000). Stop it with Ctrl+C. To preview a production build, run `npm run build` then `npm start`. Both server scripts bind to loopback. Keep port 3000 free for the smoke tests.

During development, open the [component showcase](http://127.0.0.1:3000/design-system). Use the four tabs to try the synthetic previews. Production returns 404 for the showcase and dashboard, including nested destinations. Neither preview provides authentication or access to administrative functions. Theme selection is the only persistent application preference.

With development running, use a second terminal for `npm run test:smoke` and `npm run test:browser`. Match the test terminal to the server by setting `$env:TEST_OVERVIEW = 'mock'` for synthetic Overview, Users, Wardrobes and Operations, or leaving it unset for disabled mode. Prior screenshot sets are preserved. [Capture instructions](docs/USER_MANAGEMENT.md#verification) cover both modes.

For optional engine coverage in PowerShell, run `npx playwright install firefox webkit`, set `$env:TEST_BROWSER = 'firefox'` or `'webkit'` and run `npm run test:browser -- tests/auth.spec.ts tests/dashboard.spec.ts tests/retry.spec.ts tests/overview.spec.ts tests/users.spec.ts tests/wardrobes.spec.ts tests/operations.spec.ts`. Use `Remove-Item Env:TEST_BROWSER` to return to Chrome. Browser downloads are separate from npm dependencies.

Stop development before reusing its port for production. Run `npm run build`, then `npm start`. In a second terminal run `npm run test:production` against that build. The HTTP tests use loopback port 3000 by default. For a separate instance use `npm start -- --port 3108` and set `$env:TEST_PORT = '3108'` in the test terminal. The startup rejection test also needs port 3109 free.

## Configuration

Defaults work as installed. Optionally copy `.env.example` to `.env.local` and restart. Keep real environment files private.

| Variable               | Default              | Scope                                                                                                                       |
| ---------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_NAME` | AI Fashion Assistant | Public, 1–64 trimmed characters. Rebuild to change a production label.                                                      |
| `DASHBOARD_DATA_MODE`  | disabled             | Server only. Explicit mock mode enables synthetic Overview, Users, Wardrobes and Operations locally. Production rejects it. |

## Checks

| Command                   | Purpose                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `npm run lint`            | Next.js, TypeScript, React, Hooks and targeted JSX accessibility checks. Warnings fail the check.                  |
| `npm run typecheck`       | Generate route types and run strict TypeScript.                                                                    |
| `npm run format:check`    | Check Prettier formatting. Use `npm run format` to apply it.                                                       |
| `npm test`                | Run Wardrobes, Users, Overview, authentication, environment, navigation and lint configuration tests with Node.js. |
| `npm run test:browser`    | Run interactive Playwright and axe checks against development.                                                     |
| `npm run test:production` | Check production responses, denied previews, manifests, client chunks and mock rejection.                          |
| `npm run build`           | Produce the Next.js production build.                                                                              |
| `npm run test:smoke`      | From a second terminal with the server running on port 3000, check rendering, headers and a missing route.         |
| `npm audit`               | Check the complete installed dependency tree against registry advisories.                                          |

## Reading guide

- [Architecture](docs/ARCHITECTURE.md) covers decisions and planned directories.
- [Navigation](docs/NAVIGATION.md) covers all 15 routes, responsive controls and keyboard interactions.
- [Design system](docs/DESIGN_SYSTEM.md) describes the tokens, theme, components and tests.
- [Security](docs/SECURITY.md) separates current controls from launch requirements.
- [API integration](docs/API_INTEGRATION.md) records PROPOSED contracts only.
- [Roadmap](docs/ROADMAP.md) lists future modules and integration sequencing.
- [Changelog](docs/CHANGELOG.md) records phase changes. [AGENTS.md](AGENTS.md) sets contributor instructions.
