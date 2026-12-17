import { notFound } from "next/navigation";
import { checkPreviewRender } from "@/lib/check-preview-render";
import { destinationFor, destinations, modules } from "@/config/navigation";
import { ModulePreview } from "@/components/layout/module-preview";

export const dynamicParams = false;

export function generateStaticParams() {
  return destinations
    .filter(
      (item) =>
        item.href !== modules.overview.href &&
        item.href !== modules.users.href &&
        item.href !== modules.analytics.href &&
        item.href !== modules.admins.href &&
        item.href !== modules.security.href &&
        item.href !== modules.audit.href &&
        item.href !== modules.system.href &&
        item.href !== modules.settings.href &&
        item.href !== modules.weather.href &&
        item.href !== modules.feedback.href &&
        item.href !== modules.notifications.href &&
        item.href !== modules.wardrobes.href,
    )
    .map(({ href }) => ({ segments: href.split("/").slice(2) }));
}

type Props = { params: Promise<{ segments: string[] }> };

async function resolveModule({ params }: Props) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { segments } = await params;
  if (segments.some((part) => part.includes("/"))) notFound();
  const item = destinationFor([modules.overview.href, ...segments].join("/"));
  if (
    !item ||
    item.href === modules.analytics.href ||
    item.href === modules.admins.href ||
    item.href === modules.security.href ||
    item.href === modules.audit.href ||
    item.href === modules.system.href ||
    item.href === modules.settings.href ||
    item.href === modules.weather.href ||
    item.href === modules.feedback.href ||
    item.href === modules.notifications.href ||
    item.href === modules.wardrobes.href ||
    item.href === modules.users.href ||
    item.href === modules.overview.href
  )
    notFound();
  return item;
}

export async function generateMetadata(props: Props) {
  const item = await resolveModule(props);
  return { title: `${item.label} · Dashboard preview` };
}

export default async function DashboardPage(props: Props) {
  const item = await resolveModule(props);
  await checkPreviewRender();
  return <ModulePreview item={item} />;
}
