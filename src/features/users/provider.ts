import { normalizeError } from "../../lib/api/errors.ts";
import type { ChangeRequest, ListRequest, UserError } from "./contracts.ts";

export interface UsersProvider {
  list(input: ListRequest, signal: AbortSignal): Promise<unknown>;
  detail(id: string, signal: AbortSignal): Promise<unknown>;
  change(input: ChangeRequest): Promise<unknown>;
}
export class UserDataError extends Error {
  readonly category: UserError;
  constructor(category: UserError) {
    super("User operation failed");
    this.category = category;
  }
}
export function normalizeUserError(error: unknown): UserError {
  return error instanceof UserDataError ? error.category : normalizeError(error);
}
