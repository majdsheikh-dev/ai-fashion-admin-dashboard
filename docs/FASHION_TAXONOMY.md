# Fashion taxonomy

## Provisional vocabulary

The local catalog is a proposal for coordination with mobile, backend and AI owners. It makes no claim about model class coverage. One category describes the garment type. A child refines that type. Sporty is a style and Training is an occasion so that, for example, training shoes remain Shoes. Other means a known type outside the vocabulary. Null means no assignment.

| Category            | Example child |
| ------------------- | ------------- |
| Tops                | Shirts        |
| Outerwear           | Coats         |
| Bottoms             | Trousers      |
| Dresses & one-piece | Jumpsuits     |
| Shoes               | Sneakers      |
| Accessories         | Scarves       |
| Other               | None          |

Color, season, occasion and style are independent vocabularies. The first of up to four distinct colors is primary. Additional colors are secondary. Hex values are optional six-digit RGB strings prefixed by #. Display the label even if a swatch is present. Allow up to four seasons, six occasions and six styles. Empty sets indicate no recorded labels. No default color or season is inferred.

## Integrity rules in the preview

- The [catalog](../src/features/wardrobes/taxonomy.ts) allows up to 500 entries with immutable IDs matching `^tax_[a-z0-9]{2,20}$`, kind, display label, optional parent and hex, active flag and order from 0 to 9999. New entries append within kind. Order and parent cannot be edited.
- Display labels are trimmed to 2–40 characters, starting with a Unicode letter or digit. Further letters, digits, spaces, ampersands, apostrophes and hyphens are allowed. Normalize with NFKC, trimming, space collapse and lowercase for duplicate comparison within kind and parent. Archived names stay reserved.
- Only a category can have a parent. It must reference an active root category. No self-reference, cycles, deeper levels or cross-kind links are valid. A garment child must belong to its selected root.
- A confirmed rename updates the active display label for the same ID. Archive is blocked for references in current garment metadata or any child, even an archived child. Restore reactivates the original ID. An archived filter choice is cleared from the retained requests. There is no permanent delete, cascading rewrite or automatic reassignment.
- Original predictions preserve their historical text. Reviewed metadata uses catalog IDs. Catalog operations require the current version and validate the resulting whole catalog before publication. Changes reset with the [scenario](WARDROBE_MANAGEMENT.md).

## PROPOSED mapping process

The backend should maintain one versioned registry. Mobile and administration consume localized labels for canonical IDs. A reviewed mapping table should key model tokens by model version and mobile aliases by app vocabulary version. For example, a mobile label for a shirt and a versioned classifier token could map to one Shirts child ID. Administration would display its label under Tops. This example implies no supported token or production ID.

Require explicit review of unknown tokens, ambiguous splits, merges, retired IDs, translations and backfills. Preserve raw prediction provenance separately. Keep unresolved output unclassified and route it for review. A display rename must never alter model mappings. Require mobile and AI approval of hierarchy, locales, cardinalities, compatibility policy and migrations before enabling synchronization.
