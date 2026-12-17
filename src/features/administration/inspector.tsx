import { useState, useRef } from "react";
import { Dialog } from "radix-ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/fields";
import { useDialogViewport } from "@/components/shared/use-dialog-viewport";
import { role, protection } from "../admins/domain";
import { readableUtc } from "../operations/utc";
import { Conflict, errorText } from "../operations/contracts";
import { detail, update } from "./queries";
import { command, type Command, type Provider, type Row } from "./contracts";
export function Inspector({
  provider: p,
  id,
  active,
  close,
}: {
  provider: Provider;
  id: string;
  active: number;
  close: (saved?: Row) => void;
}) {
  const content = useDialogViewport(),
    lock = useRef(false);
  const [trigger] = useState(() => document.activeElement);
  const fresh = id === "new",
    q = useQuery({ ...detail(p, id), enabled: !fresh }),
    r = q.data;
  const m = useMutation(update(p, useQueryClient()));
  const [confirm, set] = useState<Command | null>(null),
    [choice, choose] = useState("Viewer"),
    [text, type] = useState("");
  const denied = r?.kind === "admins" ? protection(r, active) : null;
  const review = r?.kind === "security" ? r.assessment : null;
  function action(edit: Command["edit"]) {
    const c = command.safeParse({
      id: r?.id ?? null,
      version: r && r.kind !== "audit" ? r.version : 0,
      edit,
    });
    return (
      <Button
        variant={
          edit.action === "Suspend"
            ? "destructive"
            : edit.action === "Change role"
              ? "outline"
              : "default"
        }
        disabled={!c.success || !!denied || q.isFetching}
        onClick={() => {
          if (c.success) {
            m.reset();
            set(c.data);
          }
        }}
      >
        {edit.action}
      </Button>
    );
  }
  function save(input: Command) {
    if (
      lock.current ||
      denied ||
      q.isError ||
      q.isFetching ||
      m.error instanceof Conflict ||
      (!fresh && !r)
    )
      return;
    lock.current = true;
    m.mutate(input, {
      onSuccess: (saved) => close(saved),
      onSettled: () => {
        lock.current = false;
      },
    });
  }
  const blocked = m.error instanceof Conflict;
  return (
    <Dialog.Root
      open
      onOpenChange={(v) => {
        if (!v && !lock.current) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
        <Dialog.Content
          ref={content}
          onCloseAutoFocus={(e) => {
            if (trigger instanceof HTMLElement && trigger.isConnected) {
              e.preventDefault();
              trigger.focus();
            } else document.querySelector<HTMLElement>('input[type="search"]')?.focus();
          }}
          className="fixed inset-x-3 top-1/2 z-50 mx-auto max-h-[92dvh] max-w-lg -translate-y-1/2 space-y-3 overflow-auto overscroll-contain scroll-pb-36 rounded-xl border bg-popover p-4 text-sm wrap-anywhere shadow-lg"
        >
          <Dialog.Title className="text-lg font-semibold">
            {fresh ? "Invitation draft" : (r?.title ?? "Record details")}
          </Dialog.Title>
          <Dialog.Description>
            Local simulation only. Use fictional text. Nothing is sent.
          </Dialog.Description>
          {r && (
            <div className="space-y-1 rounded-lg bg-secondary p-3">
              <p>
                {r.id} · {r.category} · {r.status}
              </p>
              {r.kind === "admins" ? (
                <>
                  <p>{r.email}</p>
                  <p>Authentication and session unknown</p>
                </>
              ) : r.kind === "security" ? (
                <>
                  <p>
                    {readableUtc(r.created)} · {r.outcome}
                  </p>
                  <p>Review · {r.assessment.state}</p>
                  {r.assessment.notes.map((note) => (
                    <p key={note}>{note}</p>
                  ))}
                </>
              ) : null}
            </div>
          )}
          <fieldset disabled={m.isPending} className="grid min-w-0 gap-3">
            {q.isError ? (
              <p role="alert">Record unavailable</p>
            ) : !fresh && !r ? (
              <p role="status">Loading detail…</p>
            ) : denied ? (
              <p role="status">{denied}</p>
            ) : confirm ? (
              <div role="status">
                {confirm.edit.action === "Suspend"
                  ? "Suspend this administrator"
                  : "Confirm " + confirm.edit.action.toLowerCase()}
                {"role" in confirm.edit && " · " + confirm.edit.role}
                {"alias" in confirm.edit && " · " + confirm.edit.alias}
                {"note" in confirm.edit && " · " + confirm.edit.note}?
              </div>
            ) : review ? (
              <label>
                Review note · 3–160 characters
                <Textarea maxLength={160} value={text} onChange={(e) => type(e.target.value)} />
              </label>
            ) : (
              <>
                {fresh && (
                  <label>
                    Fictional alias · 3–18 letters
                    <Input
                      autoComplete="off"
                      maxLength={18}
                      value={text}
                      onChange={(e) => type(e.target.value)}
                    />
                  </label>
                )}
                <label className="grid gap-1">
                  Proposed role
                  <select
                    className="min-h-10 rounded-md border bg-field px-2"
                    value={choice}
                    onChange={(e) => choose(e.target.value)}
                  >
                    {role.options.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
            {m.isError && <p role="alert">{errorText(m.error)}</p>}
            {m.isPending && <p role="status">Saving…</p>}
            <footer className="sticky -bottom-4 z-10 -mx-4 flex flex-wrap items-center justify-end gap-2 border-t bg-popover px-4 py-3 [&_button]:max-sm:px-2">
              <Dialog.Close asChild>
                <Button variant="outline">Close</Button>
              </Dialog.Close>
              {!blocked &&
                !denied &&
                !q.isError &&
                (confirm ? (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => {
                        set(null);
                        m.reset();
                      }}
                    >
                      Back
                    </Button>
                    <Button
                      variant={confirm.edit.action === "Suspend" ? "destructive" : "default"}
                      disabled={q.isFetching}
                      onClick={() => save(confirm)}
                    >
                      {confirm.edit.action === "Suspend" ? "Confirm suspension" : "Confirm"}
                    </Button>
                  </>
                ) : fresh ? (
                  action({ action: "Draft invitation", alias: text, role: role.parse(choice) })
                ) : r?.kind === "admins" ? (
                  <>
                    {choice !== r.category &&
                      action({ action: "Change role", role: role.parse(choice) })}
                    {action({ action: r.status === "Active" ? "Suspend" : "Reactivate" })}
                  </>
                ) : review ? (
                  <>
                    {review.notes.length < 8 && action({ action: "Add note", note: text })}
                    {review.state !== "Reviewed" &&
                      action({
                        action: review.state === "Pending" ? "Acknowledge" : "Mark reviewed",
                      })}
                  </>
                ) : null)}
            </footer>
          </fieldset>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
