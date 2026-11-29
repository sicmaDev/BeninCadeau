import type { Metadata } from "next";

// Titre et description de la page (la page elle-même est un composant client).
export const metadata: Metadata = {
  title: "À propos | Bénin Cadeau",
  description: "Bénin Cadeau, une plateforme SICMA & Associés : des cadeaux choisis, emballés et livrés avec soin à Cotonou et partout au Bénin.",
  alternates: { canonical: "/a-propos" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
