# Dashboard navigation

The independent [authentication route map](AUTHENTICATION.md) lists `/login`, `/forgot-password`, `/reset-password`, `/mfa`, `/recovery-code`, `/access-denied`, `/session-expired` and `/account-locked`. These local previews sit outside dashboard search. Login links to recovery and the verification pages link to each other. Every secondary screen offers sign-in navigation. No submit grants access or redirects to a protected page. Follow the [architecture migration plan](ARCHITECTURE.md) for dedicated feature routes.

Run `npm run dev` and open [Overview](http://127.0.0.1:3000/dashboard). [Overview](DASHBOARD_OVERVIEW.md) has its own data preview. [Users](USER_MANAGEMENT.md) has a list and details. [Wardrobes](WARDROBE_MANAGEMENT.md) has a directory, garment details, taxonomy and review queue. All Operations and Administration destinations have dedicated previews. Only the three AI Services remain placeholders. Status changes affect synthetic memory only. There is no live session, external search or service connection.

## Route map

| Group          | Destination             | Development path                     |
| -------------- | ----------------------- | ------------------------------------ |
| Workspace      | Overview                | `/dashboard`                         |
| Workspace      | Users                   | `/dashboard/users`                   |
| Workspace      | Wardrobes               | `/dashboard/wardrobes`               |
| AI Services    | Clothing Recognition    | `/dashboard/ai/clothing-recognition` |
| AI Services    | Outfit Recommendations  | `/dashboard/ai/recommendations`      |
| AI Services    | Color and Style         | `/dashboard/ai/color-style`          |
| Operations     | Weather                 | `/dashboard/weather`                 |
| Operations     | Analytics and Reports   | `/dashboard/analytics`               |
| Operations     | Feedback and Complaints | `/dashboard/feedback`                |
| Operations     | Notifications           | `/dashboard/notifications`           |
| Administration | Admin Management        | `/dashboard/admins`                  |
| Administration | Security Center         | `/dashboard/security`                |
| Administration | Audit Logs              | `/dashboard/audit-logs`              |
| Administration | System Health           | `/dashboard/system`                  |
| Administration | Settings                | `/dashboard/settings`                |

## Configuration and rendering

`src/config/navigation.ts` defines the ordered groups, labels, canonical paths, descriptions and keywords. The same records drive routes, page titles, breadcrumbs, navigation, shortcuts and search. `module-icon.tsx` maps every typed path to a Lucide icon. New entries need a unique literal internal path, matching icon, reviewed search terms, tests and a corresponding documentation update. Keep search terms public.

The App Router group `(preview)` adds no URL segment. Its server layout wraps the dashboard in `DashboardShell`. The layout persists during client navigation. The explicit dashboard page owns the root. The required catch-all resolves only nested modules against exact configuration entries and excludes all dedicated routes. The mock-only audit detail route `/dashboard/audit-logs/[eventId]` accepts aud_001 through aud_024, keeps Audit Logs active and adds an Audit event breadcrumb. Search includes only the parent. Staff and security details open as dialogs within the list. The dedicated `/dashboard/users/[userId]` route accepts known synthetic IDs in mock mode only. Details keep Users active, add User details as the current breadcrumb and link back to Users. The directory uses only validated IDs to build paths. Individual users are absent from global module search. `generateStaticParams` enumerates those entries and `dynamicParams = false` rejects unlisted paths. A similar prefix never selects another module. The dashboard segment supplies loading feedback and a retry boundary that displays no exception details.

The server-rendered placeholder uses the selected record, related links and a local SVG garment drawing. Overview offers six shortcuts and Browse modules in both data modes. Date and scenario controls stay local and never alter navigation. The client shell controls the sidebar, breadcrumbs and header. Radix provides dialog, menu and tooltip behavior. Search filters only in-memory labels, group names and keywords. All query terms must match. Only a selected, allowlisted record can reach the router. No user-entered address is interpreted as a destination.

## Responsive behavior

- At 64rem and wider, the sidebar is 17rem expanded or 4.75rem collapsed. Its navigation scrolls separately. Collapse survives dashboard links and resets on reload. It writes nothing to browser storage.
- Below 64rem, use the menu button to open the drawer. It closes on navigation, Escape, outside dismissal, the close button or a transition to desktop. Below 40rem, the existing theme selector moves into the drawer. The header stays 4.5rem tall. Only nested pages show a wrapping trail inside main. See [navigation architecture](NAVIGATION_ARCHITECTURE.md).
- Check 320, 390, 768, 1024, 1280, 1440 and 1920 CSS pixels in light and dark. Use logical alignment and margins, visible focus, meaningful labels, wrapping text and touch-friendly targets. Test actual zoom, direction changes and assistive technology before release.
- The bell opens the Notifications preview without a count. The account menu is explicitly a development preview and links to Settings. It represents no signed-in user.

## Keyboard and accessibility

| Interaction                | Behavior                                                                    |
| -------------------------- | --------------------------------------------------------------------------- |
| First Tab, then Enter      | Skip the shell and focus main content                                       |
| Tab and Shift+Tab          | Traverse links and controls, including collapsed icons with tooltips        |
| Enter or Space on a button | Toggle the rail, open a dialog or activate the chosen control               |
| Ctrl+K or Cmd+K            | Open navigation search when another dialog or menu is not active            |
| Type, then Up or Down      | Filter matches and move the active option with wraparound                   |
| Enter in search            | Open the selected known path. Empty results cannot navigate.                |
| Escape                     | Close the active overlay and return focus to the trigger or shortcut origin |

The current link and breadcrumb use `aria-current="page"`. The search combobox retains input focus and identifies its active listbox option. A live status announces result counts and empty results. Keep stable focus targets, support reduced motion and verify that overlays contain focus without leaving the document inaccessible after dismissal.

## Security and transition

Only development recognizes the `.dev.tsx` route files. Only development with explicit server mock mode also recognizes `.mock.tsx`. The layout and page also require a development environment on the server. Production tests check direct HTTP 404 responses, additional nested paths, the showcase, manifests, client bundle markers and rejection of mock mode. These controls limit exposure during development. They do not authenticate anyone. Keep all development routes local.

Before enabling a real destination, agree on PROPOSED identity, session and authorization contracts. Implement server verification for each read, mutation, target object and session. Have the backend enforce permissions independently. Add tests for missing, expired and revoked sessions, denied roles and unauthorized objects. Only migrate individually reviewed routes after those checks pass. Never expose the entire preview tree by changing one environment flag. The component showcase remains development-only.

See [security](SECURITY.md) for nonce-based CSP work, [design guidelines](DESIGN_SYSTEM.md) for reusable controls and [screenshots](screenshots/phase-03/) for the seven captured states.

## Garment navigation

The [Wardrobes directory](http://127.0.0.1:3000/dashboard/wardrobes), [Taxonomy](http://127.0.0.1:3000/dashboard/wardrobes/taxonomy) and [Review queue](http://127.0.0.1:3000/dashboard/wardrobes/review) use local links under Workspace. The sidebar retains one Wardrobes destination. Breadcrumbs begin with Overview, Workspace and Wardrobes and append Taxonomy, Review queue or Garment details where applicable. Open [a known garment](http://127.0.0.1:3000/dashboard/wardrobes/items/gmt_8cad31fe) only in mock development. Individual records stay outside module search. Unknown paths remain 404. See [the route table](WARDROBE_MANAGEMENT.md).

## Operations

[Weather](http://127.0.0.1:3000/dashboard/weather), [Feedback and Complaints](http://127.0.0.1:3000/dashboard/feedback) and [Notifications](http://127.0.0.1:3000/dashboard/notifications) reuse the Operations group in the sidebar and search. First-column buttons open in-place details with no new history entry. Escape closes before submission. No nested routes or recipient links are registered.
