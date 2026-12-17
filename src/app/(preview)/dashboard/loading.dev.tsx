import { Skeleton } from "@/components/ui/feedback";
import { LoadingState } from "@/components/shared/states";
export default function Loading() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-10 w-full" />
      <div className="flex flex-wrap items-center justify-between">
        <Skeleton className="h-8 w-44" />
        <LoadingState label="Loading module…" />
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {["a", "b", "c", "d"].map((k) => (
          <Skeleton key={k} className="h-28" />
        ))}
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}
