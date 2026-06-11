"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { metadataService } from "@/services/metadata";
import { Metadata } from "@/types";
import { MetadataViewer } from "@/components/ui/MetadataViewer";
import { useToast } from "@/components/ui/ToastProvider";
import { EmptyState } from "@/components/ui/EmptyState";

export default function MetadataDetailsPage() {
  const params = useParams();
  const metadataId = params?.id as string | undefined;
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { notify } = useToast();

  useEffect(() => {
    if (!metadataId) {
      setError("Invalid metadata identifier.");
      setLoading(false);
      return;
    }

    const loadMetadata = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await metadataService.getById(metadataId);
        setMetadata(response);
      } catch (err) {
        console.error(err);
        let message = "Unable to load metadata details. Please try again.";
        
        // Extract more detailed error information
        if (err instanceof Error) {
          if (err.message.includes("500")) {
            message = "Server error: The backend service returned an error. Please check the server logs.";
          } else if (err.message.includes("404")) {
            message = "Metadata not found. This record may have been deleted.";
          } else if (err.message) {
            message = `Error: ${err.message}`;
          }
        }
        
        setError(message);
        notify({ title: "Metadata load failed", description: message, variant: "error" });
      } finally {
        setLoading(false);
      }
    };

    loadMetadata();
  }, [metadataId, notify]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Metadata Details</p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Record details</h1>
          <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">
            Review extracted metadata, export JSON, and inspect the extraction payload.
          </p>
        </div>
        <Link
          href="/metadata"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to history
        </Link>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-500" />
          <p className="text-slate-700 dark:text-slate-200 font-medium">Loading metadata details...</p>
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center shadow-sm dark:border-rose-800 dark:bg-rose-950">
          <p className="text-rose-900 dark:text-rose-200 font-semibold">{error}</p>
          <div className="mt-6">
            <EmptyState
              title="Unable to load metadata"
              description="Check your network connection or try again later."
              action={
                <button
                  onClick={() => window.location.reload()}
                  className="inline-flex rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  Reload page
                </button>
              }
            />
          </div>
        </div>
      ) : metadata ? (
        <MetadataViewer metadata={metadata} isLoading={false} />
      ) : (
        <EmptyState
          title="No metadata found"
          description="This record may have been deleted or does not exist."
          action={
            <Link
              href="/metadata"
              className="inline-flex rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              Return to history
            </Link>
          }
        />
      )}
    </div>
  );
}
