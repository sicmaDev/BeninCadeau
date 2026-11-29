import type { Metadata } from "next";

// Titre et description de la page (la page elle-même est un composant client).
export const metadata: Metadata = {
  title: "Politique de confidentialité | Bénin Cadeau",
  description: "Comment Bénin Cadeau collecte, utilise et protège vos données personnelles.",
  alternates: { canonical: "/politique-de-confidentialite" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
