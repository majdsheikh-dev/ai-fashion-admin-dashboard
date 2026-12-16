export type DataError = "invalid" | "unavailable" | "cancelled";
export function normalizeError(error: unknown): DataError {
  if (error instanceof Error && error.name === "AbortError") return "cancelled";
  if (error instanceof Error && error.name === "ZodError") return "invalid";
  return "unavailable";
}
