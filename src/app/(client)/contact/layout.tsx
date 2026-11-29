import type { Metadata } from "next";

// Titre et description de la page (la page elle-même est un composant client).
export const metadata: Metadata = {
  title: "Contact | Bénin Cadeau",
  description: "Une question sur une commande ou un cadeau ? Écrivez-nous ou appelez l'équipe Bénin Cadeau à Cotonou.",
  alternates: { canonical: "/contact" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
