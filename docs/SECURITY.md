# Security and review boundaries

Use [OWASP ASVS 5.0](https://owasp.org/www-project-application-security-verification-standard/) as a verification checklist and the [OWASP Top 10](https://top10.owasp.org/2025/) for risk review, especially access control, misconfiguration, supply chain, injection and exceptional conditions. This foundation has no formal compliance assessment.

## Implemented

- The public home page discloses no operational data. No protected UI, data, API routes, actions, authentication or session mechanism are available. Protected operations must stay unavailable until the backend can authorize them. Neither a route group nor a hidden link is a security boundary.
- The development and preview commands bind to loopback. Keep development tools private. Use production builds for production checks.
- Zod validates public and server settings. Only the application label is public. Read future secrets through the server-only module and select only the minimum fields. Keep local environment files and private keys out of Git. Errors use fixed text without the supplied values.
- The default data mode is disabled. Invalid modes and mock mode outside development/test reject configuration. There is no mock sign-in or fallback to synthetic data.
- The development showcase is scoped to the local Next.js development server. Production must return HTTP 404. Treat all synthetic examples as public source material. Keep real records, credentials, operational data and private configuration out of the examples, generated screenshots and browser bundle.
- The root layout keeps the environment import server-only. Public text enters the showcase as a string prop. The application stores only the non-sensitive theme preference in `fashion-theme`. Palette buttons write the selected CSS color to the clipboard only on request. The sample fields, menu actions, avatars and notifications require no external URLs or requests.
- Next.js escapes application text. No raw HTML, third-party scripts or client error details are rendered by this page. Keep production error pages generic. Do not send exceptions, stack traces, secrets, request headers or personal data to the browser or routine logs.
- Direct package versions are pinned. Use `npm ci`, review lockfile diffs and run `npm audit` including development dependencies. Investigate advisories and retest deliberate upgrades. Never run forced audit fixes.

### Dashboard preview

Production excludes the `(preview)` route group through development-only file discovery. Both the layout and module resolver check the server environment. Unknown development paths return 404. Search uses only the typed [route map](NAVIGATION.md) and never passes input text to the router. The bell and preview account menu navigate to planned pages. They consume no account information, roles or unread counts.

Rebuild before running the production tests. Verify the four route manifests and all JavaScript files under `.next/static/chunks` for preview markers. Check direct denial of the 15 destinations, deeper paths and showcase, headers and mock-mode rejection. Marker checks are regression checks with finite coverage. Keep the development server private. There is no authentication in development.

Before migrating any module, enforce the session and object-level permissions at every protected data access and backend operation. Test direct unauthorized requests as well as navigation. Keep remaining previews excluded and never use link visibility as a permission check.

### Overview data and Phase 04 follow-up

Only the server can select mock mode for Overview, Users, Wardrobes and Operations. The providers reject production runtime. Query clients are scoped to a scenario and hold no credentials. No provider makes HTTP calls or service probes. Review both server and client production chunks for fixture, chart, query and controlled error markers. Marker tests cannot prove absence of all private content.

Recharts produces SVG elements plus style attributes for dimensions and tooltip placement. The current policy permits this. No new script exception is needed. Full nonce-based hardening remains mandatory before protected access. Test SVG paints, style elements, style attributes and tooltip positioning with restrictive report-only directives. Script nonces alone cannot authorize inline styling. Keep theme initialization and Radix overlays in scope.

The five authentication forms are also tested with JavaScript disabled. Password rules, recovery-code format and entropy remain provisional. Team approval is required for [RBAC](AUTHORIZATION.md), including limits on Support access to assigned resources and minimal fields. No mock authenticates an administrator. The earlier Chrome resource 404 has no established root cause.

### Authentication previews

The eight [development interfaces](AUTHENTICATION.md) have a server environment guard and use the same discovery exclusions. They provide no authorization. Anonymous navigation between previews never establishes a session. The three status examples make no account decisions. Fields remain disabled until hydration and have no submission names. Local validation neither reads URL proofs nor makes network requests. Use synthetic values only. Browser password managers and third-party extensions remain outside application control.

Production tests also deny all eight routes, unexpected children and a dashboard request bearing the controlled error-test header. Inspect client chunks for dedicated UI strings, test markers and paths. These checks complement manual review. Keep real credentials out of all fixtures. The auth layout shares the existing theme script, local CSS and SVG. It adds no script exceptions or inline event attributes. Test hydration and style handling again under nonce enforcement before exposing any live flow. See [proposed roles](AUTHORIZATION.md) for enforcement requirements.

### Response headers

The Next configuration removes the framework banner and applies these [browser controls](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) across paths. Recheck headers at the deployment edge, including errors.

| Header                  | Intended effect                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------ |
| Content-Security-Policy | Deny framing, base URL changes and embedded objects. Limit forms to the same origin. |
| X-Frame-Options         | DENY for older framing controls                                                      |
| X-Content-Type-Options  | nosniff to prevent MIME guessing                                                     |
| Referrer-Policy         | no-referrer to avoid disclosing admin URLs                                           |
| Permissions-Policy      | Disable camera, microphone and geolocation                                           |

### Theme and overlay security

The [theme provider](https://github.com/pacocoursey/next-themes) runs a small pre-hydration script to choose the saved theme or OS preference. Only the root HTML element suppresses the expected class and color-scheme hydration difference. A production Chrome trial added `default-src 'self'`, `script-src 'self'` and `style-src 'self'` in a separate report-only response header through local browser interception. It retained the enforced header and intercepted reports in memory. The static page reported inline script elements. This trial policy is not shipped.

When dynamic rendering is introduced, pass the same trusted request nonce to the provider's `nonce` prop and Next.js scripts. Recheck the boot sequence with stored and system themes. Radix portals inherit document tokens but floating elements can use inline positioning and injected styles. A script nonce does not authorize style attributes. Inventory style elements and attributes separately, test scroll locking, focus, positioning and toasts, and review nonce support or refactor affected styles before enforcing a stricter style policy. Never collect raw user content in CSP reports.

The dashboard adds Radix portals for the drawer, search dialog, tooltips and account menu. They work under the current policy with local icons and SVG artwork. No new script exception is required. Check injected scroll-lock styles, focus guards and floating position attributes under the future policy. The production dashboard is absent, so successful production smoke tests cannot establish compatibility for these overlays under stricter directives.

### CSP rollout

The enforced policy is partial. It does **not** constrain scripts, styles or network destinations. The static page uses Next.js inline bootstrap data. A fixed script policy could block hydration.

Before protected pages launch, follow the [Next.js CSP guide](https://nextjs.org/docs/app/guides/content-security-policy). For dynamic pages generate a cryptographically random nonce per request in the server proxy, overwrite any incoming nonce, pass the CSP on the internal request for Next.js and send the same policy on the response. Ensure dynamic rendering and prevent shared caching of nonce-bearing HTML. Retain the current directives. Start with a restrictive default source, nonce-based scripts with strict-dynamic, and narrowly listed style, image, font and connection sources. Test framework scripts, styles, navigation and error responses in report-only mode with sanitized reports. Enforce after resolving violations. Do not enable unsafe-inline or unsafe-eval as production workarounds. Keep development tooling allowances isolated from production.

## Required before real administrative access

| Area                       | Work for the dashboard, backend and deployment teams                                                                                                                                                                                                                                      |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity and authorization | Require MFA. Deny by default. Check session, least-privilege RBAC, action and target object on the server for every read and write, including direct API calls. Enforce independently in the backend. Test cross-role and cross-object denial.                                            |
| Sessions                   | Use opaque [Secure, HttpOnly cookies](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) with agreed SameSite scope. Rotate on login and privilege changes. Enforce idle and absolute expiry, logout and revocation. Never store tokens in localStorage. |
| Mutations and transport    | Verify request origin and CSRF tokens for cookie-authenticated changes. Keep GET read-only. Restrict CORS, enforce HTTPS, configure HSTS once the domain is ready and rate-limit sensitive operations at the backend.                                                                     |
| Inputs and files           | Validate all inputs server-side, parameterize database access, encode output and avoid untrusted HTML. Restrict image origins and outbound requests. Authorize file access, verify actual file type and size, scan uploads, isolate content and expire signed links.                      |
| Privacy and audit          | Minimize returned personal fields, prevent shared caching and set retention limits. Record administrative actions, actor, target, time and outcome in access-controlled tamper-resistant logs. Redact sensitive values. Alert on abuse and test failure handling.                         |

Coordinate these controls with the backend team before exposure. Never trust a browser-supplied role, success indicator or data-mode flag.

## User directory

Implemented safeguards include server selection of mock mode, exclusion of preview route files from production, runtime guards and strict Zod validation. Table and dialog content uses React text rendering and local controls. Links append validated IDs to a fixed internal path. No URL is derived from a search, reason or name. The preview has no HTTP transport, persistent user cache, audit system or real access checks. The enforced CSP is unchanged. Review portal styles and focus behavior under any future nonce policy. Inspect manifests and both bundle trees for synthetic and status-action markers.

Before live integration require the following controls.

- Prevent BOLA and IDOR with independent server checks on each target, grant and assigned case. Derive actor identity from a verified session. Block privilege escalation by rejecting writable role, ownership and arbitrary property fields.
- Scope results and totals before pagination. Use minimum response projections, mask unnecessary email fields, require separate export grants, cap volume and rate-limit enumeration. Return consistent denial responses. Prevent unauthorized scraping across pages.
- Map sort keys to approved expressions and bind search values as parameters. Encode approved URL components. Never forward a user-supplied origin, query expression or raw error. Keep search, mailboxes, free text and secrets out of telemetry, traces and cached pages.
- Require CSRF protection and fresh authorization for writes. Record actor, target, time, action, authorized scope, outcome, old and new status, version and correlation ID in restricted tamper-resistant audit storage. Prefer a reviewed reason code. Establish redaction, retention and deletion policies for any necessary justification. Audit denials and monitor abuse without storing raw request bodies.

Review against [OWASP API security risks](https://owasp.org/API-Security/editions/2023/en/0x11-t10/) and [logging guidance](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html). These are pending server requirements.

## Garment metadata and images

**Implemented in development.** The independent sample has no identity links, URLs, files, addresses or private storage keys. React renders label text. Generic Lucide paths are local constants. Only a validated six-digit hexadecimal string supplies a swatch background. No untrusted HTML, SVG markup, image loader or remote fetch is accepted. No change was made to the enforced CSP. Complete CSP hardening remains required before protected access.

**PROPOSED server controls.** Require the [individual grants](AUTHORIZATION.md#proposed-wardrobe-permissions) on each scoped resource, including counts, search and review results. Prevent object-level authorization failures by resolving tenant and assignment from the verified session and checking each target. Reject privilege, owner, raw query, path, HTML and unexpected fields. Use minimal projections and context-safe output encoding to limit data exposure, mass assignment and stored XSS. Validate active references, kind, parent, unique normalized names and versions atomically. Require appropriate authorization and CSRF controls for taxonomy writes. Follow [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).

Images can expose faces, surroundings and precise location. Keep originals and derivatives in private storage without public ACLs, public listings or predictable public paths. Require purpose-limited `garment-images:read` on the specific image even for an account administrator. Prefer a backend-mediated minimal derivative with short-lived access, revocation checks, no referrer and private no-store caching. Keep capability URLs out of pages, logs and analytics. Audit issuance, reads, changes and denials with scoped actor, target, time, reason code, outcome and correlation ID. Restrict retention and access. Exclude image bytes, personal attributes, raw free text, EXIF, secrets and signed links.

Quarantine incoming files. Enforce byte, decoded pixel, frame and processing limits. Verify allowlisted formats using signatures and safe decoding, scan content, re-encode permitted derivatives and strip EXIF including GPS. Reject active formats and arbitrary remote URLs. Resolve approved object IDs internally, restrict outbound destinations and prevent redirect or internal-network abuse. Consult [OWASP file validation](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) and [SSRF prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html). Training, consent, retention, deletion and dataset governance require separate approval.

## Operations

Preview controls grant no authorization. All records are fictional and in memory. Dialog text uses React escaping. No renderer accepts raw markup. No provider URL, weather key, position, address, recipient list, token, attachment or delivery channel is available. Preserve existing CSP and the production mock rejection.

For live access enforce object and tenant checks before list counts, individual reads and writes. Derive role and assignment server-side and reject mass assignment. Keep notes separate from response bodies. Require least-data projections, parameterized filters, context-safe encoding, CSRF defenses, redacted errors and retention limits. Resolve weather service origins from a server allowlist and prohibit arbitrary fetches and redirects. For campaigns require a separate approver, verified opt-ins, suppression lists, audience caps, rate limits, atomic version checks, idempotency and abuse monitoring. Never log locations, case bodies, drafts, secrets or recipient identifiers. No deployment until controls have been independently tested.

## Phase 10 preview and PROPOSED protections

The preview uses fixed local providers, inert addresses and synthetic aggregates. It never authenticates an operator. Security and audit screens have no infrastructure access. CSV export projects only sample aggregates and escapes each cell. UI text is rendered through React. No new CSP exceptions were introduced. Full CSP hardening remains pending.

Before integration, enforce object and function authorization separately on list, detail, mutation and export to prevent BOLA and BFLA. Bind actor, organization and assignment on the server. Reject unknown DTO properties to prevent mass assignment and privilege escalation. Require recent verification and independent approval for privileged changes. Use origin and CSRF checks with secure session cookies. Encode outputs against XSS. Keep secrets server-only and minimize errors, records and logs. Prevent log injection with typed structured fields and control character rejection. Restrict audit writers and verify tamper evidence. Reapply spreadsheet formula defenses and field allowlists server-side. Prevent SSRF with fixed server-managed integrations and egress restrictions. Never accept arbitrary URLs or credential inputs.
