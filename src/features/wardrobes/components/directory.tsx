"use client";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowUpRight, SlidersHorizontal, Shirt, Tag, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/shared/indicators";
import { DataTable, type TableColumn } from "@/components/data-table/data-table";
import {
  DataTableFilters,
  DataTableToolbar,
  DataTablePagination,
  TableSelect,
} from "@/components/data-table/controls";
import {
  DataTableEmptyState,
  DataTableErrorState,
  DataTableLoadingState,
} from "@/components/data-table/states";
import { pageQuery, summaryQuery } from "../queries";
import {
  initialRequest,
  searchTerm,
  type Catalog,
  type Collection,
  type Garment,
  type ListRequest,
} from "../contracts";
import { useWardrobes } from "../preview";
import { base } from "./navigation";
import {
  GarmentIcon,
  ReviewBadge,
  Color,
  nameOf,
  labels,
  dateLabel,
  terms,
  sources,
  statuses,
  confidenceLabel,
} from "./labels";

const href = (row: Garment) => base + "/items/" + row.id;
const empty: Garment[] = [];
const rowId = (row: Garment) => row.id;
type Column = TableColumn<Garment, ListRequest["sort"]["field"]>;
function buildColumns(data: Catalog, review: boolean): Column[] {
  const first: Column = {
    id: "name",
    label: "Garment",
    sortBy: "name",
    fixed: true,
    cell: (row) => (
      <Link
        href={href(row)}
        className="flex min-h-11 items-center gap-3 hover:text-accent-foreground"
      >
        <span className="hidden sm:inline-flex">
          <GarmentIcon />
        </span>
        <span className="grid max-w-36 gap-0.5 whitespace-normal sm:max-w-52">
          <span className="font-semibold wrap-anywhere max-sm:text-accent-foreground">
            {row.name}
          </span>
          <span className="font-mono text-xs text-muted-foreground">{row.id}</span>
        </span>
      </Link>
    ),
  };
  const status: Column = {
    id: "status",
    label: "Review",
    sortBy: "status",
    fixed: true,
    cell: (row) => <ReviewBadge status={row.status} />,
  };
  const category: Column = {
    id: "category",
    label: "Category",
    cell: (row) => nameOf(data, row.current.category),
  };
  const color: Column = {
    id: "color",
    label: "Primary color",
    cell: (row) => <Color data={data} id={row.current.colors[0]} />,
  };
  const details: Column = {
    id: "details",
    label: "Actions",
    fixed: true,
    cell: (row) => (
      <Button asChild variant="link" className="px-1">
        <Link href={href(row)} aria-label={(review ? "Review " : "Details for ") + row.name}>
          {review ? "Review" : "Details"}
          <ArrowUpRight aria-hidden="true" />
        </Link>
      </Button>
    ),
  };
  const reason: Column = {
    id: "reason",
    label: "Review reason",
    hidden: !review,
    cell: (row) => row.reason,
  };
  const prediction: Column = {
    id: "prediction",
    label: "Prediction",
    hidden: !review,
    cell: (row) =>
      row.prediction ? (
        <div>
          {row.prediction.category ?? "Unknown"}
          <p className="text-xs text-muted-foreground">
            {row.prediction.colors.join(", ") || "Unknown color"}
          </p>
        </div>
      ) : (
        "Not applicable"
      ),
  };
  const confidence: Column = {
    id: "confidence",
    label: "Confidence",
    sortBy: "confidence",
    hidden: !review,
    cell: confidenceLabel,
  };
  return [
    first,
    ...(review
      ? [
          status,
          reason,
          prediction,
          confidence,
          { ...category, hidden: true },
          { ...color, hidden: true },
        ]
      : [category, color, status, reason, prediction, confidence]),
    {
      id: "season",
      label: "Seasons",
      hidden: true,
      cell: (row) => labels(data, row.current.seasons),
    },
    {
      id: "source",
      label: "Source",
      sortBy: "source",
      hidden: review,
      cell: (row) => sources[row.source],
    },
    {
      id: "created",
      label: "Created",
      sortBy: "createdAt",
      hidden: review,
      cell: (row) => dateLabel(row.createdAt),
    },
    {
      id: "updated",
      label: "Updated",
      sortBy: "updatedAt",
      hidden: true,
      cell: (row) => dateLabel(row.updatedAt),
    },
    details,
  ];
}
function Summary() {
  const query = useQuery(summaryQuery(useWardrobes()));
  if (query.isError)
    return (
      <DataTableErrorState title="Summary unavailable" retry={() => void query.refetch()} />
    );
  const data = query.data;
  const size =
    "p-2 min-[390px]:p-3 sm:p-4 max-sm:[&_svg]:hidden max-sm:[&_dt]:text-xs max-sm:[&_dd]:text-xl";
  return (
    <section aria-label="All sample garments" className="space-y-3">
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <MetricCard label="Garments" icon={Shirt} className={size} value={data?.total ?? "—"} />
        <MetricCard
          label="Classified"
          icon={Tag}
          className={size}
          value={data?.classified ?? "—"}
        />
        <MetricCard
          label="Pending"
          icon={ListChecks}
          className={size}
          value={data?.pending ?? "—"}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Independent sample · All garments {data && "· " + dateLabel(data.asOf, true) + " UTC"}
      </p>
    </section>
  );
}
const periods = [
  { value: "all", label: "All dates" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
] as const;
const statusOptions = [
  { value: "all", label: "All reviews" },
  ...Object.entries(statuses).map(([value, label]) => ({
    value: value as Garment["status"],
    label,
  })),
] as const;
const sourceOptions = [
  { value: "all", label: "All sources" },
  ...Object.entries(sources).map(([value, label]) => ({
    value: value as Garment["source"],
    label,
  })),
] as const;
export function Directory({ collection, data }: { collection: Collection; data: Catalog }) {
  const review = collection === "review";
  const source = useWardrobes();
  const [request, setRequest] = source[collection];
  const { page, pageSize, filters, sort } = request;
  const [search, setSearch] = useState(filters.search);
  const term = searchTerm.safeParse(search).data;
  const [more, setMore] = useState(() =>
    ["color", "season", "occasion", "source", "days"].some(
      (k) => filters[k as keyof typeof filters] !== "all",
    ),
  );
  const columns = useMemo(() => buildColumns(data, review), [data, review]);
  const query = useQuery(pageQuery(source, collection, request));
  const result = query.data;
  useEffect(() => {
    if (term === undefined || term === filters.search) return;
    const timer = setTimeout(
      () =>
        setRequest((prev) => ({
          ...prev,
          page: 1,
          filters: { ...prev.filters, search: term },
        })),
      300,
    );
    return () => clearTimeout(timer);
  }, [filters.search, setRequest, term]);
  useEffect(() => {
    if (result && page > 1 && !result.rows.length)
      setRequest((prev) => ({
        ...prev,
        page: Math.max(1, Math.ceil(result.total / pageSize)),
      }));
  }, [result, page, pageSize, setRequest]);
  function filter(update: Partial<ListRequest["filters"]>) {
    setRequest({ ...request, page: 1, filters: { ...filters, ...update } });
  }
  function clear() {
    setSearch("");
    filter(initialRequest.filters);
  }
  function select(key: "category" | "season" | "occasion" | "color", label: string) {
    return (
      <TableSelect
        key={key}
        label={label}
        value={filters[key]}
        onChange={(value) => filter({ [key]: value })}
        options={[
          { value: "all", label: "All " + (key === "category" ? "categories" : key + "s") },
          { value: "unknown", label: "Unknown " + key },
          ...terms(data, key).map((e) => ({ label: e.label, value: e.id })),
        ]}
      />
    );
  }
  const count = Object.values(filters).filter(
    (value) => value !== "all" && value !== "",
  ).length;
  return (
    <>
      {review ? (
        <p className="text-sm text-muted-foreground">
          Open a garment to review it. Confidence is a synthetic score. It does not measure
          accuracy.
        </p>
      ) : (
        <Summary />
      )}
      <DataTable
        label={review ? "Classification reviews" : "Garment directory"}
        columns={columns}
        rows={result?.rows ?? empty}
        rowId={rowId}
        sort={sort}
        onSort={(sort) => setRequest({ ...request, page: 1, sort })}
        toolbar={(visibility) => (
          <>
            <DataTableToolbar
              label="Search garments"
              value={search}
              placeholder="Garment name or ID"
              onSearch={setSearch}
              maxLength={64}
              invalid={term === undefined}
            >
              <div className={more ? "contents" : "hidden sm:contents"}>
                <DataTableFilters active={!!search || count > 0} clear={clear}>
                  {select("category", "Category")}
                  <TableSelect
                    label="Review status"
                    options={statusOptions}
                    value={filters.status}
                    onChange={(status) => filter({ status })}
                  />
                </DataTableFilters>
              </div>
              {!more && (count > 0 || !!search) && (
                <Button variant="link" className="px-1 sm:hidden" onClick={clear}>
                  Clear filters
                </Button>
              )}
              <Button
                variant={more ? "secondary" : "outline"}
                onClick={() => setMore(!more)}
                aria-expanded={more}
                aria-controls="garment-filters"
              >
                <SlidersHorizontal aria-hidden="true" />
                Filters{count > 0 ? " (" + count + ")" : ""}
              </Button>
              {visibility}
            </DataTableToolbar>
            {term === undefined && (
              <p role="alert" className="px-4 pb-3 text-sm text-danger">
                Search unchanged. Use a garment label or ID.
              </p>
            )}
            <div id="garment-filters" hidden={!more}>
              <div className="flex flex-wrap gap-2 px-4 pb-4">
                {select("color", "Color")}
                {select("season", "Season")}
                {select("occasion", "Occasion")}
                <TableSelect
                  label="Classification source"
                  options={sourceOptions}
                  value={filters.source}
                  onChange={(source) => filter({ source })}
                />
                <TableSelect
                  label="Created before Dec 1, 2026 UTC"
                  options={periods}
                  value={filters.days}
                  onChange={(days) => filter({ days })}
                />
              </div>
            </div>
          </>
        )}
        state={
          query.isError ? (
            <DataTableErrorState
              title="Garments unavailable"
              retry={() => void query.refetch()}
            />
          ) : !result ? (
            <DataTableLoadingState label="Loading garments…" />
          ) : !result.rows.length ? (
            <DataTableEmptyState
              filtered={result.population > 0}
              clear={clear}
              description={
                result.population
                  ? "Try another name, category or review status."
                  : "This sample contains no garments."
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
    </>
  );
}
