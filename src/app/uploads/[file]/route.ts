import { readFile } from 'fs/promises';
import { join } from 'path';

// En production, `next start` ne sert que les fichiers présents dans public/ au moment du build.
// Les images envoyées ensuite depuis l'admin (public/uploads) sont donc servies par cette route.
const TYPES: Record<string, string> = {
  webp: 'image/webp',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
};

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  // Nom de fichier simple uniquement : pas de dossier, pas de « .. ».
  const match = /^(?!\.)[\w.-]+\.(webp|jpe?g|png|gif)$/i.exec(file);
  if (!match || file.includes('..')) {
    return new Response('Introuvable', { status: 404 });
  }
  try {
    const data = await readFile(join(process.cwd(), 'public', 'uploads', file));
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': TYPES[match[1].toLowerCase()],
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Introuvable', { status: 404 });
  }
}
