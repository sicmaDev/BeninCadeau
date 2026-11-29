import { NextResponse } from 'next/server';
import { onOrderPaid } from '@/utils/invoice';
import { createHmac, timingSafeEqual } from 'crypto';
import { prisma } from '../../../../utils/db';
import { sendPaymentConfirmationEmail } from '../../../../utils/emails';
import { OrderStatus } from '@prisma/client';
import {
  FEDAPAY_PAID_STATUSES,
  fedapayConfig,
  fetchFedapayTransaction,
  transactionMatchesOrder,
} from '../../../../utils/fedapay';

// Tolérance sur l'horodatage de la signature (rejeu)
const SIGNATURE_TOLERANCE_SECONDS = 5 * 60;

// Vérifie l'en-tête "X-FEDAPAY-SIGNATURE" (format "t=<timestamp>,s=<hmac sha256 hex>")
// calculé avec le secret du webhook sur "<timestamp>.<corps brut>".
function isValidSignature(rawBody: string, header: string | null, secret: string) {
  if (!header) return false;
  const parts = Object.fromEntries(
    header.split(',').map((part) => {
      const [key, ...value] = part.trim().split('=');
      return [key, value.join('=')];
    })
  );
  const timestamp = Number(parts.t);
  const signature = parts.s || parts.v1;
  if (!timestamp || !signature) return false;
  if (Math.abs(Date.now() / 1000 - timestamp) > SIGNATURE_TOLERANCE_SECONDS) return false;

  const expected = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();

    // 0. Signature du webhook (si FEDAPAY_WEBHOOK_SECRET est configuré)
    const webhookSecret = process.env.FEDAPAY_WEBHOOK_SECRET?.trim();
    if (webhookSecret) {
      if (!isValidSignature(rawBody, req.headers.get('x-fedapay-signature'), webhookSecret)) {
        console.warn('FedaPay webhook rejeté : signature invalide.');
        return NextResponse.json({ error: 'Signature invalide' }, { status: 401 });
      }
    } else if (process.env.NODE_ENV === 'production') {
      console.warn('FEDAPAY_WEBHOOK_SECRET non configuré : signature du webhook non vérifiée.');
    }

    let payload: { name?: string; data?: { id?: unknown }; entity_id?: unknown };
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: 'Corps invalide' }, { status: 400 });
    }

    // Extraction de l'ID de transaction (numérique uniquement)
    const transactionId = String(payload.data?.id ?? payload.entity_id ?? '').trim();
    console.log('FedaPay webhook received:', { event: payload.name, transactionId });

    if (!/^\d{1,20}$/.test(transactionId)) {
      return NextResponse.json({ error: 'ID de transaction manquant' }, { status: 400 });
    }

    if (!fedapayConfig()) {
      console.error('FEDAPAY_SECRET_KEY not configured in webhook.');
      return NextResponse.json({ error: 'FedaPay non configuré sur le serveur' }, { status: 500 });
    }

    // 1. Interroger le serveur officiel FedaPay pour vérifier le statut réel (Protection anti-fraude)
    const transaction = await fetchFedapayTransaction(transactionId);

    if (!transaction) {
      console.error(`Failed to verify transaction ${transactionId} with FedaPay`);
      return NextResponse.json({ error: 'Verification de transaction échouée' }, { status: 400 });
    }

    // 2. Si le statut de FedaPay est validé comme "approved" (ou "transferred")
    if (FEDAPAY_PAID_STATUSES.includes(transaction.status)) {
      // Rechercher la commande associée : par l'ID enregistré, sinon par le libellé
      // (cas d'une transaction remplacée entre-temps par une nouvelle tentative de paiement)
      let order = await prisma.order.findUnique({
        where: { transactionId },
      });
      if (!order) {
        const match = transaction.description.match(/^Commande Bénin Cadeau (\S+)$/);
        if (match) {
          order = await prisma.order.findUnique({ where: { orderNumber: match[1] } });
        }
      }

      if (!order) {
        console.warn(`Order with transaction ID ${transactionId} not found in DB`);
        return NextResponse.json({ message: 'Commande non trouvée' }, { status: 200 }); // On renvoie 200 pour acquitter auprès de FedaPay
      }

      // Le montant payé doit correspondre exactement à la commande
      if (!transactionMatchesOrder(transaction, order) && !(order.transactionId === transactionId && transaction.amount === order.totalAmount)) {
        console.warn(`Transaction ${transactionId} ne correspond pas à la commande ${order.orderNumber} (montant ou libellé).`);
        return NextResponse.json({ message: 'Transaction non conforme' }, { status: 200 });
      }

      // Mise à jour conditionnelle : idempotente si FedaPay renvoie le même événement
      const result = await prisma.order.updateMany({
        where: { id: order.id, status: { in: [OrderStatus.EN_ATTENTE, OrderStatus.ANNULEE] } },
        data: { status: OrderStatus.PAYEE, transactionId },
      });

      if (result.count > 0) {
        console.log(`Order ${order.orderNumber} successfully marked as PAID`);
        await onOrderPaid(order.id);

        // Envoi de l'e-mail de confirmation de paiement
        const updatedOrder = await prisma.order.findUnique({ where: { id: order.id } });
        if (updatedOrder) await sendPaymentConfirmationEmail(updatedOrder);
      }
    } else {
      console.log(`Transaction ${transactionId} status is "${transaction.status}". No actions taken.`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('FedaPay Webhook Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
