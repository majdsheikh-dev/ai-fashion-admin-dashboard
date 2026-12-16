# Reusable data tables

The client components in `src/components/data-table` consume a single typed page. TanStack Table 9 supplies row IDs, header and cell models and column visibility. The core model receives rows in provider order. No client filtering, sorting or pagination model is registered. Applying those again to a partial page would produce incorrect results. Rendering at most 50 sample rows needs no virtualization.

| Component                 | Contract                                                                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DataTable                 | Row and sort-field generics, stable row ID function, typed column definitions, label, sort state, callback, toolbar slot, optional state content and footer slot |
| DataTableColumnHeader     | Sortable fields use a button and the current header carries aria-sort. Other columns render a label.                                                             |
| DataTableColumnVisibility | Radix menu with checked items for hideable columns. Fixed columns stay visible. A hidden column may still determine the order.                                   |
| DataTableToolbar          | Controlled, labelled search input and slots for feature controls                                                                                                 |
| DataTableFilters          | Named group with clear action. TableSelect returns only a listed option.                                                                                         |
| DataTablePagination       | One-based page, size choices, total matches and bounded previous and next actions                                                                                |
| DataTableRowActions       | Named group for feature-owned links or controls, with no business rules                                                                                          |
| DataTableLoadingState     | Live feedback for a pending read                                                                                                                                 |
| DataTableEmptyState       | Different messages for no data and no matches. Offers reset for filtered results.                                                                                |
| DataTableErrorState       | Safe failure message and manual retry                                                                                                                            |

## Adding a consumer

1. Define strict request and response schemas, allowed sort fields, stable unique IDs, default order, null handling and tie-breaks in the feature. Keep column definitions and empty fallback arrays stable.
2. Own the input, debounce, predicates, page and sort in the feature. Key each read by scope and every parameter. Forward AbortSignal and validate the returned page before rendering it. Reset page when selection changes. Preserve keyboard access during loading, provide retry and announce the total.
3. Pass column descriptors with id, label and cell renderer. Include sortBy only for allowed fields. Keep essential identity and action columns fixed. Use hidden for optional metadata. Hiding columns provides no access control. Minimize the payload before it reaches the browser.
4. Compose the toolbar, visibility slot, state and pagination around the same table instance. Use local semantic tokens and controls. Keep the table in a labelled, keyboard-focusable horizontal scroll region. Provide a narrow-screen link to the full record. Check focus, sort announcements, motion, contrast and document width in both themes.

[Users](USER_MANAGEMENT.md) is the first consumer. Future approved services should filter within authorized scope, apply a deterministic sort and return one page and scoped counts. Validate parameters independently on the server. Review cursor pagination for frequently changing large sets and measure performance before introducing a virtualized renderer.

## Directory and queue behavior

Users, Wardrobes and the review queue use the same components. A ResizeObserver compares the region with its content and shows a horizontal scroll cue when more columns are available. The first column links to the record independently of the trailing action. The region owns horizontal overflow. At compact widths, expand Filters to choose garment attributes. Applied filters can also be cleared with the panel closed.

The feature boundary retains applied filters, sort, page and size while visiting a detail. Each view retains its own draft input and column menu while mounted. A mutation can empty the last page, so the feature requests the last available page. The shared table never fabricates rows or reads a provider.
