import { CircleAlert, Inbox } from "lucide-react";
import type { ReactNode } from "react";
import { Spinner } from "@/components/ui/feedback";

export function LoadingState({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground"
    >
      <Spinner />
      {label}
    </div>
  );
}

type StateProps = { title: string; description: string; action?: ReactNode };
function State({
  title,
  description,
  action,
  error = false,
}: StateProps & { error?: boolean }) {
  return (
    <div className="grid justify-items-center gap-3 py-4 text-center">
      {error ? (
        <CircleAlert aria-hidden="true" className="text-danger" />
      ) : (
        <Inbox aria-hidden="true" className="text-muted-foreground" />
      )}
      <div role={error ? "alert" : "status"}>
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function EmptyState(props: StateProps) {
  return <State {...props} />;
}
export function ErrorState(props: StateProps) {
  return <State {...props} error />;
}
