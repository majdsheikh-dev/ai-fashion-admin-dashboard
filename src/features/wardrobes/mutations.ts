import { mutationOptions, type QueryClient } from "@tanstack/react-query";
import {
  reviewResult,
  taxonomyResult,
  reviewRequest,
  taxonomyRequest,
  type ReviewRequest,
  type TaxonomyRequest,
} from "./contracts.ts";
import { itemKey, rootKey, catalogKey } from "./queries.ts";
import { WardrobeError, type WardrobeSource } from "./provider.ts";
import { validateCatalog } from "./taxonomy.ts";

async function reconcile(client: QueryClient, scope: string, groups: string[]) {
  for (const group of groups) {
    const queryKey = [...rootKey(scope), group];
    client.removeQueries({ queryKey, type: "inactive" });
    await client.invalidateQueries({ queryKey });
  }
}
export function reviewMutation({ scope, provider }: WardrobeSource, client: QueryClient) {
  return mutationOptions({
    retry: false,
    gcTime: 0,
    mutationFn: async (input: ReviewRequest) => {
      const request = reviewRequest.parse(input);
      const { updated } = reviewResult.parse(await provider.review(request));
      const expected = {
        confirm: "confirmed",
        correct: "corrected",
        return: "pending",
      } as const;
      if (
        updated.id !== request.id ||
        updated.version <= request.version ||
        updated.status !== expected[request.action]
      )
        throw new WardrobeError("invalid");
      return updated;
    },
    onSuccess: async (updated) => {
      const key = itemKey(scope, updated.id);
      await client.cancelQueries({ queryKey: key });
      client.setQueryData(key, updated);
      await reconcile(client, scope, ["directory", "review", "summary", "taxonomy"]);
    },
  });
}
export function taxonomyMutation({ scope, provider }: WardrobeSource, client: QueryClient) {
  return mutationOptions({
    retry: false,
    gcTime: 0,
    mutationFn: async (input: TaxonomyRequest) => {
      const request = taxonomyRequest.parse(input);
      const result = validateCatalog(
        taxonomyResult.parse(await provider.edit(request)).updated,
      );
      if (result.version <= request.version) throw new WardrobeError("invalid");
      return result;
    },
    onSuccess: async (updated) => {
      const queryKey = catalogKey(scope);
      await client.cancelQueries({ queryKey });
      client.setQueryData(queryKey, updated);
      // Lists and details resolve stable IDs through this catalog at render time.
    },
  });
}
