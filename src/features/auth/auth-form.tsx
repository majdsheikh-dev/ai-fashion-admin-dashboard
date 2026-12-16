"use client";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/feedback";
import { FormField, PasswordField, VerificationCodeField } from "./fields";
import { validate, type FormErrors, type FormMode } from "./schemas";

const actions = {
  login: ["Sign in", "Unable to sign in. Authentication is unavailable in this preview."],
  "forgot-password": [
    "Request reset link",
    "Preview only. If the account is eligible, recovery instructions would follow. No email was sent.",
  ],
  "reset-password": [
    "Reset password",
    "Password reset is unavailable in this preview. Nothing was changed.",
  ],
  mfa: ["Verify code", "Verification is unavailable in this preview. No session was created."],
  "recovery-code": [
    "Verify recovery code",
    "Recovery is unavailable in this preview. No code was used.",
  ],
} as const;
const linkStyle =
  "inline-flex min-h-10 items-center justify-center gap-2 text-sm font-medium text-accent-foreground hover:underline underline-offset-4";

function checkFields(mode: FormMode, form: HTMLFormElement) {
  const read = (id: string) => {
    const field = form.elements.namedItem(id);
    return field instanceof HTMLInputElement ? field.value : "";
  };
  return validate(mode, {
    email: read("email"),
    password: read("password"),
    confirmation: read("confirmation"),
    code: read("code"),
  });
}

const subscribe = () => () => {};
export function AuthForm({ mode }: { mode: FormMode }) {
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [phase, setPhase] = useState<"idle" | "checking" | "unavailable">("idle");
  const busy = phase === "checking";
  const [action, message] = actions[mode];
  useEffect(() => {
    const form = formRef.current;
    const clear = () => form?.reset();
    window.addEventListener("pagehide", clear);
    return () => {
      // Strict Mode can replay effects while the same form is still in use.
      if (!form?.isConnected || !form.getClientRects().length) clear();
      window.removeEventListener("pagehide", clear);
    };
  }, []);
  useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => setPhase("unavailable"), 700);
    return () => window.clearTimeout(timer);
  }, [busy]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const issues = checkFields(mode, form);
    setErrors(issues);
    const first = Object.keys(issues)[0];
    if (first) {
      const input = form.elements.namedItem(first);
      if (input instanceof HTMLInputElement) input.focus();
      return;
    }
    form.reset();
    setPhase("checking");
  }
  return (
    <>
      {/* Unnamed fields and dialog submission prevent native serialization before hydration. */}
      <form
        ref={formRef}
        method="dialog"
        noValidate
        onSubmit={submit}
        onInput={() => {
          if (!busy) setPhase("idle");
        }}
      >
        <fieldset
          className="min-w-0 space-y-5"
          disabled={!ready || busy}
          key={busy ? "cleared" : "entry"}
        >
          <legend className="sr-only">{action}</legend>
          {(mode === "login" || mode === "forgot-password") && (
            <FormField
              id="email"
              label="Email address"
              placeholder="name@company.com"
              type="email"
              autoComplete={mode === "login" ? "username" : "email"}
              error={errors.email}
            />
          )}
          {mode === "login" && <PasswordField error={errors.password} />}
          {mode === "reset-password" && (
            <>
              <PasswordField newPassword error={errors.password} />
              <PasswordField newPassword confirm error={errors.confirmation} />
            </>
          )}
          {(mode === "mfa" || mode === "recovery-code") && (
            <VerificationCodeField recovery={mode === "recovery-code"} error={errors.code} />
          )}
          {mode === "login" && (
            <div className="-mt-3 flex justify-end">
              <Link tabIndex={0} className={linkStyle} href="/forgot-password">
                Forgot password?
              </Link>
            </div>
          )}
        </fieldset>
        <Button
          type="submit"
          disabled={!ready}
          className="mt-5 w-full min-h-12"
          aria-disabled={!ready || busy}
        >
          {busy ? (
            <>
              <Spinner />
              Checking format…
            </>
          ) : (
            <>
              {action}
              <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
            </>
          )}
        </Button>
        <div role="status" aria-atomic="true" className="sr-only">
          {busy ? "Checking format…" : ""}
        </div>
        {phase === "unavailable" && (
          <p
            role={mode === "forgot-password" ? "status" : "alert"}
            className="mt-4 rounded-md bg-muted p-3 text-sm"
          >
            {message}
          </p>
        )}
      </form>
      <div className="mt-5 flex items-start gap-2 text-sm leading-5 text-muted-foreground">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <p>Use test values only. This preview checks format locally and sends nothing.</p>
      </div>
      {mode !== "login" && (
        <div className="mt-6 flex flex-col items-center border-t pt-3">
          {mode === "mfa" && (
            <Link tabIndex={0} className={linkStyle} href="/recovery-code">
              Use a recovery code
            </Link>
          )}
          {mode === "recovery-code" && (
            <Link tabIndex={0} className={linkStyle} href="/mfa">
              Use authenticator app
            </Link>
          )}
          <Link tabIndex={0} className={linkStyle} href="/login">
            <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
            Back to sign in
          </Link>
        </div>
      )}
    </>
  );
}
