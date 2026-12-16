import { queryOptions } from "@tanstack/react-query";
import {
  overviewSchema,
  rangeSchema,
  type OverviewProvider,
  type DateRange,
} from "./contracts";

export function overviewQuery(provider: OverviewProvider, scope: string, input: DateRange) {
  const range = rangeSchema.parse(input);
  return queryOptions({
    queryKey: ["overview", scope, range] as const,
    queryFn: async ({ signal }) => {
      const response = overviewSchema.parse(await provider(range, signal));
      if (
        response.range.start !== range.start ||
        response.range.endExclusive !== range.endExclusive
      )
        throw new Error("Unexpected period");
      return response;
    },
  });
}
