"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";

export default function GlobalError({ error }: { error: Error }) {
  return (
    <div className="min-h-screen bg-slate-50 py-20 px-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-10 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-100 text-rose-700 dark:bg-rose-900/20 dark:text-rose-300">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl font-semibold">Something went wrong</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">We encountered an unexpected error while loading the page.</p>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-slate-100 bg-slate-50 p-6 text-sm leading-6 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          <p className="font-medium">Error details</p>
          <p className="mt-2 break-words">{error.message}</p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            Reload page
          </button>
        </div>
      </div>
    </div>
  );
}
