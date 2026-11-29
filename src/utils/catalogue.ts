// Référentiels partagés par l'admin (formulaire produit) et le site (filtres, pages occasions).
// Les produits stockent les slugs ; les libellés s'affichent à partir d'ici.

export const OCCASIONS = [
  { slug: "anniversaire", label: "Anniversaire" },
  { slug: "mariage", label: "Mariage" },
  { slug: "saint-valentin", label: "Saint-Valentin" },
  { slug: "naissance", label: "Naissance" },
  { slug: "fete-des-meres", label: "Fête des mères" },
  { slug: "fete-des-peres", label: "Fête des pères" },
  { slug: "noel", label: "Noël et fin d'année" },
  { slug: "remerciement", label: "Remerciement" },
  { slug: "entreprise", label: "Entreprise" },
] as const;

export const RECIPIENTS = [
  { slug: "femme", label: "Pour elle" },
  { slug: "homme", label: "Pour lui" },
  { slug: "couple", label: "Couple" },
  { slug: "enfant", label: "Enfant" },
  { slug: "bebe", label: "Bébé" },
  { slug: "ado", label: "Ado" },
  { slug: "senior", label: "Senior" },
  { slug: "collegue", label: "Collègue" },
] as const;

// Textes des pages « occasion » (/occasions/…), pensés pour les visiteurs et pour Google.
export const OCCASION_TEXTS: Record<string, { title: string; intro: string }> = {
  anniversaire: { title: "Cadeaux d'anniversaire", intro: "Box gourmandes, objets gravés à son prénom ou bouquet qui ne fane pas : des idées pour souhaiter un joyeux anniversaire, livrées en 24 h à Cotonou." },
  mariage: { title: "Cadeaux de mariage", intro: "Cadres photo gravés, coffrets pour le couple et souvenirs personnalisés pour célébrer les jeunes mariés et leur grand jour." },
  "saint-valentin": { title: "Cadeaux de Saint-Valentin", intro: "Roses éternelles, bijoux gravés et attentions romantiques pour dire je t'aime, avec un message écrit à la main." },
  naissance: { title: "Cadeaux de naissance", intro: "Peluches, cadres souvenirs et douceurs pour accueillir bébé et féliciter les jeunes parents." },
  "fete-des-meres": { title: "Cadeaux pour la fête des mères", intro: "Fleurs, parfums et objets personnalisés pour remercier maman comme elle le mérite." },
  "fete-des-peres": { title: "Cadeaux pour la fête des pères", intro: "Ceintures gravées, coffrets et accessoires choisis pour faire plaisir à papa." },
  noel: { title: "Cadeaux de Noël et de fin d'année", intro: "Paniers garnis, coffrets et cadeaux à partager pour les fêtes, en famille comme au bureau." },
  remerciement: { title: "Cadeaux pour dire merci", intro: "Une petite attention pour remercier un proche, un collègue ou un partenaire, livrée avec votre message." },
  entreprise: { title: "Cadeaux d'entreprise", intro: "Coffrets pour vos clients et vos équipes, personnalisés à vos couleurs et livrés à chaque destinataire." },
};

export type OccasionSlug = (typeof OCCASIONS)[number]["slug"];
export type RecipientSlug = (typeof RECIPIENTS)[number]["slug"];

const OCCASION_SLUGS = new Set<string>(OCCASIONS.map((o) => o.slug));
const RECIPIENT_SLUGS = new Set<string>(RECIPIENTS.map((r) => r.slug));

// Lit un champ JSON « liste de textes » de la base, quel que soit son format stocké.
export function toStringList(value: unknown, max = 30): string[] {
  let list: unknown = value;
  if (typeof value === "string") {
    try {
      list = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];
  return list
    .filter((v): v is string => typeof v === "string")
    .map((v) => v.trim())
    .filter(Boolean)
    .slice(0, max);
}

// Nettoie une saisie admin : on ne garde que les slugs connus, sans doublon.
export const cleanOccasions = (value: unknown) => [...new Set(toStringList(value).filter((s) => OCCASION_SLUGS.has(s)))];
export const cleanRecipients = (value: unknown) => [...new Set(toStringList(value).filter((s) => RECIPIENT_SLUGS.has(s)))];
export const cleanColors = (value: unknown) => [...new Set(toStringList(value, 12).map((c) => c.slice(0, 30)))];

export const occasionLabel = (slug: string) => OCCASIONS.find((o) => o.slug === slug)?.label ?? slug;
export const recipientLabel = (slug: string) => RECIPIENTS.find((r) => r.slug === slug)?.label ?? slug;

// Chemin d'image accepté pour une photo envoyée par un client ou un admin.
export const UPLOAD_PATH = /^\/uploads\/(?!\.)[\w-]+\.(webp|jpe?g|png)$/;

// Champ « contenu » des articles : paragraphes séparés par une ligne vide, « ## » pour un intertitre.
export type ArticleBlock = { type: "h2" | "p"; text: string };
export function parseArticle(content: string): ArticleBlock[] {
  return content
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) =>
      block.startsWith("## ") ? { type: "h2" as const, text: block.slice(3).trim() } : { type: "p" as const, text: block }
    );
}

export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
