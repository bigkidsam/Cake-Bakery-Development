import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export async function GET() {
  const coupons = await prisma.coupon.findMany({
    orderBy: { startDate: 'desc' },
  });
  return NextResponse.json({ coupons });
}

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const { code, discountType, discountValue, minCartValue, maxDiscount, expiryDate, usageLimit } = body;

    if (!code || !discountValue) {
      return NextResponse.json({ error: 'Coupon code and discount value required.' }, { status: 400 });
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: code.trim().toUpperCase(),
        discountType: discountType || 'PERCENTAGE',
        discountValue: Number(discountValue),
        minCartValue: Number(minCartValue || 0),
        maxDiscount: maxDiscount ? Number(maxDiscount) : null,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        usageLimit: Number(usageLimit || 100),
      },
    });
    return NextResponse.json({ coupon }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create coupon', details: err.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, isActive } = await req.json();
  const updated = await prisma.coupon.update({
    where: { id },
    data: { isActive: Boolean(isActive) },
  });
  return NextResponse.json({ coupon: updated });
}

export async function DELETE(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Coupon ID required' }, { status: 400 });

  await prisma.coupon.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
