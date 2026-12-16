import type { ReactNode } from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SectionHeader } from "@/components/shared/headers";
import { Card } from "@/components/ui/card";
import type { Metrics } from "../contracts";
import { format, rate, shortDate } from "../utils";

const palette = [
  "var(--chart-1)",
  "var(--chart-5)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-6)",
];
const tick = { fontSize: 11, fill: "var(--muted-foreground)" };
const tip = {
  isAnimationActive: false,
  contentStyle: {
    borderRadius: 10,
    background: "var(--popover)",
    border: "1px solid var(--border)",
    fontSize: 13,
  },
  itemStyle: { color: "var(--popover-foreground)" },
  cursor: { stroke: "var(--muted-foreground)", fill: "var(--muted)" },
  formatter: (value: unknown) => (typeof value === "number" ? format(value) : "Unknown"),
};
function Table({
  title,
  headers,
  rows,
}: {
  title: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <details className="mt-3 border-t pt-1">
      <summary className="w-fit cursor-pointer py-2 text-sm font-medium text-accent-foreground">
        View data<span className="sr-only"> for {title}</span>
      </summary>
      <div
        role="region"
        aria-label={title + " data"}
        tabIndex={0}
        className="max-h-64 overflow-auto"
      >
        <table className="w-full text-start text-xs tabular-nums">
          <caption className="sr-only">{title}</caption>
          <thead className="sticky top-0 bg-muted">
            <tr>
              {headers.map((h) => (
                <th key={h} scope="col" className="p-2 text-start">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, ...cells]) => (
              <tr key={label} className="border-b">
                <th scope="row" className="p-2 text-start font-medium">
                  {label}
                </th>
                {cells.map((v, i) => (
                  <td key={headers[i + 1]} className="p-2">
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
type PanelProps = {
  title: string;
  description: string;
  children: ReactNode;
  headers: string[];
  rows: string[][];
};
function Panel({ title, description, children, headers, rows }: PanelProps) {
  return (
    <Card className="p-4 sm:p-5">
      <SectionHeader title={title} description={description} />
      {children}
      <Table title={title} headers={headers} rows={rows} />
    </Card>
  );
}
function Trend({
  daily,
  series,
}: {
  daily: Metrics["daily"];
  series: "active" | "registrations" | "generated";
}) {
  const engagement = series === "generated";
  const showSaved = daily.every((d) => typeof d.saved === "number");
  const [title, label] =
    series === "active"
      ? ["User activity", "Daily active users"]
      : series === "registrations"
        ? ["User growth", "New registrations"]
        : ["Recommendation engagement", "Generated"];
  return (
    <Panel
      title={title}
      description={
        engagement
          ? "Daily recommendations · Generated (solid)" +
            (showSaved ? " and saved (dashed)" : " · Saves unknown")
          : label + " · Daily count"
      }
      headers={["Date (UTC)", label, ...(engagement ? ["Saved"] : [])]}
      rows={daily.map((row) => [
        row.date,
        format(row[series]),
        ...(engagement ? [format(row.saved)] : []),
      ])}
    >
      <ResponsiveContainer width="100%" height={210}>
        <ComposedChart
          data={daily}
          aria-label={title + " by day"}
          margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
        >
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
          <XAxis
            dataKey="date"
            tickFormatter={shortDate}
            tick={tick}
            minTickGap={20}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
          />
          <YAxis
            width={42}
            allowDecimals={false}
            tickFormatter={format}
            tick={tick}
            axisLine={false}
            tickLine={false}
            domain={[0, "auto"]}
          />
          <Tooltip {...tip} />
          {series === "registrations" ? (
            <Bar
              name={label}
              dataKey={series}
              fill="var(--chart-5)"
              maxBarSize={24}
              radius={[3, 3, 0, 0]}
              isAnimationActive={false}
            />
          ) : (
            <Area
              name={label}
              dataKey={series}
              stroke="var(--chart-1)"
              strokeWidth={2.5}
              fill="var(--chart-1)"
              fillOpacity={0.12}
              isAnimationActive={false}
            />
          )}
          {engagement && showSaved && (
            <Line
              dataKey="saved"
              name="Saved"
              stroke="var(--chart-2)"
              strokeDasharray="5 3"
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </Panel>
  );
}
function Categories({ metrics }: { metrics: Metrics }) {
  const slices = metrics.categories.map((row, i) => ({
    ...row,
    fill: palette[i % palette.length],
  }));
  return (
    <Panel
      title="Wardrobe categories"
      description="Items by category · Snapshot"
      headers={["Category", "Items"]}
      rows={slices.map((c) => [c.name, format(c.items)])}
    >
      <div className="flex min-h-[210px] flex-wrap items-center justify-center gap-4">
        <div className="relative w-44">
          <ResponsiveContainer width="100%" height={176}>
            <PieChart aria-label="Wardrobe items by category">
              <Pie
                data={slices}
                nameKey="name"
                dataKey="items"
                innerRadius={58}
                outerRadius={84}
                stroke="var(--card)"
                strokeWidth={3}
                isAnimationActive={false}
              />
              <Tooltip {...tip} />
            </PieChart>
          </ResponsiveContainer>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid place-content-center text-center"
          >
            <strong className="text-lg">{format(metrics.items)}</strong>
            <span className="text-xs text-muted-foreground">Items</span>
          </div>
        </div>
        <ol className="min-w-40 flex-1 space-y-3">
          {slices.map((c) => (
            <li key={c.name} className="flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2">
                <svg width="10" height="10" aria-hidden="true">
                  <circle cx="5" cy="5" r="5" fill={c.fill} />
                </svg>
                {c.name}
              </span>
              <b className="font-medium tabular-nums">{format(c.items)}</b>
            </li>
          ))}
        </ol>
      </div>
    </Panel>
  );
}
function Requests({ services }: { services: Metrics["services"] }) {
  const title = "AI service requests";
  if (!Array.isArray(services))
    return (
      <Card>
        <SectionHeader title={title} />
        <p role="status">Service breakdown · {format(services)}</p>
      </Card>
    );
  const rows = services.map((row) => {
    const success = rate(row);
    return [
      row.name,
      format(row.successful + row.failed),
      format(row.successful),
      format(row.failed),
      success === null ? "Not applicable" : success.toFixed(2) + "%",
      success === null ? "Not applicable" : (100 - success).toFixed(2) + "%",
      format(row.meanMs),
    ];
  });
  const labels = {
    "Clothing recognition": "Recognition",
    "Outfit recommendations": "Outfits",
    "Color and style": "Color & style",
  };
  return (
    <Panel
      title={title}
      description="Request outcomes · Success does not measure model accuracy"
      headers={["Service", "Total", "Succeeded", "Failed", "Success", "Errors", "Mean ms"]}
      rows={rows}
    >
      <div className="mb-1 flex flex-wrap gap-4 text-xs">
        <span>■ Successful · lower</span>
        <span>□ Failed · upper</span>
      </div>
      <ResponsiveContainer width="100%" height={152}>
        <ComposedChart data={services} aria-label={title + " by outcome"}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="name"
            tickFormatter={(name: keyof typeof labels) => labels[name]}
            tick={tick}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            width={46}
            tick={tick}
            tickFormatter={format}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip {...tip} />
          <Bar
            dataKey="successful"
            name="Successful"
            stackId="requests"
            fill="var(--chart-5)"
            maxBarSize={48}
            isAnimationActive={false}
          />
          <Bar
            dataKey="failed"
            name="Failed"
            stackId="requests"
            fill="var(--chart-4)"
            maxBarSize={48}
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
      <ul className="space-y-2 text-xs">
        {rows.map(([name, total, , failed, success, , mean]) => (
          <li key={name} className="flex flex-wrap justify-between gap-1">
            <span className="font-medium">{name}</span>
            <span className="text-muted-foreground">
              {total} · {success} success · {failed} failed · {mean} ms avg
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
export function Charts({ metrics }: { metrics: Metrics }) {
  return (
    <section aria-label="Overview charts" className="grid items-start gap-4 xl:grid-cols-2">
      <Trend daily={metrics.daily} series="active" />
      <Trend daily={metrics.daily} series="registrations" />
      <Categories metrics={metrics} />
      <Requests services={metrics.services} />
      <div className="min-w-0 xl:col-span-2">
        <Trend daily={metrics.daily} series="generated" />
      </div>
    </section>
  );
}
