"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import { FlaskConical } from "lucide-react";
import { usePathname } from "next/navigation";
import { modules } from "@/config/navigation";
import { QueryProvider } from "@/providers/query-provider";
import { createUsersProvider, scenarios, type Scenario } from "@/mocks/users/provider";
import type { UserSource } from "./queries";
import { initialRequest, type ListRequest } from "./contracts";
const ListState = createContext<
  [ListRequest, React.Dispatch<React.SetStateAction<ListRequest>>] | null
>(null);
export function useUserListState() {
  const state = useContext(ListState);
  if (!state) throw new Error("User preview unavailable");
  return state;
}
const Source = createContext<UserSource | null>(null);
export function useUserSource() {
  const source = useContext(Source);
  if (!source) throw new Error("User preview unavailable");
  return source;
}
function PreviewData({ scope, children }: { scope: Scenario; children: ReactNode }) {
  const list = useState(initialRequest);
  const [source] = useState(() => ({ scope, provider: createUsersProvider(scope) }));
  return (
    <QueryProvider>
      <Source.Provider value={source}>
        <ListState.Provider value={list}>{children}</ListState.Provider>
      </Source.Provider>
    </QueryProvider>
  );
}
export function UsersBoundary({ children }: { children: ReactNode }) {
  const path = usePathname();
  return path === modules.users.href || path.startsWith(modules.users.href + "/") ? (
    <UsersPreview>{children}</UsersPreview>
  ) : (
    children
  );
}
function UsersPreview({ children }: { children: ReactNode }) {
  const [scenario, setScenario] = useState<Scenario>("normal");
  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 rounded-lg border border-brand/20 bg-accent px-4 py-1 text-accent-foreground">
        <p className="flex items-center gap-2 py-2 text-sm font-medium">
          <FlaskConical className="size-4 shrink-0" aria-hidden="true" />
          Synthetic data · User preview only
        </p>
        <label className="flex flex-wrap items-center gap-1 text-xs font-medium">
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
            {Object.entries(scenarios).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <PreviewData key={scenario} scope={scenario}>
        {children}
      </PreviewData>
    </div>
  );
}
