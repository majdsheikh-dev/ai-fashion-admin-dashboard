import { useEffect, useState, useMemo, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { MetricCard, StatusBadge } from "@/components/shared/indicators";
import { DataTable, type TableColumn } from "@/components/data-table/data-table";
import {
  DataTableToolbar,
  TableSelect,
  DataTablePagination,
} from "@/components/data-table/controls";
import {
  DataTableErrorState,
  DataTableLoadingState,
  DataTableEmptyState,
} from "@/components/data-table/states";
import { categories, status, priority } from "../feedback/domain";
import { categories as types, status as stages } from "../notifications/domain";
import { initial, request, type Row, type Provider, type Request } from "./contracts";
import { listQuery } from "./queries";
import { Details } from "./details";
const subscribe = () => () => {};
const tones = {
  Open: "info",
  "In review": "warning",
  Resolved: "success",
  Closed: "neutral",
  Draft: "accent",
  "Scheduled preview": "info",
  "Cancelled preview": "neutral",
} as const;
const empty: Row[] = [];
export function Directory({ provider: p }: { provider: Provider }) {
  // The shell can hydrate before the controlled search field.
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const support = p.kind === "feedback";
  const [f, set] = useState(initial),
    [search, type] = useState(""),
    [selected, open] = useState(""),
    [message, say] = useState("");
  const term = request.shape.search.safeParse(search).data;
  useEffect(() => {
    if (term === undefined || term === f.search) return;
    const timer = setTimeout(() => set((prev) => ({ ...prev, page: 1, search: term })), 300);
    return () => clearTimeout(timer);
  }, [term, f.search]);
  function update(change: Partial<Request>) {
    set({ ...f, page: 1, ...change });
  }
  const q = useQuery(listQuery(p, f)),
    d = q.data;
  if (d && !d.rows.length && f.page > 1) set({ ...f, page: 1 });
  const labels = support ? status.options : stages.options;
  const columns = useMemo<TableColumn<Row, Request["sort"]["field"]>[]>(
    () => [
      {
        id: "title",
        fixed: true,
        label: support ? "Subject" : "Title",
        sortBy: "title",
        cell: (r) => (
          <Button
            variant="link"
            className="min-w-36 max-w-48 justify-start px-0 text-left whitespace-normal wrap-anywhere"
            onClick={() => {
              say("");
              open(r.id);
            }}
          >
            {r.title}
          </Button>
        ),
      },
      {
        id: "status",
        label: "Status",
        sortBy: "status",
        cell: (r) => <StatusBadge label={r.status} tone={tones[r.status]} />,
      },
      { id: "category", label: "Category", sortBy: "category", cell: (r) => r.category },
      {
        id: "extra",
        label: support ? "Priority" : "Audience",
        cell: (r) => (r.kind === "feedback" ? r.priority : r.audience),
      },
      {
        id: "created",
        label: "Created",
        sortBy: "created",
        cell: (r) => r.created.slice(0, 10),
      },
    ],
    [support],
  );
  function clear() {
    type("");
    set(initial);
  }
  function select(
    key: "category" | "status" | "days" | "priority",
    label: string,
    values: readonly string[],
  ) {
    return (
      <TableSelect
        label={label}
        value={f[key]}
        options={["All", ...values].map((value) => ({
          value,
          label: value === "All" ? label + " · All" : key === "days" ? value + " days" : value,
        }))}
        onChange={(v) => update({ [key]: v })}
      />
    );
  }
  return (
    <>
      <div
        className={support ? "grid grid-cols-2 gap-3 lg:grid-cols-4" : "grid grid-cols-3 gap-2"}
      >
        {labels.map((label, i) => (
          <MetricCard
            className="p-2 max-sm:[&_dt]:text-xs"
            key={label}
            label={label}
            value={d?.counts[i] ?? "—"}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">All sample records · Dec 1, 2026 UTC</p>
        {!support && (
          <Button
            onClick={() => {
              say("");
              open("new");
            }}
          >
            New draft
          </Button>
        )}
      </div>
      <p role="status" className="text-sm text-success empty:sr-only">
        {message}
      </p>
      <DataTable
        columns={columns}
        rows={d?.rows ?? empty}
        label={support ? "Sample cases" : "Sample notices"}
        rowId={(r) => r.id}
        sort={f.sort}
        onSort={(sort) => update({ sort })}
        toolbar={(visibility) => (
          <>
            <fieldset
              disabled={!ready}
              aria-label="Record controls"
              className="min-w-0 max-sm:[&_select]:flex-[1_1_7rem] max-sm:[&_input]:w-full max-sm:[&_label]:basis-full"
            >
              <DataTableToolbar
                label="Search records"
                placeholder="Search title or ID"
                maxLength={64}
                value={search}
                onSearch={type}
                invalid={term === undefined}
              >
                {select("status", "Status", labels)}
                {select("category", "Category", support ? categories : types)}
                {support && select("priority", "Priority", priority.options)}
                {select("days", "Created", ["7", "30"])}
                {visibility}
                <Button variant="link" onClick={clear}>
                  Clear filters
                </Button>
              </DataTableToolbar>
            </fieldset>
            {term === undefined && (
              <p role="alert">Use letters, numbers, spaces or simple punctuation.</p>
            )}
          </>
        )}
        state={
          q.isError ? (
            <DataTableErrorState title="Records unavailable" retry={() => void q.refetch()} />
          ) : !d ? (
            <DataTableLoadingState label="Loading records…" />
          ) : !d.rows.length ? (
            <DataTableEmptyState
              filtered={d.counts.some(Boolean)}
              clear={clear}
              description="No sample records in this view."
            />
          ) : null
        }
        footer={
          <DataTablePagination
            page={f.page}
            pageSize={f.size}
            sizes={[10, 20, 50] as const}
            total={d?.total ?? 0}
            onPage={(page) => update({ page })}
            onSize={(size) => update({ size })}
          />
        }
      />
      {selected && (
        <Details
          id={selected}
          provider={p}
          close={(saved) => {
            open("");
            if (saved) {
              say("Saved locally · " + saved.title + " · " + saved.status);
              if (selected === "new") clear();
            }
          }}
        />
      )}
    </>
  );
}
