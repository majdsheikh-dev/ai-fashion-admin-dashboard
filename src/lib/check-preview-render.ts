import "server-only";
import { headers } from "next/headers";
export async function checkPreviewRender() {
  // Only the intercepted development request fails. Retry fetches a clean tree.
  if (
    process.env.NODE_ENV === "development" &&
    (await headers()).get("x-preview-render-test") === "fail"
  ) {
    throw new Error("Controlled preview render failure");
  }
}
