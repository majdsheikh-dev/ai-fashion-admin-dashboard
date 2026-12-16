// PROPOSED transport contracts. No backend endpoint has been agreed.
import { z } from "zod";

export const dayMs = 86_400_000;
export const presets = [7, 30, 90] as const;
export const rangeSchema = z
  .strictObject({ days: z.literal(presets), start: z.iso.date(), endExclusive: z.iso.date() })
  .refine(
    (r) => Date.parse(r.endExclusive) - Date.parse(r.start) === r.days * dayMs,
    "Invalid period",
  );
export type DateRange = z.infer<typeof rangeSchema>;
export const count = z.int().nonnegative();
export const percentage = z.number().min(0).max(100);
export const missing = z.enum(["unknown", "unavailable", "not-applicable"]);
const seriesRow = z
  .object({
    date: z.iso.date(),
    active: count,
    registrations: count,
    generated: count,
    saved: z.union([count, missing]),
  })
  .refine((d) => typeof d.saved !== "number" || d.saved <= d.generated);
const summary = z.object({ active: count, generated: count, successful: count, failed: count });
export const services = [
  "Clothing recognition",
  "Outfit recommendations",
  "Color and style",
] as const;
const service = z.object({
  name: z.enum(services),
  successful: count,
  failed: count,
  meanMs: z.union([z.number().nonnegative(), missing]),
});
const categories = z
  .array(z.object({ name: z.string().min(1).max(32), items: count }))
  .min(1)
  .refine((a) => new Set(a.map((c) => c.name)).size === a.length);
export const healthNames = [
  "Node.js backend",
  "Database",
  "AI services",
  "Weather integration",
] as const;
const health = z.record(
  z.enum(healthNames),
  z.enum(["Operational", "Degraded", "Unavailable", "Unknown", "Not configured"]),
);
export type Health = z.infer<typeof health>;
const freshness = z.object({
  asOf: z.iso.datetime(),
  source: z.enum(["synthetic", "service"]),
});
const activity = z.object({
  at: z.iso.datetime(),
  category: z.enum(["Catalog", "Reports", "Styling"]),
  action: z.string().min(1).max(90),
});
const metrics = z.object({
  registered: count,
  items: count,
  categories,
  current: summary,
  previous: summary,
  daily: z.array(seriesRow),
  services: z.union([
    z
      .array(service)
      .length(services.length)
      .refine((rows) => new Set(rows.map((s) => s.name)).size === services.length),
    missing,
  ]),
});
export const overviewSchema = z
  .object({
    range: rangeSchema,
    freshness,
    health,
    activity: z.array(activity).max(10),
    metrics: metrics.nullable(),
  })
  .refine(({ range, metrics: m, freshness, activity }) => {
    const asOf = Date.parse(freshness.asOf);
    if (asOf < Date.parse(range.endExclusive) || activity.some((a) => Date.parse(a.at) > asOf))
      return false;
    if (!m) return true;
    const { daily, current, services: rows } = m;
    return (
      daily.length === range.days &&
      daily.every(
        (d, i) =>
          Date.parse(d.date) === Date.parse(range.start) + i * dayMs &&
          d.active <= current.active,
      ) &&
      current.active <= m.registered &&
      current.active <= daily.reduce((n, d) => n + d.active, 0) &&
      m.categories.reduce((n, c) => n + c.items, 0) === m.items &&
      daily.reduce((n, d) => n + d.generated, 0) === current.generated &&
      (!Array.isArray(rows) ||
        (rows.reduce((n, s) => n + s.successful, 0) === current.successful &&
          rows.reduce((n, s) => n + s.failed, 0) === current.failed))
    );
  }, "Inconsistent overview");
export type Overview = z.infer<typeof overviewSchema>;
export type Metrics = NonNullable<Overview["metrics"]>;
export type Summary = Metrics["current"];
export type Missing = z.infer<typeof missing>;
export type OverviewProvider = (range: DateRange, signal: AbortSignal) => Promise<unknown>;
