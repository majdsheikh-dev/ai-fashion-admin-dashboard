import { queryOptions } from "@tanstack/react-query";
import { userPage, userDetails, userId, listRequest, type ListRequest } from "./contracts.ts";
import { UserDataError, type UsersProvider } from "./provider.ts";
export type UserSource = { scope: string; provider: UsersProvider };
export const lists = (scope: string) => ["users", scope, "list"] as const;
export const detailKey = (scope: string, id: string) =>
  ["users", scope, "detail", userId.parse(id)] as const;
export function usersQuery({ scope, provider }: UserSource, input: ListRequest) {
  const request = listRequest.parse(input);
  return queryOptions({
    queryKey: [...lists(scope), request] as const,
    queryFn: async ({ signal }) => {
      const result = userPage.parse(await provider.list(request, signal));
      if (result.page !== request.page || result.pageSize !== request.pageSize)
        throw new UserDataError("invalid");
      return result;
    },
  });
}
export function detailQuery({ scope, provider }: UserSource, id: string) {
  return queryOptions({
    queryKey: detailKey(scope, id),
    queryFn: async ({ signal }) => {
      const result = userDetails.parse(await provider.detail(id, signal));
      if (result.id !== id) throw new UserDataError("invalid");
      return result;
    },
  });
}
