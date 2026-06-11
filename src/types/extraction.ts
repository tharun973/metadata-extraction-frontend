// Extended types for metadata extraction
import { ApiResponse } from "./index";

export interface ExtractedMetadata {
  id: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  mimeType?: string;
  url?: string;
  metadata: {
    title?: string;
    description?: string;
    author?: string;
    createdDate?: string;
    modifiedDate?: string;
    keywords?: string[];
    language?: string;
    encoding?: string;
    dimensions?: {
      width?: number;
      height?: number;
    };
    duration?: number;
    tags?: string[];
    [key: string]: unknown;
  };
  extractionStatus: "success" | "pending" | "failed";
  extractionTime: number;
  error?: string;
}

export interface FileExtractionRequest {
  file: File;
  options?: {
    extractText?: boolean;
    extractImages?: boolean;
    deepScan?: boolean;
  };
}

export interface FileExtractionResponse extends ApiResponse<ExtractedMetadata> {}

export interface URLExtractionRequest {
  url: string;
  options?: {
    followRedirects?: boolean;
    timeout?: number;
    deepScan?: boolean;
  };
}

export interface URLExtractionResponse extends ApiResponse<ExtractedMetadata> {}

export interface ExtractionError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}
