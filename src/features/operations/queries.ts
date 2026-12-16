import { queryOptions, mutationOptions, type QueryClient } from "@tanstack/react-query";
import {
  page,
  record,
  request,
  target,
  command,
  type Request,
  type Provider,
  type Command,
} from "./contracts.ts";
import { report, type WeatherProvider } from "../weather/domain.ts";
export function weatherQuery(provider: WeatherProvider, n: number) {
  return queryOptions({
    queryKey: ["weather", n],
    queryFn: async ({ signal }) => {
      const data = report.parse(await provider.read(n, signal));
      if (data.days.length && data.days.length !== n) throw Error();
      return data;
    },
  });
}
export function listQuery(p: Provider, f: Request) {
  const params = request.parse(f);
  return queryOptions({
    queryKey: [p.kind, "list", params],
    queryFn: async ({ signal }) => {
      const data = page.parse(await p.list(params, signal));
      if (
        data.rows.some((r) => r.kind !== p.kind) ||
        data.rows.length !==
          Math.min(params.size, Math.max(0, data.total - (params.page - 1) * params.size))
      )
        throw Error();
      return data;
    },
  });
}
export function detailQuery(p: Provider, id: string) {
  return queryOptions({
    queryKey: [p.kind, "detail", id],
    queryFn: async ({ signal }) => {
      const r = record.parse(await p.detail(target.parse(id), signal));
      if (r.kind !== p.kind || r.id !== id) throw Error();
      return r;
    },
  });
}
export function mutation(p: Provider, c: QueryClient) {
  return mutationOptions({
    gcTime: 0,
    retry: false,
    mutationFn: async (input: Command) => {
      const r = record.parse(await p.save(command.parse(input)));
      if (
        r.kind !== p.kind ||
        (input.id && input.id !== r.id) ||
        r.version !== input.version + 1
      )
        throw Error();
      return r;
    },
    onSuccess: async (r) => {
      await c.cancelQueries({ queryKey: [p.kind] });
      c.setQueryData([p.kind, "detail", r.id], r);
      const queryKey = [p.kind, "list"];
      c.removeQueries({ queryKey, type: "inactive" });
      await c.invalidateQueries({ queryKey });
    },
  });
}
