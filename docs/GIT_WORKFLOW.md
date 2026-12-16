# Public dashboard workflow

The owner approved independent repositories for this dashboard, the Node.js backend, mobile app and each AI model or service. Create an integration repository later. Only the dashboard directory belongs here. Keep the parent outside Git.

Phase 07.6 authorizes a public baseline and supersedes the private plan in the historical reports. This development preview is not production-ready. Public access does not grant redistribution rights. No open-source license has been assigned.

## Branches and history

Use main for stable reviewed versions, develop for integration and short-lived `feature/*`, `fix/*` and `security/*` branches from develop. Open pull requests into develop and promote reviewed changes to main. Require meaningful, logically grouped, validated commits. Examples for future work follow.

- `feat: add a garment filter`
- `fix: preserve directory pagination`
- `docs: explain taxonomy ownership`
- `test: cover review conflicts`
- `refactor: isolate table controls`
- `chore: update development tooling`

After Phase 07 review, propose one actual snapshot named `chore: establish admin dashboard baseline through phase 07`. Never reconstruct fictional phase commits. Proposed annotated tag `v0.7.0` marks a development preview. Real authentication, authorization, backend integration and complete CSP hardening remain outstanding.

## Future phases

Create a dedicated branch from develop. Implement only the requested scope. Run validation and security tests, inspect changed and staged files and write the implementation report. Obtain owner approval before committing logical groups and pushing approved changes. Merge through reviewed pull requests. Never commit secrets, force push or enable automatic deployment.

## Baseline procedure

1. Confirm baseline contents and author privacy. After explicit initialization approval, verify the dashboard path and initialize locally with main as the initial branch. Leave global settings unchanged.
2. Before staging, inspect untracked and ignored paths and verify exclusions with Git check-ignore. Recheck the template, screenshots and secret scan. After staging approval, inspect the staged diff and file list. Validate before separately approved commit and tagging.
3. Confirm the GitHub owner and permission list. After approval, sign in through GitHub’s official browser flow or Git Credential Manager. Create an empty **public** repository named `ai-fashion-admin-dashboard` under that owner. Leave README, license and ignore templates unchecked. Verify visibility and owner before adding origin. Never place tokens in URLs, chat or files.
4. Only after explicit upload approval, push reviewed main, verify public visibility again and publish the approved tag and develop branch when authorized. Never force push. Restrict write and admin access to necessary collaborators.

## Future automation

Where the account supports it, protect main and develop with rulesets or branch protection, require reviewed pull requests and passing checks, restrict deletion and force pushes, and enable dependency alerts, secret scanning and push protection. Review permissions periodically. Keep a local review gate for unavailable controls.

Plan GitHub Actions with read-only repository access by default, pinned actions and no production credentials. Use the project Node version and npm ci. Run lint, typecheck, format:check, npm test and a disabled production build. Start that build on loopback, wait for readiness, run test:production and stop it even on failure. Require checks only after they run reliably.

Use a focused Chrome smoke run on pull requests. Schedule full Chrome, Firefox and WebKit regressions sequentially with one worker and separate outputs. Exercise disabled and synthetic modes separately. Keep traces private with short retention. Investigate failures without hiding errors through retries. No workflow has been created.
