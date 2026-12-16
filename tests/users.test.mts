import assert from "node:assert/strict";
import { test, after, before } from "node:test";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import {
  changeRequest,
  userId,
  userDetails,
  userSummary,
  userPage,
  listRequest,
  initialRequest,
  type ChangeRequest,
} from "../src/features/users/contracts.ts";
import { normalizeUserError, UserDataError } from "../src/features/users/provider.ts";
import { usersQuery, detailQuery } from "../src/features/users/queries.ts";
import { changeStatus } from "../src/features/users/mutations.ts";
import { createUsersProvider, sampleIds } from "../src/mocks/users/provider.ts";
import { createRecords } from "../src/mocks/users/fixtures.ts";

const env = process.env.NODE_ENV;
before(() => {
  Object.assign(process.env, { NODE_ENV: "test" });
});
after(() => {
  if (env === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
  else Object.assign(process.env, { NODE_ENV: env });
});
const signal = new AbortController().signal;
const id = "usr_a7c3d914";
const request: ChangeRequest = {
  id,
  from: "active",
  to: "suspended",
  reason: "Fixture check",
  version: 1,
};
test("synthetic summaries, details, opaque IDs and strict response validation", () => {
  const records = createRecords();
  assert.equal(new Set(sampleIds).size, 64);
  assert.deepEqual(records, createRecords());
  for (const record of records) {
    assert.ok(userDetails.safeParse(record).success);
    assert.match(record.email, /@example\.invalid$/);
  }
  const first = records[0];
  for (const input of [
    "",
    1,
    "usr_A7C3D914",
    "usr_bad",
    id + "/other",
    "../" + id,
    "https://example.invalid",
    id + "\n",
  ])
    assert.ok(!userId.safeParse(input).success);
  assert.ok(userDetails.safeParse({ ...first, lastActiveAt: null }).success);
  for (const invalid of [
    { lastActiveAt: undefined },
    { lastActiveAt: "2026-01-01T10:00:00Z" },
    { registeredAt: "2026-01-01" },
    { wardrobeItems: -1 },
    { recommendations: { generated: 1, saved: 2 } },
    { extra: "unexpected" },
    { status: "verified" },
  ])
    assert.ok(!userDetails.safeParse({ ...first, ...invalid }).success);
  assert.ok(!userSummary.safeParse(first).success);
});
test("reject invalid page bounds, expressions, unknown filters and sort options", () => {
  for (const patch of [
    { page: 0 },
    { page: 1.5 },
    { page: 1000001 },
    { pageSize: 51 },
    { pageSize: 0 },
    { pageSize: 15 },
    { sort: { field: "email", direction: "asc" } },
    { sort: { field: "name", direction: "up" } },
  ])
    assert.ok(!listRequest.safeParse({ ...initialRequest, ...patch }).success);
  for (const patch of [
    { period: "365" },
    { status: "offline" },
    { search: "https://example.invalid" },
    { search: "x=1&status=active" },
    { search: "x".repeat(81) },
    { extra: true },
  ])
    assert.ok(
      !listRequest.safeParse({
        ...initialRequest,
        filters: { ...initialRequest.filters, ...patch },
      }).success,
    );
});
test("literal name, email and ID search, combined filters and empty responses", async () => {
  const provider = createUsersProvider("normal");
  const read = async (search: string) =>
    userPage.parse(
      await provider.list(
        { ...initialRequest, filters: { ...initialRequest.filters, search } },
        signal,
      ),
    );
  for (const search of ["  AMBER LOOM ", "amber.loom@example.invalid", id]) {
    const result = await read(search);
    assert.deepEqual(
      result.rows.map((row) => row.id),
      [id],
    );
  }
  const result = userPage.parse(
    await provider.list(
      { ...initialRequest, filters: { period: "7", status: "suspended", search: "" } },
      signal,
    ),
  );
  assert.equal(result.total, 1);
  assert.equal(result.rows[0]?.name, "Violet Thread");
  assert.ok(
    !userPage.safeParse({ ...result, total: 2, rows: [...result.rows, ...result.rows] })
      .success,
  );
  assert.equal((await read("not present")).total, 0);
  const empty = userPage.parse(await createUsersProvider("empty").list(initialRequest, signal));
  assert.deepEqual(empty.accounts, { active: 0, suspended: 0 });
});
test("equal values sort by ascending ID across pages and missing dates stay last", async () => {
  const provider = createUsersProvider("normal");
  const pages = await Promise.all(
    [1, 2].map(async (page) =>
      userPage.parse(
        await provider.list(
          { ...initialRequest, page, sort: { field: "status", direction: "desc" } },
          signal,
        ),
      ),
    ),
  );
  const ids = pages
    .flatMap((page) => page.rows)
    .filter((row) => row.status === "suspended")
    .map((row) => row.id);
  assert.equal(ids.length, 11);
  assert.deepEqual(ids, [...new Set(ids)].sort());
  for (const direction of ["asc", "desc"] as const) {
    const last = userPage.parse(
      await provider.list(
        { ...initialRequest, page: 7, sort: { field: "lastActiveAt", direction } },
        signal,
      ),
    );
    assert.equal(last.rows.at(-1)?.lastActiveAt, null);
  }
});
test("invalid, duplicate, stale and failed mutations leave state intact", async () => {
  for (const invalid of [
    { from: "suspended" },
    { to: "active" },
    { version: 0 },
    { reason: "  " },
    { reason: "x".repeat(121) },
    { to: "delete" },
  ])
    assert.ok(!changeRequest.safeParse({ ...request, ...invalid }).success);
  const provider = createUsersProvider("normal");
  const outcomes = await Promise.allSettled([
    provider.change(request),
    provider.change(request),
  ]);
  assert.deepEqual(outcomes.map((o) => o.status).sort(), ["fulfilled", "rejected"]);
  await assert.rejects(
    provider.change({ ...request, from: "suspended", to: "active" }),
    (error) => normalizeUserError(error) === "conflict",
  );
  assert.equal(userDetails.parse(await provider.detail(id, signal)).version, 2);
  const failing = createUsersProvider("mutation");
  await assert.rejects(failing.change(request));
  assert.equal(userDetails.parse(await failing.detail(id, signal)).status, "active");
});
test("production rejection, abort, retry and normalized errors", async () => {
  Object.assign(process.env, { NODE_ENV: "production" });
  try {
    assert.throws(() => createUsersProvider("normal"), /Preview unavailable/);
  } finally {
    Object.assign(process.env, { NODE_ENV: "test" });
  }
  const provider = createUsersProvider("failure");
  const controller = new AbortController();
  const pending = provider.list(initialRequest, controller.signal);
  controller.abort();
  await assert.rejects(pending, (error) => normalizeUserError(error) === "cancelled");
  await assert.rejects(
    provider.list(initialRequest, signal),
    (error) => normalizeUserError(error) === "unavailable",
  );
  assert.ok(userPage.safeParse(await provider.list(initialRequest, signal)).success);
  await assert.rejects(
    provider.detail("usr_ffffffff", signal),
    (error) => normalizeUserError(error) === "not-found",
  );
  assert.equal(normalizeUserError(new Error("internal")), "unavailable");
  assert.equal(normalizeUserError(new UserDataError("denied")), "denied");
  assert.equal(normalizeUserError(userDetails.safeParse({}).error), "invalid");
});
test("Query scopes, mismatched response rejection, detail update and inactive list eviction", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const source = { scope: "normal", provider: createUsersProvider("normal") };
  const detail = detailQuery(source, id);
  const list = usersQuery(source, initialRequest);
  try {
    assert.notDeepEqual(
      list.queryKey,
      usersQuery({ ...source, scope: "other" }, initialRequest).queryKey,
    );
    assert.notDeepEqual(
      list.queryKey,
      usersQuery(source, { ...initialRequest, page: 2 }).queryKey,
    );
    const original = await client.fetchQuery(detail);
    await assert.rejects(
      client.fetchQuery(
        detailQuery(
          { ...source, provider: { ...source.provider, detail: async () => original } },
          "usr_00000000",
        ),
      ),
      (error) => normalizeUserError(error) === "invalid",
    );
    await client.fetchQuery(list);
    await client
      .getMutationCache()
      .build(client, changeStatus(source, client))
      .execute(request);
    assert.equal(client.getQueryData(detail.queryKey)?.status, "suspended");
    assert.equal(client.getQueryData(list.queryKey), undefined);
    assert.equal((await client.fetchQuery(list)).rows[0]?.status, "suspended");
  } finally {
    client.clear();
  }
});

test("subscribed user lists reconcile while inactive pages cannot restore the old status", async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 60000 } },
  });
  const source = { scope: "normal", provider: createUsersProvider("normal") };
  const detail = detailQuery(source, id);
  const list = usersQuery(source, initialRequest);
  const inactive = usersQuery(source, {
    ...initialRequest,
    filters: { ...initialRequest.filters, status: "active" },
  });
  await Promise.all([
    client.fetchQuery(list),
    client.fetchQuery(inactive),
    client.fetchQuery(detail),
  ]);
  const observer = new QueryObserver(client, list);
  const unsubscribe = observer.subscribe(() => {});
  try {
    await client
      .getMutationCache()
      .build(client, changeStatus(source, client))
      .execute(request);
    assert.equal(observer.getCurrentResult().data?.rows[0]?.status, "suspended");
    assert.equal(client.getQueryData(detail.queryKey)?.status, "suspended");
    assert.equal(client.getQueryData(inactive.queryKey), undefined);
    assert.ok(!(await client.fetchQuery(inactive)).rows.some((row) => row.id === id));
  } finally {
    unsubscribe();
    client.clear();
  }
});
