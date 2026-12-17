import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { modules } from "@/config/navigation";
import { Card } from "@/components/ui/card";
import { DataTableLoadingState, DataTableErrorState } from "@/components/data-table/states";
import { detail } from "../administration/queries";
import { readableUtc } from "../operations/utc";
import type { Provider } from "../administration/contracts";
export function AuditDetail({ provider, id }: { provider: Provider; id: string }) {
  const q = useQuery(detail(provider, id)),
    r = q.data;
  if (q.isError)
    return <DataTableErrorState title="Event unavailable" retry={() => void q.refetch()} />;
  if (r?.kind !== "audit") return <DataTableLoadingState label="Loading event…" />;
  return (
    <Card>
      <h2 className="font-semibold">
        {r.title} · {r.id}
      </h2>
      <dl className="my-4 divide-y text-sm">
        {Object.entries({
          Actor: r.actor,
          Action: r.category,
          Resource: r.resource,
          Reference: r.reference,
          Outcome: r.status,
          Timestamp: readableUtc(r.created),
          Correlation: r.correlation ?? "Unavailable",
          Summary: r.summary,
        }).map(([k, v]) => (
          <div key={k} className="grid gap-1 py-3 sm:grid-cols-2">
            <dt className="text-muted-foreground">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <Link className="text-accent-foreground underline" href={modules.audit.href}>
        Back to audit logs
      </Link>
    </Card>
  );
}
