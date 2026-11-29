import type { Metadata } from "next";
import { prisma } from "@/utils/db";
import { toClientProducts } from "@/utils/products";
import CataloguePageClient from "@/components/CataloguePageClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalogue de cadeaux | Bénin Cadeau",
  description: "Cadeaux personnalisés, coffrets, fleurs et paniers garnis : tout le catalogue Bénin Cadeau, livré en 24 h à Cotonou et partout au Bénin.",
  alternates: { canonical: "/catalogue" },
};

export default async function Page() {
  const dbCategories = await prisma.category.findMany({
    where: { active: true },
    orderBy: { displayOrder: "asc" },
  });

  const dbProducts = await prisma.product.findMany({
    where: { active: true },
    orderBy: { createdAt: "desc" },
    include: {
      category: {
        select: {
          slug: true,
          name: true,
        },
      },
    },
  });

  const categories = dbCategories.map((cat) => ({
    id: cat.id.toString(),
    name: cat.name,
    slug: cat.slug,
  }));

  const products = await toClientProducts(dbProducts);

  return <CataloguePageClient categories={categories} products={products} />;
}
