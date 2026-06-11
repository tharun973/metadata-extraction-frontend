"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { metadataService } from "@/services/metadata";
import { MetadataHistoryItem } from "@/types";
import { useToast } from "@/components/ui/ToastProvider";
import { DataTable, TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";

const formatTimestamp = (timestamp?: string) => {
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusLabel = (status?: MetadataHistoryItem["status"]) => {
  if (!status) return "Unknown";
  return status.charAt(0).toUpperCase() + status.slice(1);
};

export default function Home() {
  const [history, setHistory] = useState<MetadataHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [, setError] = useState<string | null>(null);
  const { notify } = useToast();

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const records = await metadataService.history();
      setHistory(records);
    } catch (err) {
      console.error(err);
      const message = "Unable to load metadata history. Please try again later.";
      setError(message);
      notify({ title: "History load failed", description: message, variant: "error" });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const totals = useMemo(() => {
    const totalRecords = history.length;
    const totalUrls = history.filter((item) => item.sourceType === "url").length;
    const totalImages = history.filter(
      (item) => item.sourceType === "file" && item.mimeType?.startsWith("image/")
    ).length;
    const totalDocuments = history.filter(
      (item) => item.sourceType === "file" && !item.mimeType?.startsWith("image/")
    ).length;

    return {
      totalRecords,
      totalUrls,
      totalImages,
      totalDocuments,
    };
  }, [history]);

  const columns: TableColumn<MetadataHistoryItem>[] = [
    {
      header: "Record",
      accessor: (item) => (
        <div className="max-w-sm truncate">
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
      accessor: (item) => <span>{formatTimestamp(item.createdAt)}</span>,
      width: "165px",
    },
    {
      header: "Action",
      accessor: (item) => (
        item.hasRealId ? (
          <Link
            href={`/metadata/${item.id}`}
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            View
          </Link>
        ) : (
          <button
            disabled
            className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-400 cursor-not-allowed dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500"
            title="No valid ID available - backend issue"
          >
            View
          </button>
        )
      ),
      align: "center",
      width: "130px",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Dashboard</p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Metadata Operations</h1>
          <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">
            Monitor extraction performance, recent activity, and metadata pipeline execution.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/metadata"
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            View full history
          </Link>
          <button
            type="button"
            onClick={loadHistory}
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Metadata Records", value: totals.totalRecords },
          { label: "URLs Processed", value: totals.totalUrls },
          { label: "Images Processed", value: totals.totalImages },
          { label: "Documents Processed", value: totals.totalDocuments },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900 dark:text-slate-100">{card.value}</p>
          </div>
        ))}
      </div>

      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Recent Extraction History</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Latest metadata records from the extraction pipeline.
            </p>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {loading ? "Refreshing data..." : `${history.length} records loaded`}
          </p>
        </div>

        <DataTable
          columns={columns}
          data={history.slice(0, 5)}
          rowKey={(item) => item.id}
          loading={loading}
          emptyState={
            <EmptyState
              title="No extraction results yet"
              description="Once metadata extraction runs, recent activity will appear here."
              action={
                <Link
                  href="/metadata"
                  className="inline-flex rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  Explore history
                </Link>
              }
            />
          }
        />
      </section>
    </div>
  );
}
