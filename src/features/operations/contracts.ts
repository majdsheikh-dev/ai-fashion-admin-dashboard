import { z } from "zod";
import { complaint, change } from "../feedback/domain.ts";
import { notice, decision } from "../notifications/domain.ts";
// PROPOSED preview DTOs
const stamps = {
  version: z.int().positive(),
  created: z.iso.datetime(),
  updated: z.iso.datetime(),
};
export const record = z
  .discriminatedUnion("kind", [complaint.extend(stamps), notice.extend(stamps)])
  .refine(
    (r) =>
      r.created <= r.updated &&
      (r.kind === "feedback" || r.status === "Draft" || r.time !== null),
  );
export type Row = z.infer<typeof record>;
export type Kind = Row["kind"];
export const request = z.strictObject({
  search: z
    .string()
    .trim()
    .max(64)
    .regex(/^[\p{L}\p{N} _'-]*$/u),
  status: z.string().max(24),
  priority: z.string().max(10),
  category: z.string().max(40),
  days: z.enum(["All", "7", "30"]),
  page: z.int().min(1).max(10000),
  size: z.literal([10, 20, 50]),
  sort: z.strictObject({
    field: z.enum(["title", "created", "status", "category"]),
    direction: z.enum(["asc", "desc"]),
  }),
});
export type Request = z.infer<typeof request>;
export const initial: Request = {
  search: "",
  status: "All",
  priority: "All",
  category: "All",
  days: "All",
  page: 1,
  size: 10,
  sort: { field: "created", direction: "desc" },
};
export const target = z.string().regex(/^(fb|nt)_[0-9a-f]{8}$/);
export const command = z.strictObject({
  id: target.nullable(),
  version: z.int().nonnegative(),
  edit: z.union([change, decision]),
});
export type Command = z.infer<typeof command>;
export const page = z
  .strictObject({
    rows: z.array(record).max(50),
    total: z.int().nonnegative(),
    counts: z.array(z.int().nonnegative()).max(4),
  })
  .refine((p) => p.rows.length <= p.total && p.total <= p.counts.reduce((a, b) => a + b, 0));
export interface Provider {
  kind: Kind;
  list(input: Request, signal: AbortSignal): Promise<unknown>;
  detail(id: string, signal: AbortSignal): Promise<unknown>;
  save(c: Command): Promise<unknown>;
}
export class Conflict extends Error {}
export function errorText(e: unknown) {
  return e instanceof Conflict
    ? "Version conflict. Close and refresh before editing."
    : "Change failed. Check your input and try again.";
}
