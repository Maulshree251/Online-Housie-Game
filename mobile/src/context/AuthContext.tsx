import React, { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../api/authApi";
import { setOnUnauthorizedHandler } from "../api/client";
import { clearTokens, getTokens, saveTokens } from "../storage/tokenStorage";
import { UserProfile } from "../types/api";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setOnUnauthorizedHandler(() => {
      setUser(null);
    });

    (async () => {
      try {
        const { accessToken, refreshToken } = await getTokens();
        if (accessToken || refreshToken) {
          const profile = await authApi.getMe();
          setUser(profile);
        }
      } catch {
        await clearTokens();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    })();

    return () => setOnUnauthorizedHandler(null);
  }, []);

  const login = async (email: string, password: string) => {
    const session = await authApi.login({ email, password });
    await saveTokens(session.accessToken, session.refreshToken);
    setUser(session.user);
  };

  const register = async (name: string, email: string, password: string) => {
    await authApi.register({ name, email, password });
    await login(email, password);
  };

  const logout = async () => {
    const { refreshToken } = await getTokens();
    if (refreshToken) {
      await authApi.logout(refreshToken).catch(() => undefined);
    }
    await clearTokens();
    setUser(null);
  };

  const refreshUser = async () => {
    const profile = await authApi.getMe();
    setUser(profile);
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
