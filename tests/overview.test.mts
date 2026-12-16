import assert from "node:assert/strict";
import { test } from "node:test";
import {
  rangeSchema,
  percentage,
  count,
  overviewSchema,
} from "../src/features/overview/contracts.ts";
import { change, rate, period, format } from "../src/features/overview/utils.ts";
import { normalizeError } from "../src/lib/api/errors.ts";
import { fixture, fixtureEnd } from "../src/mocks/overview/fixtures.ts";
import { createPreviewProvider } from "../src/mocks/overview/provider.ts";

const range = period(30, fixtureEnd);
test("inclusive start and exclusive UTC end permit only full presets", () => {
  assert.equal(range.start, "2026-11-01");
  for (const bad of [
    { days: 31 },
    { start: "2026-11-02" },
    { endExclusive: "2026-11-31" },
    { days: 7, start: "2026-11-24T00:00:00Z" },
  ])
    assert.equal(rangeSchema.safeParse({ ...range, ...bad }).success, false);
  assert.equal(percentage.safeParse(100.1).success, false);
  assert.equal(percentage.safeParse(-1).success, false);
  for (const n of [-1, 0.5, Infinity, NaN]) assert.equal(count.safeParse(n).success, false);
});
test("daily records reconcile across periods and fixed totals", () => {
  let active = 0,
    generated = 0;
  const base = fixture(range, "normal");
  for (const days of [7, 30, 90] as const) {
    const data = overviewSchema.parse(fixture(period(days, fixtureEnd), "normal"));
    const m = data.metrics;
    assert.ok(m && Array.isArray(m.services));
    assert.equal(m.daily.length, days);
    assert.equal(m.daily.at(-1)?.date, "2026-11-30");
    assert.equal(m.registered, base.metrics?.registered);
    assert.ok(m.current.active > active && m.current.generated > generated);
    assert.equal(
      m.current.generated,
      m.daily.reduce((sum, d) => sum + d.generated, 0),
    );
    assert.equal(
      m.current.generated,
      m.services.find((s) => s.name === "Outfit recommendations")?.successful,
    );
    active = m.current.active;
    generated = m.current.generated;
  }
  assert.deepEqual(base, fixture(range, "normal"));
});
test("inconsistent time series and summary fail validation", () => {
  const data = overviewSchema.parse(fixture(range, "normal"));
  const m = data.metrics;
  assert.ok(m);
  const first = m.daily[0];
  assert.ok(first);
  first.date = range.endExclusive;
  assert.equal(overviewSchema.safeParse(data).success, false);
  first.date = range.start;
  first.saved = first.generated + 1;
  assert.equal(overviewSchema.safeParse(data).success, false);
  first.saved = 0;
  m.current.successful++;
  assert.equal(overviewSchema.safeParse(data).success, false);
});
test("changes, success rates and zero baselines", () => {
  assert.equal(change(15, 10), 50);
  assert.equal(change(0, 20), -100);
  assert.equal(change(10, 0), null);
  assert.equal(change(0, 0), null);
  assert.equal(rate({ successful: 0, failed: 0 }), null);
  assert.equal(rate({ successful: 9, failed: 1 }), 90);
});
test("empty, unknown and unavailable remain distinct from zero", () => {
  const read = (scenario: string) => overviewSchema.parse(fixture(range, scenario)).metrics;
  assert.equal(read("empty"), null);
  assert.equal(read("partial")?.daily[0]?.saved, "unknown");
  assert.equal(read("offline")?.services, "unavailable");
  assert.deepEqual(
    [format(0), format("unknown"), format("unavailable"), format("not-applicable")],
    ["0", "Unknown", "Unavailable", "Not applicable"],
  );
});
test("provider normalizes error categories without forwarding messages", () => {
  assert.equal(normalizeError(new Error("internal")), "unavailable");
  assert.equal(normalizeError(overviewSchema.safeParse({}).error), "invalid");
  assert.equal(normalizeError(new DOMException("", "AbortError")), "cancelled");
});
test("development provider rejects production, supports abort and recovers once", async () => {
  const original = process.env.NODE_ENV;
  try {
    const provider = createPreviewProvider("failure");
    const controller = new AbortController();
    Object.assign(process.env, { NODE_ENV: "production" });
    await assert.rejects(provider(range, controller.signal), /Preview unavailable/);
    Object.assign(process.env, { NODE_ENV: "test" });
    const pending = provider(range, controller.signal);
    controller.abort();
    await assert.rejects(pending, { name: "AbortError" });
    const signal = new AbortController().signal;
    await assert.rejects(provider(range, signal), /Synthetic overview failure/);
    assert.deepEqual(
      overviewSchema.parse(await provider(range, signal)),
      overviewSchema.parse(fixture(range, "normal")),
    );
  } finally {
    if (original === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
    else Object.assign(process.env, { NODE_ENV: original });
  }
});
