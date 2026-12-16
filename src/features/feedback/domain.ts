import { z } from "zod";
export const categories = [
  "Application issue",
  "Clothing recognition issue",
  "Recommendation issue",
  "Account issue",
  "Weather issue",
  "General feedback",
] as const;
export const transitions: Record<string, string[]> = {
  Open: ["In review"],
  "In review": ["Resolved", "Open"],
  Resolved: ["Closed", "In review"],
  Closed: [],
};
export const priority = z.enum(["Low", "Normal", "High"]);
export const status = z.enum(["Open", "In review", "Resolved", "Closed"]);
export const prose = z
  .string()
  .trim()
  .min(3)
  .max(500)
  .regex(/^[^<>\p{C}]+$/u);
export const complaint = z.strictObject({
  kind: z.literal("feedback"),
  id: z.string().regex(/^fb_[a-f0-9]{8}$/),
  title: prose.max(80),
  category: z.enum(categories),
  message: prose.nullable(),
  status,
  priority,
  notes: z.array(prose).max(50),
  response: prose.nullable(),
  history: z.array(z.string().max(120)).max(150),
});
export const change = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("Status"), value: status }),
  z.strictObject({ action: z.literal("Priority"), value: priority }),
  z.strictObject({ action: z.enum(["Internal note", "Response draft"]), value: prose }),
]);
