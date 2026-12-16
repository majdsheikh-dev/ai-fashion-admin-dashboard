"use client";
import { useState } from "react";
import { QueryProvider } from "@/providers/query-provider";
import {
  createPreviewProvider,
  scenarios,
  type Scenario,
  fixtureEnd,
} from "@/mocks/overview/provider";
import { Dashboard } from "./components/dashboard";
import { FlaskConical } from "lucide-react";

function PreviewData({ scenario }: { scenario: Scenario }) {
  const [provider] = useState(() => createPreviewProvider(scenario));
  return (
    <QueryProvider>
      <Dashboard provider={provider} scope={scenario} end={fixtureEnd} />
    </QueryProvider>
  );
}

export function Preview() {
  const [scenario, setScenario] = useState<Scenario>("normal");
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg border border-brand/20 bg-accent px-4 py-1 text-sm text-accent-foreground">
        <p className="flex items-center gap-2 py-2 font-medium">
          <FlaskConical aria-hidden="true" className="size-4 shrink-0" />
          Synthetic data · Development preview only
        </p>
        <label className="flex flex-wrap items-center gap-2 text-xs font-medium">
          Scenario
          <select
            value={scenario}
            className="min-h-10 rounded-md bg-accent px-1 text-sm"
            onChange={(event) => {
              const key = Object.keys(scenarios).find(
                (key): key is Scenario => key === event.target.value,
              );
              if (key) setScenario(key);
            }}
          >
            {Object.entries(scenarios).map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <PreviewData scenario={scenario} key={scenario} />
    </>
  );
}
