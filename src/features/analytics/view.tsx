import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TableSelect } from "@/components/data-table/controls";
import { DataTableLoadingState, DataTableErrorState } from "@/components/data-table/states";
import { MetricCard } from "@/components/shared/indicators";
import { readableUtc } from "../operations/utc";
import { formatCount } from "../administration/format";
import { Trend, Distribution } from "../administration/charts";
import { analytics } from "../administration/queries";
import { csv, metrics, select, source, groups, type AnalyticsProvider } from "./domain";
export function Analytics({ provider: p }: { provider: AnalyticsProvider }) {
  const [days, range] = useState(7),
    [group, choose] = useState("All"),
    [type, set] = useState("Summary"),
    [time, generate] = useState("");
  const q = useQuery(analytics(p, days)),
    d = q.data,
    m = d?.overview.metrics;
  if (q.isError)
    return <DataTableErrorState title="Analytics unavailable" retry={() => void q.refetch()} />;
  if (!d) return <DataTableLoadingState label="Loading analytics…" />;
  if (!m) return <Card>No activity available</Card>;
  const brief = type === "Summary",
    rows = select(d, group, brief);
  return (
    <>
      {m.daily.some((row) => typeof row.saved !== "number") && (
        <p role="status" className="text-sm text-warning">
          Partial data · Saved outfit counts are unavailable for this period.
        </p>
      )}
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Report builder</h2>
          <p className="text-sm text-muted-foreground">
            Sample as of {readableUtc(d.overview.freshness.asOf)}
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3 text-sm [&_label]:grid [&_label]:flex-auto [&_label]:gap-1">
          <label>
            Date range
            <TableSelect
              label="Date range"
              value={String(days)}
              options={[7, 30].map((n) => ({ label: n + " days", value: String(n) }))}
              onChange={(v) => {
                range(Number(v));
                generate("");
              }}
            />
          </label>
          <label>
            Report type
            <TableSelect
              label="Report type"
              value={type}
              onChange={(v) => {
                set(v);
                generate("");
              }}
              options={["Summary", "Category breakdown"].map((value) => ({
                value,
                label: value,
              }))}
            />
          </label>
          <label>
            Metric group
            <TableSelect
              label="Metric group"
              value={group}
              onChange={(v) => {
                choose(v);
                generate("");
              }}
              options={["All", ...groups].map((value) => ({ value, label: value }))}
            />
          </label>
          <Button onClick={() => generate(new Date().toISOString())}>Preview report</Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Overview, Cases and Weather are independent samples. Category breakdown expands
          Wardrobe only.
        </p>
      </Card>
      {time && (
        <Card className="space-y-3 text-sm">
          <h2 className="font-semibold">Local report · {type}</h2>
          <p role="status">
            Generated {readableUtc(time)} · {days} days from {d.overview.range.start} UTC
          </p>
          {rows.map(([g, k, label, n]) => (
            <div key={k} className="flex justify-between gap-2 border-b pb-2">
              <div>
                {k}
                <p className="text-muted-foreground">
                  {source(g)} · {label}
                </p>
              </div>
              <strong className="tabular-nums">{formatCount(n)}</strong>
            </div>
          ))}
          <Button
            onClick={() => {
              const a = document.createElement("a");
              a.href =
                "data:text/csv;charset=utf-8," + encodeURIComponent(csv(d, group, brief));
              a.download = "synthetic-" + days + "d.csv";
              a.click();
            }}
          >
            <FileDown />
            Export CSV
          </Button>
        </Card>
      )}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics(d)
          .slice(0, 4)
          .map(([, k, label, value]) => (
            <MetricCard key={k} label={k} value={formatCount(value)} description={label} />
          ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {(["registrations", "active", "generated", "saved"] as const).map((field, i) => (
          <Trend
            key={field}
            second={i % 2 === 1}
            title={
              ["Registrations", "Daily unique users", "Generated outfits", "Saved outfits"][
                i
              ] ?? field
            }
            points={m.daily.map((row) => ({
              date: row.date,
              value: typeof row[field] === "number" ? row[field] : null,
            }))}
          />
        ))}
        <Distribution
          showShare
          title="Wardrobe · Snapshot"
          total={m.items}
          items={m.categories.map((c) => ({ label: c.name, value: c.items }))}
        />
        <Card className="space-y-3 text-sm">
          <h2 className="font-semibold">Sample totals</h2>
          <p>Overview · {formatCount(m.registered)} accounts all-time</p>
          <p>Wardrobe · {formatCount(m.items)} stored items at snapshot</p>
          <p className="border-t pt-3">
            Cases · {formatCount(d.feedback)} general feedback · {formatCount(d.complaints)}{" "}
            complaints
          </p>
          <p>
            Weather · {formatCount(d.attempts)} attempts · {formatCount(d.failed)} failed
          </p>
          <p className="text-muted-foreground">
            Cases and Weather cover the selected {days} days independently.
          </p>
        </Card>
      </div>
    </>
  );
}
