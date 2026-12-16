// Native datetime-local supplies wall-clock fields, never an offset.
export function utcMinute(value: string) {
  return value ? value + ":00Z" : null;
}
const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
export function readableUtc(iso: string) {
  return format.format(new Date(iso)) + " UTC";
}
