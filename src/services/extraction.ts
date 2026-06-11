import { postRequest } from "@/services/api";
import {
  ExtractedMetadata,
  FileExtractionRequest,
  FileExtractionResponse,
  URLExtractionRequest,
  URLExtractionResponse,
} from "@/types/extraction";

/**
 * Extraction Service
 * Handles metadata extraction API calls
 */

export const extractionService = {
  /**
   * Extract metadata from file
   */
  async extractFile(request: FileExtractionRequest): Promise<ExtractedMetadata> {
    const formData = new FormData();
    formData.append("file", request.file);

    if (request.options) {
      formData.append("options", JSON.stringify(request.options));
    }

    const response = await postRequest<FileExtractionResponse>(
      "/v1/metadata/extract/file",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  },

  /**
   * Extract metadata from URL
   */
  async extractURL(request: URLExtractionRequest): Promise<ExtractedMetadata> {
    const response = await postRequest<URLExtractionResponse>(
      "/v1/metadata/extract/url",
      {
        url: request.url,
        options: request.options,
      }
    );

    return response.data;
  },
};
