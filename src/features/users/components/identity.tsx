import { Avatar } from "@/components/ui/navigation";
import { StatusBadge } from "@/components/shared/indicators";
import type { UserSummary } from "../contracts";
export function AccountBadge({ status }: { status: UserSummary["status"] }) {
  return status === "active" ? (
    <StatusBadge tone="success" label="Active" />
  ) : (
    <StatusBadge tone="warning" label="Suspended" />
  );
}
export function Initials({ name }: { name: string }) {
  return (
    <span aria-hidden="true">
      <Avatar
        label={name}
        initials={name
          .split(" ")
          .map((part) => part.charAt(0))
          .join("")
          .slice(0, 2)}
      />
    </span>
  );
}
const formatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
export function DateLabel({ value }: { value: string | null }) {
  return value ? (
    <time dateTime={value}>{formatter.format(new Date(value))}</time>
  ) : (
    <span className="text-muted-foreground">No activity</span>
  );
}
