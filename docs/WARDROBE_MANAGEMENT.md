# Wardrobe Management

The preview helps an operator locate a garment, inspect missing attributes, review a suggestion and see the resulting change. It exposes no private content. All names, times and model-like outputs are fictional.

## Development only

| Local URL                                                                       | Default disabled mode | Explicit mock mode                     |
| ------------------------------------------------------------------------------- | --------------------- | -------------------------------------- |
| [Directory](http://127.0.0.1:3000/dashboard/wardrobes)                          | Setup notice          | Summary and paged search               |
| [Garment details](http://127.0.0.1:3000/dashboard/wardrobes/items/gmt_8cad31fe) | 404                   | Known sample only                      |
| [Taxonomy](http://127.0.0.1:3000/dashboard/wardrobes/taxonomy)                  | Setup notice          | Manage labels                          |
| [Review queue](http://127.0.0.1:3000/dashboard/wardrobes/review)                | Setup notice          | Pending first, all decisions available |

Use [the shared development setting](DASHBOARD_OVERVIEW.md#enable-the-local-preview). Production excludes all four pages and rejects mock mode. The server selects the mode. URL parameters cannot start a provider. The local scenario selector appears only in mock mode.

## Read the sample

The Normal directory contains 48 garments. Classified counts records with an assigned top-level category (43 initially). Pending counts records awaiting review (29 initially). These sets overlap. Filtering and paging affect the table only. The sample has no owner or wardrobe links, so it cannot estimate represented wardrobes or reconcile with Overview or Users. The independent snapshot starts at 00:00 UTC on December 1, 2026. A successful garment decision advances the synthetic clock one minute. Refresh reads the current sample again.

- Search matches literal label or opaque ID substrings without regard to case. A 300 ms debounce applies valid input up to 64 characters. Letters, digits, spaces, underscores, apostrophes and hyphens are accepted. Invalid input keeps the previous applied value visible in the results.
- Choose a category, any matching color, season or occasion, source, status and creation window. Filters combine with AND. Unknown matches a missing value. The last 7, 30 or 90 days start at UTC midnight, inclusive, before the fixed sample cutoff. All fixture creation times precede that cutoff.
- Sort by name, creation, update, status, source or confidence in either direction. Default is newest creation. Missing confidence sorts last. Ties use ascending ID. Page numbers start at 1 and end at 1,000,000. Sizes are 10, 20 and 50. Changing sort, filters or size resets the page. Clear filters keeps sort and size.
- Open a name in the first column or use Details. The detail page shows provenance, timestamps, version, original suggestion where available and current metadata. Use [review actions](CLASSIFICATION_REVIEW.md) or go back to the directory. Each list retains its applied request, including the current page. Column choices and incomplete form text belong to the view.
- A zero sample and a filtered miss have separate presentations. Missing fields are valid. A provider failure can be retried. Missing detail on a known route is a read error. An invalid or unknown URL is rejected before that read.

## Lifecycle and failure exercises

The server layout mounts a boundary for mock development. In Wardrobes, the scenario owns one provider and QueryClient. Navigating among its four routes keeps the sample. Changing scenario, leaving Wardrobes or reloading resets edits and request state. Tabs have independent state. No storage, telemetry, upload or request to an external service is involved.

| Scenario           | Exercise                                                                             |
| ------------------ | ------------------------------------------------------------------------------------ |
| Normal             | Filter on Harbor or try an unmatched label                                           |
| Slow loading       | Five seconds per cancellable read, including the initial catalog                     |
| Empty dataset      | Both lists have zero records                                                         |
| Failure then retry | First catalog read fails. Try again recovers.                                        |
| Missing detail     | Open a known ID to exercise unavailable metadata                                     |
| Partial metadata   | Inspect the first record without category or color                                   |
| Failed correction  | First valid correction fails. Retry explicitly.                                      |
| Version conflict   | First valid review write fails without changing the saved record. Close and refresh. |

## Boundaries and verification

The feature's [contracts](../src/features/wardrobes/contracts.ts), [provider interface](../src/features/wardrobes/provider.ts), domain validation, query options and mutation options are separate from [synthetic data](../src/mocks/wardrobes/fixtures.ts). The directory and review queue share the same [table](DATA_TABLE.md). See the [PROPOSED DTOs](API_INTEGRATION.md#proposed-wardrobe-operations), [taxonomy rules](FASHION_TAXONOMY.md), [cache lifecycle](DATA_ARCHITECTURE.md) and [image restrictions](SECURITY.md).

Run `npm test` and `npm run test:browser -- tests/wardrobes.spec.ts --workers=1 --output=test-results/wardrobe-check` with a fresh output directory per run. In the test terminal set `TEST_OVERVIEW=mock` only for a mock server. Use `CAPTURE_WARDROBES=1` only for deliberate Chrome captures with synthetic data. Run both modes for [all 18 images](screenshots/phase-07/). See [Phase 07](PHASE_07_REPORT.md) for engine configuration and limitations.
