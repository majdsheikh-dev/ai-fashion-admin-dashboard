import { notFound } from "next/navigation";
import { serverEnv } from "@/config/server";
import { modules } from "@/config/navigation";
import { PageHeader, SectionHeader } from "@/components/shared/headers";
import { Card } from "@/components/ui/card";
import { Preview, type Props } from "./preview";
export function Administration(props: Props) {
  if (process.env.NODE_ENV !== "development") notFound();
  const item = modules[props.kind];
  if (serverEnv.DASHBOARD_DATA_MODE !== "mock")
    return (
      <div className="administration-preview space-y-4">
        <PageHeader title={item.label} description={item.description} />
        <Card>
          <SectionHeader title={item.group + " data disabled"} />
          No service connected. Enable mock mode locally and restart the development server to
          see synthetic examples.
        </Card>
      </div>
    );
  return <Preview {...props} />;
}
