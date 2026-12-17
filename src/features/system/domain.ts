import { z } from "zod";
export const capabilities = [
  "Node.js backend",
  "Database",
  "AI services",
  "Clothing recognition",
  "Outfit recommendations",
  "Color and style",
  "Weather integration",
  "Notification integration",
  "Image storage (optional)",
] as const;
export const observation = z
  .strictObject({
    component: z.enum(capabilities),
    configured: z.boolean(),
    state: z.enum([
      "Not configured",
      "Not observed",
      "Healthy",
      "Degraded",
      "Unavailable",
      "Unknown",
    ]),
    at: z.iso.datetime().nullable(),
    freshness: z.enum(["Fresh", "Stale", "Unknown"]),
    error: z.enum(["Timeout", "Dependency"]).nullable(),
    ms: z.int().nonnegative().nullable(),
    incident: z
      .string()
      .regex(/^INC-\d{2}$/)
      .optional(),
    windowHours: z.int().positive().optional(),
  })
  .refine((r) => {
    if (!r.configured && r.state !== "Not configured") return false;
    if (r.state === "Not configured" && r.configured) return false;
    if (!r.at)
      return (
        ["Not configured", "Not observed", "Unknown"].includes(r.state) &&
        r.ms === null &&
        !r.error &&
        !r.incident &&
        r.freshness === "Unknown"
      );
    return (
      r.configured &&
      r.state !== "Not observed" &&
      (r.state !== "Healthy" || (!r.error && r.freshness === "Fresh"))
    );
  });
export const history = z.array(observation).max(30);
export interface HealthProvider {
  read(signal: AbortSignal): Promise<unknown>;
}
