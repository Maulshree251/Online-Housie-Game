import React, { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../api/authApi";
import { ApiError, setOnUnauthorizedHandler } from "../api/client";
import {
  clearTokens,
  getCachedUser,
  getTokens,
  saveCachedUser,
  saveTokens,
} from "../storage/tokenStorage";
import { RegisterResult, UserProfile } from "../types/api";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<RegisterResult>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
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
        const [{ accessToken, refreshToken }, cachedUser] = await Promise.all([
          getTokens(),
          getCachedUser(),
        ]);

        if (!accessToken && !refreshToken) {
          return;
        }

        if (cachedUser) {
          setUser(cachedUser);
          setIsLoading(false);
        }

        const profile = await authApi.getMe();
        setUser(profile);
        await saveCachedUser(profile);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          await clearTokens();
          setUser(null);
        }
      } finally {
        setIsLoading(false);
      }
    })();

    return () => setOnUnauthorizedHandler(null);
  }, []);

  const saveSession = async (session: {
    accessToken: string;
    refreshToken: string;
    user: UserProfile;
  }) => {
    await Promise.all([
      saveTokens(session.accessToken, session.refreshToken),
      saveCachedUser(session.user),
    ]);
    setUser(session.user);
  };

  const login = async (email: string, password: string) => {
    const session = await authApi.login({ email, password });
    await saveSession(session);
  };

  const googleLogin = async (idToken: string) => {
    const session = await authApi.googleLogin(idToken);
    await saveSession(session);
  };

  const register = async (name: string, email: string, password: string) => {
    return authApi.register({ name, email, password });
  };

  const logout = async () => {
    const { refreshToken } = await getTokens();
    if (refreshToken) {
      await authApi.logout(refreshToken).catch(() => undefined);
    }
    await clearTokens();
    setUser(null);
  };

  const deleteAccount = async () => {
    await authApi.deleteAccount();
    await clearTokens();
    setUser(null);
  };

  const refreshUser = async () => {
    const profile = await authApi.getMe();
    setUser(profile);
    await saveCachedUser(profile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        googleLogin,
        register,
        logout,
        deleteAccount,
        refreshUser,
      }}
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
