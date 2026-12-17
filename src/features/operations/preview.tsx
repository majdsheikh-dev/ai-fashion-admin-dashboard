"use client";
import { useState } from "react";
import { useQueryClient, useIsFetching } from "@tanstack/react-query";
import { FlaskConical, RefreshCw } from "lucide-react";
import { modules } from "@/config/navigation";
import { QueryProvider } from "@/providers/query-provider";
import { PageHeader } from "@/components/shared/headers";
import { Button } from "@/components/ui/button";
import { scenarios, create, weather, type Scenario } from "@/mocks/operations/provider";
import { Weather } from "../weather/view";
import { Directory } from "./directory";
import type { Kind } from "./contracts";
type Module = Kind | "weather";
export function Preview({ kind }: { kind: Module }) {
  const [mode, set] = useState<Scenario>("Normal");
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-accent px-4 py-2 text-sm text-accent-foreground">
        <span className="flex items-center gap-2">
          <FlaskConical size={16} />
          Synthetic data · Local preview
        </span>
        <label>
          Scenario{" "}
          <select
            className="min-h-9 bg-accent"
            value={mode}
            onChange={(e) => set(scenarios.find((v) => v === e.target.value) ?? "Normal")}
          >
            {scenarios
              .filter((_, i) =>
                kind === "weather" ? i < 5 : kind === "notifications" ? i !== 3 : true,
              )
              .map((v) => (
                <option key={v}>{v}</option>
              ))}
          </select>
        </label>
      </div>
      <QueryProvider key={kind + mode}>
        <Session kind={kind} mode={mode} />
      </QueryProvider>
    </div>
  );
}
function Session({ kind, mode }: { kind: Module; mode: Scenario }) {
  const [p] = useState(() => (kind === "weather" ? weather(mode) : create(kind, mode)));
  const client = useQueryClient(),
    busy = useIsFetching(),
    refreshing = useIsFetching({ predicate: (q) => q.state.data !== undefined });
  return (
    <>
      <span className="sr-only" role="status">
        {refreshing ? "Refreshing data" : ""}
      </span>
      <PageHeader
        title={modules[kind].label}
        description={
          {
            weather: "Inspect request volume and service reliability.",
            feedback: "Triage sample cases and prepare responses.",
            notifications: "Prepare messages and preview schedules.",
          }[kind]
        }
        action={
          <Button
            variant="outline"
            disabled={!!busy}
            onClick={() => void client.invalidateQueries()}
          >
            <RefreshCw className={refreshing ? "motion-safe:animate-spin" : undefined} />
            Refresh
          </Button>
        }
      />
      {"read" in p ? <Weather provider={p} /> : <Directory provider={p} />}
    </>
  );
}
