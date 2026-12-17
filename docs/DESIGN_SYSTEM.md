# AI Fashion Assistant design system

## Preview

Run `npm ci` once, then `npm run dev`. Open [the showcase](http://127.0.0.1:3000/design-system) and select Components, Typography, Feedback or Cards & states. Copy a palette value by pressing its swatch. Try keyboard selection, reset, toast dismissal, cancel and retry. Entries and actions are synthetic and transient. Only the theme preference persists. The server denies this route in a production build.

[Desktop dark](screenshots/desktop-dark.png) · [Desktop light](screenshots/desktop-light.png) · [Mobile dark](screenshots/mobile-dark.png) · [Mobile light](screenshots/mobile-light.png)

## Visual identity

A violet hanger mark and a decorative ribbon of fine SVG threads refer to garment construction. Reserve the ribbon for the showcase. Operational screens should prioritize readable labels, aligned values and clear actions. Use restrained borders, solid panels and shallow shadows. Keep illustrations decorative and local. Use Lucide icons with a text label or an accessible name.

## Tokens and contrast

`src/app/globals.css` is the source of truth. Light values live on `:root`, dark overrides on `.dark`. Tailwind v4 exposes these through `@theme inline`. Pair `bg-card` with `text-card-foreground`, `bg-primary` with `text-primary-foreground`, and so on. Never copy a palette hex into a reusable component.

| Semantic role          | Light             | Dark              |
| ---------------------- | ----------------- | ----------------- |
| Background             | #F6F7FB           | #0B101B           |
| Foreground             | #141B2E           | #F8FAFC           |
| Surface / card         | #FFFFFF           | #161F30           |
| Popover                | #FFFFFF           | #1B263B           |
| Brand swatch           | #7948ED           | #8B5CF6           |
| Primary button / text  | #6D3DD9 / #FFFFFF | #7C4CE4 / #FFFFFF |
| Secondary / text       | #ECE6FF / #5423B6 | #352957 / #DCCDFF |
| Muted / text           | #EDF0F6 / #56637A | #283449 / #A7B3C9 |
| Accent / text          | #F0EBFF / #6734CB | #2B2549 / #BDA5FF |
| Border / input outline | #DFE3ED / #848FA3 | #2B364B / #687994 |
| Field                  | #FBFCFE           | #101827           |
| Focus ring             | #6635D1           | #BDA5FF           |
| Destructive button     | #BE2445           | #C62847           |
| Success                | #08734F           | #34D399           |
| Warning                | #904900           | #FFBF54           |
| Danger                 | #BB2341           | #FF8296           |
| Information            | #1C5FB7           | #7CB7FF           |

The proposed violet #8B5CF6 gives about 4.23 to 1 against white. Keep it as a dark-theme swatch. The adjusted filled buttons achieve about 5.24 to 1 in dark and 6.33 to 1 in light with white text. Input outlines contrast with their fields. Pale decorative dividers are unsuitable as control outlines.

The six `chart-*` colors provide the showcase palette, ordered by brand, success, warning, danger, information and neutral. These saturated fills have separate readable text tokens. Overview combines direct labels, order, line patterns and numerical tables. The desktop sidebar and mobile drawer share the sidebar surface, foreground, accent and border aliases.

## Type, spacing and motion

- Use the local Segoe UI, Helvetica Neue, Arial and sans-serif stack. Monospace values use Cascadia Mono, Consolas or the system monospace font.
- Use one page title (28–32 px), section headings (17 px), body text (16 px), labels (14 px) and secondary captions (12 px). Use tabular numbers for metrics. Preserve zoom by sizing text in rem.
- The spacing unit is 4 px at default settings. Use 8–12 px inside control groups, 16–20 px between related elements and 20–24 px inside cards. Stack columns before controls become cramped.
- The base radius is 10 px with 6, 8 and 14 px variants. The card shadow denotes a surface. Reserve the stronger popover elevation for transient layers.
- Use 140 ms for control transitions and 220 ms for entry. Respect reduced motion. Never make an animation the only loading indicator.

## Components and use

Use imports from `@/components/ui` submodules for local shadcn/ui primitives. Follow the [shadcn theme convention](https://ui.shadcn.com/docs/theming). Radix is the shared source of interactive behavior. Use `cn` from `@/lib/utils` for merging class overrides. Review generated additions and adapt them to these modules.

| Source module              | Exports and usage                                                                                                                                                                                                                                                      |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ui/button                  | Button supports default, secondary, outline, ghost, destructive and link variants with sm, default, lg and icon sizes. IconButton requires a label. Use a native button for actions and an anchor with a trusted destination for navigation.                           |
| ui/fields                  | Label, Input, Textarea, Checkbox, Switch and Select. Use unique IDs, persistent labels and linked error descriptions. Pass typed options and a placeholder to Select.                                                                                                  |
| ui/card                    | Card, CardHeader and CardContent group related controls. Keep the heading hierarchy explicit.                                                                                                                                                                          |
| ui/feedback                | Badge, Separator, Alert, Skeleton and Spinner. Use Alert for feedback and pair a spinner with a status message.                                                                                                                                                        |
| ui/navigation              | Avatar provides a labelled initials fallback. TooltipProvider and Tooltip supply optional hints. DropdownMenu and DropdownMenuItem expose secondary actions. Tabs, TabsList, TabsTrigger and TabsContent need stable, space-free IDs independent of translated labels. |
| ui/dialog                  | Dialog and AlertDialog require an accessible title, description and trigger. Keep destructive decisions explicit.                                                                                                                                                      |
| ui/toast                   | Wrap interactive sections in ToastProvider and invoke useToast for transient announcements. Persistent errors need inline text too.                                                                                                                                    |
| shared/headers             | PageHeader and SectionHeader provide page and section hierarchy with optional actions.                                                                                                                                                                                 |
| shared/indicators          | StatusBadge combines a dot with a written status. MetricCard takes label and value props, plus optional icon and description. Supply validated or synthetic values from the caller.                                                                                    |
| shared/states              | LoadingState, EmptyState and ErrorState communicate the state with text. Offer a meaningful recovery action where possible.                                                                                                                                            |
| shared/confirmation-dialog | ConfirmationDialog accepts a trigger, title, explanation, confirm label and callback. It only records user intent. The server must authorize actual mutations.                                                                                                         |
| shared/theme-selector      | ThemeSelector exposes light, dark and system radio options. Place within the root theme provider.                                                                                                                                                                      |

## Dashboard layout

Follow the [navigation guide](NAVIGATION.md) for breakpoints, keyboard controls and route semantics. Keep the module heading and planned status visible. Use the local garment illustration as decoration, with no accessible name. Fit quick links into one to three columns and let long labels wrap. On small screens the drawer contains 44px tall links and scrolls independently of its header and footer.

Use Radix Dialog for the drawer and search, Tooltip for collapsed links and DropdownMenu for the preview account. Keep accessible names independent of hover state. Keyboard shortcuts restore focus to the initiating element on dismissal. The existing Select isolates background controls while open and restores their prior availability on close. Do not copy that workaround into the shell.

## Overview charts

Use the [Overview guide](DASHBOARD_OVERVIEW.md) for semantics. MetricCard accepts a React description for signed badges and a class override for compact spacing. Use labelled controls, independent snapshot captions and a prominent synthetic notice. Recharts containers resize with the layout. Provide a visible heading, UTC dates and units, a non-color cue, pointer tooltip and keyboard-operable View data disclosure. Keep count axes zero-based, animations off and tables locally scrollable. Test charts in both themes and with the sidebar expanded and collapsed.

## Themes and localization

The root next-themes provider defaults to the OS preference. It applies the document class before hydration. Native radio buttons reflect the saved selection after hydration. Each selector has an independent radio group. The public home page, showcase and dashboard share the non-sensitive `fashion-theme` storage key. Reduced motion disables transitions entirely to avoid stale text colors when switching themes in WebKit. See [security](SECURITY.md) for nonce requirements.

English is the initial language. Prefer start/end alignment, logical spacing, flexible text containers and direction-aware motion. Keep localized labels separate from stable identifiers. Before RTL release set document language and direction, propagate direction into Radix portals, translate accessible names and test keyboard order, long messages and icon direction.

## Review checklist for future pages

1. Compose from shared modules. Keep requests, permissions and fixtures outside presentation components. Avoid invented production data and untrusted markup.
2. Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Aim for at least 4.5 to 1 for normal text and 3 to 1 for large text and meaningful control boundaries. Provide targets at least 24 by 24 CSS pixels or adequate spacing. Keep focus visible and unobscured. Communicate status in words.
3. Exercise keyboard and screen-reader navigation, dialog focus containment and return, reduced motion, zoom, validation and all data states. Confirm success and failure announcements. Verify both themes at 320, 390, 768, 1024, 1280 and 1440 px. Include 1920 px for the dashboard. Repeat key workflows on physical mobile devices and in Safari.
4. Run `npm run test:browser` with the development server and Chrome. Inspect the regenerated captures. Playwright and axe cover selected rendered states. Manual assistive-technology testing and independent review remain necessary.
5. Check the production build and denial tests before review. No feature or protected route should import showcase fixtures.

## Operational tables

[Data tables](DATA_TABLE.md) reuse the card, buttons, labelled inputs, badges, shared states and Radix menu. Keep the primary identity and status first and offer a named details link on narrow screens. Contain horizontal scrolling within the table. Use initials instead of photographs. Preserve visible focus, aria-sort and live status updates. Confirmation uses a Radix alert dialog with Cancel focused first, a bounded reason and explicit pending and error feedback. Check list and details at 320, 390, 768, 1024, 1280, 1440 and 1920 px in both themes. Axe checks complement keyboard, screen reader and zoom review.

## Wardrobe previews

Use the compact synthetic notice, local links, metric cards and [shared tables](DATA_TABLE.md) inside DashboardShell. At narrow widths the refresh icon keeps its accessible name, filters can expand and the first garment name opens details. Color values are optional decoration beside text. Status badges always include the decision. Generic Lucide icons contain no uploaded data. Details separate original suggestions and current metadata. Dialogs use Radix focus management, bounded scrolling, explicit confirmation, inline validation and live saving, success or failure text. Test 320, 390, 768, 1024, 1280, 1440 and 1920 pixels across both themes. See [actual examples](screenshots/phase-07/).

## Administration previews

Keep the phase banner, page heading and Refresh consistent across routes. Use compact metric grids, semantic text badges and provider-paged tables with local horizontal scrolling. The read-only permission matrix can narrow to one role. Trend charts have UTC tables and no motion. Distribution bars include grouped counts and optional wardrobe shares. Light-mode helper text and badge tones use slightly darker semantic tokens scoped to these previews. Reserve destructive buttons for suspension and its confirmation. The banner follows the navigation group. The failure scenario reads Recovered after a successful retry. Keep disconnected configuration separate from historical examples. The Radix dialog shares viewport tracking with Operations and uses a wrapping sticky footer. Retain the shell theme provider and reduced-motion behavior.

## Dashboard hierarchy

Keep global actions in a single 4.5rem header. Show one module heading in main and reserve breadcrumb navigation for nested destinations. Use the existing loading, muted surface and focus tokens for pending transitions. Keep daily chart values accessible independently of the visual plot.
