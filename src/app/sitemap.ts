import type { MetadataRoute } from 'next';
import { prisma } from '../utils/db';
import { OCCASIONS, toStringList } from '../utils/catalogue';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://benincadeau.com';

  const staticPages: MetadataRoute.Sitemap = [
    '',
    '/catalogue',
    '/a-propos',
    '/contact',
    '/politique-de-confidentialite',
    '/conditions-generales',
    '/occasions',
    '/entreprises',
    '/faq',
    '/blog',
    '/suivi-commande',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  try {
    const [products, categories] = await Promise.all([
      prisma.product.findMany({
        where: { active: true },
        select: { slug: true, updatedAt: true, occasions: true },
      }),
      prisma.category.findMany({
        where: { active: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const productUrls: MetadataRoute.Sitemap = products.map((product) => ({
      url: `${baseUrl}/produit/${product.slug}`,
      lastModified: product.updatedAt,
    }));

    const categoryUrls: MetadataRoute.Sitemap = categories.map((category) => ({
      url: `${baseUrl}/catalogue?category=${category.slug}`,
      lastModified: category.updatedAt,
    }));

    // Pages occasion qui contiennent au moins un produit
    const occasionUrls: MetadataRoute.Sitemap = OCCASIONS.filter((o) =>
      products.some((p) => toStringList(p.occasions).includes(o.slug))
    ).map((o) => ({ url: `${baseUrl}/occasions/${o.slug}`, lastModified: new Date() }));

    const posts = await prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
    const blogUrls: MetadataRoute.Sitemap = posts.map((p) => ({ url: `${baseUrl}/blog/${p.slug}`, lastModified: p.updatedAt }));

    return [...staticPages, ...categoryUrls, ...occasionUrls, ...productUrls, ...blogUrls];
  } catch (error) {
    console.error('Impossible de charger les URLs dynamiques du sitemap:', error);
    return staticPages;
  }
}
