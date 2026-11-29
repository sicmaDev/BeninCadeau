import { NextResponse } from 'next/server';
import { prisma } from '@/utils/db';

export const dynamic = 'force-dynamic';

// Emballages proposés sur la fiche produit.
export async function GET() {
  try {
    const options = await prisma.packagingOption.findMany({
      where: { active: true },
      orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }],
      select: { id: true, name: true, description: true, price: true },
    });
    return NextResponse.json({ options });
  } catch (error) {
    console.error('Packaging list error:', error);
    return NextResponse.json({ options: [] });
  }
}
