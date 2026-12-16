import {
  dayMs,
  services,
  type Health,
  type DateRange,
} from "../../features/overview/contracts.ts";
export const fixtureEnd = "2026-12-01";
const end = Date.parse(fixtureEnd);

// Each day has an overlapping interval of aggregate activity. No user records.
const days = Array.from({ length: 180 }, (_, i) => {
  const wave = Math.round(145 * Math.sin(i * 1.65) + 90 * Math.sin(i * 0.65) + i * 4);
  const active = 1740 + wave + ((i * 137) % 365);
  const generated = 910 + wave + ((i * 101) % 288);
  const calls = [generated + 500 + ((i * 77) % 400), generated, Math.round(active * 0.42)];
  return {
    date: new Date(end - (180 - i) * dayMs).toISOString().slice(0, 10),
    active,
    registrations: 38 + Math.floor(i / 5) + ((i * 31) % 53),
    generated,
    saved: Math.round(generated * (0.31 + 0.06 * Math.sin(i))),
    offset: i * 103,
    requests: services.map((name, index) => ({
      name,
      successful: calls[index] ?? 0,
      failed: 12 + ((i * 17 + index * 8) % 39),
      meanMs: 116 + index * 58 + ((i * 13) % 70),
    })),
  };
});
const baseUsers = 24000;
const categories = [
  { name: "Tops", items: 51400 },
  { name: "Bottoms", items: 34200 },
  { name: "Shoes", items: 26000 },
  { name: "Outerwear", items: 21500 },
  { name: "Accessories", items: 16500 },
];
const activity = [
  { category: "Catalog", action: "Wardrobe labels reviewed", at: "2026-11-30T23:40:00Z" },
  { category: "Reports", action: "Monthly report prepared", at: "2026-11-30T18:20:00Z" },
  { category: "Styling", action: "Outfit rules reviewed", at: "2026-11-29T14:12:00Z" },
];
const health: Health = {
  "Node.js backend": "Not configured",
  Database: "Not configured",
  "AI services": "Not configured",
  "Weather integration": "Not configured",
};

function aggregate(rows: typeof days) {
  const requests = rows.flatMap((d) => d.requests);
  const stats = services.map((name) => {
    const matches = requests.filter((r) => r.name === name);
    const successful = matches.reduce((n, r) => n + r.successful, 0);
    const failed = matches.reduce((n, r) => n + r.failed, 0);
    const duration = matches.reduce((n, r) => n + r.meanMs * (r.successful + r.failed), 0);
    return { name, successful, failed, meanMs: Math.round(duration / (successful + failed)) };
  });
  // Intervals overlap because every daily count exceeds the offset step.
  const active =
    Math.max(...rows.map((d) => d.offset + d.active)) - Math.min(...rows.map((d) => d.offset));
  return {
    stats,
    summary: {
      active,
      generated: rows.reduce((sum, d) => sum + d.generated, 0),
      successful: stats.reduce((n, r) => n + r.successful, 0),
      failed: stats.reduce((n, r) => n + r.failed, 0),
    },
  };
}
export function fixture(range: DateRange, scenario: string) {
  if (range.endExclusive !== fixtureEnd) throw new RangeError("Unsupported fixture period");
  const rows = days.slice(-range.days);
  const { summary: current, stats } = aggregate(rows);
  const previous = aggregate(days.slice(-2 * range.days, -range.days)).summary;
  const unavailable = scenario === "offline";
  return {
    range,
    freshness: { asOf: fixtureEnd + "T00:00:00Z", source: "synthetic" },
    health: unavailable ? { ...health, "AI services": "Unavailable" } : health,
    activity: scenario === "empty" ? [] : activity,
    metrics:
      scenario === "empty"
        ? null
        : {
            current,
            previous,
            registered: baseUsers + days.reduce((n, d) => n + d.registrations, 0),
            categories,
            items: categories.reduce((n, c) => n + c.items, 0),
            services: unavailable ? "unavailable" : stats,
            daily: rows.map(({ date, active, registrations, generated, saved }) => ({
              date,
              active,
              registrations,
              generated,
              saved: scenario === "partial" ? "unknown" : saved,
            })),
          },
  };
}
