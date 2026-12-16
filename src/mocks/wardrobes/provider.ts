import {
  garmentId,
  garmentDetails,
  listRequest,
  reviewRequest,
  taxonomyRequest,
  type Details,
  type ListRequest,
  type Metadata,
} from "../../features/wardrobes/contracts.ts";
import { WardrobeError, type WardrobeProvider } from "../../features/wardrobes/provider.ts";
import {
  applyTaxonomy,
  reviewTarget,
  validateMetadata,
  validateReference,
} from "../../features/wardrobes/taxonomy.ts";
import { createWardrobeFixture, cutoff, day } from "./fixtures.ts";
export { garmentIds } from "./fixtures.ts";
export const scenarios = {
  normal: "Normal",
  slow: "Slow loading",
  empty: "Empty dataset",
  failure: "Failure then retry",
  missing: "Missing detail",
  partial: "Partial metadata",
  mutation: "Failed correction",
  conflict: "Version conflict",
};
export type Scenario = keyof typeof scenarios;
function guard() {
  if (process.env.NODE_ENV !== "development" && process.env.NODE_ENV !== "test")
    throw new Error("Wardrobe preview unavailable");
}
function delay(ms: number, signal?: AbortSignal) {
  signal?.throwIfAborted();
  return new Promise<void>((resolve, reject) => {
    function cancel() {
      clearTimeout(timer);
      reject(signal?.reason);
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", cancel);
      resolve();
    }, ms);
    signal?.addEventListener("abort", cancel, { once: true });
  });
}
function references(m: Metadata) {
  return [
    m.category,
    m.subcategory,
    ...m.colors,
    ...m.seasons,
    ...m.occasions,
    ...m.styles,
  ].filter((v): v is string => !!v);
}
function includes(filter: string, values: string[]) {
  return (
    filter === "all" || (filter === "unknown" ? values.length === 0 : values.includes(filter))
  );
}
function selectPage(rows: Details[], request: ListRequest) {
  const { filters: f, sort, page, pageSize } = request;
  const matches = rows.filter(
    ({ name, id, current: m, source, status, createdAt }) =>
      [name, id].some((v) => v.toLowerCase().includes(f.search.toLowerCase())) &&
      includes(f.category, m.category ? [m.category] : []) &&
      includes(f.season, m.seasons) &&
      includes(f.color, m.colors) &&
      includes(f.occasion, m.occasions) &&
      (f.source === "all" || f.source === source) &&
      (f.status === "all" || f.status === status) &&
      (f.days === "all" || Date.parse(createdAt) >= cutoff - Number(f.days) * day),
  );
  matches.sort((a, b) => {
    const x = a[sort.field],
      y = b[sort.field];
    if (x === y) return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    if (x === null) return 1;
    if (y === null) return -1;
    return (x < y ? -1 : 1) * (sort.direction === "asc" ? 1 : -1);
  });
  const start = (page - 1) * pageSize;
  return structuredClone({
    page,
    pageSize,
    total: matches.length,
    population: rows.length,
    rows: matches.slice(start, start + pageSize).map((row) => {
      const {
        id,
        name,
        source,
        status,
        current,
        createdAt,
        updatedAt,
        reason,
        prediction,
        confidence,
      } = row;
      return {
        id,
        name,
        source,
        status,
        current,
        createdAt,
        updatedAt,
        reason,
        prediction,
        confidence,
      };
    }),
  });
}

export function createWardrobeProvider(scenario: Scenario): WardrobeProvider {
  guard();
  const fixture = createWardrobeFixture(scenario === "partial");
  let taxonomy = fixture.taxonomy;
  const rows = scenario === "empty" ? [] : fixture.rows.map((row) => garmentDetails.parse(row));
  let clock = cutoff;
  let failRead = scenario === "failure",
    failWrite = scenario === "mutation",
    conflict = scenario === "conflict";
  function catalogSnapshot() {
    return {
      ...taxonomy,
      referenced: [...new Set(rows.flatMap((r) => references(r.current)))],
    };
  }
  function find(id: string) {
    const row = rows.find((item) => item.id === id);
    if (!row) throw new WardrobeError("missing");
    return row;
  }
  async function read(signal: AbortSignal) {
    guard();
    await delay(scenario === "slow" ? 5000 : 200, signal);
    signal.throwIfAborted();
  }
  return {
    async summary(signal) {
      await read(signal);
      return {
        total: rows.length,
        pending: rows.filter((r) => r.status === "pending").length,
        classified: rows.filter((r) => r.current.category).length,
        asOf: new Date(clock).toISOString(),
      };
    },
    async taxonomy(signal) {
      await read(signal);
      if (failRead) {
        failRead = false;
        throw new WardrobeError("unavailable");
      }
      return structuredClone(catalogSnapshot());
    },
    async list(collection, input, signal) {
      if (collection !== "directory" && collection !== "review")
        throw new WardrobeError("invalid");
      const request = listRequest.parse(input);
      await read(signal);
      for (const key of ["category", "color", "season", "occasion"] as const) {
        const value = request.filters[key];
        if (value !== "all" && value !== "unknown") validateReference(taxonomy, value, key);
      }
      return selectPage(rows, request);
    },
    async detail(id, signal) {
      garmentId.parse(id);
      await read(signal);
      if (scenario === "missing") throw new WardrobeError("missing");
      return structuredClone(find(id));
    },
    async edit(input) {
      guard();
      const request = taxonomyRequest.parse(input);
      await delay(550);
      const next = applyTaxonomy(catalogSnapshot(), request, "tax_custom" + taxonomy.version);
      taxonomy = next;
      return { updated: structuredClone(next) };
    },
    async review(input) {
      guard();
      const request = reviewRequest.parse(input);
      await delay(600);
      const row = find(request.id);
      const next = reviewTarget(row, taxonomy, request);
      if (conflict) {
        conflict = false;
        throw new WardrobeError("conflict");
      }
      if (failWrite && request.action === "correct") {
        failWrite = false;
        throw new WardrobeError("unavailable");
      }
      validateMetadata(taxonomy, next.current);
      const updated = garmentDetails.parse({
        ...row,
        ...next,
        reviewed: request.action === "return" ? row.reviewed : next.current,
        version: row.version + 1,
        updatedAt: new Date(clock + 60000).toISOString(),
      });
      clock += 60000;
      rows[rows.indexOf(row)] = updated;
      return { updated: structuredClone(updated) };
    },
  };
}
