import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/auth';

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const notifications = await prisma.customerNotification.findMany({
    where: { customerId: session.id },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ notifications });
}

export async function PATCH(req: Request) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, markAll } = await req.json();
  if (markAll) {
    await prisma.customerNotification.updateMany({
      where: { customerId: session.id },
      data: { isRead: true },
    });
  } else if (id) {
    await prisma.customerNotification.updateMany({
      where: { id, customerId: session.id },
      data: { isRead: true },
    });
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(req: Request) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (id) {
    await prisma.customerNotification.deleteMany({
      where: { id, customerId: session.id },
    });
  }
  return NextResponse.json({ success: true });
}
