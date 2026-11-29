import { prisma } from "@/utils/db";
import { toClientProducts } from "@/utils/products";
import HomePageClient, { type Testimonial } from "@/components/HomePageClient";
import { toStringList } from "@/utils/catalogue";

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

  const products = await toClientProducts(dbProducts);

  // Témoignages : derniers avis validés de 4 ou 5 étoiles (prénom + initiale seulement)
  const reviews = await prisma.review.findMany({
    where: { status: "APPROUVE", rating: { gte: 4 } },
    orderBy: { createdAt: "desc" },
    take: 6,
    select: {
      id: true,
      rating: true,
      comment: true,
      user: { select: { name: true } },
      product: { select: { name: true, slug: true, images: true } },
    },
  });
  const testimonials: Testimonial[] = reviews.map((r) => {
    const [first, last] = r.user.name.trim().split(/\s+/);
    return {
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      author: last ? `${first} ${last[0]}.` : first,
      productName: r.product.name,
      productSlug: r.product.slug,
      productImage: toStringList(r.product.images)[0],
    };
  });

  return <HomePageClient categories={categories} products={products} totalProducts={totalProducts} testimonials={testimonials} />;
}
