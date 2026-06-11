# MongoDB _id Field Support - Complete Flow Analysis

## Problem Statement
Backend returns metadata items with MongoDB's `_id` field instead of SQL's `id` field:
```json
{
  "_id": "6a2935f32329a9228c6c277c",
  "sourceFileName": "document.pdf",
  "extractionStatus": "completed",
  "createdAt": "2025-01-15T10:30:00Z"
}
```

Previous normalizer only checked for `id` field, causing:
- ✗ `hasRealId = !!item.id` → always `false` (no `id` field exists)
- ✗ View buttons disabled for all records
- ✗ Unable to fetch metadata details even though valid `_id` exists

## Solution Implemented

### 1. Updated Normalizers (src/services/metadata.ts)

#### normalizeMetadata() - Line 15-27
**Before:**
```typescript
const backendId = item.id;  // Only checks SQL 'id', misses MongoDB '_id'
```

**After:**
```typescript
const backendId = item.id || item._id;  // Supports both MongoDB and SQL
```

#### normalizeHistoryItem() - Line 30-57
**Before:**
```typescript
const hasRealId = !!item.id;
const id = item.id ? String(item.id) : generateUniqueId();
```

**After:**
```typescript
const backendId = item.id || item._id;
const hasRealId = !!backendId;
const id = backendId ? String(backendId) : generateUniqueId();
```

Also added support for MongoDB field name variations:
- `fileName` → checks both `fileName` and `sourceFileName` (MongoDB convention)
- `url` → checks both `url` and `sourceURL` (MongoDB convention)
- `mimeType` → checks both `mimeType` and `type`

### 2. Field Mapping Table

| Frontend Type | MongoDB Field | SQL Field | Fallback |
|---|---|---|---|
| id | `_id` | `id` | Generated UUID |
| fileName | `sourceFileName` | `fileName` | Empty string |
| url | `sourceURL` | `url` | Empty string |
| mimeType | `type` | `mimeType` | Empty string |
| status | `extractionStatus` | `status` | "pending" |
| createdAt | `createdAt` | `createdAt` | Empty string |

## Complete Data Flow Trace

### Flow 1: Load History API → Display Table → Enable View Button

```
1. Dashboard/History Page Loads
   └─> useEffect calls metadataService.history()

2. metadataService.history() (src/services/metadata.ts:174)
   └─> GET /v1/metadata/history
   └─> Response: { data: [{ _id: "...", sourceFileName: "...", ... }, ...] }

3. Response Handler (src/services/metadata.ts:174-220)
   └─> Extract items array from response
   └─> Map each item through normalizeHistoryItem()

4. normalizeHistoryItem() (src/services/metadata.ts:30)
   └─> backendId = item.id || item._id
       ✓ Finds "_id": "6a2935f32329a9228c6c277c"
   └─> hasRealId = !!backendId
       ✓ Sets hasRealId = true
   └─> id = String(backendId)
       ✓ Sets id = "6a2935f32329a9228c6c277c"
   └─> Return normalized item with id and hasRealId = true

5. Set State (Dashboard: src/app/page.tsx:40)
   setHistory(records)  // records now have valid IDs and hasRealId = true

6. Render Table (src/app/page.tsx:75-133)
   └─> columns include Action column (line 115)
   └─> For each item: item.hasRealId = true
       ✓ Renders enabled <Link href={`/metadata/${item.id}`}>View</Link>
       ✓ View button is clickable and blue
```

### Flow 2: Click View Button → Navigate to Details → Load Metadata

```
1. User clicks View button
   └─> <Link href={`/metadata/${item.id}`}> where item.id = "6a2935f32329a9228c6c277c"
   └─> Navigate to /metadata/6a2935f32329a9228c6c277c

2. MetadataDetailsPage Loads (src/app/metadata/[id]/page.tsx)
   └─> const metadataId = params?.id
       ✓ Gets "6a2935f32329a9228c6c277c"
   └─> useEffect dependency: [metadataId]

3. useEffect Callback (src/app/metadata/[id]/page.tsx:35)
   └─> if (!metadataId) return  // ✓ Has metadataId, continues
   └─> Call metadataService.getById(metadataId)

4. metadataService.getById() (src/services/metadata.ts:100)
   └─> GET /v1/metadata/6a2935f32329a9228c6c277c
   └─> Backend finds record by _id and returns:
       {
         "_id": "6a2935f32329a9228c6c277c",
         "sourceFileName": "document.pdf",
         "type": "application/pdf",
         "extractionStatus": "completed",
         "metadata": { "title": "...", "pages": 15, ... },
         "createdAt": "2025-01-15T10:30:00Z"
       }

5. Response Normalization (src/services/metadata.ts:100-110)
   └─> let data = response.data || response
   └─> Call normalizeMetadata(data)
   
6. normalizeMetadata() (src/services/metadata.ts:15)
   └─> backendId = item.id || item._id
       ✓ Finds "_id": "6a2935f32329a9228c6c277c"
   └─> Return normalized Metadata:
       {
         id: "6a2935f32329a9228c6c277c",
         fileName: "document.pdf",
         fileSize: 0,
         mimeType: "application/pdf",
         extractedData: { "title": "...", "pages": 15 },
         uploadedAt: "2025-01-15T10:30:00Z",
         processedAt: "2025-01-15T10:30:00Z",
         status: "completed"
       }

7. Set State (src/app/metadata/[id]/page.tsx:45)
   setMetadata(response)  // normalized metadata with valid id

8. Render Details (src/app/metadata/[id]/page.tsx:70+)
   └─> <MetadataViewer metadata={metadata} />
   └─> Display all extracted data successfully
       ✓ All fields populated from normalized Metadata
```

## Verification Checklist

### Backend Response Format ✓
- [x] MongoDB uses `_id` field
- [x] Normalizers check for both `id` and `_id`
- [x] Priority: `id` first (SQL), fallback to `_id` (MongoDB)

### Field Normalization ✓
- [x] `_id` → `id` (primary)
- [x] `sourceFileName` → `fileName` (fallback)
- [x] `sourceURL` → `url` (fallback)
- [x] `type` → `mimeType` (fallback)
- [x] `extractionStatus` → `status` (fallback)

### hasRealId Calculation ✓
- [x] `hasRealId = true` when `id` or `_id` exists in backend response
- [x] `hasRealId = false` only when both `id` and `_id` are missing/falsy

### UI Behavior ✓
- [x] View button **enabled** (blue, clickable) when `hasRealId = true`
- [x] View button **disabled** (gray, not clickable) when `hasRealId = false`
- [x] Tooltip on disabled button: "No valid ID available - backend issue"

### Data Flow End-to-End ✓
- [x] History API returns items with `_id`
- [x] normalizeHistoryItem() extracts `_id` and sets `id` and `hasRealId`
- [x] Table renders with enabled View buttons
- [x] Click View → navigate with correct ID
- [x] Details API called with correct `_id` value
- [x] normalizeMetadata() extracts `_id` and populates all fields
- [x] Details page renders with complete metadata

### Files Modified

| File | Change | Line |
|---|---|---|
| src/services/metadata.ts | normalizeMetadata(): Added `item._id` support | 16-18 |
| src/services/metadata.ts | normalizeHistoryItem(): Added `item._id` support | 31-33 |
| src/services/metadata.ts | normalizeHistoryItem(): Added MongoDB field variations | 37-43, 50-55 |
| src/services/metadata.ts | normalizeHistoryItem(): Fixed ternary operators | 50-55 |

### TypeScript Validation ✓
- [x] All changes compile without errors
- [x] No type mismatches
- [x] No unused variables

## Expected Test Results

### Dashboard Page
```
❌ Before: All View buttons disabled (gray) - No valid ID from backend
✅ After:  All View buttons enabled (blue) - IDs extracted from _id field
```

### History Page
```
❌ Before: All View buttons disabled - Can't fetch by generated IDs
✅ After:  All View buttons enabled - Can fetch by real MongoDB _ids
```

### Click View Button
```
❌ Before: Server error 500 - ID not found in database (generated ID)
✅ After:  Details page loads - ID exists in database (real _id)
```

### Details Page
```
❌ Before: Cannot load metadata details (500 error)
✅ After:  Metadata displays correctly with all extracted data
```

## Backward Compatibility

The normalizers now support **both** MongoDB and SQL field names:
- Works with MongoDB `_id` ✓
- Works with SQL `id` ✓
- Works with MongoDB `sourceFileName` ✓
- Works with SQL `fileName` ✓
- Generates unique ID only as last resort ✓

No breaking changes to existing code or data contracts.

## Conclusion

The MongoDB `_id` field is now properly recognized and extracted throughout the entire application lifecycle:
1. Backend returns `_id`
2. Normalizers extract `_id` → `id`
3. hasRealId is correctly calculated
4. UI components enable View buttons
5. Navigation works with real IDs
6. Details page can load metadata successfully
