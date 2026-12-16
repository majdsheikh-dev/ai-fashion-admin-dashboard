import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, RefreshCw, Clock3 } from "lucide-react";
import { modules } from "@/config/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton, Alert, Spinner } from "@/components/ui/feedback";
import { PageHeader, SectionHeader } from "@/components/shared/headers";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { normalizeError } from "@/lib/api/errors";
import { presets, type OverviewProvider, type DateRange } from "../contracts";
import { period, periodLabel, stamp } from "../utils";
import { overviewQuery } from "../queries";
import { HealthPanel } from "./health-panel";
import { SummaryCards } from "./summary-cards";
import { Charts } from "./charts";

export function Dashboard({
  provider,
  scope,
  end,
}: {
  provider: OverviewProvider;
  scope: string;
  end: string;
}) {
  const [days, setDays] = useState<DateRange["days"]>(30);
  const range = period(days, end);
  const { data, isFetching, isError, refetch, error } = useQuery(
    overviewQuery(provider, scope, range),
  );
  const refresh = () => void refetch();
  return (
    <>
      <div className="space-y-3">
        <PageHeader
          title={modules.overview.label}
          description={modules.overview.description}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex min-h-11 items-center gap-1 rounded-md border border-input bg-card ps-3 text-sm font-medium">
                <CalendarDays aria-hidden="true" className="size-4 text-muted-foreground" />
                <select
                  aria-label="Date range"
                  className="min-h-11 rounded-md bg-card px-1"
                  value={days}
                  onChange={(e) => {
                    const next = presets.find((n) => n === Number(e.target.value));
                    if (next) setDays(next);
                  }}
                >
                  {presets.map((n) => (
                    <option key={n} value={n}>
                      Last {n} days
                    </option>
                  ))}
                </select>
              </label>
              <Button className="min-h-11" onClick={refresh} disabled={isFetching}>
                {isFetching ? <Spinner /> : <RefreshCw aria-hidden="true" />}Refresh
              </Button>
            </div>
          }
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>{periodLabel(range)}</p>
          <p role="status" className="flex items-center gap-1.5">
            <Clock3 className="size-3.5" aria-hidden="true" />
            {isFetching
              ? data
                ? "Refreshing overview…"
                : "Loading overview…"
              : data
                ? "Data as of " + stamp(data.freshness.asOf)
                : "Data unavailable"}
          </p>
        </div>
      </div>
      {isError && (
        <Card>
          <ErrorState
            title="Overview unavailable"
            description={
              normalizeError(error) === "invalid"
                ? "The response could not be validated."
                : "The preview provider could not load this period."
            }
            action={<Button onClick={refresh}>Try again</Button>}
          />
        </Card>
      )}
      {!data && !isError && (
        <div aria-hidden="true" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {["a", "b", "c", "d", "e", "f"].map((key) => (
            <Skeleton key={key} className="h-32" />
          ))}
          <Skeleton className="h-72 sm:col-span-3" />
        </div>
      )}
      {data && !isError && (
        <>
          {data.metrics ? (
            <>
              <SummaryCards metrics={data.metrics} days={days} />
              <Charts metrics={data.metrics} />
            </>
          ) : (
            <Card>
              <EmptyState
                title="No data for this period"
                description="The selected sample contains no measurements."
              />
            </Card>
          )}
          <div className="grid gap-4 xl:grid-cols-2">
            <HealthPanel health={data.health} />
            <Card>
              <SectionHeader
                title="Recent activity"
                description="Synthetic examples · Latest snapshot"
              />
              {data.activity.length ? (
                <ul className="divide-y">
                  {data.activity.map((item) => (
                    <li
                      key={item.at}
                      className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
                    >
                      <div>
                        <p className="text-xs font-medium text-accent-foreground">
                          {item.category}
                        </p>
                        {item.action}
                      </div>
                      <time className="text-xs text-muted-foreground" dateTime={item.at}>
                        {stamp(item.at)}
                      </time>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No sample activity</p>
              )}
            </Card>
          </div>
          {data.metrics && (
            <Alert>
              Active users are distinct accounts with at least one app interaction during the
              period. Comparisons use the preceding {days} days. Snapshot totals stay fixed.
            </Alert>
          )}
        </>
      )}
    </>
  );
}
