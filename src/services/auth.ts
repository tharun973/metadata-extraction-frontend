import { getRequest, postRequest } from "./api";
import { User } from "@/types";

/**
 * Auth Service
 * Handles authentication-related API calls
 */

export const authService = {
  /**
   * Login user
   */
  async login(email: string, password: string) {
    const response = await postRequest<{ user: User; token: string }>("/auth/login", {
      email,
      password,
    });

    // Store token in localStorage
    if (typeof window !== "undefined" && response.token) {
      localStorage.setItem("authToken", response.token);
    }

    return response;
  },

  /**
   * Register new user
   */
  async register(email: string, name: string, password: string) {
    return postRequest<{ user: User; token: string }>("/auth/register", {
      email,
      name,
      password,
    });
  },

  /**
   * Get current user
   */
  async getCurrentUser() {
    return getRequest<User>("/auth/me");
  },

  /**
   * Logout user
   */
  async logout() {
    // Remove token from localStorage
    if (typeof window !== "undefined") {
      localStorage.removeItem("authToken");
    }

    return postRequest("/auth/logout", {});
  },

  /**
   * Refresh authentication token
   */
  async refreshToken() {
    const response = await postRequest<{ token: string }>("/auth/refresh", {});

    if (typeof window !== "undefined" && response.token) {
      localStorage.setItem("authToken", response.token);
    }

    return response;
  },
};
