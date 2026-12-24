export type ThemeMode = "day" | "dark";

export interface ThemeColors {
  bg: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  primary: string;
  primarySoft: string;
  electric: string;
  electricSoft: string;
  lavender: string;
  lavenderSoft: string;
  emerald: string;
  emeraldSoft: string;
  danger: string;
  dangerSoft: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  inkOnPrimary: string;
}

export const dayColors: ThemeColors = {
  bg: "#FFF9F7",
  surface: "#FFFFFF",
  surfaceElevated: "#F6F0FF",
  surfaceMuted: "#F1E8FF",
  border: "rgba(124, 92, 173, 0.16)",
  borderStrong: "rgba(255, 107, 139, 0.45)",
  primary: "#FF6B8B",
  primarySoft: "rgba(255, 107, 139, 0.15)",
  electric: "#FF2E93",
  electricSoft: "rgba(255, 46, 147, 0.14)",
  lavender: "#9B72FF",
  lavenderSoft: "rgba(155, 114, 255, 0.14)",
  emerald: "#10B981",
  emeraldSoft: "rgba(16, 185, 129, 0.14)",
  danger: "#E11D48",
  dangerSoft: "rgba(225, 29, 72, 0.12)",
  text: "#221636",
  textSecondary: "#61537A",
  textMuted: "#9588AD",
  inkOnPrimary: "#FFFFFF",
};

export const darkColors: ThemeColors = {
  bg: "#130F21",
  surface: "#1D1733",
  surfaceElevated: "#271F43",
  surfaceMuted: "#2E254F",
  border: "rgba(196, 181, 253, 0.14)",
  borderStrong: "rgba(255, 122, 150, 0.45)",
  primary: "#FF7A96",
  primarySoft: "rgba(255, 122, 150, 0.18)",
  electric: "#FF3B9A",
  electricSoft: "rgba(255, 59, 154, 0.18)",
  lavender: "#C4B5FD",
  lavenderSoft: "rgba(196, 181, 253, 0.16)",
  emerald: "#34D399",
  emeraldSoft: "rgba(52, 211, 153, 0.16)",
  danger: "#FB7185",
  dangerSoft: "rgba(251, 113, 133, 0.16)",
  text: "#FAF7FF",
  textSecondary: "#C5B9DF",
  textMuted: "#8E80AE",
  inkOnPrimary: "#130F21",
};
