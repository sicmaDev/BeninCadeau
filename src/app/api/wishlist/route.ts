import { NextResponse } from 'next/server';
import { prisma } from '@/utils/db';
import { getCurrentUser } from '@/utils/auth';
import { toClientProducts } from '@/utils/products';

export const dynamic = 'force-dynamic';

const productInclude = { category: { select: { slug: true, name: true } } } as const;

// GET : favoris du client connecté (produits complets, pour la page « Mes favoris »).
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  const items = await prisma.wishlistItem.findMany({
    where: { userId: user.id, product: { active: true } },
    orderBy: { createdAt: 'desc' },
    include: { product: { include: productInclude } },
  });
  const products = await toClientProducts(items.map((i) => i.product));
  return NextResponse.json({ products });
}

// POST { productIds } : ajoute un ou plusieurs favoris (fusion des favoris enregistrés hors connexion).
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const ids: number[] = (Array.isArray(body?.productIds) ? body.productIds : [body?.productId])
    .map(Number)
    .filter((n: number) => Number.isInteger(n) && n > 0)
    .slice(0, 100);
  // Liste vide : simple lecture des favoris du compte (synchronisation à la connexion)
  if (ids.length) {
    const existing = await prisma.product.findMany({ where: { id: { in: ids }, active: true }, select: { id: true } });
    await prisma.wishlistItem.createMany({
      data: existing.map((p) => ({ userId: user.id, productId: p.id })),
      skipDuplicates: true,
    });
  }
  const all = await prisma.wishlistItem.findMany({ where: { userId: user.id }, select: { productId: true } });
  return NextResponse.json({ productIds: all.map((w) => w.productId.toString()) });
}

// DELETE ?productId= : retire un favori.
export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  const productId = Number(new URL(req.url).searchParams.get('productId'));
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: 'Produit invalide.' }, { status: 400 });
  }
  await prisma.wishlistItem.deleteMany({ where: { userId: user.id, productId } });
  return NextResponse.json({ success: true });
}
