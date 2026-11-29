import type { Metadata } from "next";

// Titre et description de la page (la page elle-même est un composant client).
export const metadata: Metadata = {
  title: "Mon compte | Bénin Cadeau",
  description: "Gérez votre profil, vos adresses de livraison et vos commandes Bénin Cadeau.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
