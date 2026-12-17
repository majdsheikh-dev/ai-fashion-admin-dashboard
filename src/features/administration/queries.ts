import { queryOptions, mutationOptions, type QueryClient } from "@tanstack/react-query";
import {
  ids,
  validate,
  command,
  page,
  record,
  type Provider,
  type Request,
  type Command,
} from "./contracts.ts";
import { data, period, type AnalyticsProvider } from "../analytics/domain.ts";
import { settings, type SettingsProvider, type Preferences } from "../settings/domain.ts";
import { history, type HealthProvider } from "../system/domain.ts";
export function analytics(p: AnalyticsProvider, n: number) {
  return queryOptions({
    queryKey: ["analytics", n],
    queryFn: async ({ signal }) => {
      const result = data.parse(await p.read(period.parse(n), signal));
      if (result.overview.range.days !== n) throw Error();
      return result;
    },
  });
}
export const health = (p: HealthProvider) =>
  queryOptions({
    queryKey: ["system"],
    queryFn: async ({ signal }) => history.parse(await p.read(signal)),
  });
export const preferences = (p: SettingsProvider) =>
  queryOptions({
    queryKey: ["settings"],
    queryFn: async ({ signal }) => settings.parse(await p.read(signal)),
  });
export function changeSettings(p: SettingsProvider, c: QueryClient) {
  return mutationOptions({
    gcTime: 0,
    retry: false,
    mutationFn: async (input: Preferences) => {
      const next = settings.parse(await p.save(settings.parse(input)));
      if (next.version !== input.version + 1) throw Error();
      return next;
    },
    onSuccess: async (next) => {
      await c.cancelQueries({ queryKey: ["settings"] });
      c.setQueryData(["settings"], next);
    },
  });
}
export function list(p: Provider, f: Request) {
  const input = validate(p.kind, f);
  return queryOptions({
    queryKey: [p.kind, "list", input],
    ...(input.search ? { gcTime: 0 } : {}),
    queryFn: async ({ signal }) => {
      const d = page.parse(await p.list(input, signal));
      if (
        p.kind === "security" &&
        (d.distribution.length !== 5 ||
          d.distribution.reduce((a, b) => a + b, 0) !== d.summary[0])
      )
        throw Error();
      if (
        d.rows.some((r) => r.kind !== p.kind) ||
        new Set(d.rows.map((r) => r.id)).size !== d.rows.length ||
        d.rows.length !== Math.min(f.size, Math.max(0, d.total - (f.page - 1) * f.size)) ||
        d.total > Number(d.summary[0])
      )
        throw Error();
      return d;
    },
  });
}
export function detail(p: Provider, id: string) {
  return queryOptions({
    queryKey: [p.kind, "detail", id],
    queryFn: async ({ signal }) => {
      const r = record.parse(await p.detail(ids[p.kind].parse(id), signal));
      if (r.kind !== p.kind || r.id !== id) throw Error();
      return r;
    },
  });
}
export function update(p: Provider, c: QueryClient) {
  return mutationOptions({
    gcTime: 0,
    retry: false,
    mutationFn: async (input: Command) => {
      if (p.kind === "audit") throw Error();
      const r = record.parse(await p.save(command.parse(input)));
      if (
        r.kind !== p.kind ||
        r.version !== input.version + 1 ||
        (input.id && input.id !== r.id)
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
