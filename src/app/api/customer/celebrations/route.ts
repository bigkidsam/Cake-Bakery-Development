import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/auth';

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const celebrations = await prisma.celebrationEvent.findMany({
    where: { customerId: session.id },
    orderBy: { eventDate: 'asc' },
  });
  return NextResponse.json({ celebrations });
}

export async function POST(req: Request) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  if (!body.eventName?.trim() || !body.eventDate) {
    return NextResponse.json({ error: 'Event name and date are required.' }, { status: 400 });
  }

  const event = await prisma.celebrationEvent.create({
    data: {
      customerId: session.id,
      eventName: body.eventName.trim(),
      eventType: body.eventType || 'Birthday',
      eventDate: body.eventDate,
      reminderDays: Number(body.reminderDays ?? 3),
      marketingOptIn: Boolean(body.marketingOptIn),
      notes: body.notes?.trim() || null,
    },
  });
  return NextResponse.json({ celebration: event }, { status: 201 });
}

export async function DELETE(req: Request) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Event ID required' }, { status: 400 });

  await prisma.celebrationEvent.deleteMany({
    where: { id, customerId: session.id },
  });
  return NextResponse.json({ success: true });
}
