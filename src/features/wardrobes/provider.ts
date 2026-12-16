import type { z } from "zod";
import type {
  Collection,
  ListRequest,
  TaxonomyRequest,
  ReviewRequest,
  errorCategory,
} from "./contracts.ts";

export interface WardrobeProvider {
  summary(signal: AbortSignal): Promise<unknown>;
  list(collection: Collection, input: ListRequest, signal: AbortSignal): Promise<unknown>;
  detail(id: string, signal: AbortSignal): Promise<unknown>;
  taxonomy(signal: AbortSignal): Promise<unknown>;
  review(input: ReviewRequest): Promise<unknown>;
  edit(input: TaxonomyRequest): Promise<unknown>;
}
export type WardrobeSource = { provider: WardrobeProvider; scope: string };
export class WardrobeError extends Error {
  readonly code: z.infer<typeof errorCategory>;
  constructor(code: z.infer<typeof errorCategory>) {
    super("Wardrobe operation failed");
    this.code = code;
  }
}
export function failureMessage(error: unknown) {
  if (error instanceof WardrobeError) {
    switch (error.code) {
      case "duplicate":
        return "This label already exists in this group.";
      case "referenced":
        return "This entry is in use. Remove references before archiving.";
      case "conflict":
        return "Version conflict. Nothing was saved. Close and refresh before reviewing again.";
      case "invalid":
        return "Check the selected labels and status.";
    }
  }
  return "Change failed. Nothing was saved. Try again.";
}
