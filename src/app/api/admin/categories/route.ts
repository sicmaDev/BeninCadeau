import { NextResponse } from 'next/server';
import { prisma } from '../../../../utils/db';
import { getCurrentUser } from '../../../../utils/auth';

export const dynamic = 'force-dynamic';

// Slug d'URL : minuscules, chiffres et tirets.
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Image de catégorie : uniquement un fichier envoyé via l'upload admin ou une image du site.
function cleanImage(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  if (typeof value === 'string' && /^\/(uploads|images\/categories)\/(?!\.)[\w-]+\.(webp|jpe?g|png)$/.test(value)) return value;
  throw new Error('IMAGE_INVALIDE');
}

function validate(name: unknown, slug: unknown) {
  if (typeof name !== 'string' || !name.trim() || name.length > 80) return 'Le nom est obligatoire (80 caractères max).';
  if (typeof slug !== 'string' || !SLUG_RE.test(slug) || slug.length > 80) return 'Slug invalide : lettres minuscules, chiffres et tirets.';
  return null;
}

async function checkAdminAuth() {
  const user = await getCurrentUser();
  return user && user.role === 'ADMIN';
}

export async function GET() {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const categories = await prisma.category.findMany({
      orderBy: { displayOrder: 'asc' },
    });
    return NextResponse.json({ categories });
  } catch (error) {
    console.error('Fetch categories admin error:', error);
    return NextResponse.json({ error: 'Erreur interne' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { name, slug, displayOrder, active } = body;

    const invalid = validate(name, slug);
    if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

    let image: string | null | undefined;
    try {
      image = cleanImage(body.image);
    } catch {
      return NextResponse.json({ error: 'Image invalide.' }, { status: 400 });
    }
    if (!image) {
      return NextResponse.json({ error: "L'image de la catégorie est obligatoire." }, { status: 400 });
    }

    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        slug,
        image,
        displayOrder: Math.min(Math.max(parseInt(displayOrder, 10) || 0, 0), 9999),
        active: active !== undefined ? !!active : true,
      },
    });

    return NextResponse.json({ success: true, category });
  } catch (error) {
    console.error('Create category error:', error);
    if ((error as { code?: string })?.code === 'P2002') {
      return NextResponse.json({ error: 'Ce slug est déjà utilisé par une autre catégorie.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Erreur de création de la catégorie.' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { id, name, slug, displayOrder, active } = body;

    if (!id) return NextResponse.json({ error: 'ID requis.' }, { status: 400 });
    const invalid = validate(name, slug);
    if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

    let image: string | null | undefined;
    try {
      image = cleanImage(body.image);
    } catch {
      return NextResponse.json({ error: 'Image invalide.' }, { status: 400 });
    }

    const category = await prisma.category.update({
      where: { id: parseInt(id, 10) },
      data: {
        name: name.trim(),
        slug,
        ...(image !== undefined ? { image } : {}),
        displayOrder: Math.min(Math.max(parseInt(displayOrder, 10) || 0, 0), 9999),
        active: active !== undefined ? !!active : true,
      },
    });

    return NextResponse.json({ success: true, category });
  } catch (error) {
    console.error('Update category error:', error);
    if ((error as { code?: string })?.code === 'P2002') {
      return NextResponse.json({ error: 'Ce slug est déjà utilisé par une autre catégorie.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Erreur de modification de la catégorie.' }, { status: 500 });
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

    // On désactive la catégorie au lieu de la supprimer pour éviter des erreurs avec les produits existants
    await prisma.category.update({
      where: { id: parseInt(id, 10) },
      data: { active: false },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete category error:', error);
    return NextResponse.json({ error: 'Erreur de suppression de la catégorie.' }, { status: 500 });
  }
}
