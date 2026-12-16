"use client";
import Link from "next/link";
import { ArrowLeft, Shirt, Sparkles, Bookmark, Activity } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { modules } from "@/config/navigation";
import { PageHeader, SectionHeader } from "@/components/shared/headers";
import { MetricCard } from "@/components/shared/indicators";
import { ErrorState, LoadingState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { detailQuery } from "../queries";
import { useUserSource } from "../preview";
import { DateLabel, AccountBadge, Initials } from "./identity";
import { StatusAction } from "./status-action";

export function UserProfile({ id }: { id: string }) {
  const query = useQuery(detailQuery(useUserSource(), id));
  const user = query.data;
  return (
    <>
      <PageHeader
        title="User details"
        action={
          <Button asChild variant="outline">
            <Link href={modules.users.href}>
              <ArrowLeft aria-hidden="true" />
              Back to users
            </Link>
          </Button>
        }
      />
      {query.isError ? (
        <Card>
          <ErrorState
            title="User details unavailable"
            description="This sample account could not be loaded."
            action={<Button onClick={() => void query.refetch()}>Try again</Button>}
          />
        </Card>
      ) : !user ? (
        <LoadingState label="Loading user details…" />
      ) : (
        <>
          <Card className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <Initials name={user.name} />
              <div className="min-w-0 wrap-anywhere">
                <h2 className="text-section font-semibold">{user.name}</h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <code className="text-sm text-muted-foreground">{user.id}</code>
              <AccountBadge status={user.status} />
            </div>
          </Card>
          <section
            aria-label="Wardrobe and recommendation totals"
            className="grid gap-3 sm:grid-cols-3"
          >
            <MetricCard label="Wardrobe items" icon={Shirt} value={user.wardrobeItems} />
            <MetricCard
              label="Generated recommendations"
              icon={Sparkles}
              value={user.recommendations.generated}
            />
            <MetricCard
              label="Saved recommendations"
              icon={Bookmark}
              value={user.recommendations.saved}
            />
          </section>
          <div className="grid gap-4 xl:grid-cols-2">
            <Card>
              <SectionHeader
                title="Account activity"
                icon={Activity}
                description="Dates are shown in UTC."
              />
              <dl className="space-y-3 text-sm">
                {[
                  { label: "Registered", value: user.registeredAt },
                  { label: "Last activity", value: user.lastActiveAt },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-wrap justify-between gap-2 border-t pt-3"
                  >
                    <dt className="text-muted-foreground">{item.label}</dt>
                    <dd className="font-medium">
                      <DateLabel value={item.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </Card>
            <Card>
              <SectionHeader
                title="Account status"
                description="Changes apply to this sample only. Reload or switch scenarios to reset."
              />
              <StatusAction user={user} />
            </Card>
          </div>
        </>
      )}
    </>
  );
}
