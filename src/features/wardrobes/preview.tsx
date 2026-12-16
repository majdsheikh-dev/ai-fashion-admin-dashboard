"use client";
import { createContext, useState, useContext, useMemo, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { FlaskConical } from "lucide-react";
import { QueryProvider } from "@/providers/query-provider";
import { modules } from "@/config/navigation";
import { createWardrobeProvider, scenarios, type Scenario } from "@/mocks/wardrobes/provider";
import { initialRequest, type ListRequest } from "./contracts";
import type { WardrobeSource } from "./provider";

type State = [ListRequest, React.Dispatch<React.SetStateAction<ListRequest>>];
const Source = createContext<(WardrobeSource & { directory: State; review: State }) | null>(
  null,
);
export function useWardrobes() {
  const value = useContext(Source);
  if (!value) throw new Error("Wardrobe preview unavailable");
  return value;
}
function Data({ children, scope }: { children: ReactNode; scope: Scenario }) {
  const [provider] = useState(() => createWardrobeProvider(scope));
  const [directory, setDirectory] = useState(initialRequest);
  const [review, setReview] = useState<ListRequest>({
    ...initialRequest,
    filters: { ...initialRequest.filters, status: "pending" },
  });
  const value = useMemo(
    () => ({
      scope,
      provider,
      directory: [directory, setDirectory] as State,
      review: [review, setReview] as State,
    }),
    [scope, provider, directory, review],
  );
  return (
    <QueryProvider>
      <Source.Provider value={value}>{children}</Source.Provider>
    </QueryProvider>
  );
}
function Preview({ children }: { children: ReactNode }) {
  const [scope, setScope] = useState<Scenario>("normal");
  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 rounded-lg border border-brand/20 bg-accent px-4 py-1 text-accent-foreground">
        <p className="flex items-center gap-2 py-2 text-xs font-medium sm:text-sm">
          <FlaskConical className="size-4 shrink-0" aria-hidden="true" />
          Synthetic data · Wardrobe sample
        </p>
        <label className="flex flex-wrap items-center gap-1 text-xs font-medium">
          Scenario
          <select
            value={scope}
            className="min-h-10 rounded-md bg-accent px-1 text-sm"
            onChange={(event) => {
              const selected = Object.keys(scenarios).find(
                (key): key is Scenario => key === event.target.value,
              );
              if (selected) setScope(selected);
            }}
          >
            {Object.entries(scenarios).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Data key={scope} scope={scope}>
        {children}
      </Data>
    </div>
  );
}
export function WardrobeBoundary({ children }: { children: ReactNode }) {
  const path = usePathname();
  return path === modules.wardrobes.href || path.startsWith(modules.wardrobes.href + "/") ? (
    <Preview>{children}</Preview>
  ) : (
    children
  );
}
