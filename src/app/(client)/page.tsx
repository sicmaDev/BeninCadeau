import { prisma } from "@/utils/db";
import { mapDbProductToClientProduct } from "@/utils/mapping";
import HomePageClient from "@/components/HomePageClient";

export const dynamic = "force-dynamic";

export default async function Page() {
  const dbCategories = await prisma.category.findMany({
    where: { active: true },
    orderBy: { displayOrder: "asc" },
    include: { _count: { select: { products: { where: { active: true } } } } },
  });

  // Les 8 produits les plus vendus (puis les plus récents) pour la page d'accueil
  const dbProducts = await prisma.product.findMany({
    where: { active: true },
    take: 8,
    orderBy: [
      { orderItems: { _count: "desc" } },
      { createdAt: "desc" },
    ],
    include: {
      category: {
        select: {
          slug: true,
          name: true,
        },
      },
    },
  });

  const totalProducts = await prisma.product.count({ where: { active: true } });

  const categories = dbCategories.map((cat) => ({
    id: cat.id.toString(),
    name: cat.name,
    slug: cat.slug,
    image: cat.image,
    count: cat._count.products,
  }));

  const products = dbProducts.map((p) => mapDbProductToClientProduct(p));

  return <HomePageClient categories={categories} products={products} totalProducts={totalProducts} />;
}
