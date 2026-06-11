"use client";

import { useState } from "react";
import { AlertCircle, Search } from "lucide-react";
import { validateURL } from "@/lib/utils/validation";

interface URLInputProps {
  onExtract: (url: string) => void;
  isLoading?: boolean;
  error?: string;
}

export function URLInput({ onExtract, isLoading = false, error }: URLInputProps) {
  const [url, setUrl] = useState("");
  const [validationError, setValidationError] = useState<string>("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (!url.trim()) {
      setValidationError("Please enter a URL");
      return;
    }

    const validation = validateURL(url);
    if (!validation.valid) {
      setValidationError(validation.error || "Invalid URL");
      return;
    }

    onExtract(url);
  };

  const handlePaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      setUrl(clipboardText);
      setValidationError("");
    } catch {
      setValidationError("Unable to read clipboard. Please paste manually.");
    }
  };

  return (
    <div className="space-y-4">
      {/* URL Input Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <input
            type="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setValidationError("");
            }}
            placeholder="https://example.com"
            disabled={isLoading}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={handlePaste}
            disabled={isLoading}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 text-sm font-medium disabled:opacity-50 dark:text-slate-300 dark:hover:text-slate-100"
          >
            Paste
          </button>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !url.trim()}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              Extracting Metadata...
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              Extract Metadata
            </>
          )}
        </button>
      </form>

      {/* Validation Error */}
      {validationError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3 dark:bg-rose-950 dark:border-rose-700">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5 dark:text-rose-300" />
          <div>
            <p className="font-medium text-red-900 dark:text-rose-200">Validation Error</p>
            <p className="text-sm text-red-700 dark:text-rose-300">{validationError}</p>
          </div>
        </div>
      )}

      {/* API Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3 dark:bg-rose-950 dark:border-rose-700">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5 dark:text-rose-300" />
          <div>
            <p className="font-medium text-red-900 dark:text-rose-200">Extraction Error</p>
            <p className="text-sm text-red-700 dark:text-rose-300">{error}</p>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 dark:bg-slate-900 dark:border-slate-700">
        <p className="text-sm text-blue-900 dark:text-slate-100">
          <strong>Tip:</strong> Enter a web URL to extract metadata such as title,
          description, images, and other page information.
        </p>
      </div>
    </div>
  );
}
