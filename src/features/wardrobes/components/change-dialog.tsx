"use client";
import { useRef, useState, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import { failureMessage, WardrobeError } from "../provider";

type Props = {
  trigger: string;
  title: string;
  description: string;
  confirm: string;
  primary?: boolean;
  children?: ReactNode;
  disabled?: boolean;
  onOpen: () => void;
  submit: () => Promise<unknown>;
  onSaved: () => void;
};
export function ChangeDialog({
  trigger,
  title,
  description,
  confirm,
  primary = false,
  children,
  disabled = false,
  onOpen,
  submit,
  onSaved,
}: Props) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<unknown>(null);
  const lock = useRef(false);
  function toggle(next: boolean) {
    if (lock.current) return;
    if (next) onOpen();
    setFailure(null);
    setOpen(next);
  }
  const conflict = failure instanceof WardrobeError && failure.code === "conflict";
  return (
    <Dialog.Root open={open} onOpenChange={toggle}>
      <Dialog.Trigger asChild>
        <Button variant={primary ? "default" : "outline"}>{trigger}</Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
        <Dialog.Content
          className="fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[90dvh] max-w-lg -translate-y-1/2 overflow-auto rounded-xl border bg-popover p-5 text-popover-foreground shadow-lg sm:p-6"
          onCloseAutoFocus={(event) => {
            if (
              !document.querySelector('[data-state="open"][role="dialog"]') &&
              document.activeElement === document.body
            ) {
              const target = document.getElementById("change-feedback");
              if (target?.textContent) {
                event.preventDefault();
                target.focus();
              }
            }
          }}
        >
          <Dialog.Title className="text-lg font-semibold wrap-anywhere">{title}</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
            {description} This affects only the local sample.
          </Dialog.Description>
          <form
            className="mt-4 space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              if (lock.current || disabled || conflict) return;
              lock.current = true;
              setPending(true);
              setFailure(null);
              try {
                await submit();
                setOpen(false);
                onSaved();
              } catch (error) {
                setFailure(error);
              } finally {
                lock.current = false;
                setPending(false);
              }
            }}
          >
            {children && (
              <fieldset disabled={pending} className="min-w-0 space-y-4">
                {children}
              </fieldset>
            )}
            {failure !== null && (
              <p role="alert" className="text-sm text-danger">
                {failureMessage(failure)}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Dialog.Close asChild>
                <Button variant="outline" disabled={pending}>
                  Cancel
                </Button>
              </Dialog.Close>
              <Button type="submit" disabled={disabled || pending || conflict}>
                {pending ? "Saving…" : confirm}
              </Button>
            </div>
            <span role="status" className="sr-only">
              {pending ? "Saving change" : ""}
            </span>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Feedback({ message }: { message: string }) {
  return (
    <p
      id="change-feedback"
      className="rounded-sm text-sm font-medium text-success empty:sr-only"
      role="status"
      tabIndex={-1}
    >
      {message}
    </p>
  );
}
