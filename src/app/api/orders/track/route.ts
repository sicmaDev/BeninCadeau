import { NextResponse } from 'next/server';
import { prisma } from '../../../../utils/db';
import { getClientIp, maskAddress, maskName, rateLimit, tooManyRequests } from '../../../../utils/security';

export async function GET(req: Request) {
  try {
    // Les numéros de commande se suivent : on freine l'énumération
    const limit = rateLimit(`track:ip:${getClientIp(req)}`, 30, 15 * 60 * 1000);
    if (!limit.ok) return tooManyRequests(limit.retryAfter);

    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code')?.trim().toUpperCase();

    if (!code || code.length > 50) {
      return NextResponse.json(
        { error: 'Veuillez fournir un numéro de commande.' },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber: code },
      select: {
        orderNumber: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        clientName: true,
        shippingAddress: true,
        shippingZone: {
          select: { name: true },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Aucune commande trouvée avec ce numéro. Vérifiez le code et réessayez.' },
        { status: 404 }
      );
    }

    // Suivi public (numéro seul) : nom et adresse partiellement masqués
    return NextResponse.json({
      order: {
        ...order,
        clientName: maskName(order.clientName),
        shippingAddress: maskAddress(order.shippingAddress),
      },
    });
  } catch (error) {
    console.error('Track order error:', error);
    return NextResponse.json(
      { error: 'Une erreur interne est survenue. Veuillez réessayer.' },
      { status: 500 }
    );
  }
}
