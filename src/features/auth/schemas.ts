import { z } from "zod";

export const proposedMinimum = 15;
const email = z.string().trim().pipe(z.email("Enter a valid email address."));
export const schemas = {
  login: z.object({ email, password: z.string().min(1, "Enter your password.") }),
  "forgot-password": z.object({ email }),
  "reset-password": z
    .object({
      password: z
        .string()
        .refine(
          (value) => Array.from(value).length >= proposedMinimum,
          "Use at least 15 characters.",
        ),
      confirmation: z.string().min(1, "Confirm your new password."),
    })
    .refine((data) => data.password === data.confirmation, {
      path: ["confirmation"],
      message: "Passwords must match.",
    }),
  mfa: z.object({ code: z.string().regex(/^[0-9]{6}$/, "Enter exactly six digits.") }),
  "recovery-code": z.object({
    code: z
      .string()
      .trim()
      .regex(
        /^[a-zA-Z0-9]{4}-?[a-zA-Z0-9]{4}$/,
        "Enter eight letters or digits, with an optional hyphen in the middle.",
      ),
  }),
};
export type FormMode = keyof typeof schemas;
export type FieldName = "email" | "password" | "confirmation" | "code";
export type FormErrors = Partial<Record<FieldName, string>>;
export function validate(mode: FormMode, fields: Partial<Record<FieldName, string>>) {
  const parsed = schemas[mode].safeParse(fields);
  const errors: FormErrors = {};
  if (!parsed.success)
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key === "email" || key === "password" || key === "confirmation" || key === "code")
        errors[key] ??= issue.message;
    }
  return errors;
}
