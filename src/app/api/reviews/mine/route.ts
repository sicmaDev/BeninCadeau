import { NextResponse } from 'next/server';
import { prisma } from '@/utils/db';
import { getCurrentUser } from '@/utils/auth';
import { toStringList } from '@/utils/catalogue';

export const dynamic = 'force-dynamic';

// Produits reçus par le client connecté (commandes livrées), avec l'avis déjà donné le cas échéant.
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  const items = await prisma.orderItem.findMany({
    where: { order: { userId: user.id, status: 'LIVREE' } },
    orderBy: { order: { updatedAt: 'desc' } },
    select: { product: { select: { id: true, name: true, slug: true, images: true } } },
  });
  const reviews = await prisma.review.findMany({
    where: { userId: user.id },
    select: { productId: true, rating: true, comment: true, photo: true, status: true },
  });

  const seen = new Set<number>();
  const products = items
    .map((i) => i.product)
    .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
    .map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      image: toStringList(p.images)[0] || null,
      review: reviews.find((r) => r.productId === p.id) || null,
    }));

  return NextResponse.json({ products });
}
