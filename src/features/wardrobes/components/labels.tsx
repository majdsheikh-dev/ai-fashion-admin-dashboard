import { Shirt } from "lucide-react";
import { StatusBadge } from "@/components/shared/indicators";
import { findEntry } from "../taxonomy";
import type { Catalog, Garment, Kind } from "../contracts";
export const groups = {
  category: "Categories",
  color: "Colors",
  occasion: "Occasions",
  season: "Seasons",
  style: "Styles",
};
export const statuses = { pending: "Pending", corrected: "Corrected", confirmed: "Confirmed" };
export const sources = { model: "Model", manual: "Manual", unknown: "Unknown" };
export function ReviewBadge({ status }: { status: Garment["status"] }) {
  return (
    <StatusBadge
      label={statuses[status]}
      tone={status === "pending" ? "warning" : status === "corrected" ? "accent" : "success"}
    />
  );
}
export function terms(data: Catalog, kind: Kind, parent: string | null = null) {
  return data.entries
    .filter((e) => e.kind === kind && e.parent === parent && e.active)
    .sort((a, b) => a.order - b.order);
}
export function nameOf(data: Catalog, id: string | null | undefined) {
  return id ? findEntry(data, id).label : "Unknown";
}
export function labels(data: Catalog, ids: string[]) {
  return ids.map((id) => nameOf(data, id)).join(", ") || "Unknown";
}
export function Color({ data, id }: { data: Catalog; id: string | undefined }) {
  const value = id ? findEntry(data, id).hex : null;
  return (
    <span className="inline-flex items-center gap-2">
      {value && (
        <span
          className="size-3.5 shrink-0 rounded-full border border-foreground/25"
          style={{ backgroundColor: value }}
          aria-hidden="true"
        />
      )}
      {nameOf(data, id)}
    </span>
  );
}
export function GarmentIcon() {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground">
      <Shirt className="size-5" aria-hidden="true" />
    </span>
  );
}
export function confidenceLabel(row: Garment) {
  return row.source !== "model"
    ? "Not applicable"
    : row.confidence === null
      ? "Unknown"
      : Math.round(row.confidence * 100) + "%";
}
export function dateLabel(iso: string, full = false) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    dateStyle: "medium",
    ...(full ? { timeStyle: "short" } : {}),
  }).format(new Date(iso));
}
