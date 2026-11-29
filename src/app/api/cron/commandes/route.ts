import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { prisma } from '@/utils/db';
import { sendPaymentReminderEmail } from '@/utils/emails';
import { siteOrigin } from '@/utils/fedapay';

export const dynamic = 'force-dynamic';

const HOUR = 60 * 60 * 1000;
const REMIND_AFTER = 1 * HOUR; // relance par e-mail d'une commande non payée
const EXPIRE_AFTER = 48 * HOUR; // annulation et remise en vente du stock

// Tâche planifiée (toutes les 15 minutes via cron sur le serveur) :
//   curl -s -X POST -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/commandes
function authorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) return false;
  const given = Buffer.from((req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''));
  const expected = Buffer.from(secret);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function POST(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });

  const now = Date.now();
  const origin = siteOrigin(req);

  // 1. Relances : commandes en attente depuis plus d'une heure, jamais relancées
  const toRemind = await prisma.order.findMany({
    where: {
      status: 'EN_ATTENTE',
      reminderSentAt: null,
      createdAt: { lt: new Date(now - REMIND_AFTER), gt: new Date(now - EXPIRE_AFTER) },
    },
    select: { id: true, orderNumber: true, clientName: true, clientEmail: true, totalAmount: true },
    take: 50,
  });
  let reminded = 0;
  for (const order of toRemind) {
    // On marque d'abord : pas de double e-mail si deux tâches tournent en même temps
    const claimed = await prisma.order.updateMany({ where: { id: order.id, reminderSentAt: null }, data: { reminderSentAt: new Date() } });
    if (!claimed.count) continue;
    await sendPaymentReminderEmail(order, `${origin}/confirmation/${encodeURIComponent(order.orderNumber)}`).catch((err) =>
      console.error('Payment reminder error:', err)
    );
    reminded++;
  }

  // 2. Expiration : annulation et remise en vente des articles
  const expired = await prisma.order.findMany({
    where: { status: 'EN_ATTENTE', stockReleased: false, createdAt: { lt: new Date(now - EXPIRE_AFTER) } },
    select: { id: true, orderNumber: true, orderItems: { select: { productId: true, quantity: true } } },
    take: 100,
  });
  let released = 0;
  for (const order of expired) {
    await prisma.$transaction(async (tx) => {
      const claimed = await tx.order.updateMany({
        where: { id: order.id, status: 'EN_ATTENTE', stockReleased: false },
        data: { status: 'ANNULEE', stockReleased: true },
      });
      if (!claimed.count) return;
      for (const item of order.orderItems) {
        await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
      }
      released++;
    });
  }
  if (released) {
    prisma.notification
      .create({ data: { title: 'Commandes expirées', message: `${released} commande(s) non payée(s) depuis 48 h ont été annulées et leur stock remis en vente.` } })
      .catch(() => {});
  }

  return NextResponse.json({ reminded, released });
}
