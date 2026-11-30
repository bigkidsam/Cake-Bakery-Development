import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/auth';

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const sessions = await prisma.userSession.findMany({
    where: { customerId: session.id, isActive: true },
    orderBy: { lastActiveAt: 'desc' },
  });
  return NextResponse.json({ sessions });
}

export async function DELETE(req: Request) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (id) {
    await prisma.userSession.updateMany({
      where: { id, customerId: session.id },
      data: { isActive: false },
    });
  } else {
    await prisma.userSession.updateMany({
      where: { customerId: session.id },
      data: { isActive: false },
    });
  }
  return NextResponse.json({ success: true });
}
