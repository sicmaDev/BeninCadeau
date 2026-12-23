"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_FESTIVE_THEME,
  FESTIVALS,
  normalizeFestiveTheme,
  resolveActiveFestival,
  type FestivalId,
  type FestivalMeta,
  type FestiveThemeConfig,
} from "@/utils/festive-theme";

export type { FestivalId, FestivalMeta, FestiveThemeConfig };

interface FestiveThemeContextValue {
  theme: FestiveThemeConfig;
  activeFestival: FestivalId | null;
  festivalMeta: FestivalMeta | null;
  source: "manual" | "scheduled" | "none";
  loaded: boolean;
}

const FestiveThemeContext = createContext<FestiveThemeContextValue>({
  theme: DEFAULT_FESTIVE_THEME,
  activeFestival: null,
  festivalMeta: null,
  source: "none",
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
        // Fallback silencieux vers la boutique normale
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

  const value = useMemo<FestiveThemeContextValue>(() => {
    const { festival, source } = resolveActiveFestival(theme);
    return {
      theme,
      activeFestival: festival,
      festivalMeta: festival ? FESTIVALS[festival] : null,
      source,
      loaded,
    };
  }, [theme, loaded]);

  return (
    <FestiveThemeContext.Provider value={value}>
      {children}
    </FestiveThemeContext.Provider>
  );
}

export function useFestiveTheme() {
  return useContext(FestiveThemeContext);
}
