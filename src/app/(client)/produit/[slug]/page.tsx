import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/utils/db";
import { toClientProducts } from "@/utils/products";
import { toStringList } from "@/utils/catalogue";
import ProductPageClient, { type PublicReview } from "@/components/ProductPageClient";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://benincadeau.com";
const categoryInclude = { category: { select: { slug: true, name: true } } } as const;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });

  if (!product || !product.active) {
    return { title: "Produit introuvable | Bénin Cadeau" };
  }

  const title = product.metaTitle || `${product.name} | Bénin Cadeau`;
  const description = product.metaDescription || product.description.replace(/\s+/g, " ").slice(0, 160);
  const image = toStringList(product.images)[0];
  return {
    title,
    description,
    alternates: { canonical: `/produit/${product.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      url: `/produit/${product.slug}`,
      ...(image ? { images: [{ url: image, alt: product.name }] } : {}),
    },
  };
}

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;

  const dbProduct = await prisma.product.findUnique({ where: { slug }, include: categoryInclude });
  if (!dbProduct || !dbProduct.active) {
    notFound();
  }

  const [[product], dbReviews, packaging] = await Promise.all([
    toClientProducts([dbProduct]),
    prisma.review.findMany({
      where: { productId: dbProduct.id, status: "APPROUVE" },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { id: true, rating: true, comment: true, photo: true, createdAt: true, user: { select: { name: true } } },
    }),
    prisma.packagingOption.findMany({
      where: { active: true },
      orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      select: { id: true, name: true, description: true, price: true },
    }),
  ]);

  // Produits similaires : même catégorie d'abord, puis mêmes occasions pour compléter
  const related = await prisma.product.findMany({
    where: { categoryId: dbProduct.categoryId, id: { not: dbProduct.id }, active: true },
    take: 4,
    include: categoryInclude,
  });
  if (related.length < 4 && product.occasions.length) {
    const others = await prisma.product.findMany({
      where: { id: { notIn: [dbProduct.id, ...related.map((p) => p.id)] }, active: true },
      include: categoryInclude,
      take: 40,
    });
    for (const p of others) {
      if (related.length >= 4) break;
      if (toStringList(p.occasions).some((o) => product.occasions.includes(o))) related.push(p);
    }
  }
  const relatedProducts = await toClientProducts(related);

  // Prénom + initiale du nom : jamais le nom complet d'un client en public
  const reviews: PublicReview[] = dbReviews.map((r) => {
    const [first, last] = r.user.name.trim().split(/\s+/);
    return {
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      photo: r.photo,
      date: r.createdAt.toISOString(),
      author: last ? `${first} ${last[0]}.` : first,
    };
  });

  // Données structurées pour Google (prix, disponibilité, note)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description.slice(0, 500),
    image: product.images.map((img) => (img.startsWith("http") ? img : `${SITE}${img}`)),
    category: product.categoryName,
    brand: { "@type": "Brand", name: "Bénin Cadeau" },
    offers: {
      "@type": "Offer",
      url: `${SITE}/produit/${product.slug}`,
      priceCurrency: "XOF",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(product.rating
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating.average, reviewCount: product.rating.count } }
      : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ProductPageClient product={product} relatedProducts={relatedProducts} reviews={reviews} packaging={packaging} />
    </>
  );
}
