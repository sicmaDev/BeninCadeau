import { NextResponse } from 'next/server';
import { prisma } from '../../../../utils/db';
import { getCurrentUser } from '../../../../utils/auth';
import { cleanString } from '../../../../utils/security';

export const dynamic = 'force-dynamic';

async function checkAdminAuth() {
  const user = await getCurrentUser();
  return user && user.role === 'ADMIN';
}

// Valide et normalise les champs envoyés par le formulaire.
function parseFaq(body: Record<string, unknown>) {
  // 191 : longueur maximale d'une colonne String (VARCHAR) sous MySQL
  const question = cleanString(body.question, 191);
  const answer = cleanString(body.answer, 2000);
  const category = cleanString(body.category, 40) || 'Général';
  const order = Number(body.displayOrder ?? 0);
  if (!question || !answer) return { error: 'La question et la réponse sont obligatoires.' };
  if (!Number.isInteger(order) || order < 0 || order > 9999) {
    return { error: "L'ordre d'affichage doit être compris entre 0 et 9999." };
  }
  return { data: { question, answer, category, displayOrder: order, active: body.active !== undefined ? !!body.active : true } };
}

export async function GET() {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const faqs = await prisma.faq.findMany({
      orderBy: [{ category: 'asc' }, { displayOrder: 'asc' }, { id: 'asc' }],
    });
    return NextResponse.json({ faqs });
  } catch (error) {
    console.error('Fetch FAQ admin error:', error);
    return NextResponse.json({ error: 'Erreur interne' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const parsed = parseFaq(await req.json());
    if (!parsed.data) return NextResponse.json({ error: parsed.error }, { status: 400 });

    const faq = await prisma.faq.create({ data: parsed.data });
    return NextResponse.json({ success: true, faq });
  } catch (error) {
    console.error('Create FAQ error:', error);
    return NextResponse.json({ error: 'Erreur lors de la création de la question.' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = Number(body?.id);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'ID requis.' }, { status: 400 });
    }
    const parsed = parseFaq(body);
    if (!parsed.data) return NextResponse.json({ error: parsed.error }, { status: 400 });

    const faq = await prisma.faq.update({ where: { id }, data: parsed.data });
    return NextResponse.json({ success: true, faq });
  } catch (error) {
    console.error('Update FAQ error:', error);
    return NextResponse.json({ error: 'Erreur lors de la modification de la question.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const id = Number(new URL(req.url).searchParams.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'ID requis.' }, { status: 400 });
    }

    await prisma.faq.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete FAQ error:', error);
    return NextResponse.json({ error: 'Erreur lors de la suppression de la question.' }, { status: 500 });
  }
}
