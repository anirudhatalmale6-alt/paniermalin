import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "../api/client";
import { User } from "../types";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        const { user } = await api.auth.getProfile();
        setUser(user);
      }
    } catch {
      await AsyncStorage.removeItem("token");
    } finally {
      setLoading(false);
    }
  }

  async function login(email: string, password: string) {
    const { user, token } = await api.auth.login({ email, password });
    await AsyncStorage.setItem("token", token);
    setUser(user);
  }

  async function register(email: string, password: string, firstName: string, lastName: string) {
    const { user, token } = await api.auth.register({ email, password, firstName, lastName });
    await AsyncStorage.setItem("token", token);
    setUser(user);
  }

  async function logout() {
    await AsyncStorage.removeItem("token");
    setUser(null);
  }

  async function refreshUser() {
    try {
      const { user } = await api.auth.getProfile();
      setUser(user);
    } catch {}
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
