// Type definitions for the application

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  timestamp: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "user";
  createdAt: string;
  updatedAt: string;
}

export interface Metadata {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  extractedData: Record<string, unknown>;
  uploadedAt: string;
  processedAt: string;
  status: "pending" | "processing" | "completed" | "failed";
}

export interface MetadataHistoryItem {
  id: string;
  fileName?: string;
  url?: string;
  sourceType: "file" | "url";
  mimeType?: string;
  status: "pending" | "processing" | "completed" | "failed";
  createdAt?: string;
  hasRealId?: boolean; // true if ID comes from backend, false if generated locally
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface ErrorResponse {
  statusCode: number;
  message: string;
  details?: Record<string, unknown>;
}
