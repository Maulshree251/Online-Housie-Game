import axiosInstance from "./axiosInstance";

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export const authApi = {
  // Register a new user
  register: async (data: RegisterData) => {
    const response = await axiosInstance.post(
      "/auth/register",
      data
    );

    return response.data;
  },

  // Login an existing user
  login: async (data: LoginData) => {
    const response = await axiosInstance.post(
      "/auth/login",
      data
    );

    return response.data;
  },

  // Refresh access token
  refreshToken: async (refreshToken: string) => {
    const response = await axiosInstance.post(
      "/auth/refresh",
      { refreshToken }
    );

    return response.data;
  },

  // Logout user
  logout: async (refreshToken: string) => {
    const response = await axiosInstance.post(
      "/auth/logout",
      { refreshToken }
    );

    return response.data;
  },

  // Get currently logged-in user
  getCurrentUser: async () => {
    const response = await axiosInstance.get("/auth/me");

    return response.data;
  },
};
