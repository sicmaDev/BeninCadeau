"use client";

import { Container, PageHeader } from "@/components/site";
import FavoritesGrid from "@/components/account/FavoritesGrid";

// Liste d'envies, accessible aussi aux visiteurs non connectés (favoris de ce navigateur).
export default function WishlistPage() {
  return (
    <div>
      <PageHeader
        art="gifts"
        crumbs={[{ label: "Mon compte", page: "account" }, { label: "Mes favoris" }]}
        title="Mes favoris"
        description="Les cadeaux que vous avez mis de côté, pour les retrouver au bon moment."
      />
      <Container className="py-8 md:py-12">
        <FavoritesGrid />
      </Container>
    </div>
  );
}
