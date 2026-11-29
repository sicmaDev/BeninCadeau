import type { Metadata } from "next";

// Titre et description de la page (la page elle-même est un composant client).
export const metadata: Metadata = {
  title: "Mon panier | Bénin Cadeau",
  description: "Les cadeaux que vous avez choisis, prêts à être commandés.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
