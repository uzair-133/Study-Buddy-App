import React, { createContext, useContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import api, { TOKEN_KEY } from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (!token) {
        setUser(null);
        return;
      }
      const res = await api.get("/api/auth/me");
      setUser(res.data?.user || null);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const login = async (email, password) => {
    const res = await api.post("/api/auth/login", { email, password });
    const { token, user: loggedInUser } = res.data;
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
    setUser(loggedInUser);
    return res.data;
  };

  const signup = async ({ name, email, password, role }) => {
    const res = await api.post("/api/auth/signup", { name, email, password, role });
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (_) {
      // Clear local session even if network is offline
    }
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, signup, logout, refreshUser: fetchMe }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
