import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { code, cartSubtotal } = await req.json();
    if (!code?.trim()) {
      return NextResponse.json({ error: 'Please enter a coupon code.' }, { status: 400 });
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.trim().toUpperCase() },
    });

    if (!coupon || !coupon.isActive) {
      return NextResponse.json({ error: 'Invalid or inactive coupon code.' }, { status: 404 });
    }

    if (coupon.expiryDate && new Date() > coupon.expiryDate) {
      return NextResponse.json({ error: 'This coupon has expired.' }, { status: 400 });
    }

    if (coupon.usedCount >= coupon.usageLimit) {
      return NextResponse.json({ error: 'This coupon usage limit has been reached.' }, { status: 400 });
    }

    if (Number(cartSubtotal) < coupon.minCartValue) {
      return NextResponse.json(
        { error: `Minimum cart value of ₹${coupon.minCartValue} required for this coupon.` },
        { status: 400 }
      );
    }

    let discountAmount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      discountAmount = (Number(cartSubtotal) * coupon.discountValue) / 100;
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else {
      discountAmount = coupon.discountValue;
    }

    discountAmount = Math.min(Math.round(discountAmount), Number(cartSubtotal));

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      discountAmount,
      message: `Coupon ${coupon.code} applied! You save ₹${discountAmount}.`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: 'Coupon validation failed', details: err.message }, { status: 500 });
  }
}
