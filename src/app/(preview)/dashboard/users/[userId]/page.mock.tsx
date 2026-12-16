import { notFound } from "next/navigation";
import { serverEnv } from "@/config/server";
import { userId } from "@/features/users/contracts";
import { UserProfile } from "@/features/users/components/user-profile";
import { sampleIds } from "@/mocks/users/provider";

export const metadata = { title: "User details · Dashboard preview" };
export const dynamicParams = false;
function enabled() {
  return process.env.NODE_ENV === "development" && serverEnv.DASHBOARD_DATA_MODE === "mock";
}
export function generateStaticParams() {
  return enabled() ? sampleIds.map((userId) => ({ userId })) : [];
}
export default async function UserPage({ params }: { params: Promise<{ userId: string }> }) {
  if (!enabled()) notFound();
  const id = userId.safeParse((await params).userId);
  if (!id.success || !sampleIds.includes(id.data)) notFound();
  return <UserProfile id={id.data} />;
}
