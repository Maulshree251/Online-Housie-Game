export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "https://online-housie-game.onrender.com";

export const REQUEST_TIMEOUT_MS = 40000;
