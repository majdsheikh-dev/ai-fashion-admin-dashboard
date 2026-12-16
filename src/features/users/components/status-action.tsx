"use client";
import { useRef, useState } from "react";
import { AlertDialog as Dialog } from "radix-ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/fields";
import { reason, type UserDetails } from "../contracts";
import { normalizeUserError } from "../provider";
import { changeStatus } from "../mutations";
import { useUserSource } from "../preview";

export function StatusAction({ user }: { user: UserDetails }) {
  const mutation = useMutation(changeStatus(useUserSource(), useQueryClient()));
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const lock = useRef(false);
  const suspend = user.status === "active";
  const action = suspend ? "Suspend account" : "Reactivate account";
  const parsed = reason.safeParse(note);
  const busy = mutation.isPending;
  function toggle(next: boolean) {
    if (lock.current) return;
    mutation.reset();
    setNote("");
    setMessage("");
    setOpen(next);
  }
  return (
    <div className="space-y-3">
      <Dialog.Root open={open} onOpenChange={toggle}>
        <Dialog.Trigger asChild>
          <Button variant={suspend ? "destructive" : "default"}>{action}</Button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
          <Dialog.Content className="fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[85dvh] max-w-md -translate-y-1/2 overflow-auto rounded-xl border bg-popover p-6 text-popover-foreground shadow-lg">
            <Dialog.Title className="text-lg font-semibold">{action}?</Dialog.Title>
            <Dialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
              This changes only the synthetic account for{" "}
              <strong className="text-foreground">{user.name}</strong> in development memory. No
              notification will be sent.
            </Dialog.Description>
            <form
              className="mt-5 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (lock.current || !parsed.success) return;
                lock.current = true;
                mutation.mutate(
                  {
                    id: user.id,
                    version: user.version,
                    from: user.status,
                    to: suspend ? "suspended" : "active",
                    reason: parsed.data,
                  },
                  {
                    onSuccess: () => {
                      setOpen(false);
                      setNote("");
                      setMessage(
                        suspend
                          ? "Synthetic account suspended."
                          : "Synthetic account reactivated.",
                      );
                    },
                    onSettled: () => {
                      lock.current = false;
                    },
                  },
                );
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="reason">Reason</Label>
                <Input
                  id="reason"
                  required
                  minLength={3}
                  maxLength={120}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  aria-describedby="reason-help"
                  autoComplete="off"
                  disabled={busy}
                />
                <p id="reason-help" className="text-xs text-muted-foreground">
                  Use 3–120 characters of test text only. Omit personal data.
                </p>
              </div>
              {mutation.isError && (
                <p role="alert" className="text-sm text-danger">
                  {normalizeUserError(mutation.error) === "conflict"
                    ? "Account changed. Reload before trying again."
                    : "Status change failed. The account is unchanged."}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-3">
                <Dialog.Cancel asChild>
                  <Button variant="outline" disabled={busy}>
                    Cancel
                  </Button>
                </Dialog.Cancel>
                <Button
                  type="submit"
                  disabled={!parsed.success || busy}
                  variant={suspend ? "destructive" : "default"}
                >
                  {busy ? "Updating…" : action}
                </Button>
              </div>
              <span role="status" className="sr-only">
                {busy ? "Updating synthetic account" : ""}
              </span>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <p role="status" className="text-sm font-medium text-success">
        {message}
      </p>
    </div>
  );
}
