import { NextResponse } from 'next/server';
import { prisma } from '../../../../utils/db';
import { comparePassword, setSessionCookie } from '../../../../utils/auth';
import { getClientIp, rateLimit, resetRateLimit, tooManyRequests } from '../../../../utils/security';

// Hash bcrypt factice : on compare quand même quand le compte n'existe pas,
// pour que le temps de réponse ne révèle pas si l'e-mail est inscrit.
const DUMMY_HASH = '$2b$12$cDk2xwNmZM08pNCg.e.Cjedh8aU04jzURdQlqgM3A2oqacBjbVFIK';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password || password.length > 200) {
      return NextResponse.json(
        { error: 'Email et mot de passe requis' },
        { status: 400 }
      );
    }

    // Limiter les tentatives : par IP et par compte visé
    const ip = getClientIp(request);
    const ipLimit = rateLimit(`login:ip:${ip}`, 20, 15 * 60 * 1000);
    const accountLimit = rateLimit(`login:email:${email}`, 8, 15 * 60 * 1000);
    if (!ipLimit.ok || !accountLimit.ok) {
      return tooManyRequests(Math.max(ipLimit.retryAfter, accountLimit.retryAfter));
    }

    // Récupérer l'utilisateur
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      await comparePassword(password, DUMMY_HASH);
      return NextResponse.json(
        { error: 'Identifiants invalides' },
        { status: 401 }
      );
    }

    // Comparer le mot de passe
    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: 'Identifiants invalides' },
        { status: 401 }
      );
    }

    resetRateLimit(`login:email:${email}`);

    // Émettre la session
    await setSessionCookie({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login API Error:', error);
    return NextResponse.json(
      { error: 'Une erreur interne est survenue' },
      { status: 500 }
    );
  }
}
