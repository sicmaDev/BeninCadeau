import type { Metadata } from "next";

// Titre et description de la page (la page elle-même est un composant client).
export const metadata: Metadata = {
  title: "Conditions générales | Bénin Cadeau",
  description: "Conditions générales de vente et d'utilisation du site Bénin Cadeau.",
  alternates: { canonical: "/conditions-generales" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
