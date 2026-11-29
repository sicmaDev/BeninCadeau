import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '../../../../utils/db';
import { getCurrentUser } from '../../../../utils/auth';
import { cleanString } from '../../../../utils/security';
import { slugify } from '../../../../utils/catalogue';

export const dynamic = 'force-dynamic';

// Image de couverture : uniquement un fichier du site (envoyé via /api/admin/upload ou présent dans /images).
const COVER_PATH = /^\/(uploads|images)\/[\w\/-]+\.(webp|jpe?g|png)$/;

async function checkAdminAuth() {
  const user = await getCurrentUser();
  return user && user.role === 'ADMIN';
}

// Valide et normalise les champs de l'article.
function parsePost(body: Record<string, unknown>) {
  // 191 : longueur maximale d'une colonne String (VARCHAR) sous MySQL
  const title = cleanString(body.title, 191);
  const slug = slugify(cleanString(body.slug, 200) || title);
  const excerpt = cleanString(body.excerpt, 300);
  const content = typeof body.content === 'string' ? body.content.replace(/\r\n/g, '\n').trim().slice(0, 200000) : '';
  const coverImage = cleanString(body.coverImage, 191) || null;
  const metaDescription = cleanString(body.metaDescription, 160) || null;

  if (!title || !excerpt || !content) return { error: 'Le titre, le résumé et le contenu sont obligatoires.' };
  if (!slug) return { error: 'Le slug (URL) est invalide.' };
  if (coverImage && (!COVER_PATH.test(coverImage) || coverImage.includes('..'))) {
    return { error: "Chemin de l'image de couverture invalide." };
  }

  return { data: { title, slug, excerpt, content, coverImage, metaDescription, published: !!body.published } };
}

function isSlugConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

const slugConflict = () => NextResponse.json(
  { error: 'Ce slug est déjà utilisé par un autre article. Choisissez-en un autre.' },
  { status: 409 }
);

export async function GET(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const idParam = new URL(req.url).searchParams.get('id');
    if (idParam) {
      const id = Number(idParam);
      if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json({ error: 'ID invalide.' }, { status: 400 });
      }
      const post = await prisma.blogPost.findUnique({ where: { id } });
      if (!post) return NextResponse.json({ error: 'Article introuvable.' }, { status: 404 });
      return NextResponse.json({ post });
    }

    // Liste sans le contenu complet (allège la réponse)
    const posts = await prisma.blogPost.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true, title: true, slug: true, excerpt: true, coverImage: true,
        published: true, publishedAt: true, createdAt: true, updatedAt: true,
      },
    });
    return NextResponse.json({ posts });
  } catch (error) {
    console.error('Fetch blog admin error:', error);
    return NextResponse.json({ error: 'Erreur interne' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const parsed = parsePost(await req.json());
    if (!parsed.data) return NextResponse.json({ error: parsed.error }, { status: 400 });

    const post = await prisma.blogPost.create({
      data: { ...parsed.data, publishedAt: parsed.data.published ? new Date() : null },
    });
    return NextResponse.json({ success: true, post });
  } catch (error) {
    if (isSlugConflict(error)) return slugConflict();
    console.error('Create blog post error:', error);
    return NextResponse.json({ error: "Erreur lors de la création de l'article." }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = Number(body?.id);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'ID requis.' }, { status: 400 });
    }
    const parsed = parsePost(body);
    if (!parsed.data) return NextResponse.json({ error: parsed.error }, { status: 400 });

    const existing = await prisma.blogPost.findUnique({ where: { id }, select: { publishedAt: true } });
    if (!existing) return NextResponse.json({ error: 'Article introuvable.' }, { status: 404 });

    // La date de publication est fixée à la première mise en ligne et conservée ensuite.
    const publishedAt = existing.publishedAt ?? (parsed.data.published ? new Date() : null);

    const post = await prisma.blogPost.update({
      where: { id },
      data: { ...parsed.data, publishedAt },
    });
    return NextResponse.json({ success: true, post });
  } catch (error) {
    if (isSlugConflict(error)) return slugConflict();
    console.error('Update blog post error:', error);
    return NextResponse.json({ error: "Erreur lors de la modification de l'article." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
  }

  try {
    const id = Number(new URL(req.url).searchParams.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'ID requis.' }, { status: 400 });
    }

    await prisma.blogPost.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete blog post error:', error);
    return NextResponse.json({ error: "Erreur lors de la suppression de l'article." }, { status: 500 });
  }
}
