import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import { getClientIp, rateLimit, tooManyRequests } from '@/utils/security';

// Envoi d'une photo par un client (photo à imprimer sur un produit, photo jointe à un avis).
// Même traitement que l'envoi admin : image décodée puis réencodée en WebP, nom généré.
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_SIDE = 2000; // un peu plus grand que l'admin : la photo peut être imprimée
const MAX_PIXELS = 40_000_000;

export async function POST(req: Request) {
  try {
    const limit = rateLimit(`upload:ip:${getClientIp(req)}`, 12, 15 * 60 * 1000);
    if (!limit.ok) return tooManyRequests(limit.retryAfter);

    const declared = Number(req.headers.get('content-length') || 0);
    if (declared > MAX_BYTES + 64 * 1024) {
      return NextResponse.json({ error: 'Photo trop lourde (5 Mo maximum).' }, { status: 413 });
    }

    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Aucune photo fournie.' }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'Photo trop lourde (5 Mo maximum).' }, { status: 400 });
    }

    const input = Buffer.from(await file.arrayBuffer());
    let output: Buffer;
    try {
      const meta = await sharp(input, { limitInputPixels: MAX_PIXELS }).metadata();
      if (!meta.format || !['jpeg', 'png', 'webp', 'heif', 'avif'].includes(meta.format)) {
        return NextResponse.json({ error: 'Format non supporté (JPEG ou PNG).' }, { status: 400 });
      }
      output = await sharp(input, { limitInputPixels: MAX_PIXELS })
        .rotate()
        .resize(MAX_SIDE, MAX_SIDE, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 88 })
        .toBuffer();
    } catch {
      return NextResponse.json({ error: "Ce fichier n'est pas une image valide." }, { status: 400 });
    }

    const uploadDir = join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });
    const filename = `c-${Date.now()}-${randomUUID().slice(0, 8)}.webp`;
    await writeFile(join(uploadDir, filename), output);

    return NextResponse.json({ success: true, url: `/uploads/${filename}` });
  } catch (error) {
    console.error('Client upload error:', error);
    return NextResponse.json({ error: "L'envoi de la photo a échoué." }, { status: 500 });
  }
}
