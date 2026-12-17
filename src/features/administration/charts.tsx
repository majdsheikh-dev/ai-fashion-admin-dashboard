import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { formatCount, formatShare } from "./format";
import { Card } from "@/components/ui/card";
export function Trend({
  title,
  points,
  second = false,
}: {
  title: string;
  points: { date: string; value: number | null }[];
  second?: boolean;
}) {
  return (
    <Card>
      <h2 className="mb-4 font-semibold">{title}</h2>
      {points.every((p) => p.value === null) ? (
        <p>Unknown</p>
      ) : (
        <div aria-hidden="true" className="h-36 text-xs">
          <ResponsiveContainer
            width="100%"
            height="100%"
            initialDimension={{ width: 300, height: 144 }}
          >
            <BarChart data={points} accessibilityLayer={false}>
              <XAxis
                dataKey="date"
                tickFormatter={(v) => String(v).slice(5)}
                tick={{ fill: "var(--muted-foreground)" }}
              />
              <YAxis
                allowDecimals={false}
                width={46}
                tickFormatter={formatCount}
                tick={{ fill: "var(--muted-foreground)" }}
              />
              <Tooltip
                formatter={(v) => (typeof v === "number" ? formatCount(v) : String(v))}
                contentStyle={{ background: "var(--card)" }}
                itemStyle={{ color: "var(--foreground)" }}
              />
              <Bar
                dataKey="value"
                fill={second ? "var(--chart-2)" : "var(--chart-1)"}
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      <details className="text-sm">
        <summary className="cursor-pointer py-2">Daily values · UTC</summary>
        <table className="w-full text-left">
          <thead>
            <tr>
              <th>Date</th>
              <th>{title}</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.date}>
                <td>{p.date}</td>
                <td>{formatCount(p.value ?? "Unknown")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </Card>
  );
}
export function Distribution({
  title,
  items,
  total,
  showShare = false,
}: {
  title: string;
  items: { label: string; value: number }[];
  total: number;
  showShare?: boolean;
}) {
  return (
    <Card>
      <h2 className="mb-4 font-semibold">{title}</h2>
      {items.map(({ label, value }) => (
        <div key={label} className="mb-2 text-sm">
          <div className="flex justify-between">
            <span>{label}</span>
            <span className="tabular-nums">
              {formatCount(value)}
              {showShare && (
                <span className="text-muted-foreground"> · {formatShare(value, total)}</span>
              )}
            </span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: (total ? (100 * value) / total : 0) + "%" }}
            />
          </div>
        </div>
      ))}
    </Card>
  );
}
