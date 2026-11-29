import { NextResponse } from 'next/server';
import { prisma } from '../../../../utils/db';
import { getCurrentUser } from '../../../../utils/auth';
import { cleanString } from '../../../../utils/security';

export const dynamic = 'force-dynamic';

async function checkAdminAuth() {
  const user = await getCurrentUser();
  return user && user.role === 'ADMIN';
}

// Entier compris entre min et max, sinon null.
function intInRange(value: unknown, min: number, max: number): number | null {
  const n = typeof value === 'number' ? value : parseInt(String(value ?? ''), 10);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

// Valide la saisie ; renvoie un message d'erreur ou les données nettoyées.
function readPackagingData(body: Record<string, unknown>) {
  const name = cleanString(body.name, 60);
  if (!name) return { error: 'Le nom est obligatoire.' };

  const price = intInRange(body.price, 0, 1_000_000);
  if (price === null) return { error: 'Le prix doit être un entier entre 0 et 1 000 000 FCFA.' };

  const displayOrder = body.displayOrder === undefined || body.displayOrder === '' ? 0 : intInRange(body.displayOrder, 0, 9999);
  if (displayOrder === null) return { error: "L'ordre d'affichage doit être un entier entre 0 et 9999." };

  return {
    data: {
      name,
      description: cleanString(body.description, 200) || null,
      price,
      displayOrder,
      active: body.active !== undefined ? !!body.active : true,
    },
  };
}

export async function GET() {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const packagings = await prisma.packagingOption.findMany({
      orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }],
    });
    return NextResponse.json({ packagings });
  } catch (error) {
    console.error('Fetch packaging options admin error:', error);
    return NextResponse.json({ error: 'Erreur interne' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = readPackagingData(body ?? {});
    if (!parsed.data) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const packaging = await prisma.packagingOption.create({ data: parsed.data });
    return NextResponse.json({ success: true, packaging });
  } catch (error) {
    console.error('Create packaging option error:', error);
    return NextResponse.json({ error: "Erreur lors de la création de l'emballage." }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = intInRange(body?.id, 1, Number.MAX_SAFE_INTEGER);
    if (!id) {
      return NextResponse.json({ error: 'ID requis.' }, { status: 400 });
    }
    const parsed = readPackagingData(body ?? {});
    if (!parsed.data) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const packaging = await prisma.packagingOption.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ success: true, packaging });
  } catch (error) {
    console.error('Update packaging option error:', error);
    return NextResponse.json({ error: "Erreur lors de la modification de l'emballage." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = intInRange(searchParams.get('id'), 1, Number.MAX_SAFE_INTEGER);
    if (!id) {
      return NextResponse.json({ error: 'ID requis.' }, { status: 400 });
    }

    // Les commandes gardent le nom et le prix de l'emballage : la suppression ne les affecte pas.
    await prisma.packagingOption.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete packaging option error:', error);
    return NextResponse.json({ error: "Erreur lors de la suppression de l'emballage." }, { status: 500 });
  }
}
