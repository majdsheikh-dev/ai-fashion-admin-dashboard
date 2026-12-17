import { z } from "zod";
export const actors = ["Operator A", "Operator B", "Operator C"] as const;
export const families = ["Classification", "Complaint", "Notification", "Settings"] as const;
export const outcome = ["Accepted", "Denied", "Failed"] as const;
export const audit = z.strictObject({
  kind: z.literal("audit"),
  id: z.string().regex(/^aud_\d{3}$/),
  title: z.enum(["Review label", "Update priority", "Edit draft", "Propose digest"]),
  category: z.enum(families),
  actor: z.enum(actors),
  status: z.enum(outcome),
  created: z.iso.datetime(),
  resource: z.enum(["Garment", "Case", "Draft", "Preference"]),
  reference: z.string().regex(/^sample-\d{3}$/),
  correlation: z
    .string()
    .regex(/^link-\d{3}$/)
    .optional(),
  summary: z.enum(["Proposal recorded in sample", "No change applied"]),
});
