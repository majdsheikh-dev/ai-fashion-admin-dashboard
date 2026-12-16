"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { ListChecks } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/fields";
import { TableSelect } from "@/components/data-table/controls";
import { LoadingState, ErrorState } from "@/components/shared/states";
import { SectionHeader } from "@/components/shared/headers";
import {
  reviewRequest,
  sameMetadata,
  type Details,
  type Catalog,
  type Metadata,
  type ReviewRequest,
} from "../contracts";
import { useWardrobes } from "../preview";
import { reviewMutation } from "../mutations";
import { garmentQuery } from "../queries";
import { WardrobeError } from "../provider";
import {
  ReviewBadge,
  GarmentIcon,
  Color,
  nameOf,
  terms,
  labels,
  sources,
  dateLabel,
  confidenceLabel,
} from "./labels";
import { base } from "./navigation";
import { ChangeDialog, Feedback } from "./change-dialog";

function MetadataFields({
  data,
  current,
  update,
}: {
  data: Catalog;
  current: Metadata;
  update: (value: Metadata) => void;
}) {
  const categories = terms(data, "category");
  const children = current.category ? terms(data, "category", current.category) : [];
  const colors = terms(data, "color");
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid min-w-0 gap-1 text-sm">
          Category
          <TableSelect
            value={current.category ?? ""}
            label="Category"
            options={[
              { value: "", label: "Select category" },
              ...categories.map((e) => ({ label: e.label, value: e.id })),
            ]}
            onChange={(category) =>
              update({ ...current, category: category || null, subcategory: null })
            }
          />
        </label>
        <label className="grid min-w-0 gap-1 text-sm">
          Subcategory
          <TableSelect
            label="Subcategory"
            value={current.subcategory ?? ""}
            options={[
              { value: "", label: "None" },
              ...children.map((e) => ({ label: e.label, value: e.id })),
            ]}
            onChange={(id) => update({ ...current, subcategory: id || null })}
          />
        </label>
      </div>
      <label className="grid gap-1 text-sm">
        Primary color
        <TableSelect
          label="Primary color"
          value={current.colors[0] ?? ""}
          options={[
            { value: "", label: "Select color" },
            ...colors.map((e) => ({ label: e.label, value: e.id })),
          ]}
          onChange={(id) =>
            update({
              ...current,
              colors: id
                ? [id, ...current.colors.slice(1).filter((value) => value !== id)]
                : [],
            })
          }
        />
      </label>
      <details className="rounded-md border p-3 text-sm">
        <summary className="cursor-pointer font-medium">
          Secondary colors and other labels
        </summary>
        {(
          [
            ["colors", "color", "Secondary colors", 4],
            ["seasons", "season", "Seasons", 4],
            ["occasions", "occasion", "Occasions", 6],
            ["styles", "style", "Styles", 6],
          ] as const
        ).map(([field, kind, label, max]) => (
          <fieldset key={field} className="mt-4">
            <legend className="text-xs font-medium text-muted-foreground">{label}</legend>
            <div className="mt-1 flex flex-wrap gap-x-4">
              {terms(data, kind)
                .filter((e) => field !== "colors" || e.id !== current.colors[0])
                .map((e) => {
                  const checked = current[field].includes(e.id);
                  return (
                    <label
                      key={e.id}
                      className="flex min-h-10 items-center gap-2 wrap-anywhere"
                    >
                      <input
                        type="checkbox"
                        className="size-4 accent-primary"
                        checked={checked}
                        disabled={
                          (field === "colors" && !current.colors.length) ||
                          (!checked && current[field].length >= max)
                        }
                        onChange={() =>
                          update({
                            ...current,
                            [field]: checked
                              ? current[field].filter((id) => id !== e.id)
                              : [...current[field], e.id],
                          })
                        }
                      />
                      {e.label}
                    </label>
                  );
                })}
            </div>
          </fieldset>
        ))}
      </details>
    </>
  );
}
const actions = {
  correct: ["Correct metadata", "Confirm correction"],
  confirm: ["Confirm classification", "Confirm classification"],
  return: ["Return for review", "Return for review"],
} as const;
function Decision({
  row,
  data,
  action,
  notify,
}: {
  row: Details;
  data: Catalog;
  action: ReviewRequest["action"];
  notify: (message: string) => void;
}) {
  const [edit, setEdit] = useState(row.current);
  const [note, setNote] = useState("");
  const [revision, setRevision] = useState({
    version: row.version,
    catalogVersion: data.version,
  });
  const mutation = useMutation(reviewMutation(useWardrobes(), useQueryClient()));
  const correct = action === "correct";
  const [trigger, confirm] = actions[action];
  const request = reviewRequest.safeParse({
    ...revision,
    id: row.id,
    action,
    reason: note,
    ...(correct ? { metadata: edit } : {}),
  });
  const incomplete =
    correct && (!edit.category || !edit.colors.length || sameMetadata(row.current, edit));
  return (
    <ChangeDialog
      primary={correct || action === "return"}
      trigger={trigger}
      title={trigger}
      description={row.name + " · Original predictions stay unchanged."}
      confirm={confirm}
      disabled={!request.success || incomplete}
      onOpen={() => {
        setRevision({ version: row.version, catalogVersion: data.version });
        setNote("");
        setEdit(row.current);
        notify("");
      }}
      submit={async () => {
        if (request.success) await mutation.mutateAsync(request.data);
      }}
      onSaved={() =>
        notify(
          action === "return"
            ? "Returned for review."
            : "Review saved. " +
                (correct ? "Metadata corrected." : "Classification confirmed."),
        )
      }
    >
      {correct && <MetadataFields data={data} current={edit} update={setEdit} />}
      {incomplete && (
        <p className="text-xs text-muted-foreground">
          Change at least one label and include a category and primary color.
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="review-reason">Review reason</Label>
        <Input
          autoComplete="off"
          id="review-reason"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={120}
          required
          minLength={3}
          aria-describedby="reason-help"
        />
        <p className="text-xs text-muted-foreground" id="reason-help">
          3–120 characters of synthetic text only.
        </p>
      </div>
    </ChangeDialog>
  );
}
function Comparison({ row, data }: { row: Details; data: Catalog }) {
  const m = row.current,
    p = row.prediction;
  const pairs = [
    ["Category", p?.category, nameOf(data, m.category)],
    ["Subcategory", p?.subcategory, m.subcategory ? nameOf(data, m.subcategory) : "None"],
    [
      "Colors",
      p?.colors.join(", "),
      m.colors.length ? (
        <span key="colors" className="flex flex-wrap gap-3">
          {m.colors.map((id) => (
            <Color key={id} id={id} data={data} />
          ))}
        </span>
      ) : (
        "Unknown"
      ),
    ],
    ["Seasons", p?.seasons.join(", "), labels(data, m.seasons)],
    ["Occasions", p?.occasions.join(", "), labels(data, m.occasions)],
    ["Styles", p?.styles.join(", "), labels(data, m.styles)],
  ] as const;
  return (
    <Card className="p-4 sm:p-5">
      <SectionHeader
        title="Classification"
        description={
          row.reviewed
            ? "The current labels include a human review in this preview."
            : "Current labels are awaiting review."
        }
      />
      <table
        className="w-full table-fixed text-start text-sm wrap-anywhere max-sm:text-xs"
        aria-label="Classification comparison"
      >
        <thead>
          <tr className="text-muted-foreground">
            <th className="w-[30%] pb-3 text-start font-medium" scope="col">
              Attribute
            </th>
            <th className="pb-3 text-start font-medium" scope="col">
              Original prediction
            </th>
            <th className="pb-3 text-start font-medium" scope="col">
              Current labels
            </th>
          </tr>
        </thead>
        <tbody>
          {pairs.map(([label, original, value]) => (
            <tr key={label} className="border-t">
              <th scope="row" className="py-3 pe-2 text-start font-medium">
                {label}
              </th>
              <td className="py-3 pe-2 text-muted-foreground">
                {p ? original || "Unknown" : "Not applicable"}
              </td>
              <td className="py-3">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
export function GarmentDetails({ data, id }: { data: Catalog; id: string }) {
  const query = useQuery(garmentQuery(useWardrobes(), id));
  const [message, setMessage] = useState("");
  const row = query.data;
  if (query.isError)
    return (
      <ErrorState
        title={
          query.error instanceof WardrobeError && query.error.code === "missing"
            ? "Garment not found"
            : "Garment unavailable"
        }
        description="This sample record could not be loaded."
        action={<Button onClick={() => void query.refetch()}>Try again</Button>}
      />
    );
  if (!row) return <LoadingState label="Loading garment…" />;
  return (
    <>
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <GarmentIcon />
          <div>
            <h2 className="text-section font-semibold wrap-anywhere">{row.name}</h2>
            <p className="text-sm text-muted-foreground">
              {row.id} · Version {row.version}
            </p>
          </div>
        </div>
        <ReviewBadge status={row.status} />
      </Card>
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Comparison row={row} data={data} />
        <Card className="p-4 sm:p-5">
          <SectionHeader title="Review decision" icon={ListChecks} />
          <dl className="space-y-3 text-sm">
            {[
              ["Flagged for", row.reason],
              ["Source", sources[row.source]],
              ["Confidence", confidenceLabel(row)],
              ["Created", dateLabel(row.createdAt, true) + " UTC"],
              ["Updated", dateLabel(row.updatedAt, true) + " UTC"],
            ].map(([key, value]) => (
              <div key={key} className="flex flex-wrap justify-between gap-1">
                <dt className="text-muted-foreground">{key}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="my-4 border-t pt-4 text-xs leading-5 text-muted-foreground">
            Confidence is illustrative. Review choices reset when you leave Wardrobes, reload or
            change scenarios.
          </p>
          <div className="mb-3 flex flex-wrap gap-2">
            {row.status === "pending" ? (
              <>
                <Decision row={row} data={data} action="correct" notify={setMessage} />
                {row.current.category && row.current.colors.length > 0 && (
                  <Decision row={row} data={data} action="confirm" notify={setMessage} />
                )}
              </>
            ) : (
              <Decision row={row} data={data} action="return" notify={setMessage} />
            )}
          </div>
          <Feedback message={message} />
          <Button className="mt-2 px-0" variant="link" asChild>
            <Link href={base + "/review"}>Back to review queue</Link>
          </Button>
        </Card>
      </div>
    </>
  );
}
