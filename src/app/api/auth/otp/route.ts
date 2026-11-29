import { NextResponse } from 'next/server';
import { prisma } from '../../../../utils/db';
import { randomInt, timingSafeEqual } from 'crypto';
import { sendOtpEmail } from '../../../../utils/emails';
import { getClientIp, isValidEmail, rateLimit, tooManyRequests } from '../../../../utils/security';

// Memory cache for OTPs
const otpStore = new Map<string, { otp: string; expires: number; attempts: number }>();

// Nombre d'essais autorisés par code avant de devoir en redemander un
const MAX_OTP_ATTEMPTS = 5;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, email, code } = body;

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Adresse e-mail requise.' }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!isValidEmail(normalizedEmail)) {
      return NextResponse.json({ error: 'Adresse e-mail invalide.' }, { status: 400 });
    }

    const ip = getClientIp(req);

    if (action === 'send') {
      // Anti-spam : limiter les envois par e-mail et par IP
      const emailLimit = rateLimit(`otp:send:email:${normalizedEmail}`, 3, 15 * 60 * 1000);
      const ipLimit = rateLimit(`otp:send:ip:${ip}`, 10, 15 * 60 * 1000);
      if (!emailLimit.ok || !ipLimit.ok) {
        return tooManyRequests(Math.max(emailLimit.retryAfter, ipLimit.retryAfter));
      }

      // Générateur cryptographique (Math.random est prévisible)
      const otp = randomInt(100000, 1000000).toString();
      otpStore.set(normalizedEmail, { otp, expires: Date.now() + 5 * 60 * 1000, attempts: 0 });

      await sendOtpEmail(normalizedEmail, otp);

      return NextResponse.json({ success: true, message: 'Code envoyé avec succès.' });
    }

    if (action === 'verify') {
      if (!code || typeof code !== 'string') {
        return NextResponse.json({ error: 'Code de vérification requis.' }, { status: 400 });
      }

      const verifyLimit = rateLimit(`otp:verify:ip:${ip}`, 30, 15 * 60 * 1000);
      if (!verifyLimit.ok) return tooManyRequests(verifyLimit.retryAfter);

      const stored = otpStore.get(normalizedEmail);
      if (!stored) {
        return NextResponse.json({ error: 'Aucun code généré pour cet e-mail.' }, { status: 400 });
      }

      if (Date.now() > stored.expires) {
        otpStore.delete(normalizedEmail);
        return NextResponse.json({ error: 'Le code a expiré.' }, { status: 400 });
      }

      const given = Buffer.from(code.trim());
      const expected = Buffer.from(stored.otp);
      const isMatch = given.length === expected.length && timingSafeEqual(given, expected);

      if (!isMatch) {
        stored.attempts += 1;
        // Trop d'essais : le code est invalidé (empêche la force brute sur 6 chiffres)
        if (stored.attempts >= MAX_OTP_ATTEMPTS) {
          otpStore.delete(normalizedEmail);
          return NextResponse.json({ error: 'Trop d\'essais incorrects. Veuillez demander un nouveau code.' }, { status: 400 });
        }
        return NextResponse.json({ error: 'Code de vérification incorrect.' }, { status: 400 });
      }

      // Successful verification
      otpStore.delete(normalizedEmail);

      // Fetch all orders associated with this email
      const orders = await prisma.order.findMany({
        where: { clientEmail: normalizedEmail },
        orderBy: { createdAt: 'desc' },
        include: {
          orderItems: {
            include: {
              product: {
                select: {
                  name: true,
                  slug: true,
                  images: true,
                },
              },
            },
          },
          shippingZone: {
            select: {
              name: true,
            },
          },
        },
      });

      return NextResponse.json({ success: true, orders });
    }

    return NextResponse.json({ error: 'Action invalide.' }, { status: 400 });
  } catch (error) {
    console.error('OTP Route Error:', error);
    return NextResponse.json({ error: 'Une erreur interne est survenue.' }, { status: 500 });
  }
}
