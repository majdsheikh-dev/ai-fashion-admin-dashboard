import { readableUtc, utcMinute } from "./utc";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/fields";
import { priority, transitions, change } from "../feedback/domain";
import { audience, categories, draft } from "../notifications/domain";
import { type Provider, type Row, type Command, Conflict, errorText } from "./contracts";
import { detailQuery, mutation } from "./queries";
function Actions({ children }: { children?: ReactNode }) {
  return (
    <footer className="sticky -bottom-4 z-10 -mx-4 flex flex-wrap items-center justify-end gap-2 border-t bg-popover px-4 py-3 [&_button]:max-sm:px-2">
      <Dialog.Close asChild>
        <Button variant="outline">Close</Button>
      </Dialog.Close>
      {children}
    </footer>
  );
}
type Submit = (edit: Command["edit"]) => void;
function Choice({
  label,
  value,
  options,
  set,
}: {
  label: string;
  value: string;
  options: readonly string[];
  set: (v: string) => void;
}) {
  return (
    <label className="grid gap-1">
      {label}
      <select
        className="min-h-10 w-full rounded-md border bg-field px-2"
        value={value}
        onChange={(e) => set(e.target.value)}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
function Case({ row: r, submit }: { row: Extract<Row, { kind: "feedback" }>; submit: Submit }) {
  const targets = transitions[r.status] ?? [];
  const [action, set] = useState(targets.length ? "Status" : "Internal note"),
    [value, write] = useState(targets[0] ?? "");
  const options =
    action === "Status"
      ? targets
      : action === "Priority"
        ? priority.options.filter((x) => x !== r.priority)
        : [];
  const parsed = change.safeParse({ action, value });
  return (
    <>
      <p>{r.message ?? "Description unavailable"}</p>
      <details>
        <summary className="cursor-pointer">Activity and private notes</summary>
        {r.history.map((h) => (
          <p key={h}>{h.replace(/^\d{4}-\d\d-\d\dT[\d:.]+Z/, readableUtc)}</p>
        ))}
        <h3>Internal only</h3>
        {r.notes.map((n, i) => (
          <p key={r.history.filter((h) => h.endsWith("Internal note"))[i]}>{n}</p>
        ))}
        <p>Unsent response · {r.response ?? "None"}</p>
      </details>
      <Choice
        label="Action"
        value={action}
        options={[
          ...(targets.length ? ["Status"] : []),
          "Priority",
          "Internal note",
          "Response draft",
        ]}
        set={(v) => {
          set(v);
          write(
            v === "Status"
              ? (targets[0] ?? "")
              : v === "Priority"
                ? (priority.options.find((x) => x !== r.priority) ?? "")
                : v === "Response draft"
                  ? (r.response ?? "")
                  : "",
          );
        }}
      />
      {options.length ? (
        <Choice
          label={"New " + action.toLowerCase()}
          value={value}
          options={options}
          set={write}
        />
      ) : (
        <label>
          {action === "Internal note"
            ? "Internal note · staff only"
            : "Response draft · user-facing, unsent"}
          <Textarea value={value} maxLength={500} onChange={(e) => write(e.target.value)} />
        </label>
      )}
      {!parsed.success && (
        <p>Enter 3–500 plain-text characters on one line without angle brackets.</p>
      )}
      <Actions>
        <Button
          disabled={!parsed.success}
          onClick={() => parsed.success && submit(parsed.data)}
        >
          Confirm {action.toLowerCase()}
        </Button>
      </Actions>
    </>
  );
}
function Notice({
  row: r,
  submit,
}: {
  row: Extract<Row, { kind: "notifications" }> | undefined;
  submit: Submit;
}) {
  const [title, name] = useState(r?.title ?? ""),
    [message, write] = useState(r?.message ?? ""),
    [category, choose] = useState<string>(r?.category ?? categories[0]),
    [group, select] = useState<string>(r?.audience ?? "All sample accounts"),
    [time, date] = useState(r?.time?.slice(0, 16) ?? "");
  const parsed = draft.safeParse({
    title,
    message,
    category,
    audience: group,
    time: utcMinute(time),
  });
  const editable = !r || r.status === "Draft";
  const unchanged =
    r &&
    title === r.title &&
    message === r.message &&
    category === r.category &&
    group === r.audience &&
    time === (r.time?.slice(0, 16) ?? "");
  return (
    <>
      {editable && (
        <>
          <label>
            Title
            <Input maxLength={80} value={title} onChange={(e) => name(e.target.value)} />
          </label>
          <label>
            Message
            <Textarea maxLength={320} value={message} onChange={(e) => write(e.target.value)} />
          </label>
          <Choice label="Category" value={category} options={categories} set={choose} />
          <Choice
            label="Sample audience"
            value={group}
            options={audience.options}
            set={select}
          />
          <label>
            Schedule UTC (optional)
            <Input
              className="max-w-full"
              type="datetime-local"
              value={time}
              onChange={(e) => date(e.target.value)}
            />
          </label>
          <p>
            Fixed preview clock · After 01 Dec 2026, 00:00 UTC and before 2028. Save before
            scheduling.
          </p>
          {!parsed.success && (
            <p className="text-muted-foreground">
              Use 3–80 characters for title and 3–320 for message. Single line, no angle
              brackets. Check the UTC time.
            </p>
          )}
        </>
      )}
      <section
        aria-label="Mobile preview"
        className="mx-auto w-full max-w-xs rounded-2xl border bg-secondary p-4"
      >
        <h3 className="text-xs">Mobile preview · {group}</h3>
        <p className="mt-2 font-semibold">{title || "Your title"}</p>
        <p>{message || "Your message"}</p>
        {time && (
          <p className="mt-2 text-xs" aria-live="polite">
            {readableUtc(time + ":00Z")}
          </p>
        )}
      </section>
      <Actions>
        {editable && (
          <Button
            disabled={!parsed.success || unchanged}
            onClick={() =>
              parsed.success && submit({ action: "Save draft", value: parsed.data })
            }
          >
            Save draft
          </Button>
        )}
        {unchanged && r.time && editable && (
          <Button onClick={() => submit({ action: "Schedule" })}>Schedule preview</Button>
        )}
        {r?.status === "Scheduled preview" && (
          <Button onClick={() => submit({ action: "Cancel schedule" })}>Cancel schedule</Button>
        )}
      </Actions>
    </>
  );
}
export function Details({
  provider: p,
  id,
  close,
}: {
  provider: Provider;
  id: string;
  close: (r?: Row) => void;
}) {
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    const box = content.current;
    if (!viewport || !box) return;
    function resize() {
      if (!viewport || !box) return;
      box.style.top = viewport.offsetTop + viewport.height / 2 + "px";
      box.style.maxHeight = Math.max(1, viewport.height - 24) + "px";
    }
    resize();
    viewport.addEventListener("resize", resize);
    viewport.addEventListener("scroll", resize);
    return () => {
      viewport.removeEventListener("resize", resize);
      viewport.removeEventListener("scroll", resize);
    };
  }, []);
  const [trigger] = useState(() => document.activeElement);
  const fresh = id === "new",
    q = useQuery({ ...detailQuery(p, id), enabled: !fresh }),
    r = q.data;
  const m = useMutation(mutation(p, useQueryClient())),
    lock = useRef(false);
  const [confirm, set] = useState<Command["edit"] | null>(null);
  function submit(edit: Command["edit"]) {
    if (lock.current || m.error instanceof Conflict) return;
    if (!confirm && ["Schedule", "Cancel schedule"].includes(edit.action)) {
      set(edit);
      return;
    }
    lock.current = true;
    m.mutate(
      { id: r?.id ?? null, version: r?.version ?? 0, edit },
      {
        onSuccess: (saved) => close(saved),
        onSettled: () => {
          lock.current = false;
        },
      },
    );
  }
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
          onCloseAutoFocus={(event) => {
            if (trigger instanceof HTMLElement && trigger.isConnected) {
              event.preventDefault();
              trigger.focus();
            }
          }}
          className="fixed inset-x-3 top-1/2 z-50 mx-auto max-h-[92dvh] max-w-lg -translate-y-1/2 space-y-3 overflow-auto overscroll-contain scroll-pb-24 rounded-xl border bg-popover p-4 text-sm wrap-anywhere shadow-lg"
        >
          <Dialog.Title className="text-lg font-semibold">
            {fresh ? "New notification" : (r?.title ?? "Record details")}
          </Dialog.Title>
          <Dialog.Description>
            Local preview only. Nothing will be sent. Use fictional text.
          </Dialog.Description>
          {r && (
            <div className="rounded-lg bg-secondary p-3">
              <p>
                {r.id} · {r.category} · {r.status} {r.kind === "feedback" && "· " + r.priority}
              </p>
              <p className="text-xs">
                Created {readableUtc(r.created)} · Updated {readableUtc(r.updated)}
              </p>
            </div>
          )}
          <fieldset disabled={m.isPending} className="grid min-w-0 gap-3">
            {m.error instanceof Conflict ? (
              <Actions />
            ) : confirm ? (
              <>
                <p>
                  Confirm {confirm.action.toLowerCase()} for{" "}
                  {r?.kind === "notifications" && r.audience} at{" "}
                  {r?.kind === "notifications" && r.time && readableUtc(r.time)}?
                </p>
                <Actions>
                  <Button onClick={() => submit(confirm)}>
                    Confirm {confirm.action.toLowerCase()}
                  </Button>
                  <Button variant="outline" onClick={() => set(null)}>
                    Back
                  </Button>
                </Actions>
              </>
            ) : fresh ? (
              <Notice row={undefined} submit={submit} />
            ) : q.isError ? (
              <>
                <p role="alert">Record unavailable</p>
                <Actions />
              </>
            ) : !r ? (
              <>
                <p role="status">Loading detail…</p>
                <Actions />
              </>
            ) : r.kind === "feedback" ? (
              <Case row={r} submit={submit} />
            ) : (
              <Notice row={r} submit={submit} />
            )}
          </fieldset>
          {m.isError && <p role="alert">{errorText(m.error)}</p>}
          {m.isPending && <p role="status">Saving…</p>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
