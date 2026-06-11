import { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface TableColumn<T extends object = object> {
  header: string;
  accessor: keyof T | ((row: T) => ReactNode);
  width?: string;
  align?: "left" | "center" | "right";
  className?: string;
}

interface DataTableProps<T extends object = object> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey?: (row: T) => string;
  loading?: boolean;
  emptyState?: ReactNode;
}

export function DataTable<T extends object = object>({
  columns,
  data,
  rowKey,
  loading = false,
  emptyState,
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
        <thead className="bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={cn(
                  "px-6 py-4 text-left font-medium",
                  column.align === "center" && "text-center",
                  column.align === "right" && "text-right",
                  column.className
                )}
                style={column.width ? { width: column.width } : undefined}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-950">
          {loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <tr key={index} className="animate-pulse">
                {columns.map((column) => (
                  <td
                    key={column.header}
                    className={cn(
                      "px-6 py-5 h-10",
                      column.align === "center" && "text-center",
                      column.align === "right" && "text-right"
                    )}
                  >
                    <div className="h-3.5 rounded-full bg-slate-200 dark:bg-slate-700" />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length > 0 ? (
            data.map((row, index) => (
              <tr key={rowKey ? rowKey(row) : index} className="odd:bg-slate-50 dark:odd:bg-slate-900">
                {columns.map((column) => {
                  const value = typeof column.accessor === "function"
                    ? column.accessor(row)
                    : (row[column.accessor] as ReactNode);

                  return (
                    <td
                      key={column.header}
                      className={cn(
                        "px-6 py-4 align-top text-slate-900 dark:text-slate-100",
                        column.align === "center" && "text-center",
                        column.align === "right" && "text-right"
                      )}
                    >
                      {typeof value === "boolean" || typeof value === "number" || typeof value === "string"
                        ? value
                        : value ?? "—"}
                    </td>
                  );
                })}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="px-6 py-10 text-center text-slate-500 dark:text-slate-400">
                {emptyState ?? "No records available."}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
