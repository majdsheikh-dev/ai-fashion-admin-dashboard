import { z } from "zod";
export const severity = z.enum(["Informational", "Low", "Medium", "High", "Critical"]);
export const category = z.enum([
  "Authentication",
  "Account protection",
  "Session management",
  "Authorization",
  "Administrative changes",
]);
export const review = z.enum(["Pending", "Acknowledged", "Reviewed"]);
export const event = z.strictObject({
  kind: z.literal("security"),
  id: z.string().regex(/^sec_\d{3}$/),
  title: z.enum([
    "Sign-in failed",
    "Sample account locked",
    "Session expired",
    "Access denied",
    "Role proposal",
  ]),
  category,
  status: severity,
  created: z.iso.datetime(),
  outcome: z.enum(["Failed", "Blocked", "Completed"]),
  assessment: z.strictObject({
    state: review,
    notes: z
      .array(
        z
          .string()
          .trim()
          .min(3)
          .max(160)
          .regex(/^[^<>\p{C}]+$/u),
      )
      .max(8),
  }),
  version: z.int().positive(),
});
export const decision = z.union([
  z.strictObject({ action: z.enum(["Acknowledge", "Mark reviewed"]) }),
  z.strictObject({
    action: z.literal("Add note"),
    note: event.shape.assessment.shape.notes.element,
  }),
]);
export function assess(
  r: z.infer<typeof event>,
  edit: z.infer<typeof decision>,
): z.infer<typeof event>["assessment"] {
  const { state, notes } = r.assessment;
  if (edit.action === "Add note" && notes.includes(edit.note)) throw Error("Duplicate note");
  if (edit.action === "Add note") return { ...r.assessment, notes: [...notes, edit.note] };
  if (edit.action === "Acknowledge" && state === "Pending")
    return { notes, state: "Acknowledged" };
  if (edit.action === "Mark reviewed" && state === "Acknowledged")
    return { notes, state: "Reviewed" };
  throw Error("Invalid transition");
}
