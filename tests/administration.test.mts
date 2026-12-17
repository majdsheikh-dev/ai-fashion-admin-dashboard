import assert from "node:assert/strict";
import { test } from "node:test";
import { QueryClient } from "@tanstack/react-query";
import {
  directory,
  aggregates,
  preferences,
  observations,
} from "../src/mocks/administration/provider.ts";
import { initial, ids, command, record } from "../src/features/administration/contracts.ts";
import { list, detail, update, analytics } from "../src/features/administration/queries.ts";
import { Conflict } from "../src/features/operations/contracts.ts";
import { csv, csvCell, metrics, data } from "../src/features/analytics/domain.ts";
import { grants, role } from "../src/features/admins/domain.ts";
import { audit } from "../src/features/audit/domain.ts";
import { history, observation } from "../src/features/system/domain.ts";
import { settings } from "../src/features/settings/domain.ts";
Object.assign(process.env, { NODE_ENV: "test" });
const s = new AbortController().signal;
const suspend = command.parse({ id: "adm_003", version: 1, edit: { action: "Suspend" } });
test("reject unexpected grants and mixed identifiers", () => {
  assert.throws(() => command.parse({ ...suspend, authorized: true }));
  assert.throws(() => ids.audit.parse("aud_001/extra"));
  assert.throws(() => ids.admins.parse("sec_001"));
  assert.throws(() => ids.security.parse("sec_1"));
});
test("period counts reconcile across independent samples", async () => {
  const c = new QueryClient();
  for (const n of [7, 30]) {
    const d = await c.fetchQuery(analytics(aggregates("Normal"), n));
    assert.equal(d.feedback + d.complaints, n);
    const m = d.overview.metrics!;
    assert.equal(
      m.current.generated,
      m.daily.reduce((sum, r) => sum + r.generated, 0),
    );
    assert.equal(
      m.items,
      m.categories.reduce((sum, r) => sum + r.items, 0),
    );
    assert.equal(metrics(d)[1]?.[3], m.current.active);
    const report = csv(d, "All", false);
    for (const scope of ["Cases", "Overview", "Weather"])
      assert.ok(report.includes('"' + scope + '"'));
    assert.doesNotMatch(report, /@|abc123|adm_|aud_/);
    assert.throws(() => data.parse({ ...d, failed: d.attempts + 1 }));
  }
  c.clear();
});
test("missing saved totals and zero preserved", async () => {
  const d = data.parse(await aggregates("Partial").read(7, s));
  assert.equal(metrics(d)[3]?.[3], "Unknown");
  assert.equal(metrics({ ...d, failed: 0 }).at(-1)?.[3], 0);
});
test("spreadsheet escaping", () => {
  assert.equal(csvCell('A,"B"\r\nC'), '"A,""B""\r\nC"');
  for (const v of ["=1", "  +1", "-2", "@foo", "\tX", "\r=2", "＝3"])
    assert.equal(csvCell(v).slice(0, 2), "\"'");
});
test("matrix stays bounded and sensitive grants are separate", () => {
  assert.equal(role.options.length, 5);
  for (const [, , ...cells] of grants) {
    assert.equal(cells.length, 5);
    assert.ok(cells.every((v) => ["R", "RW", "—"].includes(v)));
  }
  assert.deepEqual(grants.find((v) => v[0] === "Audit logs")?.slice(2), [
    "R",
    "—",
    "—",
    "—",
    "—",
  ]);
});
test("protect self and last active Super Admin from suspension and demotion", async () => {
  const p = directory("admins", "Normal");
  for (const id of ["adm_001", "adm_002"]) {
    await assert.rejects(p.save({ ...suspend, id }));
    await assert.rejects(
      p.save({ id, version: 1, edit: { action: "Change role", role: "Viewer" } }),
    );
  }
  await p.save({
    id: "adm_003",
    version: 1,
    edit: { action: "Change role", role: "Super Admin" },
  });
  assert.equal(record.parse(await p.save({ ...suspend, id: "adm_002" })).status, "Suspended");
});
test("directory pagination and scoped filters", async () => {
  const p = directory("admins", "Normal"),
    c = new QueryClient();
  assert.equal((await c.fetchQuery(list(p, { ...initial, page: 3 }))).rows.length, 4);
  const d = await c.fetchQuery(
    list(p, { ...initial, status: "Active", category: "Super Admin" }),
  );
  assert.deepEqual(
    d.rows.map((r) => r.id),
    ["adm_002"],
  );
  assert.throws(() => list(p, { ...initial, status: "Critical" }));
  c.clear();
});
test("draft duplicate, pending writes and stale versions", async () => {
  const p = directory("admins", "Normal");
  const draft = command.parse({
    id: null,
    version: 0,
    edit: { action: "Draft invitation", alias: "Silk", role: "Viewer" },
  });
  const pending = p.save(draft);
  await assert.rejects(p.save(draft));
  assert.equal(record.parse(await pending).status, "Invitation draft");
  await assert.rejects(p.save(draft));
  await p.save(suspend);
  await assert.rejects(p.save(suspend), Conflict);
  assert.equal(
    record.parse(await p.save({ id: "adm_003", version: 2, edit: { action: "Reactivate" } }))
      .status,
    "Active",
  );
});
test("failed write preserves detail and successful writes reconcile caches", async () => {
  const c = new QueryClient(),
    p = directory("admins", "Mutation failure"),
    q = detail(p, "adm_003");
  const before = await c.fetchQuery(q);
  await c.fetchQuery(list(p, initial));
  const execute = () => c.getMutationCache().build(c, update(p, c)).execute(suspend);
  await assert.rejects(execute());
  assert.deepEqual(await p.detail("adm_003", s), before);
  assert.deepEqual(c.getQueryData(q.queryKey), before);
  await execute();
  assert.equal(c.getQueryData(q.queryKey)?.status, "Suspended");
  assert.equal(c.getQueryData(list(p, initial).queryKey), undefined);
  c.clear();
});
test("sequential review changes preserve facts", async () => {
  const p = directory("security", "Normal"),
    id = "sec_001";
  const r = record.parse(await p.detail(id, s));
  await assert.rejects(p.save({ id, version: 1, edit: { action: "Mark reviewed" } }));
  await p.save({ id, version: 1, edit: { action: "Acknowledge" } });
  await p.save({ id, version: 2, edit: { action: "Add note", note: "Example note" } });
  const after = await p.save({ id, version: 3, edit: { action: "Mark reviewed" } });
  assert.deepEqual(after, {
    ...r,
    version: 4,
    assessment: { state: "Reviewed", notes: ["Example note"] },
  });
});
test("audit rejects raw fields and unknown IDs", async () => {
  const p = directory("audit", "Normal"),
    r = audit.parse(await p.detail("aud_001", s));
  assert.throws(() => audit.parse({ ...r, body: "raw" }));
  await assert.rejects(p.detail("aud_999", s));
  await assert.rejects(p.save(suspend));
});
test("unknown telemetry is never healthy", async () => {
  const d = history.parse(await observations("Partial").read(s));
  assert.ok(d.length && d.every((r) => r.ms === null));
  assert.throws(() => observation.parse({ ...d[0], at: null, state: "Healthy" }));
  assert.throws(() => observation.parse({ ...d[0], configured: false, state: "Healthy" }));
  assert.ok(observation.parse({ ...d[0], at: null, state: "Unknown", freshness: "Unknown" }));
});
test("preferences reject additional fields and simulate conflict", async () => {
  const p = preferences("Version conflict"),
    v = settings.parse(await p.read(s));
  assert.throws(() => settings.parse({ ...v, url: "arbitrary" }));
  assert.throws(() => settings.parse({ ...v, days: 8 }));
  await assert.rejects(p.save(v), Conflict);
  assert.deepEqual(await p.read(s), v);
});
test("query abort prevents stale results", async () => {
  const c = new QueryClient(),
    q = list(directory("admins", "Slow"), initial);
  const pending = c.fetchQuery(q);
  const rejected = assert.rejects(pending);
  await c.cancelQueries({ queryKey: q.queryKey });
  await rejected;
  assert.equal(c.getQueryData(q.queryKey), undefined);
  c.clear();
});
test("production rejects preview providers", () => {
  Object.assign(process.env, { NODE_ENV: "production" });
  try {
    assert.throws(() => directory("security", "Normal"));
    assert.throws(() => aggregates("Normal"));
  } finally {
    Object.assign(process.env, { NODE_ENV: "test" });
  }
});

test("counts and shares preserve missing values, zeros and grouped fields", async () => {
  const { formatCount, formatShare } = await import("../src/features/administration/format.ts");
  assert.equal(formatCount(6020), "6,020");
  assert.equal(formatCount("Unknown"), "Unknown");
  assert.equal(formatCount(0), "0");
  assert.equal(formatShare(51400, 149600), "34.4%");
  assert.equal(formatShare(0, 0), "—");
  const d = data.parse(await aggregates("Normal").read(7, s));
  assert.match(csv(d, "Wardrobe", false), /"149,600"/);
});
test("self elevation and missing records cannot mutate staff", async () => {
  const p = directory("admins", "Normal");
  const before = await p.detail("adm_001", s);
  await assert.rejects(
    p.save({ id: "adm_001", version: 1, edit: { action: "Change role", role: "Super Admin" } }),
  );
  assert.deepEqual(await p.detail("adm_001", s), before);
  const missing = directory("admins", "Missing detail");
  await assert.rejects(missing.detail("adm_003", s));
  await assert.rejects(missing.save(suspend));
});
test("conflict preserves account and successful edits leave independent audit sample intact", async () => {
  const p = directory("admins", "Version conflict"),
    log = directory("audit", "Normal");
  const before = await p.detail("adm_003", s),
    snapshot = await log.list(initial, s);
  await assert.rejects(p.save(suspend), Conflict);
  assert.deepEqual(await p.detail("adm_003", s), before);
  await p.save(suspend);
  assert.deepEqual(await log.list(initial, s), snapshot);
});

test(
  "inactive administrator search drops its term but preserves the base page",
  { timeout: 3000 },
  async () => {
    const c = new QueryClient();
    const p = directory("admins", "Normal");
    const base = list(p, initial);
    const term = list(p, { ...initial, search: "Cove" });
    const original = await c.fetchQuery(base);
    const cache = c.getQueryCache();
    let unsubscribe: () => void = () => {};
    const removed = new Promise<void>((resolve) => {
      unsubscribe = cache.subscribe((event) => {
        if (event.type === "removed" && event.query.queryKey === term.queryKey) resolve();
      });
    });
    try {
      const result = await c.fetchQuery(term);
      assert.ok(result.rows.length > 0);
      assert.ok(result.total < original.total);
      await removed;
      assert.equal(c.getQueryState(term.queryKey), undefined);
      assert.deepEqual(c.getQueryData(base.queryKey), original);
    } finally {
      unsubscribe();
      c.clear();
    }
  },
);

test("aborting analytics does not cache a late result or poison the next read", async () => {
  const c = new QueryClient();
  const slow = analytics(aggregates("Slow"), 7);
  const pending = c.fetchQuery(slow);
  const rejected = assert.rejects(pending, { name: "Error", message: "CancelledError" });
  await c.cancelQueries({ queryKey: slow.queryKey });
  await rejected;
  assert.equal(c.getQueryData(slow.queryKey), undefined);
  const fresh = await c.fetchQuery(analytics(aggregates("Normal"), 7));
  assert.equal(fresh.overview.range.days, 7);
  c.clear();
});
