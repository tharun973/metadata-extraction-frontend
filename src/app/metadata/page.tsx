"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { metadataService } from "@/services/metadata";
import { MetadataHistoryItem } from "@/types";
import { useToast } from "@/components/ui/ToastProvider";
import { DataTable, TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";

const PAGE_SIZE = 10;

const formatDateTime = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getStatusLabel = (status?: MetadataHistoryItem["status"]) => {
  if (!status) return "Unknown";
  return status.charAt(0).toUpperCase() + status.slice(1);
};

export default function MetadataHistoryPage() {
  const [history, setHistory] = useState<MetadataHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [sourceType, setSourceType] = useState<"all" | "file" | "url">("all");
  const [page, setPage] = useState(1);
  const { notify } = useToast();

  const loadHistory = useCallback(async () => {
    setLoading(true);

    try {
      const items = await metadataService.history();
      setHistory(items);
    } catch (err) {
      console.error(err);
      const message = "Unable to load history. Please try again later.";
      notify({ title: "History load failed", description: message, variant: "error" });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    setPage(1);
  }, [searchText, sourceType]);

  const filteredHistory = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return history.filter((item) => {
      const matchesSource = sourceType === "all" || item.sourceType === sourceType;
      const matchesQuery =
        !query ||
        item.id.toLowerCase().includes(query) ||
        item.fileName?.toLowerCase().includes(query) ||
        item.url?.toLowerCase().includes(query);
      return matchesSource && matchesQuery;
    });
  }, [history, searchText, sourceType]);

  const totalPages = Math.max(1, Math.ceil(filteredHistory.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const pageItems = filteredHistory.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const columns: TableColumn<MetadataHistoryItem>[] = [
    {
      header: "Record",
      accessor: (item) => (
        <div className="max-w-xs truncate">
          <p className="font-medium text-slate-900 dark:text-slate-100">{item.fileName || item.url || item.id}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.id}</p>
        </div>
      ),
    },
    {
      header: "Source",
      accessor: (item) => <span>{item.sourceType.toUpperCase()}</span>,
      width: "110px",
    },
    {
      header: "Status",
      accessor: (item) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            item.status === "completed"
              ? "bg-emerald-100 text-emerald-700"
              : item.status === "processing"
              ? "bg-sky-100 text-sky-700"
              : item.status === "pending"
              ? "bg-amber-100 text-amber-700"
              : "bg-rose-100 text-rose-700"
          }`}
        >
          {getStatusLabel(item.status)}
        </span>
      ),
      width: "140px",
    },
    {
      header: "Created",
      accessor: (item) => <span>{formatDateTime(item.createdAt)}</span>,
      width: "130px",
    },
    {
      header: "Action",
      accessor: (item) => (
        item.hasRealId ? (
          <Link
            href={`/metadata/${item.id}`}
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <Eye className="w-3.5 h-3.5" />
            View
          </Link>
        ) : (
          <button
            disabled
            className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-400 cursor-not-allowed dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500"
            title="No valid ID available - backend issue"
          >
            <Eye className="w-3.5 h-3.5" />
            View
          </button>
        )
      ),
      align: "center",
      width: "120px",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Metadata History</p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">History & Details</h1>
          <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">
            Browse metadata extraction history, filter by source, and drill into record details.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          Back to dashboard
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search by ID, file name, or URL"
                className="w-full rounded-full border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-slate-600 dark:text-slate-400">Source</label>
              <select
                value={sourceType}
                onChange={(event) => setSourceType(event.target.value as "all" | "file" | "url")}
                className="rounded-full border border-slate-200 bg-white py-3 px-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="all">All Sources</option>
                <option value="file">File</option>
                <option value="url">URL</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <DataTable
              columns={columns}
              data={pageItems}
              rowKey={(item) => item.id}
              loading={loading}
              emptyState={
                <EmptyState
                  title="No history records available"
                  description="Try adjusting your search or filter criteria to find records."
                  action={
                    <button
                      type="button"
                      onClick={loadHistory}
                      className="inline-flex rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      Reload history
                    </button>
                  }
                />
              }
            />
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Showing {pageItems.length} of {filteredHistory.length} records
            </p>
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition disabled:cursor-not-allowed disabled:opacity-50 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </button>
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={currentPage === totalPages}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition disabled:cursor-not-allowed disabled:opacity-50 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <aside className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">History summary</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Filter records by source type, search quickly, and jump to individual details.
          </p>

          <div className="mt-6 space-y-4">
            <div className="rounded-3xl bg-white p-4 shadow-sm dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">Total history records</p>
              <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{history.length}</p>
            </div>
            <div className="rounded-3xl bg-white p-4 shadow-sm dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">Filtered results</p>
              <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{filteredHistory.length}</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
