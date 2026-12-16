import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { appName } from "@/config/public";
import { serverEnv } from "@/config/server";
import { WardrobeBoundary } from "@/features/wardrobes/preview";
import { UsersBoundary } from "@/features/users/preview";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <DashboardShell appName={appName}>
      {serverEnv.DASHBOARD_DATA_MODE === "mock" ? (
        <UsersBoundary>
          <WardrobeBoundary>{children}</WardrobeBoundary>
        </UsersBoundary>
      ) : (
        children
      )}
    </DashboardShell>
  );
}
