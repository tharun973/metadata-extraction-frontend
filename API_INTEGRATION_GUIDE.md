// Example API Integration for Metadata Extraction

/**
 * BACKEND INTEGRATION GUIDE
 * Complete examples for integrating with your backend APIs
 */

// ============================================
// 1. FILE EXTRACTION API ENDPOINT
// ============================================

/**
 * Endpoint: POST /api/v1/metadata/extract/file
 * Content-Type: multipart/form-data
 * 
 * Request:
 * - file: File (binary)
 * - options: JSON string (optional)
 *   - extractText: boolean
 *   - extractImages: boolean
 *   - deepScan: boolean
 */

// Example: Express/Node.js Backend
const express = require("express");
const multer = require("multer");
const app = express();

const upload = multer({ dest: "uploads/" });

app.post("/api/v1/metadata/extract/file", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    const options = req.body.options ? JSON.parse(req.body.options) : {};

    // Your metadata extraction logic here
    const metadata = await extractFileMetadata(file, options);

    res.json({
      success: true,
      data: {
        id: generateId(),
        fileName: file.originalname,
        fileType: getFileType(file.mimetype),
        fileSize: file.size,
        mimeType: file.mimetype,
        metadata: metadata,
        extractionStatus: "success",
        extractionTime: Date.now() - startTime,
      },
      message: "Metadata extracted successfully",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Metadata extraction failed",
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

// ============================================
// 2. URL EXTRACTION API ENDPOINT
// ============================================

/**
 * Endpoint: POST /api/v1/metadata/extract/url
 * Content-Type: application/json
 * 
 * Request Body:
 * {
 *   "url": "https://example.com",
 *   "options": {
 *     "followRedirects": true,
 *     "timeout": 30000,
 *     "deepScan": false
 *   }
 * }
 */

// Example: Express/Node.js Backend
app.post("/api/v1/metadata/extract/url", express.json(), async (req, res) => {
  try {
    const { url, options } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        message: "URL is required",
      });
    }

    // Your URL metadata extraction logic here
    const startTime = Date.now();
    const metadata = await extractURLMetadata(url, options);

    res.json({
      success: true,
      data: {
        id: generateId(),
        url: url,
        metadata: metadata,
        extractionStatus: "success",
        extractionTime: Date.now() - startTime,
      },
      message: "URL metadata extracted successfully",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "URL metadata extraction failed",
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

// ============================================
// 3. METADATA EXTRACTION RESPONSE FORMAT
// ============================================

/**
 * Standard Response Format for Both Endpoints
 */

const successResponse = {
  success: true,
  data: {
    id: "extraction_123abc",
    fileName: "document.pdf", // File extraction only
    url: "https://example.com", // URL extraction only
    fileType: "PDF",
    fileSize: 2048000,
    mimeType: "application/pdf",
    metadata: {
      title: "Document Title",
      description: "Document description",
      author: "John Doe",
      keywords: ["keyword1", "keyword2"],
      language: "en",
      encoding: "UTF-8",
      createdDate: "2024-01-15T10:30:00Z",
      modifiedDate: "2024-01-20T15:45:00Z",
      dimensions: {
        width: 1920,
        height: 1080,
      },
      duration: 120,
      tags: ["tag1", "tag2"],
      // Custom fields can be added here
      customField: "custom value",
    },
    extractionStatus: "success",
    extractionTime: 1234, // milliseconds
  },
  message: "Metadata extracted successfully",
  timestamp: "2024-01-20T16:00:00Z",
};

const errorResponse = {
  success: false,
  message: "Metadata extraction failed",
  error: "File format not supported",
  details: {
    code: "UNSUPPORTED_FORMAT",
    supportedFormats: ["pdf", "docx", "xlsx"],
  },
  timestamp: "2024-01-20T16:00:00Z",
};

// ============================================
// 4. FRONTEND USAGE EXAMPLES
// ============================================

/**
 * File Extraction Example
 */
async function extractFile(file) {
  try {
    const result = await extractionService.extractFile({
      file,
      options: {
        extractText: true,
        extractImages: true,
        deepScan: false,
      },
    });

    console.log("Extraction successful:", result);
    // Display result.metadata to user
  } catch (error) {
    console.error("Extraction failed:", error);
    // Show error message to user
  }
}

/**
 * URL Extraction Example
 */
async function extractURL(urlString) {
  try {
    const result = await extractionService.extractURL({
      url: urlString,
      options: {
        followRedirects: true,
        timeout: 30000,
        deepScan: false,
      },
    });

    console.log("URL extraction successful:", result);
    // Display result.metadata to user
  } catch (error) {
    console.error("URL extraction failed:", error);
    // Show error message to user
  }
}

// ============================================
// 5. ENVIRONMENT CONFIGURATION
// ============================================

/**
 * .env.local
 */
/*
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
NEXT_PUBLIC_API_TIMEOUT=30000
*/

/**
 * API Base URL Examples for Different Environments
 */

// Development
// NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api

// Staging
// NEXT_PUBLIC_API_BASE_URL=https://staging-api.example.com/api

// Production
// NEXT_PUBLIC_API_BASE_URL=https://api.example.com/api

// ============================================
// 6. ERROR HANDLING
// ============================================

/**
 * Common Error Scenarios and Handling
 */

const errorScenarios = {
  // File size exceeded
  FILE_SIZE_EXCEEDED: {
    code: "FILE_SIZE_EXCEEDED",
    message: "File size must not exceed 100MB",
    httpStatus: 400,
  },

  // Unsupported file type
  UNSUPPORTED_FORMAT: {
    code: "UNSUPPORTED_FORMAT",
    message: "File format is not supported",
    httpStatus: 400,
    supportedFormats: ["pdf", "docx", "xlsx", "pptx", "jpg", "png"],
  },

  // Invalid URL
  INVALID_URL: {
    code: "INVALID_URL",
    message: "URL format is invalid or unreachable",
    httpStatus: 400,
  },

  // Processing timeout
  PROCESSING_TIMEOUT: {
    code: "PROCESSING_TIMEOUT",
    message: "Extraction took too long. Please try again.",
    httpStatus: 504,
  },

  // Server error
  INTERNAL_ERROR: {
    code: "INTERNAL_ERROR",
    message: "An internal server error occurred",
    httpStatus: 500,
  },

  // Service unavailable
  SERVICE_UNAVAILABLE: {
    code: "SERVICE_UNAVAILABLE",
    message: "Extraction service is temporarily unavailable",
    httpStatus: 503,
  },
};

// ============================================
// 7. RATE LIMITING RECOMMENDATIONS
// ============================================

/**
 * Suggested Rate Limits for APIs
 */

const rateLimits = {
  fileExtraction: {
    requestsPerMinute: 10,
    requestsPerHour: 100,
    maxFilesPerDay: 500,
  },
  urlExtraction: {
    requestsPerMinute: 30,
    requestsPerHour: 500,
    maxURLsPerDay: 5000,
  },
};

// Implementation example using express-rate-limit
const rateLimit = require("express-rate-limit");

const fileExtractionLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute
  message: "Too many file extraction requests, please try again later",
});

app.post(
  "/api/v1/metadata/extract/file",
  fileExtractionLimiter,
  upload.single("file"),
  async (req, res) => {
    // Your endpoint logic
  }
);

// ============================================
// 8. DATABASE SCHEMA (Optional)
// ============================================

/**
 * Example MongoDB Schema for storing extraction results
 */

const extractionSchema = {
  _id: ObjectId,
  type: "file" | "url", // Type of extraction
  sourceFileName: String, // For file extractions
  sourceURL: String, // For URL extractions
  metadata: {
    title: String,
    description: String,
    author: String,
    keywords: [String],
    language: String,
    encoding: String,
    createdDate: Date,
    modifiedDate: Date,
    dimensions: {
      width: Number,
      height: Number,
    },
    duration: Number,
    tags: [String],
  },
  extractionStatus: "success" | "failed",
  extractionTime: Number,
  options: {
    deepScan: Boolean,
    extractText: Boolean,
    extractImages: Boolean,
  },
  error: String,
  userId: String,
  createdAt: Date,
  updatedAt: Date,
};

/**
 * Example SQL Schema
 */

/*
CREATE TABLE extractions (
  id VARCHAR(36) PRIMARY KEY,
  type ENUM('file', 'url') NOT NULL,
  source_file_name VARCHAR(255),
  source_url VARCHAR(2048),
  metadata JSON,
  extraction_status ENUM('success', 'failed') DEFAULT 'pending',
  extraction_time INT,
  error_message TEXT,
  user_id VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
);
*/

// ============================================
// 9. TESTING EXAMPLES
// ============================================

/**
 * Testing File Extraction with cURL
 */

/*
curl -X POST http://localhost:3001/api/v1/metadata/extract/file \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/document.pdf" \
  -F 'options={"deepScan":false,"extractText":true,"extractImages":true}'
*/

/**
 * Testing URL Extraction with cURL
 */

/*
curl -X POST http://localhost:3001/api/v1/metadata/extract/url \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com",
    "options": {
      "followRedirects": true,
      "timeout": 30000,
      "deepScan": false
    }
  }'
*/

// ============================================
// 10. PERFORMANCE TIPS
// ============================================

/**
 * Backend Performance Recommendations
 */

const performanceTips = {
  fileExtraction: {
    // Use streaming for large files
    useStreaming: true,

    // Implement caching for frequently extracted files
    enableCaching: true,
    cacheTTL: 3600, // 1 hour

    // Use worker processes for CPU-intensive operations
    useWorkerPool: true,
    workerCount: 4,

    // Implement pagination for large results
    paginate: true,
    pageSize: 100,
  },

  urlExtraction: {
    // Use connection pooling
    connectionPooling: true,
    maxConnections: 20,

    // Implement timeout
    timeout: 30000,

    // Cache DNS responses
    dnsCaching: true,

    // Follow redirects with limit
    maxRedirects: 5,
  },
};

// ============================================
// 11. SECURITY CONSIDERATIONS
// ============================================

/**
 * Security Best Practices
 */

const securityBestPractices = {
  fileValidation: {
    // Validate file type by content, not just extension
    validateByContent: true,

    // Scan for malware
    antivirusScan: true,

    // Limit file size
    maxFileSize: 100 * 1024 * 1024, // 100MB

    // Scan uploaded files
    scanUploads: true,
  },

  urlValidation: {
    // Whitelist allowed domains
    allowedDomains: ["example.com", "trusted-site.com"],

    // Block private IPs
    blockPrivateIPs: true,

    // Validate SSL certificates
    validateSSL: true,

    // Follow redirects safely
    maxRedirects: 5,
  },

  general: {
    // Use HTTPS only in production
    httpsOnly: true,

    // Implement rate limiting
    rateLimit: true,

    // Require authentication
    requireAuth: true,

    // Log all activities
    enableLogging: true,

    // Sanitize error messages
    sanitizeErrors: true,
  },
};
