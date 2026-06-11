// File and URL validation utilities

export const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain",
  "text/csv",
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "audio/mpeg",
  "audio/wav",
  "video/mp4",
  "video/mpeg",
  "application/zip",
  "application/x-rar-compressed",
  "application/x-7z-compressed",
];

export const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
export const MAX_URL_LENGTH = 2048;

/**
 * Validate file before upload
 */
export function validateFile(file: File): { valid: boolean; error?: string } {
  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size must not exceed 100MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB.`,
    };
  }

  // Check file type
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `File type '${file.type || 'unknown'}' is not supported. Please upload a document, image, audio, or video file.`,
    };
  }

  return { valid: true };
}

/**
 * Validate URL
 */
export function validateURL(urlString: string): { valid: boolean; error?: string } {
  // Check length
  if (urlString.length > MAX_URL_LENGTH) {
    return {
      valid: false,
      error: `URL is too long. Maximum length is ${MAX_URL_LENGTH} characters.`,
    };
  }

  try {
    const url = new URL(urlString);

    // Check protocol
    if (!["http:", "https:"].includes(url.protocol)) {
      return {
        valid: false,
        error: "URL must use HTTP or HTTPS protocol.",
      };
    }

    return { valid: true };
  } catch {
    return {
      valid: false,
      error: "Invalid URL format. Please enter a valid URL starting with http:// or https://",
    };
  }
}

/**
 * Format file size to human readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

/**
 * Get file extension from mime type
 */
export function getMimeTypeExtension(mimeType: string): string {
  const mimeToExt: Record<string, string> = {
    "application/pdf": "PDF",
    "application/msword": "DOC",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
    "application/vnd.ms-excel": "XLS",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
    "application/vnd.ms-powerpoint": "PPT",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PPTX",
    "text/plain": "TXT",
    "text/csv": "CSV",
    "image/jpeg": "JPEG",
    "image/png": "PNG",
    "image/gif": "GIF",
    "image/webp": "WebP",
    "audio/mpeg": "MP3",
    "audio/wav": "WAV",
    "video/mp4": "MP4",
    "video/mpeg": "MPEG",
  };
  return mimeToExt[mimeType] || "UNKNOWN";
}
