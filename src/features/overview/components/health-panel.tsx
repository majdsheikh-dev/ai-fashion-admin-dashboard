import { healthNames, type Health } from "../contracts";
import { SectionHeader } from "@/components/shared/headers";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/indicators";

export function HealthPanel({ health }: { health?: Health }) {
  return (
    <Card>
      <SectionHeader
        title="System health"
        description="Configuration snapshot · No live checks"
      />
      <ul className="divide-y">
        {healthNames.map((name) => {
          const status = health?.[name] ?? "Not configured";
          return (
            <li
              key={name}
              className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
            >
              {name}
              <StatusBadge
                tone={status === "Unavailable" ? "warning" : "neutral"}
                label={status}
              />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
