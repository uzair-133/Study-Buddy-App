import axios from "axios";
import * as SecureStore from "expo-secure-store";

export const TOKEN_KEY = "stowrack_auth_token";

const rawUrl = process.env.EXPO_PUBLIC_API_URL || "https://study-buddy-app-xi.vercel.app";
const baseURL = rawUrl.trim().replace(/\/+$/, "");

const api = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach saved JWT token to every API request
api.interceptors.request.use(async (config) => {
  try {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (err) {
    console.warn("SecureStore read error:", err.message);
  }
  return config;
});

export default api;
