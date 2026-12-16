import { Activity, CircleCheck, CircleX, Percent } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { Card } from "@/components/ui/card";
import { MetricCard } from "@/components/shared/indicators";
import { DataTableErrorState, DataTableLoadingState } from "@/components/data-table/states";
import { weatherQuery } from "../operations/queries";
import { totals, type WeatherProvider } from "./domain";
export function Weather({ provider }: { provider: WeatherProvider }) {
  const [n, set] = useState(7),
    q = useQuery(weatherQuery(provider, n)),
    d = q.data,
    m = d && totals(d);
  return (
    <>
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Weather provider · Not configured</h2>
          <p className="text-sm text-muted-foreground">
            Not connected · No observations or forecasts
          </p>
        </div>
        <label className="text-sm">
          Range{" "}
          <select
            className="min-h-10 rounded-md border bg-field px-3"
            value={n}
            onChange={(e) => set(Number(e.target.value))}
          >
            {[7, 14, 30].map((v) => (
              <option value={v} key={v}>
                {v} days
              </option>
            ))}
          </select>
        </label>
      </Card>
      <p className="text-sm text-muted-foreground">
        Independent snapshot · Dec 1, 2026 at 00:00 UTC
      </p>
      {q.isError ? (
        <DataTableErrorState title="Metrics unavailable" retry={() => void q.refetch()} />
      ) : !m || !d ? (
        <DataTableLoadingState label="Loading metrics…" />
      ) : !m.requests ? (
        <Card>No requests recorded</Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {Object.entries({
              Requests: m.requests,
              Successful: m.success,
              Failed: m.failed,
              "Success rate": m.rate,
            }).map(([label, value], i) => (
              <MetricCard
                icon={[Activity, CircleCheck, CircleX, Percent][i] ?? Activity}
                key={label}
                label={label}
                value={value}
              />
            ))}
          </div>
          <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Card className="min-w-0">
              <section aria-label="Request outcomes" className="mb-5 border-b pb-4">
                <h2 className="font-semibold">Request outcomes</h2>
                <div
                  className="my-3 flex h-3 overflow-hidden rounded-full bg-danger"
                  aria-hidden="true"
                >
                  <span
                    className="bg-success"
                    style={{ width: (100 * m.success) / m.requests + "%" }}
                  />
                </div>
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span>Successful · {m.success}</span>
                  <span>Failed · {m.failed}</span>
                </div>
              </section>
              <h2 className="font-semibold">Request volume</h2>
              <p className="mb-5 text-sm text-muted-foreground">Mean latency · {m.latency}</p>
              <div aria-hidden="true" className="h-56 text-xs">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                  initialDimension={{ width: 300, height: 224 }}
                >
                  <BarChart accessibilityLayer={false} data={d.days}>
                    <XAxis
                      dataKey="date"
                      tickFormatter={(v) => String(v).slice(5)}
                      tick={{ fill: "var(--muted-foreground)" }}
                    />
                    <YAxis width={34} tick={{ fill: "var(--muted-foreground)" }} />
                    <Tooltip
                      contentStyle={{ background: "var(--card)" }}
                      itemStyle={{ color: "var(--foreground)" }}
                    />
                    <Bar
                      dataKey="requests"
                      fill="var(--chart-1)"
                      radius={[5, 5, 0, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <details className="text-sm">
                <summary className="cursor-pointer py-3">Daily data</summary>
                <table className="w-full text-left">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Failed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.days.map((x) => (
                      <tr key={x.date}>
                        <td>{x.date}</td>
                        <td>{x.requests}</td>
                        <td>{x.failed}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </Card>
            <Card>
              <h2 className="mb-3 font-semibold">Recent requests</h2>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr>
                    <th>UTC</th>
                    <th>Outcome</th>
                    <th>ms</th>
                  </tr>
                </thead>
                <tbody>
                  {d.recent.map((r) => (
                    <tr key={r.time} className="border-t">
                      <td className="py-2">{r.time.slice(11, 16)}</td>
                      <td>{r.outcome}</td>
                      <td>{r.ms ?? "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        </>
      )}
    </>
  );
}
