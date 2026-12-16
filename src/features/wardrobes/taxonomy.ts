import {
  catalog,
  taxonomyRequest,
  reviewRequest,
  sameMetadata,
  type Details,
  type Catalog,
  type Kind,
  type Metadata,
  type TaxonomyRequest,
  type ReviewRequest,
} from "./contracts.ts";
import { WardrobeError } from "./provider.ts";

export function normalizeLabel(value: string) {
  return value.normalize("NFKC").trim().replace(/ +/g, " ").toLowerCase();
}
export function findEntry(data: Catalog, id: string) {
  const item = data.entries.find((e) => e.id === id);
  if (!item) throw new WardrobeError("invalid");
  return item;
}
export function validateCatalog(input: unknown): Catalog {
  const data = catalog.parse(input);
  const names = new Set<string>();
  const ids = new Set<string>();
  for (const e of data.entries) {
    if (ids.has(e.id)) throw new WardrobeError("invalid");
    ids.add(e.id);
    const key = JSON.stringify([e.kind, e.parent, normalizeLabel(e.label)]);
    if (names.has(key)) throw new WardrobeError("duplicate");
    names.add(key);
    if (e.parent) {
      const parent = findEntry(data, e.parent);
      // Exactly two levels. Self-edges, longer chains and all cycles fail here.
      if (parent.parent || parent.kind !== "category" || !parent.active)
        throw new WardrobeError("invalid");
    }
  }
  for (const id of data.referenced)
    if (!findEntry(data, id).active) throw new WardrobeError("invalid");
  return data;
}
export function validateReference(
  data: Catalog,
  id: string,
  kind: Kind,
  parent: string | null = null,
) {
  const e = findEntry(data, id);
  if (!e.active || e.kind !== kind || e.parent !== parent) throw new WardrobeError("invalid");
}
export function validateMetadata(data: Catalog, m: Metadata) {
  if (m.category) validateReference(data, m.category, "category");
  if (m.subcategory) validateReference(data, m.subcategory, "category", m.category);
  for (const id of m.colors) validateReference(data, id, "color");
  for (const id of m.seasons) validateReference(data, id, "season");
  for (const id of m.styles) validateReference(data, id, "style");
  for (const id of m.occasions) validateReference(data, id, "occasion");
}
export function inUse(data: Catalog, id: string) {
  return data.referenced.includes(id) || data.entries.some((e) => e.parent === id);
}
export function applyTaxonomy(data: Catalog, input: TaxonomyRequest, newId: string) {
  const request = taxonomyRequest.parse(input);
  if (data.version !== request.version) throw new WardrobeError("conflict");
  const next = structuredClone(data);
  if (request.action === "create") {
    const { kind, parent, label, hex } = request;
    const order =
      Math.max(0, ...next.entries.filter((e) => e.kind === kind).map((e) => e.order)) + 1;
    next.entries.push({ id: newId, kind, parent, label, hex, active: true, order });
  } else {
    const entry = findEntry(next, request.id);
    if (request.action === "rename") {
      if (!entry.active || entry.label === request.label) throw new WardrobeError("invalid");
      entry.label = request.label;
    } else {
      const archive = request.action === "archive";
      if (entry.active !== archive) throw new WardrobeError("invalid");
      if (archive && inUse(data, entry.id)) throw new WardrobeError("referenced");
      entry.active = !archive;
    }
  }
  next.version++;
  return validateCatalog(next);
}
export function reviewTarget(record: Details, data: Catalog, input: ReviewRequest) {
  const request = reviewRequest.parse(input);
  if (record.version !== request.version || data.version !== request.catalogVersion)
    throw new WardrobeError("conflict");
  if (
    record.id !== request.id ||
    (request.action === "return") !== (record.status !== "pending")
  )
    throw new WardrobeError("invalid");
  const current = request.action === "correct" ? request.metadata : record.current;
  if (request.action === "correct" && sameMetadata(current, record.current))
    throw new WardrobeError("invalid");
  if (request.action !== "return" && (!current.category || !current.colors.length))
    throw new WardrobeError("invalid");
  validateMetadata(data, current);
  return {
    current,
    status:
      request.action === "confirm"
        ? "confirmed"
        : request.action === "correct"
          ? "corrected"
          : "pending",
  } as const;
}
