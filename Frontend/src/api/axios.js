import axios from "axios";

const rawUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:3000" : "");
const baseURL = rawUrl.trim().replace(/\/+$/, "");

if (!baseURL) {
  console.error("VITE_API_URL is not configured for production.");
}

const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 30000,
});

// Send Bearer token fallback for iOS/Safari where cross-site cookies are blocked
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sb_token");
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
