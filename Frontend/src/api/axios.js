import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || 
  (import.meta.env.MODE === "development" 
    ? "http://localhost:3000" 
    : "https://studybuddy-backend-zmy9.onrender.com");

const api = axios.create({
  baseURL: baseURL,
  withCredentials: true,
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
