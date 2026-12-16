import assert from "node:assert/strict";
import { test, before, after } from "node:test";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import {
  garmentId,
  garmentDetails,
  garmentPage,
  listRequest,
  reviewRequest,
  taxonomyRequest,
  hex,
  initialRequest,
  type ReviewRequest,
  type TaxonomyRequest,
} from "../src/features/wardrobes/contracts.ts";
import {
  applyTaxonomy,
  findEntry,
  validateCatalog,
  validateMetadata,
  reviewTarget,
} from "../src/features/wardrobes/taxonomy.ts";
import {
  garmentQuery,
  pageQuery,
  catalogQuery,
  summaryQuery,
} from "../src/features/wardrobes/queries.ts";
import { reviewMutation, taxonomyMutation } from "../src/features/wardrobes/mutations.ts";
import { createWardrobeFixture, garmentIds } from "../src/mocks/wardrobes/fixtures.ts";
import { createWardrobeProvider } from "../src/mocks/wardrobes/provider.ts";
const env = process.env.NODE_ENV;
before(() => {
  Object.assign(process.env, { NODE_ENV: "test" });
});
after(() => {
  if (env === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
  else Object.assign(process.env, { NODE_ENV: env });
});
const signal = new AbortController().signal;
const { rows, taxonomy } = createWardrobeFixture();
const first = garmentDetails.parse(rows[0]);
const id = first.id;
const common = { id, version: 1, catalogVersion: 1, reason: "Synthetic review" };
const correction: ReviewRequest = {
  ...common,
  action: "correct",
  metadata: { ...first.current, category: "tax_outer", subcategory: "tax_coat" },
};
const create: TaxonomyRequest = {
  version: 1,
  kind: "color",
  action: "create",
  label: "Slate",
  parent: null,
  hex: "#84899A",
};
test("strict records keep unknown data and reject private, malformed and impossible fields", () => {
  assert.equal(new Set(garmentIds).size, 48);
  assert.deepEqual(rows, createWardrobeFixture().rows);
  for (const row of rows) {
    garmentDetails.parse(row);
    validateMetadata(taxonomy, row.current);
  }
  assert.ok(rows.some((row) => row.current.category === null && row.confidence === null));
  for (const invalid of ["../" + id, "gmt_123", "gmt_8CAD31FE", id + "/other", 1, null])
    assert.ok(!garmentId.safeParse(invalid).success);
  for (const invalid of [
    { owner: "extra" },
    { image: "extra" },
    { version: 0 },
    { confidence: NaN },
    { confidence: 1.01 },
    { confidence: -0.1 },
    { updatedAt: "2026-01-01T00:00:00Z" },
    { createdAt: "yesterday" },
    { current: undefined },
    { current: { ...first.current, seasons: ["tax_spring", "tax_spring"] } },
  ])
    assert.ok(!garmentDetails.safeParse({ ...first, ...invalid }).success);
  for (const invalid of ["abc", "#CCC", "#ABCDEF;", "url(bad)", "#12FG56"])
    assert.ok(!hex.safeParse(invalid).success);
  assert.ok(!taxonomyRequest.safeParse({ ...create, label: "<svg>" }).success);
  assert.ok(
    !listRequest.safeParse({
      ...initialRequest,
      filters: { ...initialRequest.filters, search: "x=1&foo=2" },
    }).success,
  );
  for (const change of [
    { page: -1 },
    { page: 1.25 },
    { pageSize: 51 },
    { sort: { field: "private", direction: "asc" } },
  ])
    assert.ok(!listRequest.safeParse({ ...initialRequest, ...change }).success);
});
test("duplicate normalization, stable IDs, restore and referenced archive protection", () => {
  const added = applyTaxonomy(taxonomy, create, "tax_new");
  assert.throws(
    () => applyTaxonomy(added, { ...create, version: 2, label: " sLATE " }, "tax_another"),
    { code: "duplicate" },
  );
  const renamed = applyTaxonomy(
    added,
    { action: "rename", version: 2, id: "tax_new", label: "Granite" },
    "tax_unused",
  );
  const archived = applyTaxonomy(
    renamed,
    { action: "archive", version: 3, id: "tax_new" },
    "tax_unused",
  );
  assert.throws(() => validateMetadata(archived, { ...first.current, colors: ["tax_new"] }), {
    code: "invalid",
  });
  assert.equal(
    findEntry(
      applyTaxonomy(archived, { action: "restore", version: 4, id: "tax_new" }, "tax_unused"),
      "tax_new",
    ).label,
    "Granite",
  );
  assert.throws(
    () =>
      applyTaxonomy(
        { ...taxonomy, referenced: ["tax_blue"] },
        { action: "archive", id: "tax_blue", version: 1 },
        "tax_unused",
      ),
    { code: "referenced" },
  );
  assert.throws(() => applyTaxonomy(added, create, "tax_new2"), { code: "conflict" });
});
test("reject cyclic, nonexistent and cross-kind parent and garment references", () => {
  for (const parent of ["tax_tops", "tax_shirt", "tax_blue", "tax_missing"]) {
    const data = structuredClone(taxonomy);
    findEntry(data, "tax_tops").parent = parent;
    assert.throws(() => validateCatalog(data), { code: "invalid" });
  }
  for (const change of [
    { category: "tax_unknown" },
    { subcategory: "tax_coat" },
    { colors: ["tax_tops"] },
    { seasons: ["tax_work"] },
  ])
    assert.throws(() => validateMetadata(taxonomy, { ...first.current, ...change }));
});
test("bounded pages combine multi-label filters and search with stable ties", async () => {
  const provider = createWardrobeProvider("normal");
  const result = garmentPage.parse(
    await provider.list(
      "directory",
      {
        ...initialRequest,
        filters: {
          search: " HARBOR ",
          source: "model",
          category: "tax_tops",
          color: "tax_sand",
          season: "tax_summer",
          occasion: "tax_work",
          days: "7",
          status: "pending",
        },
      },
      signal,
    ),
  );
  assert.deepEqual(
    result.rows.map((r) => r.id),
    [id],
  );
  const read = async (search: string) =>
    garmentPage.parse(
      await provider.list(
        "directory",
        { ...initialRequest, filters: { ...initialRequest.filters, search } },
        signal,
      ),
    );
  assert.equal((await read(id)).total, 1);
  assert.equal((await read("nonexistent")).total, 0);
  const pages = await Promise.all(
    [1, 2, 3].map(async (page) =>
      garmentPage.parse(
        await provider.list(
          "review",
          {
            ...initialRequest,
            page,
            filters: { ...initialRequest.filters, status: "pending" },
            sort: { field: "status", direction: "asc" },
          },
          signal,
        ),
      ),
    ),
  );
  const ids = pages.flatMap((p) => p.rows.map((item) => item.id));
  assert.equal(ids.length, 29);
  assert.deepEqual(ids, [...new Set(ids)].sort());
  await assert.rejects(
    provider.list(
      "directory",
      { ...initialRequest, filters: { ...initialRequest.filters, color: "tax_missing" } },
      signal,
    ),
    { code: "invalid" },
  );
});
test("review requires bounded reasons, a real change, valid status and active taxonomy", () => {
  for (const invalid of [
    { reason: "  " },
    { reason: "x".repeat(121) },
    { ownerId: "bad" },
    { action: "approve" },
    { metadata: { ...correction.metadata, source: "manual" } },
  ])
    assert.ok(!reviewRequest.safeParse({ ...correction, ...invalid }).success);
  for (const request of [
    { ...common, action: "return" as const },
    { ...correction, metadata: first.current },
    { ...correction, metadata: { ...first.current, colors: [] } },
    { ...correction, metadata: { ...first.current, colors: ["tax_missing"] } },
    { ...correction, catalogVersion: 2 },
  ])
    assert.throws(() => reviewTarget(first, taxonomy, request));
  const partial = garmentDetails.parse(createWardrobeFixture(true).rows[0]);
  assert.throws(() => reviewTarget(partial, taxonomy, { ...common, action: "confirm" }));
});
test("one concurrent write wins, original predictions and unrelated records survive", async () => {
  const provider = createWardrobeProvider("normal");
  const outcomes = await Promise.allSettled([
    provider.review(correction),
    provider.review(correction),
  ]);
  assert.equal(outcomes.filter((o) => o.status === "fulfilled").length, 1);
  const result = garmentDetails.parse(await provider.detail(id, signal));
  assert.equal(result.version, 2);
  assert.deepEqual(result.prediction, first.prediction);
  assert.deepEqual(result.reviewed, correction.metadata);
  assert.deepEqual(await provider.detail(garmentId.parse(garmentIds[1]), signal), rows[1]);
  await assert.rejects(provider.review({ ...common, version: 2, action: "confirm" }), {
    code: "invalid",
  });
  await provider.review({ ...common, action: "return", version: 2 });
  assert.equal(garmentDetails.parse(await provider.detail(id, signal)).status, "pending");
});
test("conflicts and failed mutations preserve the last valid record", async () => {
  for (const scenario of ["conflict", "mutation"] as const) {
    const source = { scope: scenario, provider: createWardrobeProvider(scenario) };
    const client = new QueryClient();
    const detail = garmentQuery(source, id);
    try {
      await client.fetchQuery(detail);
      await assert.rejects(
        client
          .getMutationCache()
          .build(client, reviewMutation(source, client))
          .execute(correction),
        { code: scenario === "conflict" ? "conflict" : "unavailable" },
      );
      assert.deepEqual(client.getQueryData(detail.queryKey), first);
      assert.deepEqual(await source.provider.detail(id, signal), first);
    } finally {
      client.clear();
    }
  }
});
test("active queue reconciles, inactive results evict and renamed labels preserve predictions", async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 60000 } },
  });
  const source = { scope: "normal", provider: createWardrobeProvider("normal") };
  const list = pageQuery(source, "directory", initialRequest),
    summary = summaryQuery(source),
    catalog = catalogQuery(source),
    detail = garmentQuery(source, id);
  const queue = pageQuery(source, "review", {
    ...initialRequest,
    filters: { ...initialRequest.filters, status: "pending" },
  });
  const observer = new QueryObserver(client, queue);
  const unsubscribe = observer.subscribe(() => {});
  try {
    await Promise.all([
      client.fetchQuery(list),
      client.fetchQuery(summary),
      client.fetchQuery(queue),
      client.fetchQuery(catalog),
      client.fetchQuery(detail),
    ]);
    await client
      .getMutationCache()
      .build(client, reviewMutation(source, client))
      .execute(correction);
    assert.equal(client.getQueryData(list.queryKey), undefined);
    assert.equal(client.getQueryData(summary.queryKey), undefined);
    assert.equal(client.getQueryData(detail.queryKey)?.status, "corrected");
    assert.equal(observer.getCurrentResult().data?.total, 28);
    assert.equal((await client.fetchQuery(summary)).pending, 28);
    await client
      .getMutationCache()
      .build(client, taxonomyMutation(source, client))
      .execute({ action: "rename", id: "tax_tops", label: "Upper garments", version: 1 });
    assert.equal(
      findEntry(await client.fetchQuery(catalog), "tax_tops").label,
      "Upper garments",
    );
    assert.equal((await client.fetchQuery(detail)).prediction?.category, "Tops");
  } finally {
    unsubscribe();
    client.clear();
  }
});
test("production rejects preview providers and abort stops delayed reads", async () => {
  const provider = createWardrobeProvider("slow");
  const controller = new AbortController();
  const request = provider.list("directory", initialRequest, controller.signal);
  controller.abort();
  await assert.rejects(request, { name: "AbortError" });
  Object.assign(process.env, { NODE_ENV: "production" });
  try {
    assert.throws(() => createWardrobeProvider("normal"), /preview unavailable/);
    await assert.rejects(provider.summary(signal), /preview unavailable/);
  } finally {
    Object.assign(process.env, { NODE_ENV: "test" });
  }
});
