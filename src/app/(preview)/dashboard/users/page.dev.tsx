import { notFound } from "next/navigation";
import { serverEnv } from "@/config/server";
import { modules } from "@/config/navigation";
import { checkPreviewRender } from "@/lib/check-preview-render";
import { PageHeader, SectionHeader } from "@/components/shared/headers";
import { Card } from "@/components/ui/card";
import { UserList } from "@/features/users/components/user-list";

export const metadata = { title: "Users · Dashboard preview" };
export default async function UsersPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  await checkPreviewRender();
  if (serverEnv.DASHBOARD_DATA_MODE === "mock") return <UserList />;
  return (
    <div className="space-y-5">
      <PageHeader title={modules.users.label} description={modules.users.description} />
      <Card>
        <SectionHeader title="User data disabled" />
        <p className="text-sm text-muted-foreground">
          No user directory is connected. Follow the mock preview setup in the README and
          restart development to explore synthetic accounts.
        </p>
      </Card>
    </div>
  );
}
