"use client";
import { useEffect, useRef, useState, useMemo, type ReactNode } from "react";
import {
  columnVisibilityFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { Card } from "@/components/ui/card";
import { DataTableColumnHeader, DataTableColumnVisibility, type Sort } from "./controls";

const features = tableFeatures({ columnVisibilityFeature });
export type TableColumn<Row, Field extends string> = {
  id: string;
  label: string;
  sortBy?: Field;
  fixed?: boolean;
  hidden?: boolean;
  cell: (row: Row) => ReactNode;
};

// Only register visibility. The provider owns ordering, filtering and page boundaries.
export function DataTable<Row extends object, Field extends string>({
  rows,
  columns,
  rowId,
  label,
  sort,
  onSort,
  toolbar,
  state,
  footer,
}: {
  rows: Row[];
  columns: TableColumn<Row, Field>[];
  rowId: (row: Row) => string;
  label: string;
  sort: Sort<Field>;
  onSort: (sort: Sort<Field>) => void;
  toolbar: (visibility: ReactNode) => ReactNode;
  state: ReactNode;
  footer: ReactNode;
}) {
  const area = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  const showRows = !state;
  useEffect(() => {
    const region = area.current;
    if (!region || !showRows) return;
    const observer = new ResizeObserver(() =>
      setOverflow(region.scrollWidth > region.clientWidth + 1),
    );
    observer.observe(region);
    if (region.firstElementChild) observer.observe(region.firstElementChild);
    return () => observer.disconnect();
  }, [showRows]);
  const definitions = useMemo<ColumnDef<typeof features, Row>[]>(
    () =>
      columns.map((col) => ({
        id: col.id,
        header: col.label,
        enableHiding: !col.fixed,
        cell: ({ row }) => col.cell(row.original),
      })),
    [columns],
  );
  const table = useTable({
    features,
    columns: definitions,
    data: rows,
    getRowId: rowId,
    initialState: {
      columnVisibility: Object.fromEntries(
        columns.filter((col) => col.hidden).map((col) => [col.id, false]),
      ),
    },
  });
  const choices = table
    .getAllLeafColumns()
    .filter((col) => col.getCanHide())
    .map((col) => ({
      id: col.id,
      label: String(col.columnDef.header),
      visible: col.getIsVisible(),
      toggle: () => col.toggleVisibility(),
    }));
  return (
    <Card className="overflow-hidden p-0 sm:p-0">
      {toolbar(choices.length ? <DataTableColumnVisibility columns={choices} /> : null)}
      {state || (
        <>
          {overflow && (
            <p className="px-4 pb-3 text-xs text-muted-foreground">
              <span aria-hidden="true">↔ </span>Scroll horizontally for more columns
            </p>
          )}
          <div
            ref={area}
            role="region"
            aria-label={label + " scroll area"}
            tabIndex={0}
            className="overflow-x-auto border-t focus-visible:-outline-offset-2"
          >
            <table aria-label={label} className="w-full text-start text-sm whitespace-nowrap">
              <thead className="bg-muted">
                <tr>
                  {table.getVisibleLeafColumns().map((column) => (
                    <DataTableColumnHeader
                      key={column.id}
                      label={String(column.columnDef.header)}
                      field={columns.find((col) => col.id === column.id)?.sortBy}
                      sort={sort}
                      onSort={onSort}
                    />
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-t hover:bg-muted/50 focus-within:bg-muted/50"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td className="px-3 py-2 tabular-nums first:ps-4 last:pe-4" key={cell.id}>
                        <table.FlexRender cell={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {footer}
        </>
      )}
    </Card>
  );
}
