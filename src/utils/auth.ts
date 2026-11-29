import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { prisma } from './db';
import { UserRole } from '@prisma/client';

const COOKIE_NAME = 'bc_session';

// Secret de signature des sessions : obligatoire et robuste en production.
// En développement seulement, une valeur de secours est tolérée (avec avertissement).
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 32 && !secret.includes('remplacer-par')) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET manquant ou trop faible (32 caractères aléatoires minimum).');
  }
  if (!secret) console.warn('JWT_SECRET non défini : secret de développement utilisé.');
  return secret || 'dev-only-secret-ne-pas-utiliser-en-production';
}

export interface TokenPayload {
  userId: number;
  email: string;
  role: UserRole;
}

// Hacher un mot de passe
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

// Comparer des mots de passe
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Signer un token JWT
export function signToken(payload: TokenPayload): string {
  // On ne signe que les champs attendus (pas d'objet arbitraire dans le jeton)
  const { userId, email, role } = payload;
  return jwt.sign({ userId, email, role }, getJwtSecret(), { algorithm: 'HS256', expiresIn: '7d' });
}

// Vérifier un token JWT
export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] }) as TokenPayload;
  } catch {
    return null;
  }
}

// Obtenir l'utilisateur actuel à partir de la requête (sessions Next.js)
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) return null;

    const decoded = verifyToken(token);
    if (!decoded) return null;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        createdAt: true,
      },
    });

    return user;
  } catch (e) {
    console.error('Error getting current user:', e);
    return null;
  }
}

// Mettre le cookie de session
export async function setSessionCookie(payload: TokenPayload) {
  const token = signToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7, // 7 jours
    path: '/',
  });
}

// Supprimer le cookie de session
export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
