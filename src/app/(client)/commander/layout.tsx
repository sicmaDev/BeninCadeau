import type { Metadata } from "next";

// Titre et description de la page (la page elle-même est un composant client).
export const metadata: Metadata = {
  title: "Finaliser ma commande | Bénin Cadeau",
  description: "Adresse de livraison et paiement sécurisé par Mobile Money ou carte bancaire.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
