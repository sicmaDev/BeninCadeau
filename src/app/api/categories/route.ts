import { NextResponse } from "next/server";
import { prisma } from "@/utils/db";

// Liste publique des catégories actives (pied de page, menus).
export async function GET() {
  const categories = await prisma.category.findMany({
    where: { active: true },
    orderBy: { displayOrder: "asc" },
    select: { name: true, slug: true },
  });
  return NextResponse.json({ categories });
}
