import { z } from "zod";

// PROPOSED data contracts. No HTTP transport or permissions are implemented.
export const userId = z.string().regex(/^usr_[a-z0-9]{8}$/);
export const accountStatus = z.enum(["active", "suspended"]);
const count = z.int().nonnegative();
const timestamp = z.iso.datetime();
const recommendations = z
  .strictObject({ generated: count, saved: count })
  .refine((r) => r.saved <= r.generated);
export const userSummary = z
  .strictObject({
    id: userId,
    name: z.string().trim().min(1).max(64),
    email: z.email().max(254),
    status: accountStatus,
    registeredAt: timestamp,
    lastActiveAt: timestamp.nullable(),
    wardrobeItems: count,
    recommendations,
  })
  .refine(
    (row) =>
      row.lastActiveAt === null || Date.parse(row.lastActiveAt) >= Date.parse(row.registeredAt),
  );
export const userDetails = userSummary.safeExtend({ version: z.int().positive() });
export const searchTerm = z
  .string()
  .trim()
  .max(80)
  .regex(/^[\p{L}\p{N} .@_+-]*$/u);
export const filters = z.strictObject({
  search: searchTerm,
  status: z.union([accountStatus, z.literal("all")]),
  period: z.enum(["all", "7", "30", "90"]),
});
export const sorting = z.strictObject({
  field: z.enum([
    "name",
    "status",
    "registeredAt",
    "lastActiveAt",
    "wardrobeItems",
    "generated",
  ]),
  direction: z.enum(["asc", "desc"]),
});
export const pagination = z.strictObject({
  page: z.int().min(1).max(1000000),
  pageSize: z.literal([10, 20, 50]),
});
export const listRequest = pagination.extend({ filters, sort: sorting });
export const userPage = pagination
  .extend({
    rows: z.array(userSummary).max(50),
    total: count,
    accounts: z.strictObject({ active: count, suspended: count }),
  })
  .refine(
    ({ rows, page, pageSize, total, accounts }) =>
      total <= accounts.active + accounts.suspended &&
      rows.length === Math.min(pageSize, Math.max(0, total - (page - 1) * pageSize)) &&
      new Set(rows.map((r) => r.id)).size === rows.length,
  );
export const reason = z
  .string()
  .trim()
  .min(3)
  .max(120)
  .regex(/^[^\p{C}]+$/u);
export const changeRequest = z
  .strictObject({
    id: userId,
    from: accountStatus,
    to: accountStatus,
    version: z.int().positive(),
    reason,
  })
  .refine((r) => r.from !== r.to);
export const actionResult = z.strictObject({ updated: userDetails });
export const userError = z.enum([
  "invalid",
  "cancelled",
  "unavailable",
  "not-found",
  "conflict",
  "denied",
]);
export type UserSummary = z.infer<typeof userSummary>;
export type UserDetails = z.infer<typeof userDetails>;
export type ListRequest = z.infer<typeof listRequest>;
export type ChangeRequest = z.infer<typeof changeRequest>;
export type UserError = z.infer<typeof userError>;
export const initialRequest: ListRequest = {
  page: 1,
  pageSize: 10,
  filters: { status: "all", period: "all", search: "" },
  sort: { field: "registeredAt", direction: "desc" },
};
