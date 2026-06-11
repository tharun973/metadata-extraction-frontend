# Metadata Extraction Pages Documentation

## Overview

The Metadata Extraction Platform provides two dedicated pages for extracting metadata from different sources:

1. **File Extraction** (`/extraction/file`) - Extract metadata from uploaded files
2. **URL Extraction** (`/extraction/url`) - Extract metadata from web pages

Both pages offer a complete production-ready implementation with validation, error handling, loading states, and comprehensive metadata viewing.

---

## File Extraction Page (`/extraction/file`)

### Features

#### 1. Drag & Drop Upload
- **Intuitive interface** for uploading files
- **Visual feedback** with hover and active states
- **Click to browse** alternative for users
- **Mobile-friendly** interaction patterns

#### 2. File Validation
- **Size validation** (max 100MB)
- **MIME type validation** with specific file type support
- **Real-time error messages** with actionable feedback
- **Supported formats:**
  - Documents: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, CSV
  - Images: JPEG, PNG, GIF, WebP
  - Audio: MP3, WAV
  - Video: MP4, MPEG
  - Archives: ZIP, RAR, 7Z

#### 3. Extraction Options
- **Extract Text Content** - Toggle text extraction
- **Extract Images** - Toggle image extraction
- **Deep Scan** - Enable comprehensive analysis (slower)

#### 4. Upload Button
- **Automatic extraction** on file selection
- **Manual re-extraction** with option to change settings
- **Loading state** with spinner and status message
- **Disabled state** during processing

#### 5. Loading State
- **Visual spinner** showing process is running
- **Status message** informing user of operation
- **UI blocking** to prevent multiple submissions

#### 6. Error State
- **Validation errors** from client-side validation
- **API errors** from server response
- **Detailed error messages** explaining what went wrong
- **Retry mechanism** to attempt extraction again

#### 7. Metadata Result Viewer
- **Collapsible sections** for organized presentation
- **Basic Information** - File name, size, type, MIME type, extraction time
- **Extracted Metadata** - Title, description, author, keywords, language, encoding, dates, dimensions, duration, tags
- **Copy to clipboard** functionality for important fields
- **Raw JSON view** for developers
- **Keywords and tags** displayed as styled badges

### API Integration

```typescript
POST /api/v1/metadata/extract/file

Request:
{
  file: File,
  options?: {
    extractText?: boolean,
    extractImages?: boolean,
    deepScan?: boolean
  }
}

Response:
{
  success: boolean,
  data: {
    id: string,
    fileName: string,
    fileType: string,
    fileSize: number,
    mimeType: string,
    metadata: {
      title?: string,
      description?: string,
      author?: string,
      keywords?: string[],
      // ... more fields
    },
    extractionStatus: "success" | "pending" | "failed",
    extractionTime: number,
    error?: string
  }
}
```

### Component Structure

```
FileExtractionPage
├── Page Header
├── Main Grid Layout
│   ├── Left Column (1/3)
│   │   ├── FileUploadZone
│   │   │   ├── Drag & Drop Area
│   │   │   ├── Input Hidden Field
│   │   │   ├── File Info Display
│   │   │   └── Error Display
│   │   └── Options Panel
│   │       ├── Extract Text Checkbox
│   │       ├── Extract Images Checkbox
│   │       ├── Deep Scan Checkbox
│   │       └── Action Buttons (Re-extract, Clear)
│   └── Right Column (2/3)
│       └── MetadataViewer
│           ├── Success Banner
│           ├── Collapsible Sections
│           ├── Field Displays with Copy
│           └── Raw JSON Viewer
```

---

## URL Extraction Page (`/extraction/url`)

### Features

#### 1. URL Input
- **Text input field** for URL entry
- **Placeholder** with example format
- **Paste button** to quickly paste from clipboard
- **Disabled state** during processing

#### 2. Validation
- **URL format validation** (http/https only)
- **Length validation** (max 2048 characters)
- **Real-time error clearing** on user input
- **Clear error messages** with suggestions

#### 3. Extract Button
- **Search icon** indicating metadata extraction
- **Loading state** with spinner and message
- **Disabled when** input is empty or processing
- **One-click extraction** after validation

#### 4. Metadata Result Viewer
- Same comprehensive metadata viewer as file extraction
- **All metadata fields** displayed in organized sections
- **Copy functionality** for important information
- **Raw JSON access** for technical details

#### 5. Additional Features
- **Follow Redirects option** - Handle URL redirects
- **Deep Scan option** - Enable comprehensive analysis
- **Example URLs** - Quick buttons to test functionality
- **Helpful tips** explaining the extraction process

### API Integration

```typescript
POST /api/v1/metadata/extract/url

Request:
{
  url: string,
  options?: {
    followRedirects?: boolean,
    timeout?: number,
    deepScan?: boolean
  }
}

Response:
{
  success: boolean,
  data: {
    id: string,
    url: string,
    metadata: {
      title?: string,
      description?: string,
      author?: string,
      keywords?: string[],
      language?: string,
      // ... more fields
    },
    extractionStatus: "success" | "pending" | "failed",
    extractionTime: number,
    error?: string
  }
}
```

### Component Structure

```
URLExtractionPage
├── Page Header
├── Main Grid Layout
│   ├── Left Column (1/3)
│   │   ├── URLInput Component
│   │   │   ├── URL Text Input
│   │   │   ├── Paste Button
│   │   │   ├── Submit Button
│   │   │   ├── Validation Errors
│   │   │   └── Info Box
│   │   ├── Options Panel
│   │   │   ├── Follow Redirects Checkbox
│   │   │   ├── Deep Scan Checkbox
│   │   │   └── Action Buttons (Re-extract, Clear)
│   │   └── Example URLs Section
│   │       └── Quick Links to Try
│   └── Right Column (2/3)
│       └── MetadataViewer
│           ├── Success Banner
│           ├── Collapsible Sections
│           ├── Field Displays with Copy
│           └── Raw JSON Viewer
```

---

## Shared Components

### MetadataViewer Component

Displays extracted metadata in a user-friendly format.

**Props:**
```typescript
interface MetadataViewerProps {
  metadata: ExtractedMetadata,
  isLoading?: boolean
}
```

**Features:**
- Collapsible sections for organized browsing
- Copy-to-clipboard for important fields
- Keyword and tag display as badges
- Raw JSON view toggle
- Loading state with spinner
- Error state with message
- Success confirmation banner

### FileUploadZone Component

Handles file selection via drag & drop or file browser.

**Props:**
```typescript
interface FileUploadZoneProps {
  onFileSelect: (file: File) => void,
  isLoading?: boolean,
  error?: string,
  accept?: string
}
```

**Features:**
- Drag & drop upload
- Click to browse
- File info display
- Validation error display
- Loading indicator
- API error display

### URLInput Component

Handles URL entry and form submission.

**Props:**
```typescript
interface URLInputProps {
  onExtract: (url: string) => void,
  isLoading?: boolean,
  error?: string
}
```

**Features:**
- URL input field
- Paste button
- Validation messages
- Loading button state
- API error display
- Info and tips

---

## Types and Interfaces

### ExtractedMetadata

```typescript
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
```

### FileExtractionRequest / URLExtractionRequest

Both follow similar patterns with file/url input and optional configuration options.

---

## Service Layer

### Extraction Service

Located at `src/services/extraction.ts`

```typescript
export const extractionService = {
  async extractFile(request: FileExtractionRequest): Promise<ExtractedMetadata>,
  async extractURL(request: URLExtractionRequest): Promise<ExtractedMetadata>,
};
```

---

## Utility Functions

### Validation Utilities (`src/lib/utils/validation.ts`)

```typescript
// Validate file before upload
validateFile(file: File): { valid: boolean; error?: string }

// Validate URL format
validateURL(urlString: string): { valid: boolean; error?: string }

// Format file size (e.g., "2.5 MB")
formatFileSize(bytes: number): string

// Get file type from MIME type
getMimeTypeExtension(mimeType: string): string
```

---

## State Management

Both pages use React hooks for state management:

```typescript
const [selectedFile, setSelectedFile] = useState<File | null>(null);
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState<string>("");
const [metadata, setMetadata] = useState<ExtractedMetadata | null>(null);

// Extraction options
const [deepScan, setDeepScan] = useState(false);
const [extractText, setExtractText] = useState(true);
const [extractImages, setExtractImages] = useState(true);
```

---

## Error Handling

### Client-Side Errors
- **File size exceeded** - Clear message with actual file size
- **Invalid file type** - List of supported formats
- **Invalid URL format** - Suggestion to use http/https
- **URL too long** - Character limit explanation

### Server-Side Errors
- **Processing failed** - Display error message from API
- **Timeout** - Inform user to try again
- **Network error** - Suggest checking connection

### User Recovery
- **Retry button** to attempt extraction again
- **Clear button** to reset form and try different input
- **Sample URLs** for quick testing (URL page)

---

## Styling

Both pages follow the project's design system:

### Color Palette
- **Primary**: Blue (#0284c7)
- **Success**: Green (#16a34a)
- **Error**: Red (#dc2626)
- **Background**: White, Gray-50
- **Text**: Gray-900, Gray-600

### Responsive Design
- **Mobile**: Single column layout
- **Tablet**: Adjusted spacing and font sizes
- **Desktop**: Two-column layout with sidebar

### Animations
- **Loading spinner**: Continuous rotation
- **Transitions**: Smooth color and opacity changes
- **Hover states**: Visual feedback on interactive elements

---

## Performance Considerations

1. **Lazy loading** - Components load only when needed
2. **Optimized re-renders** - Proper use of React hooks
3. **Minimal API calls** - One extraction per user action
4. **Client-side validation** - Fast feedback before API call
5. **Error boundaries** - Graceful error handling

---

## Accessibility

- **ARIA labels** on buttons and inputs
- **Keyboard navigation** support
- **Color contrast** meets WCAG standards
- **Focus indicators** for form inputs
- **Error announcements** for screen readers

---

## Future Enhancements

1. **Batch extraction** - Upload multiple files
2. **History** - View previous extractions
3. **Export** - Download metadata as JSON/CSV
4. **Scheduling** - Schedule periodic URL extraction
5. **Webhooks** - Receive extraction results via webhook
6. **Advanced filters** - Filter metadata by type

---

## Testing Scenarios

### File Extraction
- ✅ Upload valid document file
- ✅ Upload image with metadata
- ✅ Attempt oversized file
- ✅ Attempt unsupported file type
- ✅ Cancel upload mid-process
- ✅ Toggle extraction options

### URL Extraction
- ✅ Extract from valid HTTPS URL
- ✅ Extract from valid HTTP URL
- ✅ Attempt invalid URL format
- ✅ Handle URL redirects
- ✅ Timeout handling
- ✅ Paste from clipboard

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| File not uploading | Check file size (max 100MB) and type |
| URL extraction timing out | URL may be unavailable or too large |
| Metadata fields missing | Some files may not have all metadata |
| Copy button not working | Check browser clipboard permissions |
| Deep scan taking too long | Large files may take several minutes |

