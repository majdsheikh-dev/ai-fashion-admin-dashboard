import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { modules } from "@/config/navigation";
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
import { Matrix } from "../admins/matrix";
import { severity } from "../security/domain";
import { readableUtc } from "../operations/utc";
import { Trend, Distribution } from "./charts";
import { initial, filters, request, type Row, type Request, type Provider } from "./contracts";
import { list } from "./queries";
import { formatCount } from "./format";
import { Inspector } from "./inspector";
const empty: Row[] = [];
const labels = {
  admins: ["Staff & drafts", "Active", "Suspended", "Active Super Admins"],
  security: ["Events", "Failed sign-ins", "Lockouts", "Pending reviews"],
  audit: ["Events", "Accepted", "Denied", "Failed"],
};
const tones = {
  Active: "success",
  Suspended: "danger",
  "Invitation draft": "accent",
  Informational: "neutral",
  Low: "info",
  Medium: "warning",
  High: "danger",
  Critical: "danger",
  Accepted: "success",
  Denied: "warning",
  Failed: "danger",
} as const;
export function Directory({ provider: p }: { provider: Provider }) {
  const k = p.kind,
    staff = k === "admins",
    audit = k === "audit";
  const [f, set] = useState<Request>(
      staff ? initial : { ...initial, sort: { field: "created", direction: "desc" } },
    ),
    [text, type] = useState(""),
    [selected, open] = useState(""),
    [message, say] = useState("");
  useEffect(() => {
    const term = request.shape.search.safeParse(text);
    if (!term.success || term.data === f.search) return;
    const timer = setTimeout(
      () => set((current) => ({ ...current, search: term.data, page: 1 })),
      200,
    );
    return () => clearTimeout(timer);
  }, [text, f.search]);
  const q = useQuery(list(p, f)),
    d = q.data;
  if (d && !d.rows.length && f.page > 1) set({ ...f, page: 1 });
  function change(part: Partial<Request>) {
    set({ ...f, page: 1, ...part });
  }
  function clear() {
    type("");
    set({ ...initial, sort: f.sort });
  }
  const status = staff ? "Account" : audit ? "Outcome" : "Severity",
    category = staff ? "Role" : audit ? "Action" : "Category";
  const columns = useMemo<TableColumn<Row, Request["sort"]["field"]>[]>(() => {
    const cols: TableColumn<Row, Request["sort"]["field"]>[] = [
      {
        id: "title",
        label: staff ? "Administrator" : "Event",
        sortBy: "title",
        fixed: true,
        cell: (r) => (
          <div className="min-w-36">
            {r.kind === "audit" ? (
              <Link
                className="text-accent-foreground underline"
                href={modules.audit.href + "/" + r.id}
              >
                {r.title}
              </Link>
            ) : (
              <Button
                variant="link"
                className="px-0"
                onClick={() => {
                  say("");
                  open(r.id);
                }}
              >
                {r.title}
              </Button>
            )}
            <p className="text-xs text-muted-foreground">{r.id}</p>
          </div>
        ),
      },
      { id: "category", label: category, sortBy: "category", cell: (r) => r.category },
      {
        id: "status",
        label: status,
        sortBy: "status",
        cell: (r) => <StatusBadge label={r.status} tone={tones[r.status]} />,
      },
      {
        id: "extra",
        label: staff ? "Synthetic address" : audit ? "Actor" : "Review",
        cell: (r) =>
          r.kind === "admins" ? r.email : r.kind === "audit" ? r.actor : r.assessment.state,
      },
    ];
    if (!staff)
      cols.push({
        id: "created",
        label: "Recorded",
        sortBy: "created",
        cell: (r) => (r.kind === "admins" ? null : readableUtc(r.created)),
      });
    return cols;
  }, [staff, audit, category, status]);
  function filter(key: "status" | "category" | "actor" | "days", name: string) {
    const values = key === "days" ? ["7", "30"] : filters[k][key];
    return (
      <TableSelect
        label={name}
        value={f[key]}
        options={["All", ...values].map((value) => ({
          value,
          label: value === "All" ? name + " · All" : key === "days" ? value + " days" : value,
        }))}
        onChange={(v) => change({ [key]: v })}
      />
    );
  }
  return (
    <>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {labels[k].map((label, i) => (
          <MetricCard
            className="p-3"
            key={label}
            label={label}
            value={formatCount(d?.summary[i] ?? "—")}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-muted-foreground">All sample records · Dec 1, 2026 UTC</span>
        {staff && (
          <Button
            disabled={!d || q.isError || q.isFetching}
            onClick={() => {
              say("");
              open("new");
            }}
          >
            Draft invitation
          </Button>
        )}
      </div>
      {staff && <Matrix />}
      {k === "security" && d && d.trend.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Trend
            title="Events · Last 7 days"
            points={d.trend.map((x) => ({ date: x.date, value: x.events }))}
          />
          <Distribution
            title="Severity · All events"
            total={d.summary[0] ?? 0}
            items={severity.options.map((label, i) => ({
              label,
              value: d.distribution[i] ?? 0,
            }))}
          />
        </div>
      )}
      <p role="status" className="text-sm text-success empty:sr-only">
        {message}
      </p>
      <DataTable
        columns={columns}
        rows={d?.rows ?? empty}
        label={modules[k].label}
        rowId={(r) => r.id}
        sort={f.sort}
        onSort={(sort) => change({ sort })}
        toolbar={(visibility) => (
          <div className="max-sm:[&_select]:flex-[1_1_7rem] max-sm:[&_label]:basis-full">
            <DataTableToolbar
              label="Search directory"
              placeholder={staff ? "Name, ID or email" : "Event or ID"}
              value={text}
              maxLength={64}
              invalid={!request.shape.search.safeParse(text).success}
              onSearch={type}
            >
              {filter("status", status)}
              {filter("category", category)}
              {audit && filter("actor", "Actor")}
              {!staff && filter("days", "Recorded")}
              {visibility}
              <Button variant="link" onClick={clear}>
                Clear filters
              </Button>
            </DataTableToolbar>
            {!request.shape.search.safeParse(text).success && (
              <p role="alert">Use letters, numbers or simple punctuation.</p>
            )}
          </div>
        )}
        state={
          q.isError ? (
            <DataTableErrorState title="Directory unavailable" retry={() => void q.refetch()} />
          ) : !d ? (
            <DataTableLoadingState label="Loading directory…" />
          ) : !d.rows.length ? (
            <DataTableEmptyState
              filtered={!!d.summary[0]}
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
            onPage={(page) => change({ page })}
            onSize={(size) => change({ size })}
          />
        }
      />
      {selected && (
        <Inspector
          provider={p}
          id={selected}
          active={d?.summary[3] ?? 0}
          close={(saved) => {
            open("");
            if (saved) {
              say(
                "Saved locally · " +
                  saved.title +
                  " · " +
                  (saved.kind === "security" ? saved.assessment.state : saved.status),
              );
              if (selected === "new") clear();
            }
          }}
        />
      )}
    </>
  );
}
