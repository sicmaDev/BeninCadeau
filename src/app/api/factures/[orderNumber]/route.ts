import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/utils/auth';
import { buildInvoicePdf, isValidInvoiceToken } from '@/utils/invoice';
import { prisma } from '@/utils/db';

export const dynamic = 'force-dynamic';

// Facture PDF d'une commande payée.
// Accès : l'admin, le client propriétaire connecté, ou toute personne ayant le lien signé.
export async function GET(req: Request, { params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  if (!/^BC-[\w-]{1,40}$/.test(orderNumber)) {
    return NextResponse.json({ error: 'Facture introuvable.' }, { status: 404 });
  }

  const token = new URL(req.url).searchParams.get('t');
  const user = await getCurrentUser();
  const order = await prisma.order.findUnique({ where: { orderNumber }, select: { userId: true, invoiceNumber: true } });
  const allowed =
    !!order &&
    (isValidInvoiceToken(orderNumber, token) || user?.role === 'ADMIN' || (user && order.userId === user.id));
  if (!order || !allowed) {
    return NextResponse.json({ error: 'Facture introuvable.' }, { status: 404 });
  }
  if (!order.invoiceNumber) {
    return NextResponse.json({ error: 'La facture sera disponible une fois le paiement confirmé.' }, { status: 409 });
  }

  const invoice = await buildInvoicePdf(orderNumber);
  if (!invoice) return NextResponse.json({ error: 'Facture introuvable.' }, { status: 404 });

  return new NextResponse(Buffer.from(invoice.bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="Facture-${invoice.invoiceNumber}.pdf"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
