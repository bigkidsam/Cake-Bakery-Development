import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q')?.trim().toLowerCase();
  const includeAll = searchParams.get('all') === 'true';

  const zones = await prisma.deliveryZone.findMany({
    where: includeAll ? {} : { isActive: true },
    orderBy: { name: 'asc' },
  });

  if (query) {
    const matched = zones.find(
      (z) =>
        z.name.toLowerCase().includes(query) ||
        z.pincodes.split(',').some((p) => p.trim() === query)
    );
    return NextResponse.json({
      eligible: Boolean(matched),
      zone: matched || null,
      zones,
    });
  }

  return NextResponse.json({ zones });
}

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { name, pincodes, deliveryCharge, minOrderAmount, estimatedHours } = await req.json();
    if (!name || !pincodes) {
      return NextResponse.json({ error: 'Zone name and pincodes are required.' }, { status: 400 });
    }
    const zone = await prisma.deliveryZone.create({
      data: {
        name: name.trim(),
        pincodes: pincodes.trim(),
        deliveryCharge: Number(deliveryCharge || 0),
        minOrderAmount: Number(minOrderAmount || 299),
        estimatedHours: Number(estimatedHours || 2.5),
      },
    });
    return NextResponse.json({ zone }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create zone', details: err.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, isActive, deliveryCharge, minOrderAmount, pincodes } = await req.json();
  const updated = await prisma.deliveryZone.update({
    where: { id },
    data: {
      ...(isActive !== undefined && { isActive: Boolean(isActive) }),
      ...(deliveryCharge !== undefined && { deliveryCharge: Number(deliveryCharge) }),
      ...(minOrderAmount !== undefined && { minOrderAmount: Number(minOrderAmount) }),
      ...(pincodes !== undefined && { pincodes }),
    },
  });
  return NextResponse.json({ zone: updated });
}

export async function DELETE(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Zone ID required' }, { status: 400 });

  await prisma.deliveryZone.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
