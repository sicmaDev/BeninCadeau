"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  DEFAULT_FESTIVE_THEME,
  normalizeFestiveTheme,
  type FestiveThemeConfig,
} from "@/utils/festive-theme";

export type { FestiveThemeConfig };

interface FestiveThemeContextValue {
  theme: FestiveThemeConfig;
  isChristmas: boolean;
  loaded: boolean;
}

const FestiveThemeContext = createContext<FestiveThemeContextValue>({
  theme: DEFAULT_FESTIVE_THEME,
  isChristmas: false,
  loaded: false,
});

export function FestiveThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<FestiveThemeConfig>(DEFAULT_FESTIVE_THEME);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    const loadTheme = async () => {
      try {
        const res = await fetch("/api/settings/theme", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active && data?.theme) {
          setTheme(normalizeFestiveTheme(data.theme));
        }
      } catch {
        // Fallback silencieux vers le thème normal
      } finally {
        if (active) setLoaded(true);
      }
    };

    loadTheme();

    const onFocus = () => loadTheme();
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  return (
    <FestiveThemeContext.Provider
      value={{
        theme,
        isChristmas: theme.christmasEnabled,
        loaded,
      }}
    >
      {children}
    </FestiveThemeContext.Provider>
  );
}

export function useFestiveTheme() {
  return useContext(FestiveThemeContext);
}
