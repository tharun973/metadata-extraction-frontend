// Application constants

export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME || "Metadata Extraction Platform",
  version: process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0",
  description: "Extract and manage metadata from files efficiently",
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    REGISTER: "/auth/register",
    REFRESH: "/auth/refresh",
  },
  METADATA: {
    LIST: "/metadata",
    GET: "/metadata/:id",
    CREATE: "/metadata",
    UPDATE: "/metadata/:id",
    DELETE: "/metadata/:id",
    EXTRACT: "/metadata/extract",
  },
  USERS: {
    LIST: "/users",
    GET: "/users/:id",
    UPDATE: "/users/:id",
    DELETE: "/users/:id",
  },
};

export const NAVIGATION_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/",
    icon: "LayoutDashboard",
  },
  {
    id: "extraction",
    label: "Extraction",
    href: "/extraction",
    icon: "FileText",
  },
  {
    id: "metadata",
    label: "Metadata",
    href: "/metadata",
    icon: "Database",
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    icon: "Settings",
  },
];

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

export const TOAST_DURATION = 5000;
export const DEBOUNCE_DELAY = 300;
export const PAGINATION_LIMIT = 10;
