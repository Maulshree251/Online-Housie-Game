import React, { createContext, useContext, useEffect, useState } from "react";
import { getThemeMode, setThemeMode } from "../storage/tokenStorage";
import { darkColors, dayColors, ThemeColors, ThemeMode } from "../theme/colors";

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemeColors;
  setMode: (mode: ThemeMode) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("day");

  useEffect(() => {
    void getThemeMode().then(setModeState);
  }, []);

  const setMode = async (nextMode: ThemeMode) => {
    setModeState(nextMode);
    await setThemeMode(nextMode);
  };

  const colors = mode === "dark" ? darkColors : dayColors;

  return (
    <ThemeContext.Provider value={{ mode, colors, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}
