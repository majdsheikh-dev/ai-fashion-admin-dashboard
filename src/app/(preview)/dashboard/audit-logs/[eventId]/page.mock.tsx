import { notFound } from "next/navigation";
import { serverEnv } from "@/config/server";
import { Administration } from "@/features/administration/page";
import { audit } from "@/features/audit/domain";
import { auditIds } from "@/mocks/administration/provider";
export const dynamicParams = false;
export const metadata = { title: "Audit event · Dashboard preview" };
function enabled() {
  return process.env.NODE_ENV === "development" && serverEnv.DASHBOARD_DATA_MODE === "mock";
}
export function generateStaticParams() {
  return enabled() ? auditIds.map((eventId) => ({ eventId })) : [];
}
export default async function Page({ params }: { params: Promise<{ eventId: string }> }) {
  if (!enabled()) notFound();
  const { eventId } = await params;
  if (!audit.shape.id.safeParse(eventId).success || !auditIds.includes(eventId)) notFound();
  return <Administration kind="audit" id={eventId} />;
}
