import { notFound } from "next/navigation";
import { serverEnv } from "@/config/server";
import { garmentIds } from "@/mocks/wardrobes/provider";
import { garmentId } from "@/features/wardrobes/contracts";
import { WardrobeView } from "@/features/wardrobes/components/view";
export const metadata = { title: "Garment details · Dashboard preview" };
export const dynamicParams = false;
function enabled() {
  return process.env.NODE_ENV === "development" && serverEnv.DASHBOARD_DATA_MODE === "mock";
}
export function generateStaticParams() {
  return enabled() ? garmentIds.map((garmentId) => ({ garmentId })) : [];
}
export default async function GarmentPage({
  params,
}: {
  params: Promise<{ garmentId: string }>;
}) {
  if (!enabled()) notFound();
  const id = garmentId.safeParse((await params).garmentId);
  if (!id.success || !garmentIds.includes(id.data)) notFound();
  return <WardrobeView view="details" id={id.data} />;
}
