import { Gift, Cake, Sparkles, Baby, Briefcase, Heart, PartyPopper, Gem, ShoppingBasket, PenLine } from "lucide-react";

// Données et utilitaires de marque partagés par les pages client.

// Images de secours quand une catégorie n'a pas encore d'image enregistrée dans l'admin.
const CATEGORY_IMAGES: Record<string, string> = {
  "cadeaux-personnalises": "/images/categories/cadeaux-personnalises.webp",
  "occasions-speciales": "/images/categories/occasions-speciales.webp",
  "paniers-ravitaillement": "/images/categories/paniers-ravitaillement.webp",
  "la-dote": "/images/categories/la-dote.webp",
  "fete-des-pere": "/images/categories/fete-des-pere.webp",
};

const FALLBACK_IMAGE = "/images/categories/cadeaux-personnalises.webp";

export function getCategoryImage(slug: string) {
  return CATEGORY_IMAGES[slug.toLowerCase()] || FALLBACK_IMAGE;
}

export function getCategoryIcon(slug: string, name: string) {
  const text = `${slug} ${name}`.toLowerCase();
  if (text.includes("personnalis")) return PenLine;
  if (text.includes("panier") || text.includes("ravitaill")) return ShoppingBasket;
  if (text.includes("dot") || text.includes("mariag")) return Gem;
  if (text.includes("anniv")) return Cake;
  if (text.includes("naiss") || text.includes("bébé")) return Baby;
  if (text.includes("entreprise") || text.includes("corporate")) return Briefcase;
  if (text.includes("valentin") || text.includes("amour")) return Heart;
  if (text.includes("fêt") || text.includes("fete") || text.includes("occasion")) return PartyPopper;
  if (text.includes("spécial")) return Sparkles;
  return Gift;
}

export const WHATSAPP_NUMBER = "2290163904000";
export const PHONE_DISPLAY = "+229 01 63 90 40 00";
export const CONTACT_EMAIL = "contact@benincadeau.bj";
export const ADDRESS = "Akpakpa, Carrefour — Cotonou, Bénin";

export const whatsappLink = (message = "Bonjour Bénin Cadeau, je souhaite passer une commande.") =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
