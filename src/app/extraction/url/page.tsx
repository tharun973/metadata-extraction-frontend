"use client";

import { useState } from "react";
import { URLInput } from "@/components/ui/URLInput";
import { MetadataViewer } from "@/components/ui/MetadataViewer";
import { extractionService } from "@/services/extraction";
import { ExtractedMetadata } from "@/types/extraction";

export default function URLExtractionPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [metadata, setMetadata] = useState<ExtractedMetadata | null>(null);
  const [extractedUrl, setExtractedUrl] = useState<string>("");
  const [deepScan, setDeepScan] = useState(false);
  const [followRedirects, setFollowRedirects] = useState(true);

  const handleExtractURL = async (url: string) => {
    try {
      setIsLoading(true);
      setError("");
      setExtractedUrl(url);

      const result = await extractionService.extractURL({
        url,
        options: {
          deepScan,
          followRedirects,
          timeout: 30000,
        },
      });

      setMetadata(result);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to extract metadata. Please try again.";
      setError(errorMessage);
      setMetadata(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    if (extractedUrl) {
      handleExtractURL(extractedUrl);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">URL Extraction</h1>
        <p className="text-slate-600 mt-2 dark:text-slate-400">
          Extract metadata from web pages by providing a URL
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Input & Options */}
        <div className="lg:col-span-1 space-y-6">
          {/* URL Input */}
          <div className="bg-white rounded-lg border border-slate-200 p-6 dark:border-slate-800 dark:bg-slate-950">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 dark:text-slate-100">Enter URL</h2>
            <URLInput
              onExtract={handleExtractURL}
              isLoading={isLoading}
              error={error}
            />
          </div>

          {/* Options */}
          {extractedUrl && (
            <div className="bg-white rounded-lg border border-slate-200 p-6 dark:border-slate-800 dark:bg-slate-950">
              <h2 className="text-lg font-semibold text-slate-900 mb-4 dark:text-slate-100">Options</h2>
              <div className="space-y-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={followRedirects}
                    onChange={(e) => setFollowRedirects(e.target.checked)}
                    disabled={isLoading}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 disabled:opacity-50 dark:border-slate-700"
                  />
                  <span className="text-slate-700 dark:text-slate-100">Follow Redirects</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={deepScan}
                    onChange={(e) => setDeepScan(e.target.checked)}
                    disabled={isLoading}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 disabled:opacity-50 dark:border-slate-700"
                  />
                  <span className="text-slate-700 dark:text-slate-100">Deep Scan</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">(slower)</span>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 space-y-2">
                <button
                  onClick={() => handleRetry()}
                  disabled={isLoading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:cursor-not-allowed"
                >
                  {isLoading ? "Extracting..." : "Re-extract"}
                </button>

                <button
                  onClick={() => {
                    setMetadata(null);
                    setExtractedUrl("");
                    setError("");
                  }}
                  disabled={isLoading}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-lg transition-colors disabled:cursor-not-allowed dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Helpful Links */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 dark:bg-slate-900 dark:border-slate-700">
            <h3 className="font-semibold text-blue-900 mb-3 dark:text-slate-100">Example URLs</h3>
            <div className="space-y-2">
              {[
                "https://www.example.com",
                "https://github.com",
                "https://www.wikipedia.org",
              ].map((url, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setExtractedUrl(url);
                    handleExtractURL(url);
                  }}
                  disabled={isLoading}
                  className="w-full text-left text-blue-600 hover:text-blue-700 hover:underline text-sm break-all disabled:opacity-50 dark:text-slate-100 dark:hover:text-slate-50"
                >
                  {url}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Results */}
        <div className="lg:col-span-2">
          {metadata ? (
            <MetadataViewer metadata={metadata} isLoading={false} />
          ) : isLoading ? (
            <MetadataViewer
              metadata={{
                id: "",
                metadata: {},
                extractionStatus: "pending",
                extractionTime: 0,
              } as ExtractedMetadata}
              isLoading={true}
            />
          ) : (
            <div className="bg-white rounded-lg border border-slate-200 p-8 text-center dark:border-slate-800 dark:bg-slate-950">
              <div className="text-slate-400 mb-4 dark:text-slate-500">
                <svg
                  className="w-16 h-16 mx-auto"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.658 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                  />
                </svg>
              </div>
              <p className="text-slate-600 font-medium dark:text-slate-100">
                Enter a URL to view its metadata
              </p>
              <p className="text-sm text-slate-500 mt-2 dark:text-slate-400">
                The extracted metadata will appear here
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
