import { createHmac, timingSafeEqual } from 'crypto';
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { prisma } from './db';
import { getJwtSecret } from './auth';
import { ADDRESS, CONTACT_EMAIL, PHONE_DISPLAY } from '@/components/brand';

// ── Lien de facture ─────────────────────────────────────────────────────────
// Un client sans compte télécharge sa facture grâce à une signature liée au numéro de
// commande (dans l'e-mail et sur la page de confirmation) : impossible à deviner.
export function invoiceToken(orderNumber: string) {
  return createHmac('sha256', getJwtSecret()).update(`facture:${orderNumber}`).digest('hex').slice(0, 32);
}

export function isValidInvoiceToken(orderNumber: string, token: string | null) {
  if (!token || token.length !== 32) return false;
  const expected = Buffer.from(invoiceToken(orderNumber));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export const invoicePath = (orderNumber: string) =>
  `/api/factures/${encodeURIComponent(orderNumber)}?t=${invoiceToken(orderNumber)}`;

// ── Passage au statut payé ──────────────────────────────────────────────────
// À appeler après chaque confirmation de paiement (webhook, page de confirmation, admin).
// Attribue le numéro de facture (FA-2026-00001), la date de paiement, et réserve de nouveau
// le stock si la commande avait expiré entre-temps.
export async function onOrderPaid(orderId: number) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await prisma.$transaction(async (tx) => {
        const order = await tx.order.findUnique({ where: { id: orderId }, include: { orderItems: true } });
        if (!order || order.invoiceNumber) return;

        const year = new Date().getFullYear();
        const prefix = `FA-${year}-`;
        const last = await tx.order.findFirst({
          where: { invoiceNumber: { startsWith: prefix } },
          orderBy: { invoiceNumber: 'desc' },
          select: { invoiceNumber: true },
        });
        const next = (last?.invoiceNumber ? parseInt(last.invoiceNumber.slice(prefix.length), 10) : 0) + 1;

        if (order.stockReleased) {
          for (const item of order.orderItems) {
            await tx.product.update({ where: { id: item.productId }, data: { stock: { decrement: item.quantity } } });
          }
        }

        await tx.order.update({
          where: { id: orderId },
          data: {
            invoiceNumber: `${prefix}${String(next).padStart(5, '0')}`,
            paidAt: order.paidAt ?? new Date(),
            stockReleased: false,
          },
        });
      });
      return;
    } catch (error) {
      // Deux paiements confirmés au même instant : on recalcule le numéro
      if ((error as { code?: string }).code !== 'P2002' || attempt === 2) {
        console.error('Invoice number error:', error);
        return;
      }
    }
  }
}

// ── PDF ─────────────────────────────────────────────────────────────────────
// Les polices standard du PDF ne connaissent pas les espaces fines insécables.
const txt = (value: string) => value.replace(/[  ]/g, ' ').replace(/[^\x20-\x7E -ÿ€’‘“”–—…•]/g, '');
const money = (n: number) => `${txt(n.toLocaleString('fr-FR'))} FCFA`;
const BLUE = rgb(0.102, 0.169, 0.427);
const YELLOW = rgb(0.969, 0.745, 0.078);
const GREY = rgb(0.39, 0.45, 0.55);
const INK = rgb(0.06, 0.09, 0.16);

function wrap(text: string, font: PDFFont, size: number, width: number) {
  const words = txt(text).split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(test, size) > width && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export async function buildInvoicePdf(orderNumber: string) {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { orderItems: { include: { product: { select: { name: true } } } }, shippingZone: { select: { name: true } }, promoCode: true },
  });
  if (!order || !order.invoiceNumber) return null;

  const pdf = await PDFDocument.create();
  pdf.setTitle(`Facture ${order.invoiceNumber}`);
  pdf.setAuthor('Bénin Cadeau');
  const page: PDFPage = pdf.addPage([595.28, 841.89]); // A4
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const { width } = page.getSize();
  const M = 48;
  let y = 790;

  const draw = (text: string, x: number, yy: number, opts: { size?: number; f?: PDFFont; color?: ReturnType<typeof rgb>; right?: boolean } = {}) => {
    const size = opts.size ?? 10;
    const f = opts.f ?? font;
    const t = txt(text);
    const xx = opts.right ? x - f.widthOfTextAtSize(t, size) : x;
    page.drawText(t, { x: xx, y: yy, size, font: f, color: opts.color ?? INK });
  };

  // En-tête : bandeau bleu, logo, numéro de facture
  page.drawRectangle({ x: 0, y: 760, width, height: 82, color: BLUE });
  page.drawRectangle({ x: 0, y: 756, width, height: 4, color: YELLOW });
  try {
    const logo = await pdf.embedPng(await readFile(join(process.cwd(), 'public', '1-19.png')));
    page.drawImage(logo, { x: M, y: 772, width: 56, height: 56 });
  } catch {
    // logo facultatif
  }
  draw('Bénin Cadeau', M + 66, 806, { size: 18, f: bold, color: rgb(1, 1, 1) });
  draw('Une plateforme SICMA & Associés', M + 66, 790, { size: 9, color: rgb(0.85, 0.88, 0.97) });
  draw('FACTURE', width - M, 806, { size: 18, f: bold, color: YELLOW, right: true });
  draw(order.invoiceNumber, width - M, 790, { size: 10, color: rgb(1, 1, 1), right: true });

  y = 720;
  const paidAt = order.paidAt ?? order.updatedAt;
  const dateFr = (d: Date) => d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

  // Émetteur / client
  draw('ÉMETTEUR', M, y, { size: 8, f: bold, color: GREY });
  draw('FACTURÉ À', 320, y, { size: 8, f: bold, color: GREY });
  y -= 16;
  const left = ['Bénin Cadeau — SICMA & Associés', ADDRESS, PHONE_DISPLAY, CONTACT_EMAIL];
  const right = [order.clientName, order.clientPhone, order.clientEmail, ...wrap(order.shippingAddress, font, 10, 220).slice(0, 3)];
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    if (left[i]) draw(left[i], M, y, { f: i === 0 ? bold : font });
    if (right[i]) draw(right[i], 320, y, { f: i === 0 ? bold : font });
    y -= 14;
  }

  // Références
  y -= 10;
  page.drawRectangle({ x: M, y: y - 34, width: width - 2 * M, height: 44, color: rgb(0.96, 0.97, 0.99) });
  const refs: [string, string][] = [
    ['Commande', order.orderNumber],
    ['Date de commande', dateFr(order.createdAt)],
    ['Date de paiement', dateFr(paidAt)],
    ['Paiement', order.transactionId ? `FedaPay n° ${order.transactionId}` : 'Enregistré par Bénin Cadeau'],
  ];
  refs.forEach(([k, v], i) => {
    const x = M + 12 + i * ((width - 2 * M) / 4);
    draw(k, x, y - 8, { size: 8, color: GREY });
    draw(v.length > 26 ? `${v.slice(0, 25)}…` : v, x, y - 22, { size: 9, f: bold });
  });
  y -= 64;

  // Tableau des articles
  // Colonnes : quantité centrée, montants alignés à droite
  const cols = { name: M, qty: 340, unit: 455, total: width - M };
  page.drawRectangle({ x: M, y: y - 6, width: width - 2 * M, height: 22, color: BLUE });
  draw('Article', cols.name + 8, y, { size: 9, f: bold, color: rgb(1, 1, 1) });
  draw('Qté', cols.qty, y, { size: 9, f: bold, color: rgb(1, 1, 1) });
  draw('Prix unitaire', cols.unit, y, { size: 9, f: bold, color: rgb(1, 1, 1), right: true });
  draw('Total', cols.total - 8, y, { size: 9, f: bold, color: rgb(1, 1, 1), right: true });
  y -= 24;

  let subtotal = 0;
  for (const item of order.orderItems) {
    const unit = item.price + item.packagingPrice;
    const lineTotal = unit * item.quantity;
    subtotal += lineTotal;
    const details = [item.color && `Couleur : ${item.color}`, item.packagingName && `Emballage : ${item.packagingName}`]
      .filter(Boolean)
      .join(' · ');
    const nameLines = wrap(item.product.name, bold, 10, cols.qty - cols.name - 24);
    nameLines.forEach((l, i) => draw(l, cols.name + 8, y - i * 13, { f: bold }));
    draw(String(item.quantity), cols.qty + 6, y);
    draw(money(unit), cols.unit, y, { right: true });
    draw(money(lineTotal), cols.total - 8, y, { right: true });
    let extra = nameLines.length * 13;
    if (details) {
      draw(details, cols.name + 8, y - extra, { size: 8, color: GREY });
      extra += 12;
    }
    y -= extra + 8;
    page.drawLine({ start: { x: M, y: y + 4 }, end: { x: width - M, y: y + 4 }, thickness: 0.5, color: rgb(0.88, 0.9, 0.94) });
    y -= 8;
    if (y < 200) break; // une page suffit pour les commandes du site (50 lignes max côté panier)
  }

  // Totaux
  const discount = Math.max(0, subtotal + order.shippingFee - order.totalAmount);
  const totals: [string, string][] = [
    ['Sous-total', money(subtotal)],
    [`Livraison (${order.shippingZone.name})`, money(order.shippingFee)],
    ...(discount > 0 ? [[`Remise${order.promoCode ? ` (${order.promoCode.code})` : ''}`, `- ${money(discount)}`] as [string, string]] : []),
  ];
  y -= 6;
  for (const [k, v] of totals) {
    draw(k, 330, y, { color: GREY });
    draw(v, width - M - 8, y, { right: true });
    y -= 16;
  }
  y -= 14; // espace avant le bandeau du total
  page.drawRectangle({ x: 320, y: y - 10, width: width - M - 320, height: 28, color: YELLOW });
  draw('TOTAL PAYÉ', 330, y, { size: 11, f: bold });
  draw(money(order.totalAmount), width - M - 8, y, { size: 12, f: bold, right: true });

  // Pied de page
  draw('Merci pour votre confiance ! Prix en francs CFA (XOF), toutes taxes comprises.', M, 70, { size: 9, color: GREY });
  draw(`Bénin Cadeau · ${ADDRESS} · ${PHONE_DISPLAY} · ${CONTACT_EMAIL}`, M, 54, { size: 8, color: GREY });

  return { bytes: await pdf.save(), invoiceNumber: order.invoiceNumber, userId: order.userId };
}
