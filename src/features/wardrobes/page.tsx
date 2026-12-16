import { notFound } from "next/navigation";
import { serverEnv } from "@/config/server";
import { PageHeader, SectionHeader } from "@/components/shared/headers";
import { Card } from "@/components/ui/card";
import { WardrobeView } from "./components/view";
import { WardrobeNav, titles } from "./components/navigation";
export function WardrobePage({ view }: { view: keyof typeof titles }) {
  if (process.env.NODE_ENV !== "development") notFound();
  if (serverEnv.DASHBOARD_DATA_MODE === "mock") return <WardrobeView view={view} />;
  return (
    <div className="space-y-5">
      <PageHeader
        title={titles[view]}
        description="Garment metadata and classification review."
      />
      <WardrobeNav view={view} />
      <Card>
        <SectionHeader title="Wardrobe data disabled" />
        <p className="text-sm text-muted-foreground">
          No data source is connected. Enable the synthetic preview in the development server
          settings to explore garment metadata.
        </p>
      </Card>
    </div>
  );
}
