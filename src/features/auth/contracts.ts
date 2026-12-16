// PROPOSED only. No transport, endpoint, grant or client storage is implemented.
import { z } from "zod";

export const proposedIdentity = z.object({
  adminId: z.string().min(1),
  displayName: z.string().min(1),
  roles: z.array(z.enum(["super-admin", "admin", "ai-manager", "support", "viewer"])),
});
export const proposedSession = z.object({
  identity: proposedIdentity,
  idleExpiresAt: z.iso.datetime(),
  absoluteExpiresAt: z.iso.datetime(),
  verifiedAt: z.iso.datetime(),
});
export const proposedChallenge = z.object({
  challengeId: z.string().min(1),
  methods: z.array(z.enum(["totp", "recovery"])).min(1),
  expiresAt: z.iso.datetime(),
});
export const proposedError = z.enum([
  "invalid_request",
  "unauthenticated",
  "forbidden",
  "rate_limited",
  "unavailable",
]);
export const proposedResponse = z.discriminatedUnion("state", [
  z.object({ state: z.literal("challenge"), challenge: proposedChallenge }),
  z.object({ state: z.literal("authenticated"), session: proposedSession }),
  z.object({ state: z.literal("error"), category: proposedError }),
]);
export type ProposedIdentity = z.infer<typeof proposedIdentity>;
export type ProposedSession = z.infer<typeof proposedSession>;
export type ProposedChallenge = z.infer<typeof proposedChallenge>;
export type ProposedError = z.infer<typeof proposedError>;
export type ProposedAuthResponse = z.infer<typeof proposedResponse>;
export type ProposedLoginRequest = { email: string; password: string };
export type ProposedVerification = {
  challengeId: string;
  method: "totp" | "recovery";
  code: string;
};
export type ProposedRecoveryRequest = { email: string };
export type ProposedResetRequest = { resetProof: string; newPassword: string };
export type ProposedRevocation = { scope: "current" | "all" };
