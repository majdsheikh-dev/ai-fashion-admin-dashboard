import { z } from "zod";
export const digest = z.enum(["Daily", "Weekly", "Off"]);
export const settings = z.strictObject({
  frequency: digest,
  days: z.literal([7, 30]),
  version: z.int().positive(),
});
export type Preferences = z.infer<typeof settings>;
export interface SettingsProvider {
  read(signal: AbortSignal): Promise<unknown>;
  save(value: Preferences): Promise<unknown>;
}
