const counts = new Intl.NumberFormat("en-US");
const percentages = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
export function formatCount(value: number | string) {
  return typeof value === "number" ? counts.format(value) : value;
}
export function formatShare(value: number, total: number) {
  return total > 0 ? percentages.format(value / total) : "—";
}
