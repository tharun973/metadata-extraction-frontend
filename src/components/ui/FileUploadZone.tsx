"use client";

import { useState, useRef } from "react";
import { Upload, AlertCircle } from "lucide-react";
import { validateFile, formatFileSize } from "@/lib/utils/validation";

interface FileUploadZoneProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
  error?: string;
  accept?: string;
}

export function FileUploadZone({
  onFileSelect,
  isLoading = false,
  error,
  accept = "*/*",
}: FileUploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string>("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoading) {
      setIsDragActive(e.type === "dragenter" || e.type === "dragover");
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (isLoading) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    setValidationError("");
    const validation = validateFile(file);

    if (!validation.valid) {
      setValidationError(validation.error || "Invalid file");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    onFileSelect(file);
  };

  const handleClick = () => {
    if (!isLoading && inputRef.current) {
      inputRef.current.click();
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer ${
          isDragActive
            ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
            : "border-slate-300 hover:border-slate-400 bg-slate-50 dark:border-slate-700 dark:hover:border-slate-600 dark:bg-slate-950"
        } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          onChange={handleChange}
          disabled={isLoading}
          className="hidden"
          accept={accept}
        />

        {isLoading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-blue-500 animate-spin dark:border-slate-700" />
            <p className="text-slate-600 font-medium dark:text-slate-200">Processing file...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Upload className="w-12 h-12 text-slate-400 dark:text-slate-300" />
            <div>
              <p className="text-slate-900 font-semibold dark:text-slate-100">
                Drag and drop your file here
              </p>
              <p className="text-slate-600 text-sm mt-1 dark:text-slate-400">
                or click to browse from your computer
              </p>
            </div>
            <p className="text-xs text-slate-500 mt-2 dark:text-slate-400">
              Supported: PDF, Word, Excel, PowerPoint, Images, Audio, Video (Max 100MB)
            </p>
          </div>
        )}
      </div>

      {/* Selected File Info */}
      {selectedFile && !isLoading && !validationError && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center justify-between dark:bg-emerald-950 dark:border-emerald-700">
          <div>
            <p className="font-medium text-green-900 dark:text-emerald-200">{selectedFile.name}</p>
            <p className="text-sm text-green-700 dark:text-emerald-300">
              {formatFileSize(selectedFile.size)}
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedFile(null);
              if (inputRef.current) {
                inputRef.current.value = "";
              }
            }}
            className="text-green-600 hover:text-green-700 dark:text-emerald-300 dark:hover:text-emerald-200 font-medium"
          >
            Change
          </button>
        </div>
      )}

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
            <p className="font-medium text-red-900 dark:text-rose-200">Error</p>
            <p className="text-sm text-red-700 dark:text-rose-300">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
