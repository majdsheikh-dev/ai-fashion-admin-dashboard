import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { formatCount } from "./format";
export default function Plot({
  points,
  second,
}: {
  points: { date: string; value: number | null }[];
  second: boolean;
}) {
  return (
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
  );
}
