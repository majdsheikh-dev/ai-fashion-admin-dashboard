import { z } from "zod";
import { admin, actions, role, account } from "../admins/domain.ts";
import { audit, families, actors, outcome } from "../audit/domain.ts";
import { event, decision, category, severity } from "../security/domain.ts";
import { request as base } from "../operations/contracts.ts";
export const record = z.discriminatedUnion("kind", [admin, event, audit]);
export type Row = z.infer<typeof record>;
export type Kind = Row["kind"];
export const filters = {
  admins: { category: role.options, status: account.options, actor: [] },
  security: { category: category.options, status: severity.options, actor: [] },
  audit: { category: families, status: outcome, actor: actors },
};
export const request = base.omit({ priority: true }).extend({
  actor: z.string().max(20),
  search: z
    .string()
    .trim()
    .max(64)
    .regex(/^[\p{L}\p{N} @._'-]*$/u),
});
export type Request = z.infer<typeof request>;
export const initial: Request = {
  search: "",
  actor: "All",
  category: "All",
  status: "All",
  days: "All",
  page: 1,
  size: 10,
  sort: { field: "title", direction: "asc" },
};
export function validate(kind: Kind, input: Request) {
  const f = request.parse(input);
  for (const key of ["category", "status", "actor"] as const)
    if (!["All", ...filters[kind][key]].includes(f[key])) throw Error();
  if (kind === "admins" && (f.days !== "All" || f.sort.field === "created")) throw Error();
  return f;
}
export const ids = { admins: admin.shape.id, security: event.shape.id, audit: audit.shape.id };
export const command = z.strictObject({
  id: z.union([ids.admins, ids.security]).nullable(),
  version: z.int().nonnegative(),
  edit: z.union([actions, decision]),
});
export type Command = z.infer<typeof command>;
const count = z.int().nonnegative();
export const page = z.strictObject({
  rows: z.array(record).max(50),
  total: count,
  summary: z.array(count).length(4),
  distribution: z.array(count).max(5),
  trend: z.array(z.strictObject({ date: z.iso.date(), events: count })).max(7),
});
export interface Provider {
  kind: Kind;
  list(f: Request, s: AbortSignal): Promise<unknown>;
  detail(id: string, s: AbortSignal): Promise<unknown>;
  save(c: Command): Promise<unknown>;
}
