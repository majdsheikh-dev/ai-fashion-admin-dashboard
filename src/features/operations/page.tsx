import { notFound } from "next/navigation";
import { serverEnv } from "@/config/server";
import { modules } from "@/config/navigation";
import { Card } from "@/components/ui/card";
import { PageHeader, SectionHeader } from "@/components/shared/headers";
import { Preview } from "./preview";
import type { Kind } from "./contracts";
export function Operations({ kind }: { kind: Kind | "weather" }) {
  if (process.env.NODE_ENV !== "development") notFound();
  if (serverEnv.DASHBOARD_DATA_MODE !== "mock")
    return (
      <div className="space-y-4">
        <PageHeader title={modules[kind].label} description={modules[kind].description} />
        <Card>
          <SectionHeader title="Operations data disabled" />
          <p className="mt-2 text-sm text-muted-foreground">
            No service connected. Enable mock mode in the local development settings and restart
            the server to explore synthetic records.
          </p>
        </Card>
      </div>
    );
  return <Preview kind={kind} />;
}
