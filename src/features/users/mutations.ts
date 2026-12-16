import { mutationOptions, type QueryClient } from "@tanstack/react-query";
import { actionResult, changeRequest, type ChangeRequest } from "./contracts.ts";
import { UserDataError } from "./provider.ts";
import { detailKey, lists, type UserSource } from "./queries.ts";

export function changeStatus(source: UserSource, client: QueryClient) {
  return mutationOptions({
    retry: false,
    gcTime: 0,
    mutationFn: async (input: ChangeRequest) => {
      const request = changeRequest.parse(input);
      const { updated } = actionResult.parse(await source.provider.change(request));
      if (
        updated.id !== request.id ||
        updated.status !== request.to ||
        updated.version <= request.version
      )
        throw new UserDataError("invalid");
      return updated;
    },
    onSuccess: async (updated) => {
      const key = detailKey(source.scope, updated.id);
      await client.cancelQueries({ queryKey: ["users", source.scope] });
      client.setQueryData(key, updated);
      // Discard inactive pages so Back cannot paint pre-change data while refetching.
      const queryKey = lists(source.scope);
      client.removeQueries({ queryKey, type: "inactive" });
      await client.invalidateQueries({ queryKey });
    },
  });
}
