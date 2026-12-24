import { apiRequest } from "./client";
import { AuthSession, UserProfile } from "../types/api";

export const authApi = {
  register: (input: { name: string; email: string; password: string }) =>
    apiRequest<UserProfile>("/api/auth/register", {
      method: "POST",
      body: input,
      auth: false,
    }),

  login: (input: { email: string; password: string }) =>
    apiRequest<AuthSession>("/api/auth/login", {
      method: "POST",
      body: input,
      auth: false,
    }),

  logout: (refreshToken: string) =>
    apiRequest<{ message: string }>("/api/auth/logout", {
      method: "POST",
      body: { refreshToken },
      auth: false,
    }),

  getMe: () => apiRequest<UserProfile>("/api/users/me"),

  updateMe: (input: { name: string }) =>
    apiRequest<UserProfile>("/api/users/me", {
      method: "PATCH",
      body: input,
    }),

  verifyPassword: async (email: string, password: string): Promise<void> => {
    await apiRequest<AuthSession>("/api/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    });
  },

  changePassword: (input: { currentPassword: string; newPassword: string }) =>
    apiRequest<{ message: string }>("/api/auth/change-password", {
      method: "POST",
      body: input,
    }),

  forgotPassword: (email: string) =>
    apiRequest<{ resetToken: string; expiresAt: string }>(
      "/api/auth/forgot-password",
      {
        method: "POST",
        body: { email },
        auth: false,
      }
    ),

  resetPassword: (input: { resetToken: string; newPassword: string }) =>
    apiRequest<{ message: string }>("/api/auth/reset-password", {
      method: "POST",
      body: input,
      auth: false,
    }),
};
