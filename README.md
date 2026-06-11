# Metadata Extraction Platform - Frontend

A production-ready Next.js 15 frontend built with TypeScript, Tailwind CSS, and shadcn/ui components.

## 🚀 Features

- **Next.js 15 App Router** - Modern React framework with file-based routing
- **TypeScript** - Type-safe development with full IDE support
- **Tailwind CSS** - Utility-first CSS framework for responsive design
- **Clean Architecture** - Well-organized folder structure for scalability
- **API Service Layer** - Axios-based API client with interceptors
- **Form Handling** - React Hook Form with Zod validation
- **Responsive Design** - Mobile-first approach with shadcn/ui components
- **Environment Configuration** - Flexible environment setup for different deployments

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages and layouts
│   ├── layout.tsx         # Root layout with MainLayout wrapper
│   └── page.tsx           # Home page
├── components/
│   ├── layout/            # Layout components (Sidebar, Header, MainLayout)
│   ├── ui/                # Reusable UI components (Button, Input, Modal, etc.)
│   ├── forms/             # Form-related components
│   └── common/            # Common components used across the app
├── services/
│   └── api.ts             # Axios configuration and API methods
├── hooks/                 # Custom React hooks
├── lib/
│   ├── utils/             # Utility functions (cn, format, etc.)
│   └── validation/        # Zod schemas and validation logic
├── types/
│   └── index.ts           # TypeScript type definitions
├── constants/
│   └── index.ts           # Application constants and configurations
├── styles/
│   └── globals.css        # Global styles and Tailwind imports
└── public/                # Static assets
```

## 🛠️ Technology Stack

| Technology | Purpose | Version |
|-----------|---------|---------|
| Next.js | React framework | 15.0.0 |
| React | UI library | 19.0.0 |
| TypeScript | Type safety | 5.2.0 |
| Tailwind CSS | Styling | 3.3.0 |
| Axios | HTTP client | 1.6.0 |
| React Hook Form | Form management | 7.48.0 |
| Zod | Schema validation | 3.22.0 |
| Lucide React | Icons | 0.294.0 |

## 📦 Installation

### Prerequisites
- Node.js 18.0 or higher
- npm or yarn package manager

### Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and configure:
   - `NEXT_PUBLIC_API_BASE_URL` - Backend API URL
   - `NEXT_PUBLIC_API_TIMEOUT` - API timeout in milliseconds
   - `NEXT_PUBLIC_ENABLE_DEBUG_MODE` - Enable debug logging

3. **Run development server:**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🚀 Development Workflow

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint checks
- `npm run type-check` - Run TypeScript type checking
- `npm run format` - Format code with Prettier

### Code Style

The project uses:
- **ESLint** for linting
- **Prettier** for code formatting
- **TypeScript** for type safety

Run format before committing:
```bash
npm run format
```

## 🔧 Configuration Files

### next.config.js
- React strict mode enabled
- SWC minification
- Image optimization for remote patterns
- Console cleanup in production

### tailwind.config.ts
- Extended color palette
- Custom animations (fadeIn, slideIn)
- Tailwind Forms plugin integration

### tsconfig.json
- Strict type checking
- Path aliases (`@/*` for src folder)
- ES2020 target

## 🔌 API Integration

The project includes a fully configured Axios instance with:

### Request Interceptor
- Automatically adds authentication tokens
- Sets required headers

### Response Interceptor
- Handles 401 unauthorized errors
- Logs errors in development mode
- Standardizes error responses

### Available Methods
```typescript
import { getRequest, postRequest, putRequest, patchRequest, deleteRequest } from '@/services/api';

// GET request
const data = await getRequest<DataType>('/endpoint');

// POST request
const result = await postRequest<ResultType>('/endpoint', { data });

// Other HTTP methods available (PUT, PATCH, DELETE)
```

## 📋 Component Structure

### Layout Components
- **Sidebar** - Navigation menu with responsive mobile support
- **Header** - Top navigation bar with user profile dropdown
- **MainLayout** - Wrapper combining Sidebar and Header

### Using MainLayout

The root layout automatically wraps all pages with `MainLayout`:

```typescript
// pages are automatically wrapped
export default function Page() {
  return <div>Your content here</div>;
}
```

## 🎨 Styling Guide

### Tailwind Classes
Use Tailwind utility classes for all styling:
```tsx
<div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
  Content
</div>
```

### Custom Utilities
Use the `cn()` utility for conditional classes:
```typescript
import { cn } from '@/lib/utils/cn';

<div className={cn('base-class', isActive && 'active-class')}>
  Content
</div>
```

## 🔐 Type Safety

All API responses are typed using TypeScript:

```typescript
import { ApiResponse, Metadata } from '@/types';

interface MetadataResponse extends ApiResponse<Metadata[]> {}

const response = await getRequest<Metadata[]>('/metadata');
```

## 📚 Adding New Features

### 1. Create a New Page

```bash
# Create folder under src/app
mkdir src/app/new-feature

# Create page file
touch src/app/new-feature/page.tsx
```

### 2. Create a New Component

```bash
# Create in appropriate folder
touch src/components/ui/NewComponent.tsx
```

### 3. Create a New Service

```typescript
// src/services/newService.ts
import { getRequest, postRequest } from './api';

export async function fetchData() {
  return getRequest('/endpoint');
}
```

## 🧪 Testing (Future)

Testing infrastructure can be added with:
- Jest for unit testing
- React Testing Library for component testing
- Playwright for E2E testing

## 📝 Environment Variables

```env
# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
NEXT_PUBLIC_API_TIMEOUT=30000

# Application Configuration
NEXT_PUBLIC_APP_NAME=Metadata Extraction Platform
NEXT_PUBLIC_APP_VERSION=1.0.0

# Feature Flags
NEXT_PUBLIC_ENABLE_ANALYTICS=false
NEXT_PUBLIC_ENABLE_DEBUG_MODE=false
```

## 🔗 Useful Links

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Axios Documentation](https://axios-http.com)
- [React Hook Form Documentation](https://react-hook-form.com)
- [Zod Documentation](https://zod.dev)

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Follow the code style guidelines
2. Run `npm run format` before committing
3. Ensure TypeScript types are correct
4. Test responsive design on mobile and desktop

---

**Version**: 1.0.0  
**Last Updated**: 2024
