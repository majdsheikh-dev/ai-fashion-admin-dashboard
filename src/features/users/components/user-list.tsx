"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, RefreshCw, Users, UserRoundCheck, UserRoundMinus } from "lucide-react";
import { modules } from "@/config/navigation";
import { PageHeader } from "@/components/shared/headers";
import { MetricCard } from "@/components/shared/indicators";
import { Button } from "@/components/ui/button";
import { DataTable, type TableColumn } from "@/components/data-table/data-table";
import {
  DataTableFilters,
  DataTablePagination,
  DataTableRowActions,
  DataTableToolbar,
  TableSelect,
} from "@/components/data-table/controls";
import {
  DataTableEmptyState,
  DataTableErrorState,
  DataTableLoadingState,
} from "@/components/data-table/states";
import { initialRequest, searchTerm, type UserSummary, type ListRequest } from "../contracts";
import { useUserListState, useUserSource } from "../preview";
import { usersQuery } from "../queries";
import { AccountBadge, DateLabel, Initials } from "./identity";

const href = (row: UserSummary) => modules.users.href + "/" + row.id;
const rowId = (row: UserSummary) => row.id;
const noRows: UserSummary[] = [];
const columns: TableColumn<UserSummary, ListRequest["sort"]["field"]>[] = [
  {
    id: "name",
    label: "User",
    sortBy: "name",
    fixed: true,
    cell: (row) => (
      <div className="flex items-center gap-3">
        <span className="hidden sm:inline-flex">
          <Initials name={row.name} />
        </span>
        <div>
          <Link
            href={href(row)}
            className="inline-flex min-h-10 items-center font-semibold hover:text-accent-foreground hover:underline max-sm:text-accent-foreground sm:min-h-6"
          >
            {row.name}
          </Link>
          <p className="hidden text-xs text-muted-foreground sm:block">{row.email}</p>
        </div>
      </div>
    ),
  },
  {
    id: "status",
    label: "Status",
    sortBy: "status",
    fixed: true,
    cell: (row) => <AccountBadge status={row.status} />,
  },
  {
    id: "id",
    label: "Identifier",
    hidden: true,
    cell: (row) => <code className="text-xs">{row.id}</code>,
  },
  {
    id: "registered",
    label: "Registered",
    sortBy: "registeredAt",
    cell: (row) => <DateLabel value={row.registeredAt} />,
  },
  {
    id: "activity",
    label: "Last activity",
    sortBy: "lastActiveAt",
    cell: (row) => <DateLabel value={row.lastActiveAt} />,
  },
  { id: "wardrobe", label: "Items", sortBy: "wardrobeItems", cell: (row) => row.wardrobeItems },
  {
    id: "recommendations",
    label: "Generated",
    sortBy: "generated",
    cell: (row) => row.recommendations.generated,
  },
  {
    id: "actions",
    label: "Actions",
    fixed: true,
    cell: (row) => (
      <DataTableRowActions label={"Actions for " + row.name}>
        <Button asChild variant="link" className="px-1">
          <Link aria-label={"Details for " + row.name} href={href(row)}>
            Details <ArrowUpRight aria-hidden="true" />
          </Link>
        </Button>
      </DataTableRowActions>
    ),
  },
];
const statuses = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
] as const;
const periods = [
  { value: "all", label: "All dates" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
] as const;
export function UserList() {
  const [request, setRequest] = useUserListState();
  const [search, setSearch] = useState(request.filters.search);
  const parsed = searchTerm.safeParse(search);
  const term = parsed.data;
  const { filters, sort, page, pageSize } = request;
  useEffect(() => {
    if (term === undefined || term === filters.search) return;
    const timer = setTimeout(
      () =>
        setRequest((current) => ({
          ...current,
          page: 1,
          filters: { ...current.filters, search: term },
        })),
      300,
    );
    return () => clearTimeout(timer);
  }, [term, filters.search, setRequest]);
  const query = useQuery(usersQuery(useUserSource(), request));
  const result = query.isError ? undefined : query.data;
  const accounts = result?.accounts;
  useEffect(() => {
    if (result && page > 1 && !result.rows.length)
      setRequest((previous) => ({
        ...previous,
        page: Math.max(1, Math.ceil(result.total / pageSize)),
      }));
  }, [result, page, pageSize, setRequest]);
  const active = !!search || filters.status !== "all" || filters.period !== "all";
  function clear() {
    setSearch("");
    setRequest({ ...request, filters: initialRequest.filters, page: 1 });
  }
  function filter(update: Partial<ListRequest["filters"]>) {
    setRequest({ ...request, page: 1, filters: { ...filters, ...update } });
  }
  const refresh = () => void query.refetch();
  const size =
    "p-2 min-[375px]:p-3 sm:p-4 max-sm:[&_svg]:hidden max-sm:[&_dt]:text-xs max-sm:[&_dd]:text-xl";
  return (
    <>
      <PageHeader
        title={modules.users.label}
        description="Review accounts and activity."
        action={
          <Button variant="outline" onClick={refresh} disabled={query.isFetching}>
            <RefreshCw aria-hidden="true" />
            {query.isFetching && result ? "Refreshing…" : "Refresh"}
          </Button>
        }
      />
      <section aria-label="All sample accounts" className="grid grid-cols-3 gap-2 sm:gap-4">
        <MetricCard
          className={size}
          label="Total"
          icon={Users}
          value={accounts ? accounts.active + accounts.suspended : "—"}
        />
        <MetricCard
          className={size}
          label="Active accounts"
          icon={UserRoundCheck}
          value={accounts?.active ?? "—"}
        />
        <MetricCard
          className={size}
          label="Suspended"
          icon={UserRoundMinus}
          value={accounts?.suspended ?? "—"}
        />
      </section>
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">
          Independent sample · Registered through Nov 30, 2026 UTC
        </p>
        <DataTable
          label="User directory"
          rows={result?.rows ?? noRows}
          columns={columns}
          rowId={rowId}
          sort={sort}
          onSort={(next) => setRequest({ ...request, sort: next, page: 1 })}
          toolbar={(visibility) => (
            <>
              <DataTableToolbar
                label="Search users"
                placeholder="Name, email or ID"
                value={search}
                maxLength={80}
                onSearch={setSearch}
                invalid={!parsed.success}
              >
                <DataTableFilters active={active} clear={clear}>
                  <TableSelect
                    label="Account status"
                    options={statuses}
                    value={filters.status}
                    onChange={(status) => filter({ status })}
                  />
                  <TableSelect
                    label="Registration period"
                    options={periods}
                    value={filters.period}
                    onChange={(period) => filter({ period })}
                  />
                </DataTableFilters>
                {visibility}
              </DataTableToolbar>
              {!parsed.success && (
                <p role="alert" className="px-4 pb-4 text-sm text-danger">
                  Search unchanged. Use letters, numbers, spaces or email and ID characters.
                </p>
              )}
            </>
          )}
          state={
            query.isError ? (
              <DataTableErrorState title="Users unavailable" retry={refresh} />
            ) : !result ? (
              <DataTableLoadingState label="Loading users…" />
            ) : !result.rows.length ? (
              <DataTableEmptyState
                filtered={!!(result.accounts.active + result.accounts.suspended)}
                clear={clear}
                description={
                  result.accounts.active + result.accounts.suspended
                    ? "Try a different search or registration period."
                    : "This preview contains no accounts."
                }
              />
            ) : null
          }
          footer={
            <DataTablePagination
              page={page}
              sizes={[10, 20, 50] as const}
              pageSize={pageSize}
              total={result?.total ?? 0}
              onPage={(page) => setRequest({ ...request, page })}
              onSize={(pageSize) => setRequest({ ...request, page: 1, pageSize })}
            />
          }
        />
      </div>
    </>
  );
}
