import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/auth';

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ wishlist: [] });

  const wishlist = await prisma.wishlistItem.findMany({
    where: { customerId: session.id },
    include: { product: { include: { variants: true } } },
  });
  return NextResponse.json({ wishlist });
}

export async function POST(req: Request) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Please sign in to save favorites.' }, { status: 401 });

  const { productId } = await req.json();
  if (!productId) return NextResponse.json({ error: 'Product ID required' }, { status: 400 });

  const existing = await prisma.wishlistItem.findUnique({
    where: { customerId_productId: { customerId: session.id, productId } },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    return NextResponse.json({ wishlisted: false });
  }

  await prisma.wishlistItem.create({
    data: { customerId: session.id, productId },
  });
  return NextResponse.json({ wishlisted: true });
}
