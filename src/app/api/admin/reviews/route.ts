import { NextResponse } from 'next/server';
import { prisma } from '../../../../utils/db';
import { getCurrentUser } from '../../../../utils/auth';
import { ReviewStatus } from '@prisma/client';

export const dynamic = 'force-dynamic';

const STATUSES = Object.values(ReviewStatus) as string[];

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
    const reviews = await prisma.review.findMany({
      where: status && STATUSES.includes(status) ? { status: status as ReviewStatus } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        product: { select: { id: true, name: true, slug: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
    // Compteurs par statut pour les onglets
    const grouped = await prisma.review.groupBy({ by: ['status'], _count: { _all: true } });
    const counts = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<string, number>;
    grouped.forEach((g) => { counts[g.status] = g._count._all; });

    return NextResponse.json({ reviews, counts });
  } catch (error) {
    console.error('Fetch reviews admin error:', error);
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

    const review = await prisma.review.update({
      where: { id },
      data: { status: status as ReviewStatus },
    });

    return NextResponse.json({ success: true, review });
  } catch (error) {
    console.error('Update review error:', error);
    return NextResponse.json({ error: "Erreur lors de la mise à jour de l'avis." }, { status: 500 });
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

    await prisma.review.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete review error:', error);
    return NextResponse.json({ error: "Erreur lors de la suppression de l'avis." }, { status: 500 });
  }
}
