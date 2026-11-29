import { prisma } from './db';
import { mapDbProductToClientProduct } from './mapping';

type DbProductWithCategory = Parameters<typeof mapDbProductToClientProduct>[0] & { id: number };

// Notes moyennes des avis approuvés, par produit.
export async function getRatings(productIds: number[]) {
  const map = new Map<number, { average: number; count: number }>();
  if (!productIds.length) return map;
  const rows = await prisma.review.groupBy({
    by: ['productId'],
    where: { productId: { in: productIds }, status: 'APPROUVE' },
    _avg: { rating: true },
    _count: { _all: true },
  });
  for (const r of rows) {
    map.set(r.productId, { average: Math.round((r._avg.rating ?? 0) * 10) / 10, count: r._count._all });
  }
  return map;
}

// Convertit des produits de la base en produits du site, avec leur note moyenne.
export async function toClientProducts<T extends DbProductWithCategory>(products: T[]) {
  const ratings = await getRatings(products.map((p) => p.id));
  return products.map((p) => mapDbProductToClientProduct(p, ratings.get(p.id)));
}
