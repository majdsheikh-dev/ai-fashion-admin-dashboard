"use client";
import type { ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Columns3,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { DropdownMenu as Menu } from "radix-ui";
import { DropdownMenu } from "@/components/ui/navigation";
import { Button, IconButton } from "@/components/ui/button";
import { Input } from "@/components/ui/fields";

export function DataTableToolbar({
  label,
  placeholder,
  value,
  onSearch,
  children,
  invalid = false,
  maxLength,
}: {
  label: string;
  placeholder: string;
  value: string;
  onSearch: (value: string) => void;
  children: ReactNode;
  invalid?: boolean;
  maxLength: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 p-4">
      <label className="relative min-w-0 flex-[1_1_15rem]">
        <span className="sr-only">{label}</span>
        <Search
          aria-hidden="true"
          className="absolute start-3 top-3 size-4 text-muted-foreground"
        />
        <Input
          type="search"
          autoComplete="off"
          maxLength={maxLength}
          className="ps-9"
          placeholder={placeholder}
          value={value}
          aria-invalid={invalid}
          onChange={(event) => onSearch(event.target.value)}
        />
      </label>
      {children}
    </div>
  );
}
export function DataTableFilters({
  children,
  clear,
  active,
}: {
  children: ReactNode;
  clear: () => void;
  active: boolean;
}) {
  return (
    <div role="group" aria-label="Filters" className="flex flex-wrap items-center gap-2">
      {children}
      {active && (
        <Button variant="link" className="px-2" onClick={clear}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
export function TableSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <select
      className="min-h-10 min-w-0 max-w-full rounded-md border border-input bg-field px-2 text-sm max-sm:px-1"
      aria-label={label}
      value={value}
      onChange={(event) => {
        const selected = options.find((option) => option.value === event.target.value);
        if (selected) onChange(selected.value);
      }}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
type VisibilityOption = { id: string; label: string; visible: boolean; toggle: () => void };
export function DataTableColumnVisibility({ columns }: { columns: VisibilityOption[] }) {
  return (
    <DropdownMenu
      trigger={
        <Button variant="outline" className="max-sm:size-10 max-sm:px-0">
          <Columns3 aria-hidden="true" />
          <span className="max-sm:sr-only">Columns</span>
        </Button>
      }
    >
      {columns.map((column) => (
        <Menu.CheckboxItem
          className="flex min-h-10 items-center gap-2 rounded-sm px-3 text-sm data-highlighted:bg-accent data-highlighted:text-accent-foreground"
          key={column.id}
          checked={column.visible}
          onCheckedChange={column.toggle}
          onSelect={(event) => event.preventDefault()}
        >
          <span className="size-4">
            <Menu.ItemIndicator>
              <Check className="size-4" aria-hidden="true" />
            </Menu.ItemIndicator>
          </span>
          {column.label}
        </Menu.CheckboxItem>
      ))}
    </DropdownMenu>
  );
}
export type Sort<Field extends string> = { field: Field; direction: "asc" | "desc" };
export function DataTableColumnHeader<Field extends string>({
  label,
  field,
  sort,
  onSort,
}: {
  label: string;
  field: Field | undefined;
  sort: Sort<Field>;
  onSort: (sort: Sort<Field>) => void;
}) {
  const current = sort.field === field ? sort.direction : undefined;
  const Icon = current === "asc" ? ArrowUp : current === "desc" ? ArrowDown : ArrowUpDown;
  return (
    <th
      scope="col"
      className="px-3 text-start text-xs font-medium text-muted-foreground first:ps-4 last:pe-4"
      aria-sort={
        current === "asc" ? "ascending" : current === "desc" ? "descending" : undefined
      }
    >
      {field ? (
        <button
          type="button"
          className="flex min-h-11 items-center gap-1 rounded-sm hover:text-foreground"
          onClick={() => onSort({ field, direction: current === "asc" ? "desc" : "asc" })}
        >
          {label}
          <Icon
            aria-hidden="true"
            className={current ? "size-4 text-accent-foreground" : "size-3.5"}
          />
        </button>
      ) : (
        label
      )}
    </th>
  );
}
export function DataTableRowActions({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-1">
      {children}
    </div>
  );
}
export function DataTablePagination<Size extends number>({
  page,
  pageSize,
  sizes,
  total,
  onPage,
  onSize,
}: {
  page: number;
  pageSize: Size;
  sizes: readonly Size[];
  total: number;
  onPage: (next: number) => void;
  onSize: (next: Size) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm"
    >
      <label className="flex items-center gap-2 text-muted-foreground">
        Rows per page
        <select
          className="min-h-10 rounded-md border bg-field px-2 text-foreground"
          value={pageSize}
          onChange={(event) => {
            const selected = sizes.find((size) => size === Number(event.target.value));
            if (selected) onSize(selected);
          }}
        >
          {sizes.map((size) => (
            <option key={size}>{size}</option>
          ))}
        </select>
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <span role="status" className="me-1 tabular-nums">
          Page {page} of {pages} · {total} {total === 1 ? "result" : "results"}
        </span>
        <IconButton
          variant="outline"
          label="Previous page"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          <ChevronLeft />
        </IconButton>
        <IconButton
          variant="outline"
          label="Next page"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
        >
          <ChevronRight />
        </IconButton>
      </div>
    </nav>
  );
}
