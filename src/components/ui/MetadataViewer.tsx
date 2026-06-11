"use client";

import { useMemo, useState } from "react";
import { Copy, Download } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Accordion, AccordionItem } from "@/components/ui/Accordion";
import MetadataCard from "@/components/ui/MetadataCard";
import MetadataGrid from "@/components/ui/MetadataGrid";
import MetadataRow from "@/components/ui/MetadataRow";
import { DataTable, TableColumn } from "@/components/ui/DataTable";
import { Metadata } from "@/types";
import { ExtractedMetadata } from "@/types/extraction";
import {
  buildMetadataSections,
  formatDate,
  formatFileSize,
  formatLabel,
  getMetadataPayload,
  getSourceType,
  isObject,
  isUrl,
} from "@/lib/utils/metadata";

type MetadataViewData = ExtractedMetadata | Metadata;

interface MetadataViewerProps {
  metadata: MetadataViewData;
  isLoading?: boolean;
}

export function MetadataViewer({ metadata, isLoading = false }: MetadataViewerProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "raw">("overview");
  const { notify } = useToast();

  const rawData = useMemo(() => {
    return getMetadataPayload(metadata);
  }, [metadata]);

  const sourceType = useMemo(() => getSourceType(metadata), [metadata]);
  const sections = useMemo(() => buildMetadataSections(metadata), [metadata]);
  const jsonText = useMemo(() => JSON.stringify({ ...metadata, data: rawData }, null, 2), [metadata, rawData]);

  const fileName = "fileName" in metadata ? metadata.fileName : undefined;
  const url = "url" in metadata ? metadata.url : undefined;
  const mimeType = "mimeType" in metadata ? metadata.mimeType : undefined;
  const fileSize = "fileSize" in metadata ? metadata.fileSize : undefined;
  const status = "extractionStatus" in metadata ? metadata.extractionStatus : metadata.status;
  const processedAt = "processedAt" in metadata ? metadata.processedAt : undefined;
  const uploadedAt = "uploadedAt" in metadata ? metadata.uploadedAt : undefined;
  const extractionTime = "extractionTime" in metadata ? metadata.extractionTime : undefined;

  const summaryItems = [
    { label: "Source Type", value: formatLabel(sourceType) },
    { label: "File Name", value: fileName },
    { label: "URL", value: url },
    { label: "MIME Type", value: mimeType },
    { label: "File Size", value: fileSize ? formatFileSize(fileSize) : undefined },
    { label: "Status", value: status },
    { label: "Processed At", value: processedAt ? formatDate(processedAt) : undefined },
    { label: "Uploaded At", value: uploadedAt ? formatDate(uploadedAt) : undefined },
    { label: "Extraction Time", value: extractionTime ? `${extractionTime} ms` : undefined },
  ];

  const handleCopy = async (field: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      notify({
        title: "Copied to clipboard",
        description: `${field} copied successfully.`,
        variant: "success",
      });
    } catch {
      notify({
        title: "Copy failed",
        description: "Unable to copy content to clipboard.",
        variant: "error",
      });
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([jsonText], { type: "application/json" });
    const urlObject = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = urlObject;
    anchor.download = `metadata-${metadata.id}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(urlObject);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-500 dark:border-slate-700" />
          <p className="text-slate-700 font-semibold dark:text-slate-100">Loading metadata preview...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Metadata summary</CardTitle>
            <CardDescription>A clean, human-readable overview of extracted metadata.</CardDescription>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleCopy("JSON payload", jsonText)}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 dark:border-slate-700"
            >
              <Copy className="w-4 h-4" />
              Copy JSON
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <Download className="w-4 h-4" />
              Download JSON
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            {summaryItems.filter((item) => item.value != null).map((item) => (
              <div key={item.label} className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-900">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
                <p className="mt-2 text-slate-900 dark:text-slate-100">{item.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex flex-wrap gap-3 rounded-full border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${activeTab === "overview" ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950" : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100"}`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("raw")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${activeTab === "raw" ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950" : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100"}`}
          >
            Raw JSON
          </button>
        </div>

        {activeTab === "overview" ? (
          <div className="space-y-4">
            {/* Prioritized sections shown immediately in a two-column grid */}
            <MetadataGrid>
              {(() => {
                const prioritized = [
                  "File Information",
                  "Device Information",
                  "Author Information",
                  "Timestamps",
                  "Hash Information",
                  "Website Information",
                ];

                const highlightLabels = new Set([
                  "Author",
                  "Device",
                  "Camera Model",
                  "GPS / Location Information",
                  "Domain",
                  "Page Title",
                  "Creation Date",
                ]);

                return prioritized
                  .map((title) => sections.find((s) => s.title === title))
                  .filter(Boolean)
                  .map((section) => {
                    const fields = section!.items.map((it) => ({
                      label: it.label,
                      value: renderEntryValue(it.value),
                      highlight: highlightLabels.has(it.label),
                    }));

                    return (
                      <MetadataCard key={section!.title} title={section!.title} description={section!.description} fields={fields} />
                    );
                  });
              })()}
            </MetadataGrid>

            {/* Render remaining sections: small ones as cards, large objects as accordions */}
            {(() => {
              const largeObjects = new Set([
                "Open Graph Information",
                "Server Information",
                "Raw XML Metadata",
                "Raw Application Metadata",
                "Raw Core Properties",
              ]);

              return sections
                .filter((s) => !["File Information", "Device Information", "Author Information", "Timestamps", "Hash Information", "Website Information"].includes(s.title))
                .map((section) => {
                  if (largeObjects.has(section.title)) {
                    return (
                      <Card key={section.title}>
                        <CardHeader>
                          <CardTitle>{section.title}</CardTitle>
                          {section.description ? <CardDescription>{section.description}</CardDescription> : null}
                        </CardHeader>
                        <CardContent>
                          <Accordion>
                            {section.items.map((field) => (
                              <AccordionItem key={field.key} title={field.label} defaultOpen={false}>
                                {renderEntryValue(field.value)}
                              </AccordionItem>
                            ))}
                          </Accordion>
                        </CardContent>
                      </Card>
                    );
                  }

                  // small sections shown as cards
                  const fields = section.items.map((it) => ({ label: it.label, value: renderEntryValue(it.value), highlight: false }));
                  return <MetadataCard key={section.title} title={section.title} description={section.description} fields={fields} />;
                });
            })()}
          </div>
        ) : (
          <Card>
            <CardContent>
              <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap rounded-3xl border border-slate-200 bg-slate-950 p-4 text-xs text-slate-100 dark:border-slate-700">
                {jsonText}
              </pre>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );

  function renderEntryValue(value: unknown) {
    if (value == null || value === "") {
      return <span className="text-slate-500 dark:text-slate-400">No value available.</span>;
    }

    if (isUrl(value)) {
      return (
        <a href={value} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline dark:text-blue-400">
          {value}
        </a>
      );
    }

    if (typeof value === "string") {
      const maybeDate = formatDate(value);
      return <span>{maybeDate || value}</span>;
    }

    if (typeof value === "number") {
      return <span>{String(value)}</span>;
    }

    if (typeof value === "boolean") {
      return <span>{value ? "Yes" : "No"}</span>;
    }

    if (Array.isArray(value)) {
      if (value.length === 0) {
        return <span className="text-slate-500 dark:text-slate-400">No items</span>;
      }

      if (value.every((item) => typeof item !== "object")) {
        return (
          <ul className="list-disc space-y-1 pl-5 text-slate-700 dark:text-slate-100">
            {value.map((item, index) => (
              <li key={index}>{String(item)}</li>
            ))}
          </ul>
        );
      }

      const objectRows = value.filter((item) => item && typeof item === "object") as Record<string, unknown>[];
      if (objectRows.length > 0) {
        const columns: TableColumn<Record<string, unknown>>[] = [];
        const keys = Array.from(new Set(objectRows.flatMap((row) => Object.keys(row))));
        keys.forEach((key) => {
          columns.push({
            header: formatLabel(key),
            accessor: (row) => {
              const cell = (row as Record<string, unknown>)[key];
              return typeof cell === "object" ? JSON.stringify(cell) : String(cell ?? "—");
            },
          });
        });

        return <DataTable columns={columns} data={objectRows} rowKey={(row) => JSON.stringify(row)} />;
      }

      return <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-100">{JSON.stringify(value, null, 2)}</pre>;
    }

    if (isObject(value)) {
      const entries = Object.entries(value as Record<string, unknown>);
      if (entries.length === 0) {
        return <span className="text-slate-500 dark:text-slate-400">No value available.</span>;
      }

      return (
        <div className="space-y-2">
          {entries.map(([childKey, childValue]) => (
            <MetadataRow
              key={childKey}
              label={formatLabel(childKey)}
              value={
                isObject(childValue) ? (
                  <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-100">{JSON.stringify(childValue, null, 2)}</pre>
                ) : (
                  renderEntryValue(childValue)
                )
              }
            />
          ))}
        </div>
      );
    }

    return <span>{String(value)}</span>;
  }
}
