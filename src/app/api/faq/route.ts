import { NextResponse } from 'next/server';
import { prisma } from '@/utils/db';

export const dynamic = 'force-dynamic';

// Questions fréquentes visibles, dans l'ordre choisi dans l'admin.
export async function GET() {
  try {
    const faqs = await prisma.faq.findMany({
      where: { active: true },
      orderBy: [{ category: 'asc' }, { displayOrder: 'asc' }, { id: 'asc' }],
      select: { id: true, question: true, answer: true, category: true },
    });
    return NextResponse.json({ faqs });
  } catch {
    return NextResponse.json({ faqs: [] });
  }
}
