import { NextResponse } from 'next/server';
import { prisma } from '@/utils/db';
import { cleanString, getClientIp, isValidEmail, rateLimit, tooManyRequests } from '@/utils/security';
import { sendAdminQuoteEmail } from '@/utils/emails';

// Demande de devis de la page Entreprises.
export async function POST(req: Request) {
  try {
    const limit = rateLimit(`quotes:ip:${getClientIp(req)}`, 5, 60 * 60 * 1000);
    if (!limit.ok) return tooManyRequests(limit.retryAfter);

    const body = await req.json().catch(() => ({}));
    const quantityRaw = Number(body?.quantity);
    const data = {
      company: cleanString(body?.company, 120),
      contactName: cleanString(body?.contactName, 100),
      email: cleanString(body?.email, 254).toLowerCase(),
      phone: cleanString(body?.phone, 30),
      quantity: Number.isInteger(quantityRaw) && quantityRaw > 0 && quantityRaw <= 100000 ? quantityRaw : null,
      budget: cleanString(body?.budget, 60) || null,
      occasion: cleanString(body?.occasion, 80) || null,
      deadline: cleanString(body?.deadline, 60) || null,
      message: cleanString(body?.message, 3000),
    };

    if (!data.company || !data.contactName || !data.phone || !data.message) {
      return NextResponse.json({ error: 'Merci de remplir les champs obligatoires.' }, { status: 400 });
    }
    if (!isValidEmail(data.email)) {
      return NextResponse.json({ error: "L'adresse e-mail est invalide." }, { status: 400 });
    }

    await prisma.quoteRequest.create({ data });
    prisma.notification
      .create({ data: { title: 'Nouvelle demande de devis', message: `${data.company} (${data.contactName}) demande un devis.` } })
      .catch(() => {});
    sendAdminQuoteEmail(data).catch((err) => console.error('Quote email error:', err));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Quote request error:', error);
    return NextResponse.json({ error: "La demande n'a pas pu être envoyée." }, { status: 500 });
  }
}
