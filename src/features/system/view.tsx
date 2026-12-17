import { useQuery } from "@tanstack/react-query";
import { Server, Activity } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/shared/headers";
import { StatusBadge } from "@/components/shared/indicators";
import { DataTableLoadingState, DataTableErrorState } from "@/components/data-table/states";
import { formatCount } from "../administration/format";
import { health } from "../administration/queries";
import { readableUtc } from "../operations/utc";
import { capabilities, type HealthProvider } from "./domain";
export function Health({ provider }: { provider: HealthProvider }) {
  const q = useQuery(health(provider));
  return (
    <>
      <Card>
        <SectionHeader
          title="Configuration"
          icon={Server}
          description="All capabilities are disconnected. Actual health is unknown."
        />
        <div className="grid gap-x-6 text-sm lg:grid-cols-2">
          {capabilities.map((c) => (
            <div
              key={c}
              className="flex flex-wrap items-center justify-between gap-2 border-t py-3"
            >
              <span>{c}</span>
              <StatusBadge tone="neutral" label="Not configured" />
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <SectionHeader
          title="Synthetic check history"
          icon={Activity}
          description="Illustrative outcomes and incidents only · No live checks"
        />
        {!!q.data?.length && q.data.every((r) => r.ms === null) && (
          <p role="status" className="mb-3 text-sm text-warning">
            Partial data · Check durations are unavailable.
          </p>
        )}
        {q.isError ? (
          <DataTableErrorState title="History unavailable" retry={() => void q.refetch()} />
        ) : !q.data ? (
          <DataTableLoadingState label="Loading history…" />
        ) : !q.data.length ? (
          "No observations"
        ) : (
          q.data.map((r) => (
            <div
              key={r.component + r.at}
              className="flex flex-wrap items-center justify-between gap-2 border-t py-3 text-sm"
            >
              <div>
                <strong>{r.component}</strong>
                <p className="text-muted-foreground">
                  {r.at ? readableUtc(r.at) : "Not observed"} ·{" "}
                  {r.ms === null ? "Unknown duration" : formatCount(r.ms) + " ms"}
                </p>
              </div>
              <span>
                {r.error ?? "Success"} {r.incident && "· Incident " + r.incident}
              </span>
              <StatusBadge
                label={r.state}
                tone={
                  r.state === "Healthy"
                    ? "success"
                    : r.state === "Unavailable"
                      ? "danger"
                      : "warning"
                }
              />
            </div>
          ))
        )}
      </Card>
    </>
  );
}
