export interface FestiveThemeConfig {
  christmasEnabled: boolean;
  logoHat: boolean;
  snowfall: boolean;
  garland: boolean;
  heroChristmas: boolean;
  announcementBanner: boolean;
}

export const FESTIVE_THEME_SETTING_KEY = "festive_theme";

export const DEFAULT_FESTIVE_THEME: FestiveThemeConfig = {
  christmasEnabled: false,
  logoHat: true,
  snowfall: true,
  garland: true,
  heroChristmas: true,
  announcementBanner: true,
};

export function normalizeFestiveTheme(raw: unknown): FestiveThemeConfig {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_FESTIVE_THEME };
  const obj = raw as Record<string, unknown>;
  return {
    christmasEnabled: Boolean(obj.christmasEnabled),
    logoHat: obj.logoHat !== undefined ? Boolean(obj.logoHat) : true,
    snowfall: obj.snowfall !== undefined ? Boolean(obj.snowfall) : true,
    garland: obj.garland !== undefined ? Boolean(obj.garland) : true,
    heroChristmas: obj.heroChristmas !== undefined ? Boolean(obj.heroChristmas) : true,
    announcementBanner: obj.announcementBanner !== undefined ? Boolean(obj.announcementBanner) : true,
  };
}
