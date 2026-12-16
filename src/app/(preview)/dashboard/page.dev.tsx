import Link from "next/link";
import { notFound } from "next/navigation";
import { serverEnv } from "@/config/server";
import { modules } from "@/config/navigation";
import { ModuleIcon } from "@/components/layout/module-icon";
import { NavigationSearch } from "@/components/layout/navigation-search";
import { SectionHeader, PageHeader } from "@/components/shared/headers";
import { Card } from "@/components/ui/card";
import { Preview } from "@/features/overview/preview";
import { HealthPanel } from "@/features/overview/components/health-panel";

export const metadata = { title: "Overview · Dashboard preview" };
const shortcuts = [
  modules.users,
  modules.wardrobes,
  modules.recognition,
  modules.recommendations,
  modules.analytics,
  modules.security,
];
export default function OverviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <div className="space-y-6">
      {serverEnv.DASHBOARD_DATA_MODE === "mock" ? (
        <Preview />
      ) : (
        <>
          <PageHeader
            title={modules.overview.label}
            description={modules.overview.description}
          />
          <div className="grid gap-4 xl:grid-cols-2">
            <Card>
              <SectionHeader title="Overview data disabled" />
              <p className="text-sm leading-6 text-muted-foreground">
                No data source is connected. To explore synthetic metrics, follow the mock
                preview setup in the project README and restart the local development server.
              </p>
            </Card>
            <HealthPanel />
          </div>
        </>
      )}
      <section>
        <SectionHeader title="Quick access" action={<NavigationSearch launcher />} />
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shortcuts.map((item) => (
            <li key={item.href}>
              <Link
                tabIndex={0}
                href={item.href}
                className="flex h-full items-center gap-3 rounded-lg border bg-card p-4 text-sm font-medium hover:border-brand"
              >
                <ModuleIcon
                  href={item.href}
                  className="size-5 shrink-0 text-accent-foreground"
                />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
