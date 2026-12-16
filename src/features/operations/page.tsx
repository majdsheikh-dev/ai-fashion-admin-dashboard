import { notFound } from "next/navigation";
import { serverEnv } from "@/config/server";
import { modules } from "@/config/navigation";
import { Preview } from "./preview";
import type { Kind } from "./contracts";
export function Operations({ kind }: { kind: Kind | "weather" }) {
  if (process.env.NODE_ENV !== "development") notFound();
  if (serverEnv.DASHBOARD_DATA_MODE !== "mock")
    return (
      <div className="space-y-4">
        <h1 className="text-title">{modules[kind].label}</h1>
        <p>Operations data disabled</p>
        <p>No service connected. Enable mock mode locally to preview synthetic records.</p>
      </div>
    );
  return <Preview kind={kind} />;
}
