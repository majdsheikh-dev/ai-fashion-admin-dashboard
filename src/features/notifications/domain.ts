import { z } from "zod";
export const categories = [
  "System announcement",
  "Application update",
  "Wardrobe reminder",
  "General information",
] as const;
export const audience = z.enum(["All sample accounts", "Reminder opt-ins", "Preview testers"]);
export const start = "2026-12-01T00:00:00.000Z";
export const schedule = z.iso
  .datetime()
  .refine(
    (v) =>
      Date.parse(v) > Date.parse(start) && Date.parse(v) < Date.parse("2028-01-01T00:00:00Z"),
  );
const text = z
  .string()
  .trim()
  .min(3)
  .regex(/^[^<>\p{C}]+$/u);
export const draft = z.strictObject({
  title: text.max(80),
  message: text.max(320),
  category: z.enum(categories),
  audience,
  time: schedule.nullable(),
});
export const status = z.enum(["Draft", "Scheduled preview", "Cancelled preview"]);
export const notice = draft.extend({
  kind: z.literal("notifications"),
  id: z.string().regex(/^nt_[a-f0-9]{8}$/),
  status,
});
export const decision = z.union([
  z.strictObject({ action: z.literal("Save draft"), value: draft }),
  z.strictObject({ action: z.enum(["Schedule", "Cancel schedule"]) }),
]);
