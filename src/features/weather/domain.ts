import { z } from "zod";
export const period = z.literal([7, 14, 30]);
const day = z
  .strictObject({
    date: z.iso.date(),
    requests: z.int().positive(),
    failed: z.int().nonnegative(),
    latency: z.int().positive().nullable(),
  })
  .refine((d) => d.requests >= d.failed);
export const report = z.strictObject({
  days: z.array(day).max(30),
  recent: z
    .array(
      z.strictObject({
        time: z.iso.datetime(),
        outcome: z.enum(["Success", "Timeout", "Unavailable", "Invalid response"]),
        ms: z.int().positive().nullable(),
      }),
    )
    .max(8),
});
export function totals({ days }: z.infer<typeof report>) {
  const requests = days.reduce((a, d) => a + d.requests, 0),
    failed = days.reduce((a, d) => a + d.failed, 0);
  return {
    requests,
    failed,
    success: requests - failed,
    rate: requests ? (((requests - failed) * 100) / requests).toFixed(1) + "%" : "—",
    latency:
      requests && days.every((d) => d.latency !== null)
        ? Math.round(days.reduce((a, d) => a + d.requests * Number(d.latency), 0) / requests) +
          " ms"
        : "Unavailable",
  };
}
export interface WeatherProvider {
  read(days: number, signal: AbortSignal): Promise<unknown>;
}
