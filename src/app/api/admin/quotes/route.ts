import { NextResponse } from 'next/server';
import { prisma } from '../../../../utils/db';
import { getCurrentUser } from '../../../../utils/auth';
import { QuoteStatus } from '@prisma/client';

export const dynamic = 'force-dynamic';

const STATUSES = Object.values(QuoteStatus) as string[];

async function checkAdminAuth() {
  const user = await getCurrentUser();
  return user && user.role === 'ADMIN';
}

export async function GET(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const status = new URL(req.url).searchParams.get('status');
    const quotes = await prisma.quoteRequest.findMany({
      where: status && STATUSES.includes(status) ? { status: status as QuoteStatus } : undefined,
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ quotes });
  } catch (error) {
    console.error('Fetch quotes admin error:', error);
    return NextResponse.json({ error: 'Erreur interne' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = Number(body?.id);
    const status = body?.status;

    if (!Number.isInteger(id) || id <= 0 || typeof status !== 'string' || !STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Données invalides.' }, { status: 400 });
    }

    const quote = await prisma.quoteRequest.update({
      where: { id },
      data: { status: status as QuoteStatus },
    });

    return NextResponse.json({ success: true, quote });
  } catch (error) {
    console.error('Update quote error:', error);
    return NextResponse.json({ error: 'Erreur lors de la mise à jour de la demande.' }, { status: 500 });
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

    await prisma.quoteRequest.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete quote error:', error);
    return NextResponse.json({ error: 'Erreur lors de la suppression de la demande.' }, { status: 500 });
  }
}
