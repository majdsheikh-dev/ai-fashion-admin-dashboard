import {
  type Entry,
  type Kind,
  type Metadata,
  type Details,
} from "../../features/wardrobes/contracts.ts";
import { validateCatalog, findEntry } from "../../features/wardrobes/taxonomy.ts";
export const cutoff = Date.parse("2026-12-01T00:00:00Z");
export const day = 86400000;
export const garmentIds = Array.from(
  { length: 48 },
  (_, i) =>
    "gmt_" + ((0x8cad31fe + Math.imul(i, 0x9e3779b1)) >>> 0).toString(16).padStart(8, "0"),
);
const shapes = [
  ["tops", "Tops", "shirt", "Shirts", "Oxford shirt"],
  ["outer", "Outerwear", "coat", "Coats", "Wrap coat"],
  ["bottoms", "Bottoms", "pants", "Trousers", "Pleated trousers"],
  ["dresses", "Dresses & one-piece", "jumpsuit", "Jumpsuits", "Linen jumpsuit"],
  ["shoes", "Shoes", "sneaker", "Sneakers", "Court sneakers"],
  ["accessories", "Accessories", "scarf", "Scarves", "Silk scarf"],
] as const;
const colors = [
  ["blue", "Ocean blue", "#3966A8"],
  ["sand", "Sand", "#CCAB82"],
  ["green", "Sage", "#88A58B"],
  ["red", "Berry", "#A83F58"],
  ["black", "Midnight", "#25283C"],
  ["white", "Ivory", "#F3EDD7"],
  ["lilac", "Lilac", "#AD98DA"],
] as const;
const terms = {
  season: ["Spring", "Summer", "Autumn", "Winter"],
  occasion: ["Everyday", "Work", "Formal", "Training"],
  style: ["Minimal", "Sporty", "Classic", "Relaxed"],
} as const;
function at<T>(values: readonly T[], i: number): T {
  const value = values[i % values.length];
  if (value === undefined) throw new Error("Missing sample");
  return value;
}
function createCatalog() {
  const entries: Entry[] = [];
  function add(
    kind: Kind,
    id: string,
    label: string,
    parent: string | null = null,
    hex: string | null = null,
  ) {
    entries.push({
      kind,
      id: "tax_" + id,
      label,
      parent,
      hex,
      active: true,
      order: entries.length + 1,
    });
  }
  for (const [id, title, sub, child] of shapes) {
    add("category", id, title);
    add("category", sub, child, "tax_" + id);
  }
  for (const [id, title, hex] of colors) add("color", id, title, null, hex);
  for (const kind of ["season", "occasion", "style"] as const)
    for (const term of terms[kind]) add(kind, term.toLowerCase(), term);
  add("category", "other", "Other");
  return validateCatalog({ entries, version: 1, referenced: [] });
}
export function createWardrobeFixture(partial = false) {
  const taxonomy = createCatalog();
  const names = ["Harbor", "Juniper", "Vista", "Arc", "Meadow", "Orbit", "Dune", "Cove"];
  const rows = garmentIds.map((id, i): Details => {
    const [category, , child, , shape] = at(shapes, i);
    const missing = i % 11 === 3 || (partial && i === 0);
    const model = i % 9 !== 4 && i % 13 !== 6;
    const unknownColor = i % 10 === 5 || (partial && i === 0);
    const source = model ? "model" : i % 9 === 4 ? "manual" : "unknown";
    const confidence = model && !missing ? (i % 4 === 0 ? 0.57 : 0.72 + (i % 8) * 0.03) : null;
    const term = (k: keyof typeof terms, offset = 0) =>
      "tax_" + at(terms[k], i + offset).toLowerCase();
    const color = (offset: number) => "tax_" + at(colors, i + offset)[0];
    const original: Metadata = {
      category: missing ? null : "tax_" + category,
      subcategory: missing || i % 5 === 1 ? null : "tax_" + child,
      colors: unknownColor ? [] : i % 3 === 0 ? [color(0), color(1)] : [color(0)],
      seasons: missing ? [] : [term("season"), term("season", 1)],
      occasions: i % 3 === 0 ? [term("occasion"), term("occasion", 1)] : [term("occasion")],
      styles: missing ? [] : [term("style", 1)],
    };
    const label = (key: string) => findEntry(taxonomy, key).label;
    const prediction = model
      ? {
          category: original.category ? label(original.category) : null,
          subcategory: original.subcategory ? label(original.subcategory) : null,
          colors: original.colors.map(label),
          seasons: original.seasons.map(label),
          occasions: original.occasions.map(label),
          styles: original.styles.map(label),
        }
      : null;
    const status =
      missing || unknownColor || i % 4 < 2
        ? "pending"
        : i % 4 === 2
          ? "corrected"
          : "confirmed";
    const current = status === "corrected" ? { ...original, colors: [color(2)] } : original;
    const created = cutoff - (1 + i * 3) * day;
    return {
      id,
      name: at(names, Math.floor(i / shapes.length)) + " " + shape,
      source,
      confidence,
      prediction,
      status,
      current,
      reviewed: status === "pending" ? null : current,
      version: status === "pending" ? 1 : 2,
      reason: missing
        ? "Missing category"
        : unknownColor
          ? "Unknown color"
          : confidence !== null && confidence < 0.6
            ? "Low confidence"
            : i % 2 === 0
              ? "Conflicting tags"
              : "Reported issue",
      createdAt: new Date(created).toISOString(),
      updatedAt: new Date(created + 3600000).toISOString(),
    };
  });
  return { taxonomy, rows };
}
