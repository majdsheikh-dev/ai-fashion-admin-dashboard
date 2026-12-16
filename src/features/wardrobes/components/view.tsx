"use client";
import { useQuery, useQueryClient, useIsFetching } from "@tanstack/react-query";
import { RefreshCw, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/headers";
import { Button } from "@/components/ui/button";
import { DataTableErrorState, DataTableLoadingState } from "@/components/data-table/states";
import { catalogQuery, rootKey } from "../queries";
import { useWardrobes } from "../preview";
import { titles, base, WardrobeNav } from "./navigation";
import { Directory } from "./directory";
import { Taxonomy } from "./taxonomy";
import { GarmentDetails } from "./details";

type Props = { view: keyof typeof titles } | { view: "details"; id: string };
const descriptions = {
  directory: "Review garment metadata.",
  taxonomy: "Manage the labels available for garment reviews.",
  review: "Check predicted labels and review previous decisions.",
  details: "Compare the original suggestion with current metadata.",
};
export function WardrobeView(props: Props) {
  const { view } = props;
  const source = useWardrobes();
  const query = useQuery(catalogQuery(source));
  const client = useQueryClient();
  const queryKey = rootKey(source.scope);
  const busy = useIsFetching({ queryKey }) > 0;
  return (
    <>
      <PageHeader
        title={view === "details" ? "Garment details" : titles[view]}
        description={descriptions[view]}
        action={
          <div className="flex flex-wrap gap-2">
            {view === "details" && (
              <Button variant="outline" asChild>
                <Link href={base}>
                  <ArrowLeft aria-hidden="true" />
                  Back to directory
                </Link>
              </Button>
            )}
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => void client.invalidateQueries({ queryKey })}
            >
              <RefreshCw aria-hidden="true" />
              <span className="max-sm:sr-only">Refresh</span>
            </Button>
          </div>
        }
      />
      <WardrobeNav view={view} />
      {query.isError ? (
        <DataTableErrorState title="Wardrobe unavailable" retry={() => void query.refetch()} />
      ) : !query.data ? (
        <DataTableLoadingState label="Loading wardrobe…" />
      ) : props.view === "details" ? (
        <GarmentDetails key={props.id} id={props.id} data={query.data} />
      ) : view === "taxonomy" ? (
        <Taxonomy data={query.data} />
      ) : (
        <Directory
          collection={props.view === "review" ? "review" : "directory"}
          data={query.data}
        />
      )}
    </>
  );
}
