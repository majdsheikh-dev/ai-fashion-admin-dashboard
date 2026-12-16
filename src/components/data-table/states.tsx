import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";

export function DataTableLoadingState({ label }: { label: string }) {
  return (
    <div className="grid min-h-52 place-items-center border-t">
      <LoadingState label={label} />
    </div>
  );
}
export function DataTableEmptyState({
  filtered,
  description,
  clear,
}: {
  filtered: boolean;
  description: string;
  clear: () => void;
}) {
  return (
    <div className="border-t p-6">
      <EmptyState
        title={filtered ? "No matching results" : "No records yet"}
        description={description}
        action={
          filtered && (
            <Button variant="outline" onClick={clear}>
              Reset search and filters
            </Button>
          )
        }
      />
    </div>
  );
}
export function DataTableErrorState({ title, retry }: { title: string; retry: () => void }) {
  return (
    <div className="border-t p-6">
      <ErrorState
        title={title}
        description="We couldn’t load this page. Try the request again."
        action={
          <Button variant="outline" onClick={retry}>
            Try again
          </Button>
        }
      />
    </div>
  );
}
