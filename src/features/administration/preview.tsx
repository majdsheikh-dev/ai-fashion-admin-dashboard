"use client";
import { useState, useEffect } from "react";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/headers";
import { modules } from "@/config/navigation";
import { QueryProvider } from "@/providers/query-provider";
import { scenarios, type Scenario } from "@/mocks/operations/provider";
import {
  aggregates,
  directory,
  preferences,
  observations,
} from "@/mocks/administration/provider";
import { Analytics } from "../analytics/view";
import { Settings } from "../settings/view";
import { Health } from "../system/view";
import { Directory } from "./directory";
import { AuditDetail } from "../audit/view";
import type { Kind } from "./contracts";
export type Props = { kind: Kind | "analytics" | "settings" | "system"; id?: string };
export function Preview(props: Props) {
  const { kind, id } = props;
  const [mode, set] = useState<Scenario>("Normal");
  const [recovered, setRecovered] = useState(false);
  const options = scenarios.filter((v) => {
    switch (v) {
      case "Missing detail":
        return !!id || kind === "security" || kind === "admins";
      case "Partial":
        return kind === "analytics" || kind === "system";
      case "Empty":
        return !id && kind !== "settings";
      case "Mutation failure":
      case "Version conflict":
        return kind === "admins" || kind === "security" || kind === "settings";
      default:
        return true;
    }
  });
  return (
    <div className="administration-preview space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-accent px-4 py-2 text-sm text-accent-foreground">
        <span className="flex items-center gap-2">
          <FlaskConical size={16} />
          Synthetic data · {modules[kind].group}
        </span>
        <label>
          Scenario{" "}
          <select
            className="min-h-9 bg-accent"
            value={mode}
            onChange={(e) => {
              setRecovered(false);
              set(options.find((o) => o === e.target.value) ?? "Normal");
            }}
          >
            {options.map((v) => (
              <option key={v} value={v}>
                {v === "Provider failure" && recovered ? "Recovered" : v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <QueryProvider key={kind + mode + id}>
        <Session {...props} mode={mode} setRecovered={setRecovered} />
      </QueryProvider>
    </div>
  );
}
function Session({
  kind,
  mode,
  id,
  setRecovered,
}: Props & { mode: Scenario; setRecovered: (v: boolean) => void }) {
  const [view] = useState(() => {
    switch (kind) {
      case "settings":
        return <Settings provider={preferences(mode)} />;
      case "analytics":
        return <Analytics provider={aggregates(mode)} />;
      case "system":
        return <Health provider={observations(mode)} />;
      default: {
        const p = directory(kind, mode);
        return id ? <AuditDetail provider={p} id={id} /> : <Directory provider={p} />;
      }
    }
  });
  const c = useQueryClient(),
    busy = useIsFetching(),
    refreshing = useIsFetching({ predicate: (q) => q.state.data !== undefined });
  useEffect(() => {
    if (mode !== "Provider failure") return;
    return c.getQueryCache().subscribe((event) => {
      if (event.type === "updated" && event.action.type === "success") setRecovered(true);
    });
  }, [c, mode, setRecovered]);
  const descriptions = {
    analytics: "Explore trends and prepare local aggregate reports.",
    admins: "Fictional staff only · Authentication and sessions unavailable.",
    security: "Sample events only · Security configuration not connected.",
    audit: "Read-only examples · Independent of your local actions.",
    system: "Logical capabilities · No live telemetry or service connections.",
    settings: "Local appearance, temporary defaults and proposed policies.",
  };
  return (
    <>
      <span className="sr-only" role="status">
        {refreshing ? "Refreshing data" : ""}
      </span>
      <PageHeader
        title={id ? "Audit event" : modules[kind].label}
        description={descriptions[kind]}
        action={
          <Button
            variant="outline"
            disabled={!!busy}
            onClick={() => void c.invalidateQueries()}
          >
            <RefreshCw className={refreshing ? "motion-safe:animate-spin" : undefined} />
            Refresh
          </Button>
        }
      />
      {view}
    </>
  );
}
