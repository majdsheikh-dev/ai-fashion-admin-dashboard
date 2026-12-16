import type { UserDetails } from "../../features/users/contracts.ts";

export const cutoff = Date.parse("2026-12-01T00:00:00Z");
export const day = 86400000;
const colors = ["Amber", "Indigo", "Violet", "Sage", "Coral", "Azure", "Lilac", "Olive"];
const textiles = ["Loom", "Stitch", "Thread", "Twill", "Silk", "Cotton", "Linen", "Weave"];
export const sampleIds = Array.from(
  { length: colors.length * textiles.length },
  (_, i) =>
    "usr_" + ((0xa7c3d914 + Math.imul(i, 0x9e3779b1)) >>> 0).toString(16).padStart(8, "0"),
);
export function createRecords(): UserDetails[] {
  return sampleIds.map((id, i) => {
    const name =
      colors[i % colors.length] +
      " " +
      textiles[(Math.floor(i / colors.length) + i) % textiles.length];
    const age = i < 8 ? i + 1 : i * 3;
    const lastActiveAt =
      i % 9 === 4 ? null : new Date(cutoff - (i % age) * day - 3600000).toISOString();
    const generated = lastActiveAt ? (i * 13 + 7) % 96 : 0;
    return {
      id,
      name,
      email: name.toLowerCase().replace(" ", ".") + "@example.invalid",
      status: i % 6 === 2 ? "suspended" : "active",
      version: 1,
      registeredAt: new Date(cutoff - age * day + 36000000).toISOString(),
      lastActiveAt,
      wardrobeItems: lastActiveAt ? (i * 7 + 12) % 42 : 0,
      recommendations: { generated, saved: Math.floor(generated * 0.4) },
    };
  });
}
