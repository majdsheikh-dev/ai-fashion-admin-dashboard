import { z } from "zod";
export const role = z.enum(["Super Admin", "Admin", "AI Manager", "Support", "Viewer"]);
export const account = z.enum(["Active", "Suspended", "Invitation draft"]);
export const admin = z.strictObject({
  kind: z.literal("admins"),
  id: z.string().regex(/^adm_\d{3}$/),
  title: z.string().regex(/^[A-Za-z ]{3,32}$/),
  email: z.string().regex(/^staff\d{3}@example\.invalid$/),
  category: role,
  status: account,
  version: z.int().positive(),
});
export type Admin = z.infer<typeof admin>;
export const actor = "adm_001";
export function protection(r: Admin, active: number) {
  if (r.status === "Invitation draft") return "Unsent draft · No account exists.";
  if (r.id === actor)
    return "Protected preview actor · Self-suspension and role changes are blocked.";
  if (r.status === "Active" && r.category === "Super Admin" && active <= 1)
    return "Protected · Last active Super Admin.";
}
export const actions = z.union([
  z.strictObject({
    action: z.literal("Draft invitation"),
    role,
    alias: z
      .string()
      .trim()
      .regex(/^[A-Za-z]{3,18}$/),
  }),
  z.strictObject({ action: z.literal("Change role"), role }),
  z.strictObject({ action: z.enum(["Suspend", "Reactivate"]) }),
]);
// Columns follow role.options. W is limited to the named proposal.
export const grants = [
  ["Metrics", "Aggregate", "R", "R", "R", "—", "R"],
  ["Users", "Account status", "RW", "RW", "—", "R", "—"],
  ["Classification", "Correct labels", "RW", "R", "RW", "—", "—"],
  ["AI monitoring", "Approved samples", "R", "R", "R", "—", "—"],
  ["Recommendations", "Draft rules", "RW", "R", "RW", "—", "—"],
  ["Weather", "Monitoring", "R", "R", "R", "—", "—"],
  ["Reports", "Save definitions", "RW", "RW", "R", "—", "R"],
  ["Feedback", "Assigned cases", "RW", "RW", "—", "RW", "—"],
  ["Notifications", "Drafts", "RW", "RW", "—", "—", "—"],
  ["Administrators", "Sensitive · Propose grants", "RW", "—", "—", "—", "—"],
  ["Security events", "Sensitive · Review", "RW", "R", "—", "—", "—"],
  ["Audit logs", "Sensitive · Inspect", "R", "—", "—", "—", "—"],
  ["Settings", "Sensitive · Propose", "RW", "—", "—", "—", "—"],
] as const;
