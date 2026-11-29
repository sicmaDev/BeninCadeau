import { NextResponse } from 'next/server';
import { prisma } from '../../../../utils/db';
import { getCurrentUser } from '../../../../utils/auth';
import { cleanString } from '../../../../utils/security';
import { cleanColors, cleanOccasions, cleanRecipients, toStringList } from '../../../../utils/catalogue';

export const dynamic = 'force-dynamic';

// Helper to check admin auth
async function checkAdminAuth() {
  const user = await getCurrentUser();
  return user && user.role === 'ADMIN';
}

// Champs communs à la création et à la modification, validés et nettoyés.
function readProductData(body: Record<string, unknown>) {
  const name = cleanString(body.name, 191);
  const slug = cleanString(body.slug, 191);
  const price = parseInt(String(body.price ?? ''), 10);
  const categoryId = parseInt(String(body.categoryId ?? ''), 10);

  if (!name || !slug || !price || !categoryId) return null;

  const isCustomizable = !!body.isCustomizable;
  // Images : tableau d'URLs (ou chaîne JSON / liste séparée par des virgules).
  const images = Array.isArray(body.images)
    ? toStringList(body.images, 20)
    : typeof body.images === 'string'
      ? (toStringList(body.images, 20).length ? toStringList(body.images, 20) : body.images.split(',').map((u) => u.trim()).filter(Boolean).slice(0, 20))
      : [];

  return {
    name,
    slug,
    description: typeof body.description === 'string' ? body.description : '',
    price,
    stock: parseInt(String(body.stock ?? ''), 10) || 0,
    estimatedDelivery: cleanString(body.estimatedDelivery, 191) || '48h',
    images: JSON.stringify(images),
    isCustomizable,
    customFieldPlaceholder: isCustomizable ? cleanString(body.customFieldPlaceholder, 191) || null : null,
    // La photo client n'a de sens que pour un produit personnalisable.
    allowPhoto: isCustomizable && !!body.allowPhoto,
    colors: cleanColors(body.colors),
    occasions: cleanOccasions(body.occasions),
    recipients: cleanRecipients(body.recipients),
    metaTitle: cleanString(body.metaTitle, 70) || null,
    metaDescription: cleanString(body.metaDescription, 160) || null,
    active: body.active !== undefined ? !!body.active : true,
    categoryId,
  };
}

export async function GET() {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: { category: true },
    });
    // Listes JSON renvoyées sous forme de tableaux pour pré-remplir le formulaire.
    return NextResponse.json({
      products: products.map((p) => ({
        ...p,
        colors: toStringList(p.colors),
        occasions: toStringList(p.occasions),
        recipients: toStringList(p.recipients),
      })),
    });
  } catch (error) {
    console.error('Fetch products admin error:', error);
    return NextResponse.json({ error: 'Erreur interne' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const data = readProductData(body ?? {});

    if (!data) {
      return NextResponse.json({ error: 'Champs obligatoires manquants.' }, { status: 400 });
    }

    const product = await prisma.product.create({ data });

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json({ error: 'Erreur lors de la création du produit.' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = parseInt(String(body?.id ?? ''), 10);
    const data = readProductData(body ?? {});

    if (!id || !data) {
      return NextResponse.json({ error: 'Champs obligatoires manquants.' }, { status: 400 });
    }

    const product = await prisma.product.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error('Update product error:', error);
    return NextResponse.json({ error: 'Erreur lors de la modification du produit.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID requis.' }, { status: 400 });
    }

    // On peut désactiver le produit au lieu de le supprimer complètement pour préserver l'historique des commandes
    await prisma.product.update({
      where: { id: parseInt(id, 10) },
      data: { active: false },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete product error:', error);
    return NextResponse.json({ error: 'Erreur lors de la suppression du produit.' }, { status: 500 });
  }
}
