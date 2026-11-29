import type { MetadataRoute } from 'next';

// Les pages personnelles et techniques ne sont pas indexées.
export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://benincadeau.com';
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/compte', '/commander', '/panier', '/confirmation/', '/connexion'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
