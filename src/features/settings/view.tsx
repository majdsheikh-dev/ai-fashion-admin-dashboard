import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Palette, ShieldCheck, SlidersHorizontal, Database } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThemeSelector } from "@/components/shared/theme-selector";
import { SectionHeader } from "@/components/shared/headers";
import { DataTableLoadingState, DataTableErrorState } from "@/components/data-table/states";
import { Conflict, errorText } from "../operations/contracts";
import { preferences, changeSettings } from "../administration/queries";
import { digest, settings, type SettingsProvider, type Preferences } from "./domain";
function Editor({ provider, value }: { provider: SettingsProvider; value: Preferences }) {
  const [days, set] = useState(value.days),
    [frequency, select] = useState(value.frequency);
  const lock = useRef(false),
    m = useMutation(changeSettings(provider, useQueryClient()));
  return (
    <fieldset
      disabled={m.isPending}
      className="grid min-w-0 gap-3 text-sm [&_label]:grid [&_label]:gap-1 [&_select]:min-h-10 [&_select]:rounded-md [&_select]:border [&_select]:bg-field [&_select]:px-2"
    >
      <label>
        Default reporting window
        <select
          value={days}
          onChange={(e) => set(settings.shape.days.parse(Number(e.target.value)))}
        >
          {[7, 30].map((n) => (
            <option key={n} value={n}>
              {n} days
            </option>
          ))}
        </select>
      </label>
      <label>
        Notification digest
        <select value={frequency} onChange={(e) => select(digest.parse(e.target.value))}>
          {digest.options.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <Button
        disabled={days === value.days && frequency === value.frequency}
        onClick={() => {
          if (lock.current) return;
          lock.current = true;
          m.mutate(
            { days, frequency, version: value.version },
            {
              onSettled: () => {
                lock.current = false;
              },
            },
          );
        }}
      >
        Save preview
      </Button>
      {m.isError && (
        <p role="alert">
          {m.error instanceof Conflict
            ? "Version conflict. Refresh and retry."
            : errorText(m.error)}
        </p>
      )}
    </fieldset>
  );
}
export function Settings({ provider }: { provider: SettingsProvider }) {
  const q = useQuery(preferences(provider));
  return (
    <div className="grid gap-4 text-sm lg:grid-cols-2">
      <Card>
        <SectionHeader
          icon={SlidersHorizontal}
          title="General preferences"
          description="In-memory preview only · No changes to reports or deliveries"
        />
        {q.isError ? (
          <DataTableErrorState title="Preferences unavailable" retry={() => void q.refetch()} />
        ) : q.data ? (
          <>
            <Editor key={q.data.version} provider={provider} value={q.data} />
            <p className="mt-3" role="status">
              {q.data.version > 1 ? "Saved locally" : "Sample defaults"} · {q.data.days} days ·{" "}
              {q.data.frequency}
            </p>
          </>
        ) : (
          <DataTableLoadingState label="Loading settings…" />
        )}
      </Card>
      <Card>
        <SectionHeader
          icon={Palette}
          title="Appearance and accessibility"
          description="Local theme preference · Applies across the dashboard"
        />
        <div className="flex">
          <ThemeSelector />
        </div>
        <p className="mt-4">Motion follows your device’s reduced motion preference.</p>
      </Card>
      <Card className="space-y-3">
        <SectionHeader
          icon={ShieldCheck}
          title="Security policy"
          description="PROPOSED · No enforcement connected"
        />
        <p>Passwords · Minimum 15 characters and compromised password checks.</p>
        <p>MFA · Require a second factor and recent verification for sensitive changes.</p>
        <p>Sessions · Enforce absolute expiration and idle timeouts on the server.</p>
        <p>Account protection · Rate limit sign-in attempts and review repeated failures.</p>
      </Card>
      <Card className="space-y-3">
        <SectionHeader
          icon={Database}
          title="Data and privacy"
          description="PROPOSED · Retention period pending approval"
        />
        <p>
          Collect only required fields. Restrict audit access and protect records against
          tampering until scheduled expiry.
        </p>
        <h2 className="border-t pt-4 font-semibold">Integrations · Not connected</h2>
        <p>Backend, identity, AI, weather and notification configuration is unavailable.</p>
      </Card>
    </div>
  );
}
