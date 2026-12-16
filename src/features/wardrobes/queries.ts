import { queryOptions } from "@tanstack/react-query";
import {
  summary,
  garmentDetails,
  garmentId,
  garmentPage,
  listRequest,
  type Collection,
  type ListRequest,
} from "./contracts.ts";
import { validateCatalog } from "./taxonomy.ts";
import { WardrobeError, type WardrobeSource } from "./provider.ts";
export const rootKey = (scope: string) => ["wardrobes", scope] as const;
export const itemKey = (scope: string, id: string) =>
  [...rootKey(scope), "item", garmentId.parse(id)] as const;
export const catalogKey = (scope: string) => [...rootKey(scope), "taxonomy"] as const;
export function catalogQuery({ scope, provider }: WardrobeSource) {
  return queryOptions({
    queryKey: catalogKey(scope),
    queryFn: async ({ signal }) => validateCatalog(await provider.taxonomy(signal)),
  });
}
export function summaryQuery({ scope, provider }: WardrobeSource) {
  return queryOptions({
    queryKey: [...rootKey(scope), "summary"] as const,
    queryFn: async ({ signal }) => summary.parse(await provider.summary(signal)),
  });
}
export function pageQuery(
  { scope, provider }: WardrobeSource,
  collection: Collection,
  input: ListRequest,
) {
  const request = listRequest.parse(input);
  return queryOptions({
    queryKey: [...rootKey(scope), collection, request] as const,
    queryFn: async ({ signal }) => {
      const result = garmentPage.parse(await provider.list(collection, request, signal));
      if (result.page !== request.page || result.pageSize !== request.pageSize)
        throw new WardrobeError("invalid");
      return result;
    },
  });
}
export function garmentQuery({ scope, provider }: WardrobeSource, id: string) {
  return queryOptions({
    queryKey: itemKey(scope, id),
    queryFn: async ({ signal }) => {
      const result = garmentDetails.parse(await provider.detail(id, signal));
      if (result.id !== id) throw new WardrobeError("invalid");
      return result;
    },
  });
}
