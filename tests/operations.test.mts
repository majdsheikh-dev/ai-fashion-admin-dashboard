import assert from "node:assert/strict";
import { test } from "node:test";
import { QueryClient } from "@tanstack/react-query";
import { create, weather } from "../src/mocks/operations/provider.ts";
import {
  initial,
  record,
  page,
  target,
  Conflict,
} from "../src/features/operations/contracts.ts";
import { schedule, draft } from "../src/features/notifications/domain.ts";
import { report, totals } from "../src/features/weather/domain.ts";
import { listQuery, mutation, detailQuery } from "../src/features/operations/queries.ts";
Object.assign(process.env, { NODE_ENV: "test" });
const signal = new AbortController().signal;
test("weather totals, bounds and missing latency", async () => {
  const d = report.parse(await weather("Partial").read(7, signal)),
    m = totals(d);
  assert.equal(m.success + m.failed, m.requests);
  assert.equal(m.latency, "Unavailable");
  assert.equal(
    report.safeParse({ ...d, days: [{ ...d.days[0], failed: 9999 }] }).success,
    false,
  );
});
test("identifier and page filters", async () => {
  assert.equal(target.safeParse("../feedback").success, false);
  const p = create("feedback", "Normal");
  await assert.rejects(p.detail("fb_ffffffff", signal));
  const data = page.parse(
    await p.list(
      { ...initial, status: "Open", category: "Application issue", search: "saved" },
      signal,
    ),
  );
  assert.equal(data.total, 3);
  assert.equal(page.parse(await p.list({ ...initial, page: 4 }, signal)).rows.length, 2);
  await assert.rejects(p.list({ ...initial, status: "unknown" }, signal));
});
test("invalid transition, concurrent version checks and cache reconciliation", async () => {
  const p = create("feedback", "Normal"),
    c = new QueryClient(),
    list = listQuery(p, initial);
  try {
    const r = (await c.fetchQuery(list)).rows[0]!;
    const detail = detailQuery(p, r.id);
    const original = await c.fetchQuery(detail);
    const cmd = {
      id: r.id,
      version: 1,
      edit: { action: "Status", value: "In review" },
    } as const;
    await assert.rejects(p.save({ ...cmd, edit: { action: "Status", value: "Closed" } }));
    const save = () => c.getMutationCache().build(c, mutation(p, c)).execute(cmd);
    const results = await Promise.allSettled([save(), save()]);
    assert.equal(results.filter((x) => x.status === "fulfilled").length, 1);
    assert.ok(results.some((x) => x.status === "rejected" && x.reason instanceof Conflict));
    assert.equal(c.getQueryData(list.queryKey), undefined);
    assert.equal(c.getQueryData(detail.queryKey)?.version, original.version + 1);
  } finally {
    c.clear();
  }
});
test("notification audience, UTC scheduling, duplicate drafts and cancel", async () => {
  const value = draft.parse({
    title: "Sample announcement",
    category: "Application update",
    audience: "Preview testers",
    message: "Synthetic content",
    time: "2027-01-01T00:00:00Z",
  });
  assert.equal(draft.safeParse({ ...value, audience: "*" }).success, false);
  assert.equal(schedule.safeParse("2020-01-01T00:00:00Z").success, false);
  assert.equal(schedule.safeParse("2027-03-01T00:00").success, false);
  const p = create("notifications", "Empty"),
    cmd = { id: null, version: 0, edit: { action: "Save draft", value } } as const;
  const r = record.parse(await p.save(cmd));
  await assert.rejects(p.save(cmd));
  assert.equal(
    record.parse(await p.save({ id: r.id, version: 1, edit: { action: "Schedule" } })).status,
    "Scheduled preview",
  );
  assert.equal(
    record.parse(await p.save({ id: r.id, version: 2, edit: { action: "Cancel schedule" } }))
      .status,
    "Cancelled preview",
  );
});
test("abort delayed read and reject production", async () => {
  const c = new AbortController(),
    q = weather("Slow").read(7, c.signal);
  c.abort();
  await assert.rejects(q, { name: "AbortError" });
  Object.assign(process.env, { NODE_ENV: "production" });
  try {
    assert.throws(() => weather("Normal"));
    assert.throws(() => create("feedback", "Normal"));
  } finally {
    Object.assign(process.env, { NODE_ENV: "test" });
  }
});

test("UTC wall clock survives DST gaps, overlaps and date changes", async () => {
  const { utcMinute, readableUtc } = await import("../src/features/operations/utc.ts");
  const old = process.env.TZ;
  try {
    for (const zone of ["America/New_York", "Europe/Istanbul", "Pacific/Auckland"]) {
      process.env.TZ = zone;
      for (const [input, text] of [
        ["2027-03-14T02:30", "14 Mar 2027, 02:30 UTC"],
        ["2027-11-07T01:30", "07 Nov 2027, 01:30 UTC"],
        ["2027-01-01T00:00", "01 Jan 2027, 00:00 UTC"],
      ] as const) {
        const iso = schedule.parse(utcMinute(input));
        assert.equal(iso, input + ":00Z");
        assert.equal(readableUtc(iso), text);
      }
    }
  } finally {
    if (old === undefined) delete process.env.TZ;
    else process.env.TZ = old;
  }
});
test("outcome denominator and rate reconcile", () => {
  const m = totals({
    days: [{ date: "2026-11-30", requests: 20, failed: 3, latency: 100 }],
    recent: [],
  });
  assert.equal(m.rate, "85.0%");
  assert.equal(m.success + m.failed, 20);
});
