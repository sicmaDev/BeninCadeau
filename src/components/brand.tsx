import { Gift, Cake, Sparkles, Baby, Briefcase, Heart, PartyPopper, Gem, ShoppingBasket, PenLine } from "lucide-react";

// Données et utilitaires de marque partagés par les pages client.

const CATEGORY_IMAGES: Record<string, string> = {
  "cadeaux-personnalises": "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=900&auto=format&fit=crop&q=80",
  "occasions-speciales": "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=900&auto=format&fit=crop&q=80",
  "paniers-ravitaillement": "https://images.unsplash.com/photo-1542838132-92c53300491e?w=900&auto=format&fit=crop&q=80",
  "la-dote": "https://images.unsplash.com/photo-1519741497674-611481863552?w=900&auto=format&fit=crop&q=80",
  "fete-des-pere": "https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=900&auto=format&fit=crop&q=80",
  anniversaire: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=900&auto=format&fit=crop&q=80",
  mariage: "https://images.unsplash.com/photo-1519741497674-611481863552?w=900&auto=format&fit=crop&q=80",
  naissance: "https://images.unsplash.com/photo-1519689680058-324335c77eba?w=900&auto=format&fit=crop&q=80",
  entreprise: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900&auto=format&fit=crop&q=80",
  "saint-valentin": "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=900&auto=format&fit=crop&q=80",
};

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1512909006721-3d6018887383?w=900&auto=format&fit=crop&q=80";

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
