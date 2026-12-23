export type FestivalId =
  | "christmas"
  | "new_year"
  | "valentine"
  | "labor_day"
  | "fathers_day"
  | "mothers_day";

export type ParticleStyle =
  | "snow"
  | "confetti_gold"
  | "hearts"
  | "petals_white"
  | "confetti_navy"
  | "petals_pink";

export interface FestivalSchedule {
  enabled: boolean;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

export interface FestiveThemeConfig {
  /** Fête activée manuellement (exclusive : une seule possible à la fois, null = mode automatique / désactivé) */
  manualFestival: FestivalId | null;
  /** Planifications par plage de dates (sans chevauchement) */
  schedules: Record<FestivalId, FestivalSchedule>;
  /** Options visuelles appliquées à la fête active */
  logoDecoration: boolean;
  particles: boolean;
  garland: boolean;
  heroTheme: boolean;
  announcementBanner: boolean;
}

export interface FestivalMeta {
  id: FestivalId;
  name: string;
  shortPeriod: string;
  description: string;
  logoLabel: string;
  particlesLabel: string;
  bannerGreeting: string;
  bannerGradient: string;
  heroBadge: string;
  heroBadgeClass: string;
  heroIllustration: string;
  heroIllustrationAlt: string;
  accentColor: string;
  wireColor: string;
  garlandColors: string[];
  particleStyle: ParticleStyle;
  iconClass: string;
}

export const FESTIVAL_IDS: FestivalId[] = [
  "christmas",
  "new_year",
  "valentine",
  "labor_day",
  "fathers_day",
  "mothers_day",
];

/**
 * Retourne l'année du Nouvel An célébré :
 * en novembre/décembre -> année suivante (ex. déc. 2026 => 2027),
 * de janvier à octobre -> année en cours (ex. janv. 2027 => 2027).
 */
export function getNewYearNumber(now = new Date()): number {
  const month = now.getMonth(); // 0 = janv., 10 = nov., 11 = déc.
  const year = now.getFullYear();
  return month >= 10 ? year + 1 : year;
}

const UPCOMING_NEW_YEAR = getNewYearNumber();

export const FESTIVALS: Record<FestivalId, FestivalMeta> = {
  christmas: {
    id: "christmas",
    name: "Noël",
    shortPeriod: "Décembre",
    description: "Chapeau de Père Noël sur le logo, neige interactive, guirlande lumineuse et sapin de Noël.",
    logoLabel: "Chapeau de Père Noël",
    particlesLabel: "Flocons de neige interactifs",
    bannerGreeting: "Joyeuses fêtes de Noël !",
    bannerGradient: "bg-gradient-to-r from-[#8B1A1A] via-[#1A2B6D] to-[#145A32]",
    heroBadge: "Spécial Noël · Cadeaux livrés partout au Bénin",
    heroBadgeClass: "border-sun/45 bg-[#E0352B]/25 text-white shadow-sm",
    heroIllustration: "/illustrations/hero-christmas.svg",
    heroIllustrationAlt: "Sapin de Noël décoré et coffrets cadeaux Bénin Cadeau",
    accentColor: "#E0352B",
    wireColor: "#145A32",
    garlandColors: ["#E0352B", "#F7BE14", "#22C55E", "#FFF8DC"],
    particleStyle: "snow",
    iconClass: "ti ti-christmas-tree",
  },
  new_year: {
    id: "new_year",
    name: "Nouvel An",
    shortPeriod: "Fin décembre / Janvier",
    description: `Couronne dorée sur le logo, chute dynamique de « ${UPCOMING_NEW_YEAR} » en plusieurs styles, feux d'artifice discrets et coffrets festifs.`,
    logoLabel: "Couronne dorée de fête",
    particlesLabel: `Année ${UPCOMING_NEW_YEAR} multi-styles & feux d'artifice doux`,
    bannerGreeting: `Bonne et heureuse année ${UPCOMING_NEW_YEAR} !`,
    bannerGradient: "bg-gradient-to-r from-[#131B52] via-[#92400E] to-[#1A2B6D]",
    heroBadge: `Spécial Nouvel An ${UPCOMING_NEW_YEAR} · Commencez l'année en beauté`,
    heroBadgeClass: "border-sun/60 bg-sun/20 text-white shadow-sm",
    heroIllustration: "/illustrations/hero-new-year.svg",
    heroIllustrationAlt: `Feux d'artifice dorés et coffrets cadeaux du Nouvel An ${UPCOMING_NEW_YEAR}`,
    accentColor: "#D97706",
    wireColor: "#92400E",
    garlandColors: ["#F7BE14", "#FEF08A", "#FFFFFF", "#F59E0B"],
    particleStyle: "confetti_gold",
    iconClass: "ti ti-confetti",
  },
  valentine: {
    id: "valentine",
    name: "Saint-Valentin",
    shortPeriod: "14 Février",
    description: "Cœur rouge sur le logo, pluie de petits cœurs interactifs, guirlande romantique et coffrets d'amour.",
    logoLabel: "Cœur romantique",
    particlesLabel: "Petits cœurs interactifs",
    bannerGreeting: "Joyeuse Saint-Valentin !",
    bannerGradient: "bg-gradient-to-r from-[#881337] via-[#BE123C] to-[#9F1239]",
    heroBadge: "Spécial Saint-Valentin · Offrez de l'émotion à votre moitié",
    heroBadgeClass: "border-pink-300/50 bg-[#E11D48]/30 text-white shadow-sm",
    heroIllustration: "/illustrations/hero-valentine.svg",
    heroIllustrationAlt: "Coffret romantique, roses et cœurs pour la Saint-Valentin",
    accentColor: "#E11D48",
    wireColor: "#9F1239",
    garlandColors: ["#FB7185", "#E11D48", "#FDE047", "#FFE4E6"],
    particleStyle: "hearts",
    iconClass: "ti ti-heart",
  },
  labor_day: {
    id: "labor_day",
    name: "Fête du Travail",
    shortPeriod: "1er Mai",
    description: "Brin de muguet sur le logo, pétales blancs & dorés interactifs, guirlande émeraude et cadeaux d'entreprise.",
    logoLabel: "Brin de muguet porte-bonheur",
    particlesLabel: "Pétales blancs & dorés",
    bannerGreeting: "Bonne fête du Travail !",
    bannerGradient: "bg-gradient-to-r from-[#14532D] via-[#166534] to-[#1A2B6D]",
    heroBadge: "1er Mai · Célébrez vos équipes et vos proches",
    heroBadgeClass: "border-emerald-300/50 bg-emerald-600/30 text-white shadow-sm",
    heroIllustration: "/illustrations/hero-labor-day.svg",
    heroIllustrationAlt: "Brins de muguet et coffrets cadeaux pour la Fête du Travail",
    accentColor: "#15803D",
    wireColor: "#166534",
    garlandColors: ["#22C55E", "#FFFFFF", "#F7BE14", "#86EFAC"],
    particleStyle: "petals_white",
    iconClass: "ti ti-briefcase",
  },
  fathers_day: {
    id: "fathers_day",
    name: "Fête des Pères",
    shortPeriod: "Juin",
    description: "Nœud papillon élégant sur le logo, confettis bleu roi & or interactifs et coffret chic pour papa.",
    logoLabel: "Nœud papillon élégant",
    particlesLabel: "Confettis bleu roi & or",
    bannerGreeting: "Bonne fête à tous les papas !",
    bannerGradient: "bg-gradient-to-r from-[#0F172A] via-[#1A2B6D] to-[#1E3A8A]",
    heroBadge: "Spécial Fête des Pères · Offrez-lui un cadeau d'exception",
    heroBadgeClass: "border-sky-300/50 bg-sky-500/20 text-white shadow-sm",
    heroIllustration: "/illustrations/hero-fathers-day.svg",
    heroIllustrationAlt: "Coffret cadeau élégant et nœud papillon pour la Fête des Pères",
    accentColor: "#1D4ED8",
    wireColor: "#1E3A8A",
    garlandColors: ["#38BDF8", "#F7BE14", "#FFFFFF", "#60A5FA"],
    particleStyle: "confetti_navy",
    iconClass: "ti ti-tie",
  },
  mothers_day: {
    id: "mothers_day",
    name: "Fête des Mères",
    shortPeriod: "Mai / Juin",
    description: "Fleur délicate sur le logo, pétales roses & dorés interactifs, guirlande florale et bouquet cadeau.",
    logoLabel: "Fleur rose délicate",
    particlesLabel: "Pétales de fleurs roses",
    bannerGreeting: "Bonne fête à toutes les mamans !",
    bannerGradient: "bg-gradient-to-r from-[#831843] via-[#BE185D] to-[#9D174D]",
    heroBadge: "Spécial Fête des Mères · Faites briller son sourire",
    heroBadgeClass: "border-pink-200/55 bg-pink-500/25 text-white shadow-sm",
    heroIllustration: "/illustrations/hero-mothers-day.svg",
    heroIllustrationAlt: "Bouquet fleuri et coffret cadeau pour la Fête des Mères",
    accentColor: "#DB2777",
    wireColor: "#9D174D",
    garlandColors: ["#F472B6", "#FBCFE8", "#F7BE14", "#FFFFFF"],
    particleStyle: "petals_pink",
    iconClass: "ti ti-flower",
  },
};

export const FESTIVE_THEME_SETTING_KEY = "festive_theme";

const EMPTY_SCHEDULES: Record<FestivalId, FestivalSchedule> = {
  christmas: { enabled: false, startDate: "", endDate: "" },
  new_year: { enabled: false, startDate: "", endDate: "" },
  valentine: { enabled: false, startDate: "", endDate: "" },
  labor_day: { enabled: false, startDate: "", endDate: "" },
  fathers_day: { enabled: false, startDate: "", endDate: "" },
  mothers_day: { enabled: false, startDate: "", endDate: "" },
};

export const DEFAULT_FESTIVE_THEME: FestiveThemeConfig = {
  manualFestival: null,
  schedules: {
    christmas: { ...EMPTY_SCHEDULES.christmas },
    new_year: { ...EMPTY_SCHEDULES.new_year },
    valentine: { ...EMPTY_SCHEDULES.valentine },
    labor_day: { ...EMPTY_SCHEDULES.labor_day },
    fathers_day: { ...EMPTY_SCHEDULES.fathers_day },
    mothers_day: { ...EMPTY_SCHEDULES.mothers_day },
  },
  logoDecoration: true,
  particles: true,
  garland: true,
  heroTheme: true,
  announcementBanner: true,
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidFestivalId(value: unknown): value is FestivalId {
  return typeof value === "string" && (FESTIVAL_IDS as string[]).includes(value);
}

function cleanDate(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return DATE_RE.test(trimmed) ? trimmed : "";
}

/**
 * Normalise la configuration (compatible aussi avec l'ancien format christmasEnabled).
 */
export function normalizeFestiveTheme(raw: unknown): FestiveThemeConfig {
  if (!raw || typeof raw !== "object") {
    return structuredClone(DEFAULT_FESTIVE_THEME);
  }
  const obj = raw as Record<string, unknown>;

  // Rétrocompatibilité avec l'ancien format v1 (christmasEnabled, logoHat, snowfall, heroChristmas)
  let manualFestival: FestivalId | null = null;
  if (obj.manualFestival !== undefined) {
    manualFestival = isValidFestivalId(obj.manualFestival) ? obj.manualFestival : null;
  } else if (obj.christmasEnabled === true) {
    manualFestival = "christmas";
  }

  const rawSchedules =
    obj.schedules && typeof obj.schedules === "object"
      ? (obj.schedules as Record<string, unknown>)
      : {};

  const schedules = {} as Record<FestivalId, FestivalSchedule>;
  for (const id of FESTIVAL_IDS) {
    const entry =
      rawSchedules[id] && typeof rawSchedules[id] === "object"
        ? (rawSchedules[id] as Record<string, unknown>)
        : {};
    schedules[id] = {
      enabled: Boolean(entry.enabled),
      startDate: cleanDate(entry.startDate),
      endDate: cleanDate(entry.endDate),
    };
  }

  const logoDecoration =
    obj.logoDecoration !== undefined
      ? Boolean(obj.logoDecoration)
      : obj.logoHat !== undefined
      ? Boolean(obj.logoHat)
      : true;

  const particles =
    obj.particles !== undefined
      ? Boolean(obj.particles)
      : obj.snowfall !== undefined
      ? Boolean(obj.snowfall)
      : true;

  const heroTheme =
    obj.heroTheme !== undefined
      ? Boolean(obj.heroTheme)
      : obj.heroChristmas !== undefined
      ? Boolean(obj.heroChristmas)
      : true;

  return {
    manualFestival,
    schedules,
    logoDecoration,
    particles,
    garland: obj.garland !== undefined ? Boolean(obj.garland) : true,
    heroTheme,
    announcementBanner:
      obj.announcementBanner !== undefined ? Boolean(obj.announcementBanner) : true,
  };
}

/**
 * Valide qu'aucune planification n'est invalide et qu'AUCUNE deux fêtes planifiées
 * ne se chevauchent dans le temps.
 */
export function validateFestiveTheme(config: FestiveThemeConfig): string | null {
  const activeSchedules: { id: FestivalId; start: string; end: string }[] = [];

  for (const id of FESTIVAL_IDS) {
    const s = config.schedules[id];
    if (!s.enabled) continue;
    if (!s.startDate || !s.endDate) {
      return `Veuillez renseigner une date de début et une date de fin pour « ${FESTIVALS[id].name} ».`;
    }
    if (s.startDate > s.endDate) {
      return `Pour « ${FESTIVALS[id].name} », la date de début (${s.startDate}) doit être antérieure ou égale à la date de fin (${s.endDate}).`;
    }
    activeSchedules.push({ id, start: s.startDate, end: s.endDate });
  }

  // Contrôle strict de non-chevauchement entre toutes les paires de fêtes planifiées
  for (let i = 0; i < activeSchedules.length; i++) {
    for (let j = i + 1; j < activeSchedules.length; j++) {
      const a = activeSchedules[i];
      const b = activeSchedules[j];
      if (a.start <= b.end && b.start <= a.end) {
        return `Conflit de dates : « ${FESTIVALS[a.id].name} » (${a.start} au ${a.end}) chevauche « ${FESTIVALS[b.id].name} » (${b.start} au ${b.end}). Deux fêtes ne peuvent pas être actives en même temps.`;
      }
    }
  }

  return null;
}

/**
 * Retourne la date du jour au format YYYY-MM-DD (fuseau Bénin UTC+1).
 */
export function getTodayBeninDate(now = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Porto-Novo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    const y = parts.find((p) => p.type === "year")?.value;
    const m = parts.find((p) => p.type === "month")?.value;
    const d = parts.find((p) => p.type === "day")?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // fallback ISO
  }
  return now.toISOString().slice(0, 10);
}

/**
 * Résout l'unique fête active à un instant donné (0 ou 1 fête maximum).
 * Priorité : 1) activation manuelle exclusive, 2) planification active pour aujourd'hui, 3) aucune.
 */
export function resolveActiveFestival(
  config: FestiveThemeConfig,
  now = new Date()
): { festival: FestivalId | null; source: "manual" | "scheduled" | "none" } {
  if (config.manualFestival) {
    return { festival: config.manualFestival, source: "manual" };
  }

  const today = getTodayBeninDate(now);
  for (const id of FESTIVAL_IDS) {
    const s = config.schedules[id];
    if (s.enabled && s.startDate && s.endDate && today >= s.startDate && today <= s.endDate) {
      return { festival: id, source: "scheduled" };
    }
  }

  return { festival: null, source: "none" };
}
