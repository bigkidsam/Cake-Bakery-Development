import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession, getCustomerSession } from '@/lib/auth';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get('productId');
  const includeAll = searchParams.get('all') === 'true';

  const reviews = await prisma.review.findMany({
    where: {
      ...(productId ? { productId } : {}),
      ...(includeAll ? {} : { isApproved: true }),
    },
    include: { product: { select: { name: true, slug: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ reviews });
}

export async function POST(req: Request) {
  try {
    const customer = await getCustomerSession();
    const { productId, authorName, rating, comment, imageUrl } = await req.json();

    if (!productId || !rating || !comment?.trim()) {
      return NextResponse.json({ error: 'Product, rating, and review comment are required.' }, { status: 400 });
    }

    let isVerified = false;
    if (customer) {
      const deliveredOrder = await prisma.order.findFirst({
        where: {
          customerId: customer.id,
          orderStatus: 'DELIVERED',
          items: { some: { productId } },
        },
      });
      isVerified = Boolean(deliveredOrder);
    }

    const review = await prisma.review.create({
      data: {
        productId,
        customerId: customer?.id || null,
        authorName: customer?.fullName || authorName?.trim() || 'Lucknow Customer',
        rating: Math.min(5, Math.max(1, Number(rating))),
        comment: comment.trim(),
        imageUrl: typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl.trim() : null,
        isVerified,
        isApproved: true,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to submit review', details: err.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, isApproved } = await req.json();
  const updated = await prisma.review.update({
    where: { id },
    data: { isApproved: Boolean(isApproved) },
  });
  return NextResponse.json({ review: updated });
}
