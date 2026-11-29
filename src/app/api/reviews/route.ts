import { NextResponse } from 'next/server';
import { prisma } from '@/utils/db';
import { getCurrentUser } from '@/utils/auth';
import { cleanString, rateLimit, tooManyRequests } from '@/utils/security';
import { UPLOAD_PATH } from '@/utils/catalogue';

export const dynamic = 'force-dynamic';

// Un client peut noter un produit seulement s'il l'a reçu (commande livrée).
async function hasReceived(userId: number, productId: number) {
  const count = await prisma.orderItem.count({
    where: { productId, order: { userId, status: 'LIVREE' } },
  });
  return count > 0;
}

// GET ?productId= : le client connecté peut-il laisser un avis, et lequel a-t-il déjà laissé ?
export async function GET(req: Request) {
  const productId = Number(new URL(req.url).searchParams.get('productId'));
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: 'Produit invalide.' }, { status: 400 });
  }
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ loggedIn: false, canReview: false, myReview: null });

  const [received, myReview] = await Promise.all([
    hasReceived(user.id, productId),
    prisma.review.findUnique({
      where: { productId_userId: { productId, userId: user.id } },
      select: { rating: true, comment: true, photo: true, status: true },
    }),
  ]);
  return NextResponse.json({ loggedIn: true, canReview: received, myReview });
}

// POST : dépôt (ou modification) d'un avis, qui repasse en attente de validation.
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Connectez-vous pour laisser un avis.' }, { status: 401 });

    const limit = rateLimit(`reviews:user:${user.id}`, 10, 60 * 60 * 1000);
    if (!limit.ok) return tooManyRequests(limit.retryAfter);

    const body = await req.json();
    const productId = Number(body?.productId);
    const rating = Number(body?.rating);
    const comment = cleanString(body?.comment, 1000);
    const photo = cleanString(body?.photo, 200) || null;

    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ error: 'Produit invalide.' }, { status: 400 });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Choisissez une note de 1 à 5 étoiles.' }, { status: 400 });
    }
    if (comment.length < 10) {
      return NextResponse.json({ error: 'Votre avis doit contenir au moins 10 caractères.' }, { status: 400 });
    }
    if (photo && !UPLOAD_PATH.test(photo)) {
      return NextResponse.json({ error: 'Photo invalide.' }, { status: 400 });
    }
    if (!(await hasReceived(user.id, productId))) {
      return NextResponse.json({ error: 'Vous pourrez noter ce produit une fois votre commande livrée.' }, { status: 403 });
    }

    await prisma.review.upsert({
      where: { productId_userId: { productId, userId: user.id } },
      create: { productId, userId: user.id, rating, comment, photo },
      update: { rating, comment, photo, status: 'EN_ATTENTE' },
    });

    prisma.notification
      .create({ data: { title: 'Nouvel avis client', message: `${user.name} a laissé un avis (${rating}/5) à valider.` } })
      .catch(() => {});

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Review create error:', error);
    return NextResponse.json({ error: "L'avis n'a pas pu être enregistré." }, { status: 500 });
  }
}
