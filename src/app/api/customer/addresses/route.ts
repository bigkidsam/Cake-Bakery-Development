import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/auth';

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const addresses = await prisma.address.findMany({
    where: { customerId: session.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
  return NextResponse.json({ addresses });
}

export async function POST(req: Request) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const { fullName, phone, houseNumber, street, landmark, area, pincode, addressType, isDefault } = body;

    if (!fullName || !phone || !houseNumber || !street || !area || !pincode) {
      return NextResponse.json({ error: 'All required address fields must be filled.' }, { status: 400 });
    }

    if (isDefault) {
      await prisma.address.updateMany({
        where: { customerId: session.id },
        data: { isDefault: false },
      });
    }

    const addr = await prisma.address.create({
      data: {
        customerId: session.id,
        fullName,
        phone,
        houseNumber,
        street,
        landmark: landmark || null,
        area,
        pincode,
        addressType: addressType || 'HOME',
        isDefault: Boolean(isDefault),
      },
    });

    return NextResponse.json({ address: addr }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to save address', details: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const { id, fullName, phone, houseNumber, street, landmark, area, pincode, addressType, isDefault } = body;
    if (!id) return NextResponse.json({ error: 'Address ID required' }, { status: 400 });

    if (isDefault) {
      await prisma.address.updateMany({
        where: { customerId: session.id },
        data: { isDefault: false },
      });
    }

    await prisma.address.updateMany({
      where: { id, customerId: session.id },
      data: {
        fullName,
        phone,
        houseNumber,
        street,
        landmark: landmark || null,
        area,
        pincode,
        addressType: addressType || 'HOME',
        isDefault: Boolean(isDefault),
      },
    });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update address', details: err.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await req.json();
  await prisma.address.updateMany({
    where: { customerId: session.id },
    data: { isDefault: false },
  });
  const updated = await prisma.address.updateMany({
    where: { id, customerId: session.id },
    data: { isDefault: true },
  });
  return NextResponse.json({ success: true, updated });
}

export async function DELETE(req: Request) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Address ID required' }, { status: 400 });

  await prisma.address.deleteMany({
    where: { id, customerId: session.id },
  });
  return NextResponse.json({ success: true });
}
