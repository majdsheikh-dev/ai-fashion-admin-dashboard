import { dayMs, rangeSchema, type DateRange, type Summary, type Missing } from "./contracts.ts";

export function period(days: DateRange["days"], endExclusive: string) {
  return rangeSchema.parse({
    days,
    start: new Date(Date.parse(endExclusive) - days * dayMs).toISOString().slice(0, 10),
    endExclusive,
  });
}
export function change(current: number, previous: number) {
  return previous === 0 ? null : (100 * (current - previous)) / previous;
}
export function rate({ successful, failed }: Pick<Summary, "successful" | "failed">) {
  const total = successful + failed;
  return total ? (100 * successful) / total : null;
}
export function format(value: number | Missing) {
  if (typeof value === "number") return value.toLocaleString("en-US");
  return { unknown: "Unknown", unavailable: "Unavailable", "not-applicable": "Not applicable" }[
    value
  ];
}
export const shortDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
export function periodLabel(range: DateRange) {
  const end = new Date(Date.parse(range.endExclusive) - dayMs);
  return (
    shortDate(range.start) +
    " – " +
    shortDate(end.toISOString()) +
    ", " +
    end.getUTCFullYear() +
    " UTC"
  );
}
export const stamp = (date: string) => shortDate(date) + " · " + date.slice(11, 16) + " UTC";
