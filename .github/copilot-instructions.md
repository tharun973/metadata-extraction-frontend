# Project: Metadata Extraction Platform Frontend

## Overview
Production-ready Next.js 15 frontend with clean architecture, TypeScript, Tailwind CSS, and shadcn/ui.

## Completed Setup
- ✅ Project structure created with organized folders
- ✅ Configuration files (TypeScript, Next.js, Tailwind, PostCSS, ESLint, Prettier)
- ✅ Environment configuration (.env.local, .env.example)
- ✅ Global styles with Tailwind CSS
- ✅ Axios API service layer with interceptors
- ✅ TypeScript types and interfaces
- ✅ Application constants
- ✅ Utility functions and helpers
- ✅ Custom React hooks (useApi, useFormState, useLocalStorage)
- ✅ Validation schemas using Zod
- ✅ Layout components (Sidebar, Header, MainLayout)
- ✅ Root layout and home page
- ✅ Service modules (authService, metadataService)

## Project Structure
```
src/
├── app/                   # Next.js App Router
├── components/
│   ├── layout/           # Navigation & layout
│   ├── ui/               # Reusable UI components
│   ├── forms/            # Form components
│   └── common/           # Common components
├── services/             # API services
├── hooks/                # Custom hooks
├── lib/
│   ├── utils/            # Utilities
│   └── validation/       # Zod schemas
├── types/                # TypeScript definitions
├── constants/            # App constants
└── styles/               # Global styles
```

## Key Features
- Clean Architecture with separation of concerns
- Type-safe development with TypeScript
- Responsive design with Tailwind CSS
- Axios client with request/response interceptors
- React Hook Form integration ready
- Zod schema validation
- Custom hooks for common patterns
- Environment-based configuration

## Next Steps
1. Install dependencies: `npm install`
2. Run development server: `npm run dev`
3. Create feature pages under `src/app/`
4. Add shadcn/ui components as needed
5. Develop forms using React Hook Form + Zod

## Important Notes
- All configuration is production-ready
- Environment variables configured for API communication
- API base URL: http://localhost:3001/api (configurable via .env.local)
