import { useState, type ComponentProps } from "react";
import { Eye, EyeOff, Mail, LockKeyhole } from "lucide-react";
import { Input, Label } from "@/components/ui/fields";
import { IconButton } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { proposedMinimum, type FieldName } from "./schemas";

type FieldProps = {
  id: FieldName;
  label: string;
  error?: string | undefined;
  hint?: React.ReactNode;
} & Omit<ComponentProps<"input">, "id" | "name">;
export function FormError({ id, message }: { id: string; message?: string | undefined }) {
  return message ? (
    <p role="alert" id={id} className="text-sm text-danger">
      {message}
    </p>
  ) : null;
}
export function FormField({
  id,
  label,
  error,
  hint,
  children,
  className,
  ...props
}: FieldProps) {
  const Icon = id === "email" ? Mail : LockKeyhole;
  return (
    <div className="space-y-2">
      <Label className="block" htmlFor={id}>
        {label}
      </Label>
      <div className="relative">
        {id !== "code" && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-4 size-4 text-muted-foreground"
          />
        )}
        <Input
          {...props}
          id={id}
          required
          spellCheck={false}
          autoCapitalize="none"
          aria-invalid={Boolean(error)}
          aria-describedby={
            [hint && id + "-hint", error && id + "-error"].filter(Boolean).join(" ") ||
            undefined
          }
          className={cn("h-12 text-base", id !== "code" && "ps-10", className)}
        />
        {children}
      </div>
      {hint && (
        <div className="text-sm text-muted-foreground" id={id + "-hint"}>
          {hint}
        </div>
      )}
      <FormError id={id + "-error"} message={error} />
    </div>
  );
}
export function PasswordRequirements() {
  return <>Proposed minimum of {proposedMinimum} characters. Spaces are welcome.</>;
}
export function PasswordField({
  newPassword = false,
  confirm = false,
  error,
}: {
  newPassword?: boolean;
  confirm?: boolean;
  error?: string | undefined;
}) {
  const [visible, setVisible] = useState(false);
  const label = confirm ? "Confirm password" : newPassword ? "New password" : "Password";
  const id = confirm ? "confirmation" : "password";
  const Icon = visible ? EyeOff : Eye;
  return (
    <FormField
      id={id}
      label={label}
      type={visible ? "text" : "password"}
      autoComplete={newPassword ? "new-password" : "current-password"}
      error={error}
      className="pe-12"
      hint={newPassword && !confirm ? <PasswordRequirements /> : undefined}
    >
      <IconButton
        aria-controls={id}
        label={
          (visible ? "Hide " : "Show ") +
          (confirm ? "password confirmation" : label.toLowerCase())
        }
        className="absolute end-1 top-0.5 size-11 text-muted-foreground"
        onClick={() => setVisible(!visible)}
      >
        <Icon aria-hidden="true" />
      </IconButton>
    </FormField>
  );
}
export function VerificationCodeField({
  recovery,
  error,
}: {
  recovery: boolean;
  error?: string | undefined;
}) {
  return (
    <FormField
      id="code"
      label={recovery ? "Recovery code" : "Verification code"}
      type="text"
      inputMode={recovery ? "text" : "numeric"}
      autoComplete="one-time-code"
      error={error}
      hint={
        recovery
          ? "Preview format uses two groups of four letters or digits, with an optional hyphen."
          : undefined
      }
      className={cn("font-mono", !recovery && "text-center text-xl tracking-[.5em]")}
    />
  );
}
