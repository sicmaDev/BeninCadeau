import { NextResponse } from 'next/server';
import { prisma } from '@/utils/db';
import { toClientProducts } from '@/utils/products';

export const dynamic = 'force-dynamic';

// GET ?ids=1,2,3 : produits actifs demandés (favoris d'un visiteur non connecté).
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get('ids') || '')
    .split(',')
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 100);
  if (!ids.length) return NextResponse.json({ products: [] });
  const rows = await prisma.product.findMany({
    where: { id: { in: ids }, active: true },
    include: { category: { select: { slug: true, name: true } } },
  });
  return NextResponse.json({ products: await toClientProducts(rows) });
}
