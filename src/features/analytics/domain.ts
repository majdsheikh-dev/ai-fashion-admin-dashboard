import { formatCount } from "../administration/format.ts";
import { z } from "zod";
import { overviewSchema, count } from "../overview/contracts.ts";
export const period = z.literal([7, 30]);
export const data = z
  .strictObject({
    overview: overviewSchema,
    feedback: count,
    complaints: count,
    attempts: count,
    failed: count,
  })
  .refine(
    (d) =>
      (d.overview.metrics?.categories.every((c) =>
        ["Tops", "Bottoms", "Shoes", "Outerwear", "Accessories"].includes(c.name),
      ) ??
        true) &&
      d.failed <= d.attempts &&
      d.overview.freshness.source === "synthetic",
  );
export interface AnalyticsProvider {
  read(days: number, signal: AbortSignal): Promise<unknown>;
}
export const groups = ["Audience", "Wardrobe", "Recommendations", "Cases", "Weather"] as const;
export function metrics(input: z.infer<typeof data>) {
  const {
    overview: { metrics: m },
    feedback,
    complaints,
    attempts,
    failed,
  } = input;
  if (!m) return [];
  const saved = m.daily.every((r) => typeof r.saved === "number")
    ? m.daily.reduce((a, d) => a + Number(d.saved), 0)
    : "Unknown";
  return [
    [
      "Audience",
      "Registrations",
      "Period · New accounts",
      m.daily.reduce((a, d) => a + d.registrations, 0),
    ],
    ["Audience", "Active users", "Period · Unique users", m.current.active],
    ["Recommendations", "Generated", "Period · Outputs", m.current.generated],
    ["Recommendations", "Saved", "Period · Saved outputs", saved],
    ["Audience", "Registered", "All-time accounts", m.registered],
    ["Wardrobe", "Stored garments", "Snapshot · Items", m.items],
    ...m.categories.map((c) => ["Wardrobe", c.name, "Snapshot · Items", c.items] as const),
    ["Cases", "Feedback", "Period · General cases", feedback],
    ["Cases", "Complaints", "Period · Issue cases", complaints],
    ["Weather", "Requests", "Period · Attempts", attempts],
    ["Weather", "Failures", "Period · Failed attempts", failed],
  ] as const;
}
export function csvCell(value: string | number) {
  const s = String(value);
  return (
    '"' +
    (/^[\s\p{C}]*[=+@\-＝＋＠－]|^[\t\r\n]/u.test(s) ? "'" : "") +
    s.replaceAll('"', '""') +
    '"'
  );
}
export function csv(input: z.infer<typeof data>, group: string, brief: boolean) {
  const d = data.parse(input),
    r = d.overview.range;
  return [
    [
      "Synthetic sample",
      "Group",
      "Metric",
      "Definition",
      "Value",
      "Start UTC",
      "End exclusive UTC",
      "Snapshot UTC",
    ],
    ...select(d, group, brief).map(([g, k, label, n]) => [
      source(g),
      g,
      k,
      label,
      formatCount(n),
      r.start,
      r.endExclusive,
      d.overview.freshness.asOf,
    ]),
  ]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}
export function source(g: string) {
  return g === "Cases" || g === "Weather" ? g : "Overview";
}
export function select(input: z.infer<typeof data>, group: string, brief: boolean) {
  return metrics(input).filter(
    ([g, k]) =>
      (group === "All" || group === g) &&
      (!brief || g !== "Wardrobe" || k === "Stored garments"),
  );
}
