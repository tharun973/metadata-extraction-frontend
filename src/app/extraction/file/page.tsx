"use client";

import { useState } from "react";
import { FileUploadZone } from "@/components/ui/FileUploadZone";
import { MetadataViewer } from "@/components/ui/MetadataViewer";
import { extractionService } from "@/services/extraction";
import { ExtractedMetadata } from "@/types/extraction";

export default function FileExtractionPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [metadata, setMetadata] = useState<ExtractedMetadata | null>(null);
  const [deepScan, setDeepScan] = useState(false);
  const [extractText, setExtractText] = useState(true);
  const [extractImages, setExtractImages] = useState(true);

  const handleFileSelect = async (file: File) => {
    setSelectedFile(file);
    setError("");
    setMetadata(null);
    await extractMetadata(file);
  };

  const extractMetadata = async (file: File) => {
    try {
      setIsLoading(true);
      setError("");

      const result = await extractionService.extractFile({
        file,
        options: {
          deepScan,
          extractText,
          extractImages,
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
    if (selectedFile) {
      extractMetadata(selectedFile);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">File Extraction</h1>
        <p className="text-slate-600 mt-2 dark:text-slate-400">
          Upload a file to extract and analyze its metadata
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Upload & Options */}
        <div className="lg:col-span-1 space-y-6">
          {/* File Upload Zone */}
          <div className="bg-white rounded-lg border border-slate-200 p-6 dark:border-slate-800 dark:bg-slate-950">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 dark:text-slate-100">Upload File</h2>
            <FileUploadZone
              onFileSelect={handleFileSelect}
              isLoading={isLoading}
              error={error}
            />
          </div>

          {/* Options */}
          {selectedFile && (
            <div className="bg-white rounded-lg border border-slate-200 p-6 dark:border-slate-800 dark:bg-slate-950">
              <h2 className="text-lg font-semibold text-slate-900 mb-4 dark:text-slate-100">Options</h2>
              <div className="space-y-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={extractText}
                    onChange={(e) => setExtractText(e.target.checked)}
                    disabled={isLoading}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 disabled:opacity-50 dark:border-slate-700"
                  />
                  <span className="text-slate-700 dark:text-slate-100">Extract Text Content</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={extractImages}
                    onChange={(e) => setExtractImages(e.target.checked)}
                    disabled={isLoading}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 disabled:opacity-50 dark:border-slate-700"
                  />
                  <span className="text-slate-700 dark:text-slate-100">Extract Images</span>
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
                    setSelectedFile(null);
                    setMetadata(null);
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
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <p className="text-slate-600 font-medium dark:text-slate-100">
                Upload a file to view its metadata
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
