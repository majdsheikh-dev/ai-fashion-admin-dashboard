"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/fields";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/indicators";
import { TableSelect } from "@/components/data-table/controls";
import {
  taxonomyRequest,
  kind,
  type Catalog,
  type Entry,
  type Kind,
  type TaxonomyRequest,
} from "../contracts";
import { inUse, normalizeLabel } from "../taxonomy";
import { taxonomyMutation } from "../mutations";
import { useWardrobes } from "../preview";
import { ChangeDialog, Feedback } from "./change-dialog";
import { groups, terms, nameOf, Color } from "./labels";

type ChangeProps = { data: Catalog; group: Kind; notify: (message: string) => void };
function EditLabel({ data, group, entry, notify }: ChangeProps & { entry?: Entry }) {
  const mutation = useMutation(taxonomyMutation(useWardrobes(), useQueryClient()));
  const [name, setName] = useState("");
  const [parent, setParent] = useState("");
  const [color, setColor] = useState("");
  const [version, setVersion] = useState(data.version);
  const request = taxonomyRequest.safeParse(
    entry
      ? { action: "rename", id: entry.id, version, label: name }
      : {
          action: "create",
          kind: group,
          version,
          label: name,
          parent: parent || null,
          hex: color || null,
        },
  );
  const duplicate = data.entries.some(
    (e) =>
      e.id !== entry?.id &&
      e.kind === group &&
      e.parent === (entry ? entry.parent : parent || null) &&
      normalizeLabel(name) === normalizeLabel(e.label),
  );
  return (
    <ChangeDialog
      primary={!entry}
      trigger={entry ? "Rename" : "Create entry"}
      title={entry ? "Rename " + entry.label : "Create " + group}
      description={
        entry
          ? "Existing references will use the new display label. Original predictions stay unchanged."
          : "Confirm a new label in " + groups[group] + "."
      }
      confirm={entry ? "Confirm rename" : "Confirm creation"}
      disabled={!request.success || duplicate || name.trim() === entry?.label}
      onOpen={() => {
        setName(entry?.label ?? "");
        setParent("");
        setColor("");
        setVersion(data.version);
        notify("");
      }}
      submit={async () => {
        if (request.success) await mutation.mutateAsync(request.data);
      }}
      onSaved={() => notify(entry ? "Display label updated." : "Taxonomy entry created.")}
    >
      <div className="space-y-2">
        <Label htmlFor="entry-label">Display label</Label>
        <Input
          id="entry-label"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="off"
          maxLength={40}
          required
        />
        <p className="text-xs text-muted-foreground">
          Use 2–40 characters. Begin with a letter or number.
        </p>
      </div>
      {!entry && group === "category" && (
        <label className="flex flex-wrap items-center justify-between gap-2 text-sm">
          Parent category
          <TableSelect
            value={parent}
            label="Parent category"
            onChange={setParent}
            options={[
              { value: "", label: "Top level" },
              ...terms(data, group).map((e) => ({ label: e.label, value: e.id })),
            ]}
          />
        </label>
      )}
      {!entry && group === "color" && (
        <div className="space-y-2">
          <Label htmlFor="hex">Hex color (optional)</Label>
          <Input
            id="hex"
            value={color}
            placeholder="#336699"
            maxLength={7}
            onChange={(event) => setColor(event.target.value)}
          />
        </div>
      )}
      {duplicate ? (
        <p role="alert" className="text-sm text-danger">
          This label already exists in this group.
        </p>
      ) : (
        name.length >= 2 &&
        !request.success && (
          <p role="alert" className="text-sm text-danger">
            Check the label and any hex color. Use # followed by six hex digits.
          </p>
        )
      )}
    </ChangeDialog>
  );
}
function Archive({
  data,
  entry,
  notify,
}: {
  data: Catalog;
  entry: Entry;
  notify: ChangeProps["notify"];
}) {
  const source = useWardrobes();
  const mutation = useMutation(taxonomyMutation(source, useQueryClient()));
  const [version, setVersion] = useState(data.version);
  const action = entry.active ? "Archive" : "Restore";
  const request: TaxonomyRequest = {
    version,
    id: entry.id,
    action: entry.active ? "archive" : "restore",
  };
  return (
    <ChangeDialog
      trigger={action}
      title={action + " " + entry.label + "?"}
      description={
        entry.active
          ? "Hide this unused label from new selections. You can restore it later."
          : "Make this label available again."
      }
      confirm={"Confirm " + action.toLowerCase()}
      onOpen={() => {
        setVersion(data.version);
        notify("");
      }}
      submit={() => mutation.mutateAsync(request)}
      onSaved={() => {
        if (entry.active) {
          for (const [, setRequest] of [source.directory, source.review])
            setRequest((previous) => {
              const filters = { ...previous.filters };
              for (const key of ["category", "color", "season", "occasion"] as const)
                if (filters[key] === entry.id) {
                  filters[key] = "all";
                  return { ...previous, page: 1, filters };
                }
              return previous;
            });
        }
        notify(entry.active ? "Entry archived." : "Entry restored.");
      }}
    />
  );
}
export function Taxonomy({ data }: { data: Catalog }) {
  const [group, setGroup] = useState<Kind>("category");
  const [message, setMessage] = useState("");
  const entries = data.entries
    .filter((e) => e.kind === group)
    .sort((a, b) => a.order - b.order);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Label groups" className="flex flex-wrap gap-1">
          {kind.options.map((k) => (
            <Button
              variant={group === k ? "secondary" : "ghost"}
              key={k}
              className="px-3"
              aria-pressed={group === k}
              onClick={() => {
                setGroup(k);
                setMessage("");
              }}
            >
              {groups[k]}
            </Button>
          ))}
        </div>
        <EditLabel key={group} group={group} data={data} notify={setMessage} />
      </div>
      <Feedback message={message} />
      <Card className="p-0 sm:p-0">
        <div className="border-b px-4 py-4">
          <h2 className="font-semibold">
            {groups[group]} · {entries.length}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Only unused labels without children can be archived. Reload to reset the sample.
          </p>
        </div>
        <ul className="divide-y">
          {entries.map((e) => (
            <li
              key={e.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              aria-label={e.label}
            >
              <div className="min-w-0 flex-1 basis-44 text-sm wrap-anywhere">
                <p className="font-semibold">
                  {group === "color" ? <Color data={data} id={e.id} /> : e.label}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {e.parent ? nameOf(data, e.parent) + " / " : ""}
                  {e.id}
                  {e.hex && " · " + e.hex}
                </p>
              </div>
              <StatusBadge
                tone={e.active ? "success" : "neutral"}
                label={e.active ? "Active" : "Archived"}
              />
              <div className="flex flex-wrap items-center justify-end gap-2 sm:min-w-52">
                {e.active && (
                  <EditLabel data={data} entry={e} group={group} notify={setMessage} />
                )}
                {inUse(data, e.id) ? (
                  <span className="min-w-20 text-center text-xs text-muted-foreground">
                    In use
                  </span>
                ) : (
                  <Archive data={data} entry={e} notify={setMessage} />
                )}
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
