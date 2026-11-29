import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import { getCurrentUser } from '../../../../utils/auth';

// Taille maximale acceptée avant traitement.
const MAX_BYTES = 5 * 1024 * 1024;
// Plus grand côté de l'image enregistrée.
const MAX_SIDE = 1600;
// Protection contre les « bombes » d'images (dimensions énormes dans un petit fichier).
const MAX_PIXELS = 40_000_000;

export async function POST(req: Request) {
  try {
    // Vérification de sécurité Admin
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Accès interdit.' }, { status: 403 });
    }

    // Refus avant lecture du corps : la requête entière serait sinon chargée en mémoire.
    const declared = Number(req.headers.get('content-length') || 0);
    if (declared > MAX_BYTES + 64 * 1024) {
      return NextResponse.json({ error: 'Image trop lourde (5 Mo maximum).' }, { status: 413 });
    }

    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Aucun fichier fourni.' }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'Image trop lourde (5 Mo maximum).' }, { status: 400 });
    }

    const input = Buffer.from(await file.arrayBuffer());

    // L'image est réellement décodée puis réencodée : un fichier qui n'est pas une image
    // (même renommé en .jpg) est refusé, et les métadonnées ou contenus cachés sont supprimés.
    let output: Buffer;
    try {
      const meta = await sharp(input, { limitInputPixels: MAX_PIXELS }).metadata();
      if (!meta.format || !['jpeg', 'png', 'webp', 'gif', 'avif'].includes(meta.format)) {
        return NextResponse.json({ error: 'Format de fichier non supporté.' }, { status: 400 });
      }
      output = await sharp(input, { limitInputPixels: MAX_PIXELS })
        .rotate()
        .resize(MAX_SIDE, MAX_SIDE, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
    } catch {
      return NextResponse.json({ error: "Ce fichier n'est pas une image valide." }, { status: 400 });
    }

    const uploadDir = join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });

    // Nom généré côté serveur : aucun élément du nom d'origine n'est réutilisé.
    const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.webp`;
    await writeFile(join(uploadDir, filename), output);

    return NextResponse.json({
      success: true,
      url: `/uploads/${filename}`,
    });
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json(
      { error: 'Une erreur interne est survenue lors de l\'envoi de l\'image.' },
      { status: 500 }
    );
  }
}
