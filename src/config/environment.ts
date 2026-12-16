import { z } from "zod";

export const publicSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().trim().min(1).max(64).default("AI Fashion Assistant"),
});

const serverSchema = z.object({
  DASHBOARD_DATA_MODE: z.enum(["disabled", "mock"]).default("disabled"),
});

export function parseServerEnvironment(input: unknown, runtime: string | undefined) {
  const result = serverSchema.safeParse(input);
  if (!result.success) {
    throw new Error("Invalid DASHBOARD_DATA_MODE configuration.");
  }
  if (
    result.data.DASHBOARD_DATA_MODE === "mock" &&
    runtime !== "development" &&
    runtime !== "test"
  ) {
    throw new Error("Mock data requires a development or test runtime.");
  }
  return result.data;
}
