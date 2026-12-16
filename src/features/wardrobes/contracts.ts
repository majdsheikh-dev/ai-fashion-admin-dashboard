import { z } from "zod";

// PROPOSED DTOs. No service or model contract is approved.
export const garmentId = z.string().regex(/^gmt_[a-z0-9]{8}$/);
export const entryId = z.string().regex(/^tax_[a-z0-9]{2,20}$/);
export const kind = z.enum(["category", "color", "season", "occasion", "style"]);
export const label = z
  .string()
  .trim()
  .min(2)
  .max(40)
  .regex(/^[\p{L}\p{N}][\p{L}\p{N} &'-]*$/u);
export const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const positive = z.int().positive();
const count = z.int().nonnegative();
const timestamp = z.iso.datetime();
const termFields = z.strictObject({
  kind,
  label,
  parent: entryId.nullable(),
  hex: hex.nullable(),
});
export const entry = termFields
  .extend({ id: entryId, active: z.boolean(), order: count.max(9999) })
  .refine((e) => (!e.hex || e.kind === "color") && (!e.parent || e.kind === "category"));
const ids = (max: number) =>
  z
    .array(entryId)
    .max(max)
    .refine((xs) => new Set(xs).size === xs.length);
export const catalog = z.strictObject({
  version: positive,
  entries: z.array(entry).max(500),
  referenced: ids(500),
});
export const metadata = z
  .strictObject({
    category: entryId.nullable(),
    subcategory: entryId.nullable(),
    colors: ids(4),
    seasons: ids(4),
    occasions: ids(6),
    styles: ids(6),
  })
  .refine((m) => !m.subcategory || !!m.category);
export const status = z.enum(["pending", "confirmed", "corrected"]);
export const source = z.enum(["model", "manual", "unknown"]);
export const reasons = z.enum([
  "Missing category",
  "Unknown color",
  "Low confidence",
  "Conflicting tags",
  "Reported issue",
]);
const prediction = z.strictObject({
  category: label.nullable(),
  subcategory: label.nullable(),
  colors: z.array(label).max(4),
  seasons: z.array(label).max(4),
  occasions: z.array(label).max(6),
  styles: z.array(label).max(6),
});
export const garmentSummary = z
  .strictObject({
    id: garmentId,
    name: label,
    current: metadata,
    source,
    status,
    reason: reasons,
    prediction: prediction.nullable(),
    confidence: z.number().min(0).max(1).nullable(),
    createdAt: timestamp,
    updatedAt: timestamp,
  })
  .refine(
    (row) =>
      Date.parse(row.createdAt) <= Date.parse(row.updatedAt) &&
      (row.source === "model"
        ? row.prediction !== null
        : row.prediction === null && row.confidence === null) &&
      (row.status === "pending" || (!!row.current.category && !!row.current.colors.length)),
  );
export const garmentDetails = garmentSummary
  .safeExtend({ version: positive, reviewed: metadata.nullable() })
  .refine((row) =>
    row.reviewed === null ? row.status === "pending" : sameMetadata(row.reviewed, row.current),
  );
export const summary = z
  .strictObject({ total: count, classified: count, pending: count, asOf: timestamp })
  .refine((s) => s.pending <= s.total && s.classified <= s.total);
export const searchTerm = z
  .string()
  .trim()
  .max(64)
  .regex(/^[\p{L}\p{N} _'-]*$/u);
const termFilter = z.union([entryId, z.literal("all"), z.literal("unknown")]);
export const filters = z.strictObject({
  search: searchTerm,
  category: termFilter,
  color: termFilter,
  season: termFilter,
  occasion: termFilter,
  source: z.union([source, z.literal("all")]),
  status: z.union([status, z.literal("all")]),
  days: z.enum(["all", "7", "30", "90"]),
});
const pagination = z.strictObject({
  page: positive.max(1000000),
  pageSize: z.literal([10, 20, 50]),
});
export const listRequest = pagination.extend({
  filters,
  sort: z.strictObject({
    field: z.enum(["name", "createdAt", "updatedAt", "status", "source", "confidence"]),
    direction: z.enum(["asc", "desc"]),
  }),
});
export const garmentPage = pagination
  .extend({ total: count, population: count, rows: z.array(garmentSummary).max(50) })
  .refine(
    (p) =>
      p.total <= p.population &&
      p.rows.length ===
        Math.min(p.pageSize, Math.max(0, p.total - (p.page - 1) * p.pageSize)) &&
      new Set(p.rows.map((r) => r.id)).size === p.rows.length,
  );
const reason = z
  .string()
  .trim()
  .min(3)
  .max(120)
  .regex(/^[^\p{C}]+$/u);
const target = z.strictObject({
  id: garmentId,
  version: positive,
  catalogVersion: positive,
  reason,
});
export const reviewRequest = z.discriminatedUnion("action", [
  target.extend({ action: z.literal("confirm") }),
  target.extend({ action: z.literal("return") }),
  target.extend({ action: z.literal("correct"), metadata }),
]);
const existing = z.strictObject({ version: positive, id: entryId });
export const taxonomyRequest = z.discriminatedUnion("action", [
  termFields.extend({ action: z.literal("create"), version: positive }),
  existing.extend({ action: z.literal("rename"), label }),
  existing.extend({ action: z.literal("archive") }),
  existing.extend({ action: z.literal("restore") }),
]);
export const reviewResult = z.strictObject({ updated: garmentDetails });
export const taxonomyResult = z.strictObject({ updated: catalog });
export const errorCategory = z.enum([
  "conflict",
  "invalid",
  "unavailable",
  "missing",
  "cancelled",
  "denied",
  "duplicate",
  "referenced",
]);
export type Entry = z.infer<typeof entry>;
export type Kind = Entry["kind"];
export type Catalog = z.infer<typeof catalog>;
export type Metadata = z.infer<typeof metadata>;
export type Garment = z.infer<typeof garmentSummary>;
export type Details = z.infer<typeof garmentDetails>;
export type ListRequest = z.infer<typeof listRequest>;
export type ReviewRequest = z.infer<typeof reviewRequest>;
export type TaxonomyRequest = z.infer<typeof taxonomyRequest>;
export type Collection = "directory" | "review";
export function sameMetadata(a: Metadata, b: Metadata) {
  return (
    a.category === b.category &&
    a.subcategory === b.subcategory &&
    (["colors", "seasons", "occasions", "styles"] as const).every(
      (k) => a[k].length === b[k].length && a[k].every((v, i) => v === b[k][i]),
    )
  );
}
export const initialRequest: ListRequest = {
  page: 1,
  pageSize: 10,
  sort: { field: "createdAt", direction: "desc" },
  filters: {
    search: "",
    category: "all",
    color: "all",
    season: "all",
    occasion: "all",
    source: "all",
    status: "all",
    days: "all",
  },
};
