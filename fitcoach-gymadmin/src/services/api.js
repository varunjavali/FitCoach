import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

// Request interceptor - add auth token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle common error states
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes("/login");
    const isAlreadyOnLogin = window.location.pathname === "/login";

    // Network error (offline)
    if (!error.response) {
      error.isNetworkError = true;
      error.userMessage = "No internet connection. Please check your connection and try again.";
      return Promise.reject(error);
    }

    // Timeout
    if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
      error.isTimeout = true;
      error.userMessage = "Request timed out. Your connection seems slow. Please try again.";
      return Promise.reject(error);
    }

    const status = error.response?.status;

    // Handle specific HTTP status codes
    switch (status) {
      case 401:
        if (!isLoginRequest && !isAlreadyOnLogin) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          // Dispatch custom event for session expired
          window.dispatchEvent(new CustomEvent("session-expired"));
        }
        error.userMessage = "Your session has expired. Please log in again.";
        break;

      case 403:
        error.userMessage = "You don't have permission to access this resource.";
        error.isPermissionDenied = true;
        break;

      case 404:
        error.userMessage = "The requested resource was not found.";
        error.isNotFound = true;
        break;

      case 422:
        error.userMessage = "Validation failed. Please check your input.";
        error.isValidationError = true;
        error.validationErrors = error.response?.data?.errors || {};
        break;

      case 429:
        error.userMessage = "Too many requests. Please wait a moment and try again.";
        error.isRateLimited = true;
        break;

      case 500:
        error.userMessage = "Server error. Please try again later or contact support.";
        error.isServerError = true;
        break;

      default:
        error.userMessage = error.response?.data?.message || "An unexpected error occurred.";
    }

    return Promise.reject(error);
  }
);

// Retry configuration for safe requests (GET, HEAD, OPTIONS)
const SAFE_METHODS = ["get", "head", "options"];
const DEFAULT_RETRY_CONFIG = {
  retries: 3,
  retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000), // Exponential backoff: 2s, 4s, 8s
  retryCondition: (error) => {
    // Only retry on network errors, timeouts, or 5xx errors
    return error.isNetworkError || error.isTimeout || (error.response?.status >= 500 && error.response?.status < 600);
  },
};

// Enhanced request method with automatic retry
API.requestWithRetry = async function (config, retryConfig = DEFAULT_RETRY_CONFIG) {
  const { retries, retryDelay, retryCondition } = retryConfig;
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await this.request(config);
      return response;
    } catch (error) {
      lastError = error;

      // Don't retry if we've exhausted attempts or condition not met
      if (attempt === retries || !retryCondition(error)) {
        throw error;
      }

      // Wait before retry
      await new Promise((resolve) => setTimeout(resolve, retryDelay(attempt)));
    }
  }

  throw lastError;
};

// Convenience methods with retry for safe operations
const safeMethods = ["get", "delete"]; // DELETE can be idempotent
safeMethods.forEach((method) => {
  API[`${method}WithRetry`] = (url, config = {}) =>
    API.requestWithRetry({ ...config, method, url });
});

API.postWithRetry = (url, data, config = {}) =>
  API.requestWithRetry({ ...config, method: "post", url, data }, {
    ...DEFAULT_RETRY_CONFIG,
    retryCondition: (error) => error.isNetworkError || error.isTimeout, // Only retry network/timeout for POST
  });

API.putWithRetry = (url, data, config = {}) =>
  API.requestWithRetry({ ...config, method: "put", url, data }, {
    ...DEFAULT_RETRY_CONFIG,
    retryCondition: (error) => error.isNetworkError || error.isTimeout, // Only retry network/timeout for PUT
  });

API.patchWithRetry = (url, data, config = {}) =>
  API.requestWithRetry({ ...config, method: "patch", url, data }, {
    ...DEFAULT_RETRY_CONFIG,
    retryCondition: (error) => error.isNetworkError || error.isTimeout, // Only retry network/timeout for PATCH
  });

export default API;