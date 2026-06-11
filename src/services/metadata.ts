import { getRequest, postRequest, putRequest, deleteRequest } from "./api";
import { ApiResponse, Metadata, MetadataHistoryItem, PaginatedResponse } from "@/types";

/**
 * Generate a unique ID when the original is missing or empty
 */
const generateUniqueId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Normalize backend response item to Metadata shape
 * Handles both MongoDB (_id) and SQL (id) id fields
 */
const normalizeMetadata = (item: Record<string, unknown>): Metadata => {
  // Support both MongoDB (_id) and SQL (id) conventions
  const backendId = item.id || item._id;
  const id = backendId ? String(backendId) : generateUniqueId();
  return {
    id,
    fileName: String(item.fileName || item.name || ""),
    fileSize: typeof item.fileSize === "number" ? item.fileSize : 0,
    mimeType: String(item.mimeType || item.type || ""),
    extractedData: (item.extractedData || item.metadata || item.data || {}) as Record<string, unknown>,
    uploadedAt: String(item.uploadedAt || item.createdAt || ""),
    processedAt: String(item.processedAt || item.updatedAt || ""),
    status: (item.status || item.extractionStatus || "completed") as any,
  };
};

const normalizeHistoryItem = (item: Record<string, unknown>): MetadataHistoryItem => {
  // Support both MongoDB (_id) and SQL (id) conventions
  const backendId = item.id || item._id;
  const hasRealId = !!backendId;
  const id = backendId ? String(backendId) : generateUniqueId();
  const status = (
    item.status ||
    item.extractionStatus ||
    item.state ||
    "pending"
  ) as MetadataHistoryItem["status"];

  const sourceType = (
    item.sourceType ||
    (item.fileName || item.sourceFileName ? "file" : item.url || item.sourceURL ? "url" : "file")
  ) as "file" | "url";

  return {
    id,
    fileName: (item.fileName || item.sourceFileName) ? String(item.fileName || item.sourceFileName) : undefined,
    url: (item.url || item.sourceURL) ? String(item.url || item.sourceURL) : undefined,
    sourceType,
    mimeType: (item.mimeType || item.type) ? String(item.mimeType || item.type) : undefined,
    status,
    createdAt: item.createdAt ? String(item.createdAt) : undefined,
    hasRealId,
  };
};

/**
 * Metadata Service
 * Handles all metadata-related API calls
 */

export const metadataService = {
  /**
   * Get all metadata with pagination
   */
  async getAll(page: number = 1, pageSize: number = 10) {
    const response = await getRequest<
      ApiResponse<PaginatedResponse<Metadata>> | PaginatedResponse<Metadata>
    >(`/v1/metadata?page=${page}&pageSize=${pageSize}`);

    if (
      response &&
      typeof response === "object" &&
      "data" in response &&
      response.data &&
      typeof response.data === "object" &&
      "pagination" in response.data
    ) {
      return response.data;
    }

    return response as PaginatedResponse<Metadata>;
  },

  /**
   * Get metadata by ID
   */
  async getById(id: string) {
    const response = await getRequest<ApiResponse<Metadata> | Metadata>(`/v1/metadata/${id}`);

    let data: unknown = response;

    if (response && typeof response === "object" && "data" in response) {
      data = (response as ApiResponse<unknown>).data;
    }

    if (data && typeof data === "object") {
      return normalizeMetadata(data as Record<string, unknown>);
    }

    return normalizeMetadata({});
  },

  /**
   * Create new metadata entry
   */
  async create(data: Omit<Metadata, "id" | "createdAt" | "updatedAt">) {
    const response = await postRequest<ApiResponse<Metadata> | Metadata>("/v1/metadata", data);

    if (
      response &&
      typeof response === "object" &&
      "data" in response &&
      response.data &&
      typeof response.data === "object" &&
      "id" in response.data
    ) {
      return response.data;
    }

    return response as Metadata;
  },

  /**
   * Update metadata
   */
  async update(id: string, data: Partial<Metadata>) {
    const response = await putRequest<ApiResponse<Metadata> | Metadata>(`/v1/metadata/${id}`, data);

    if (
      response &&
      typeof response === "object" &&
      "data" in response &&
      response.data &&
      typeof response.data === "object" &&
      "id" in response.data
    ) {
      return response.data;
    }

    return response as Metadata;
  },

  /**
   * Delete metadata
   */
  async delete(id: string) {
    return deleteRequest(`/v1/metadata/${id}`);
  },

  /**
   * Extract metadata from file
   */
  async extract(file: File) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await postRequest<ApiResponse<Metadata> | Metadata>("/v1/metadata/extract", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (
      response &&
      typeof response === "object" &&
      "data" in response &&
      response.data &&
      typeof response.data === "object" &&
      "id" in response.data
    ) {
      return response.data;
    }

    return response as Metadata;
  },

  async history() {
    const response = await getRequest<
      | ApiResponse<MetadataHistoryItem[]>
      | ApiResponse<{ items: MetadataHistoryItem[]; total?: number; page?: number; limit?: number; totalPages?: number }>
      | MetadataHistoryItem[]
    >("/v1/metadata/history");

    let items: unknown[] = [];

    if (Array.isArray(response)) {
      items = response;
    } else if (response && typeof response === "object") {
      const maybeData = (response as ApiResponse<unknown>).data;

      if (Array.isArray(maybeData)) {
        items = maybeData;
      } else if (maybeData && typeof maybeData === "object") {
        const maybeItems = (maybeData as Record<string, unknown>).items;
        if (Array.isArray(maybeItems)) {
          items = maybeItems;
        } else {
          const nestedMaybeData = (maybeData as Record<string, unknown>).data;
          if (
            nestedMaybeData &&
            typeof nestedMaybeData === "object" &&
            Array.isArray((nestedMaybeData as Record<string, unknown>).items)
          ) {
            items = (nestedMaybeData as Record<string, unknown>).items as unknown[];
          }
        }
      } else {
        const maybeItems = (response as unknown as Record<string, unknown>).items;
        if (Array.isArray(maybeItems)) {
          items = maybeItems;
        }
      }
    }

    return items
      .map((item) => {
        if (item && typeof item === "object") {
          return normalizeHistoryItem(item as Record<string, unknown>);
        }
        return null;
      })
      .filter((item): item is MetadataHistoryItem => item !== null);
  },
};
