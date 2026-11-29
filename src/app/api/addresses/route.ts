import { NextResponse } from 'next/server';
import { prisma } from '@/utils/db';
import { getCurrentUser } from '@/utils/auth';
import { cleanString } from '@/utils/security';

export const dynamic = 'force-dynamic';

const MAX_ADDRESSES = 10;
const select = { id: true, label: true, recipientName: true, phone: true, address: true, shippingZoneId: true, isDefault: true };

async function readAddress(body: Record<string, unknown>) {
  const data = {
    label: cleanString(body?.label, 40) || 'Adresse',
    recipientName: cleanString(body?.recipientName, 100),
    phone: cleanString(body?.phone, 30),
    address: cleanString(body?.address, 500),
    shippingZoneId: body?.shippingZoneId ? Number(body.shippingZoneId) : null,
    isDefault: body?.isDefault === true,
  };
  if (!data.recipientName || !data.phone || !data.address) return { error: 'Nom, téléphone et adresse sont requis.' };
  if (data.shippingZoneId !== null) {
    const zone = Number.isInteger(data.shippingZoneId)
      ? await prisma.shippingZone.findUnique({ where: { id: data.shippingZoneId } })
      : null;
    if (!zone) data.shippingZoneId = null;
  }
  return { data };
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
    select,
  });
  return NextResponse.json({ addresses });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  const count = await prisma.address.count({ where: { userId: user.id } });
  if (count >= MAX_ADDRESSES) {
    return NextResponse.json({ error: `Vous pouvez enregistrer ${MAX_ADDRESSES} adresses au maximum.` }, { status: 400 });
  }
  const parsed = await readAddress(await req.json().catch(() => ({})));
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const isDefault = parsed.data.isDefault || count === 0;
  const address = await prisma.$transaction(async (tx) => {
    if (isDefault) await tx.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
    return tx.address.create({ data: { ...parsed.data, isDefault, userId: user.id }, select });
  });
  return NextResponse.json({ address });
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const id = Number(body?.id);
  const owned = Number.isInteger(id) ? await prisma.address.findFirst({ where: { id, userId: user.id } }) : null;
  if (!owned) return NextResponse.json({ error: 'Adresse introuvable.' }, { status: 404 });
  const parsed = await readAddress(body);
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const address = await prisma.$transaction(async (tx) => {
    if (parsed.data.isDefault) await tx.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
    return tx.address.update({ where: { id }, data: parsed.data, select });
  });
  return NextResponse.json({ address });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  const id = Number(new URL(req.url).searchParams.get('id'));
  const owned = Number.isInteger(id) ? await prisma.address.findFirst({ where: { id, userId: user.id } }) : null;
  if (!owned) return NextResponse.json({ error: 'Adresse introuvable.' }, { status: 404 });
  await prisma.address.delete({ where: { id } });
  // Toujours une adresse par défaut s'il en reste
  if (owned.isDefault) {
    const next = await prisma.address.findFirst({ where: { userId: user.id }, orderBy: { createdAt: 'asc' } });
    if (next) await prisma.address.update({ where: { id: next.id }, data: { isDefault: true } });
  }
  return NextResponse.json({ success: true });
}
