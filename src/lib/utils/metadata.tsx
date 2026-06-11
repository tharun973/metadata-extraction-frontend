import { ReactNode } from "react";
import { ExtractedMetadata } from "@/types/extraction";
import { Metadata } from "@/types";

export type MetadataField = {
  key: string;
  label: string;
  value: unknown;
};

export type MetadataSection = {
  title: string;
  description?: string;
  items: MetadataField[];
};

export function formatLabel(key: string): string {
  if (!key) {
    return "Unknown";
  }
  // Normalize common namespace prefixes (og:, x-, etc.) and delimiters
  const cleanedKey = String(key).replace(/^og[:_\-]?/i, "").replace(/[:_]+/g, " ");

  const label = cleanedKey
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/([0-9]+)([a-zA-Z])/g, "$1 $2")
    .replace(/([a-zA-Z])([0-9]+)/g, "$1 $2")
    .trim();

  return label
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/**
 * Flatten a first-level nested object into metadata fields.
 * Keeps child labels human-readable and prefixed where helpful.
 */
export function flattenObjectFields(parentKey: string, obj: Record<string, unknown>): MetadataField[] {
  const entries: MetadataField[] = [];

  Object.entries(obj).forEach(([childKey, childValue]) => {
    const combinedKey = `${parentKey}.${childKey}`;
    const label = formatLabel(childKey);
    entries.push({ key: combinedKey, label, value: childValue });
  });

  return entries;
}

export function formatDate(value: unknown): string {
  if (!value) {
    return "";
  }

  const date = typeof value === "number" ? new Date(value) : new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  }).format(date);
}

export function formatFileSize(bytes: unknown): string {
  if (bytes == null || Number.isNaN(Number(bytes))) {
    return "";
  }

  const value = Number(bytes);
  if (value < 1024) {
    return `${value} B`;
  }

  const units = ["KB", "MB", "GB", "TB"];
  let index = 0;
  let size = value / 1024;

  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index += 1;
  }

  return `${size.toFixed(2)} ${units[index]}`;
}

export const isObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

const isPrimitiveArray = (value: unknown): value is Array<string | number | boolean> => {
  return Array.isArray(value) && value.every((item) => ["string", "number", "boolean"].includes(typeof item));
};

export function renderMetadataValue(value: unknown): ReactNode {
  if (value == null || value === "") {
    return <span className="text-slate-500 dark:text-slate-400">—</span>;
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (typeof value === "number") {
    return String(value);
  }

  if (typeof value === "string") {
    if (isUrl(value)) {
      return (
        <a href={value} className="text-blue-600 hover:underline dark:text-blue-400" target="_blank" rel="noreferrer">
          {value}
        </a>
      );
    }

    const formatted = formatDate(value);
    return <span>{formatted || value}</span>;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return <span className="text-slate-500 dark:text-slate-400">No items</span>;
    }

    if (isPrimitiveArray(value)) {
      return (
        <ul className="list-disc pl-5 text-slate-700 dark:text-slate-100">
          {value.map((item, index) => (
            <li key={`${String(item)}-${index}`} className="py-1">
              {String(item)}
            </li>
          ))}
        </ul>
      );
    }

    return (
      <div className="space-y-2 text-slate-700 dark:text-slate-100">
        {value.map((item, index) => (
          <div key={index} className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
            <pre className="whitespace-pre-wrap text-sm">{JSON.stringify(item, null, 2)}</pre>
          </div>
        ))}
      </div>
    );
  }

  if (isObject(value)) {
    return <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-100">{JSON.stringify(value, null, 2)}</pre>;
  }

  return String(value);
}

export function isUrl(value: unknown): value is string {
  return typeof value === "string" && /^https?:\/\//i.test(value);
}

export function getMetadataPayload(metadata: Metadata | ExtractedMetadata): Record<string, unknown> {
  if ("metadata" in metadata) {
    return metadata.metadata;
  }

  return metadata.extractedData ?? {};
}

export function getSourceType(metadata: Metadata | ExtractedMetadata): string {
  const fileName = "fileName" in metadata ? metadata.fileName : undefined;
  const mimeType = "mimeType" in metadata ? metadata.mimeType : undefined;
  const url = "url" in metadata ? metadata.url : undefined;
  const normalizedName = String(fileName || "").toLowerCase();
  const normalizedMime = String(mimeType || "").toLowerCase();

  if (!fileName && url) {
    return "url";
  }

  if (normalizedMime.startsWith("image/") || normalizedName.match(/\.(jpg|jpeg|png|gif|bmp|webp|tiff|svg)$/i)) {
    return "image";
  }

  if (normalizedMime.includes("pdf") || normalizedName.endsWith(".pdf")) {
    return "pdf";
  }

  if (normalizedMime.includes("word") || normalizedName.endsWith(".doc") || normalizedName.endsWith(".docx")) {
    return "docx";
  }

  if (normalizedMime.includes("excel") || normalizedName.endsWith(".xls") || normalizedName.endsWith(".xlsx")) {
    return "xlsx";
  }

  if (normalizedMime.includes("powerpoint") || normalizedName.endsWith(".ppt") || normalizedName.endsWith(".pptx")) {
    return "pptx";
  }

  if (url) {
    return "url";
  }

  return "generic";
}

const matchKeys = (payload: Record<string, unknown>, patterns: RegExp[]): string[] => {
  return Object.keys(payload).filter((key) => patterns.some((pattern) => pattern.test(key)));
};

const buildSection = (
  title: string,
  payload: Record<string, unknown>,
  patterns: RegExp[],
  remaining: Set<string>,
  description?: string
): MetadataSection | null => {
  const keys = matchKeys(payload, patterns).filter((key) => remaining.has(key));
  if (keys.length === 0) {
    return null;
  }

  keys.forEach((key) => remaining.delete(key));

  // Expand any first-level nested objects into flattened fields so they display
  // as normal key/value rows instead of nested accordions.
  const items: MetadataField[] = [];
  keys.forEach((key) => {
    const val = payload[key];
    if (isObject(val)) {
      items.push(...flattenObjectFields(key, val as Record<string, unknown>));
    } else if (Array.isArray(val) && val.length > 0 && val.every((it) => isObject(it) || typeof it === "object")) {
      // For arrays of objects, serialize each object as a numbered entry
      (val as Record<string, unknown>[]).forEach((obj, idx) => {
        items.push({ key: `${key}[${idx}]`, label: `${formatLabel(key)} ${idx + 1}`, value: obj });
      });
    } else {
      items.push({ key, label: formatLabel(key), value: val });
    }
  });

  return { title, description, items };
};

export function buildMetadataSections(metadata: Metadata | ExtractedMetadata): MetadataSection[] {
  const payload = getMetadataPayload(metadata);
  const sourceType = getSourceType(metadata);
  const remaining = new Set(Object.keys(payload));

  const sections: MetadataSection[] = [];

  sections.push(
    {
      title: "File Information",
      items: [
        ...("fileName" in metadata && metadata.fileName ? [{ key: "fileName", label: "File Name", value: metadata.fileName }] : []),
        ...("url" in metadata && metadata.url ? [{ key: "url", label: "URL", value: metadata.url }] : []),
        ...("mimeType" in metadata && metadata.mimeType ? [{ key: "mimeType", label: "MIME Type", value: metadata.mimeType }] : []),
        ...("fileSize" in metadata && metadata.fileSize ? [{ key: "fileSize", label: "File Size", value: metadata.fileSize }] : []),
      ],
    }
  );

  if (sourceType === "url") {
    sections.push(
      buildSection(
        "Website Information",
        payload,
        [/^title$/i, /siteName/i, /headline/i, /summary/i, /description$/i, /canonical/i],
        remaining
      ) ?? { title: "Website Information", items: [] }
    );

    sections.push(
      buildSection(
        "Domain Information",
        payload,
        [/domain/i, /host(name)?/i, /url/i, /protocol/i],
        remaining
      ) ?? { title: "Domain Information", items: [] }
    );

    sections.push(
      buildSection(
        "Open Graph Information",
        payload,
        [/^og:/i, /openGraph/i, /ogTitle/i, /ogDescription/i, /ogImage/i, /ogUrl/i],
        remaining
      ) ?? { title: "Open Graph Information", items: [] }
    );

    sections.push(
      buildSection(
        "Server Information",
        payload,
        [/server/i, /x-powered-by/i, /via/i, /content-type/i, /charset/i, /encoding/i],
        remaining
      ) ?? { title: "Server Information", items: [] }
    );

    sections.push(
      buildSection(
        "Security Headers",
        payload,
        [/contentSecurityPolicy/i, /strictTransportSecurity/i, /xFrameOptions/i, /xContentTypeOptions/i, /referrerPolicy/i, /permissionsPolicy/i],
        remaining
      ) ?? { title: "Security Headers", items: [] }
    );

    sections.push(
      buildSection(
        "Content Information",
        payload,
        [/description/i, /language/i, /charset/i, /contentType/i, /encoding/i, /robots/i],
        remaining
      ) ?? { title: "Content Information", items: [] }
    );
  }

  if (sourceType === "image") {
    sections.push(
      buildSection(
        "Image Properties",
        payload,
        [/width/i, /height/i, /dimensions/i, /orientation/i, /resolution/i, /format/i, /colorSpace/i, /colorModel/i, /bitDepth/i, /compression/i],
        remaining
      ) ?? { title: "Image Properties", items: [] }
    );

    sections.push(
      buildSection(
        "Device Information",
        payload,
        [/camera/i, /lens/i, /make/i, /model/i, /iso/i, /aperture/i, /fNumber/i, /exposure/i, /shutter/i, /flash/i, /software/i],
        remaining
      ) ?? { title: "Device Information", items: [] }
    );

    sections.push(
      buildSection(
        "GPS / Location Information",
        payload,
        [/gps/i, /latitude/i, /longitude/i, /altitude/i, /location/i, /city/i, /country/i, /region/i],
        remaining
      ) ?? { title: "GPS / Location Information", items: [] }
    );

    sections.push(
      buildSection(
        "Timestamps",
        payload,
        [/created/i, /modified/i, /dateTime/i, /timestamp/i, /metadataDate/i],
        remaining
      ) ?? { title: "Timestamps", items: [] }
    );

    sections.push(
      buildSection(
        "Hash Information",
        payload,
        [/md5/i, /sha1/i, /sha256/i, /checksum/i, /hash/i, /crc32/i],
        remaining
      ) ?? { title: "Hash Information", items: [] }
    );
  }

  if (sourceType === "pdf") {
    sections.push(
      buildSection(
        "Document Information",
        payload,
        [/title/i, /subject/i, /keywords/i, /producer/i, /creator/i, /pdfVersion/i, /version/i],
        remaining
      ) ?? { title: "Document Information", items: [] }
    );

    sections.push(
      buildSection(
        "Author Information",
        payload,
        [/author/i, /creator/i, /company/i, /manager/i, /lastModifiedBy/i],
        remaining
      ) ?? { title: "Author Information", items: [] }
    );

    sections.push(
      buildSection(
        "Page Information",
        payload,
        [/pageCount/i, /pageSize/i, /dimensions/i, /pages?/i],
        remaining
      ) ?? { title: "Page Information", items: [] }
    );

    sections.push(
      buildSection(
        "Timestamps",
        payload,
        [/created/i, /modified/i, /dateTime/i, /timestamp/i, /metadataDate/i],
        remaining
      ) ?? { title: "Timestamps", items: [] }
    );
  }

  if (sourceType === "docx") {
    sections.push(
      buildSection(
        "Author Information",
        payload,
        [/author/i, /creator/i, /company/i, /lastModifiedBy/i, /manager/i],
        remaining
      ) ?? { title: "Author Information", items: [] }
    );

    sections.push(
      buildSection(
        "Application Information",
        payload,
        [/application/i, /applicationVersion/i, /template/i, /generator/i],
        remaining
      ) ?? { title: "Application Information", items: [] }
    );

    sections.push(
      buildSection(
        "Revision Information",
        payload,
        [/revision/i, /editingCycles/i, /revisionNumber/i, /version/i],
        remaining
      ) ?? { title: "Revision Information", items: [] }
    );

    sections.push(
      buildSection(
        "Timestamps",
        payload,
        [/created/i, /modified/i, /dateTime/i, /timestamp/i, /metadataDate/i],
        remaining
      ) ?? { title: "Timestamps", items: [] }
    );
  }

  if (sourceType === "xlsx") {
    sections.push(
      buildSection(
        "Workbook Information",
        payload,
        [/workbook/i, /sheet/i, /spreadsheet/i, /application/i, /creator/i],
        remaining
      ) ?? { title: "Workbook Information", items: [] }
    );

    sections.push(
      buildSection(
        "Sheet Information",
        payload,
        [/sheet/i, /worksheet/i, /sheetCount/i, /sheetNames/i, /worksheets/i],
        remaining
      ) ?? { title: "Sheet Information", items: [] }
    );

    sections.push(
      buildSection(
        "Author Information",
        payload,
        [/author/i, /creator/i, /company/i, /lastModifiedBy/i],
        remaining
      ) ?? { title: "Author Information", items: [] }
    );

    sections.push(
      buildSection(
        "Application Information",
        payload,
        [/application/i, /applicationVersion/i, /generator/i],
        remaining
      ) ?? { title: "Application Information", items: [] }
    );

    sections.push(
      buildSection(
        "Timestamps",
        payload,
        [/created/i, /modified/i, /dateTime/i, /timestamp/i, /metadataDate/i],
        remaining
      ) ?? { title: "Timestamps", items: [] }
    );
  }

  if (sourceType === "pptx") {
    sections.push(
      buildSection(
        "Presentation Information",
        payload,
        [/title/i, /subject/i, /slideCount/i, /slides/i, /layout/i, /notes/i],
        remaining
      ) ?? { title: "Presentation Information", items: [] }
    );

    sections.push(
      buildSection(
        "Author Information",
        payload,
        [/author/i, /creator/i, /company/i, /lastModifiedBy/i],
        remaining
      ) ?? { title: "Author Information", items: [] }
    );

    sections.push(
      buildSection(
        "Application Information",
        payload,
        [/application/i, /applicationVersion/i, /generator/i],
        remaining
      ) ?? { title: "Application Information", items: [] }
    );

    sections.push(
      buildSection(
        "Timestamps",
        payload,
        [/created/i, /modified/i, /dateTime/i, /timestamp/i, /metadataDate/i],
        remaining
      ) ?? { title: "Timestamps", items: [] }
    );
  }

  const visibleSections = sections.filter((section) => section.items.length > 0);

  if (remaining.size > 0) {
    const advancedItems = [...remaining].map((key) => ({ key, label: formatLabel(key), value: payload[key] }));
    visibleSections.push({ title: "Advanced Metadata", description: "Technical metadata fields are hidden by default. Expand to inspect the full payload.", items: advancedItems });
  }

  return visibleSections;
}
