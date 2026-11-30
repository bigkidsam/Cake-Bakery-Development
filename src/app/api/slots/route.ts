import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date');

    const [slots, blockedDates] = await Promise.all([
      prisma.deliverySlot.findMany({ orderBy: { slotWindow: 'asc' } }),
      prisma.blockedDate.findMany({ orderBy: { date: 'asc' } }),
    ]);

    const isDateBlocked = date ? blockedDates.some((b) => b.date === date) : false;

    // Count booked orders for the requested date per slot
    let slotsWithAvailability = slots.map((s) => ({
      ...s,
      bookedCount: 0,
      remaining: s.maxCapacity,
      isFull: !s.isActive || isDateBlocked,
    }));

    if (date) {
      const ordersOnDate = await prisma.order.findMany({
        where: {
          slotDate: date,
          orderStatus: { not: 'CANCELLED' },
        },
        select: { slotWindow: true },
      });

      slotsWithAvailability = slots.map((s) => {
        const booked = ordersOnDate.filter((o) => o.slotWindow === s.slotWindow).length;
        const remaining = Math.max(0, s.maxCapacity - booked);
        return {
          ...s,
          bookedCount: booked,
          remaining,
          isFull: !s.isActive || isDateBlocked || remaining <= 0,
        };
      });
    }

    return NextResponse.json({
      slots: slotsWithAvailability,
      blockedDates,
      isDateBlocked,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to fetch slots', details: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { id, maxCapacity, isActive, blockDate, unblockDate, blockReason } = body;

    if (blockDate) {
      const blocked = await prisma.blockedDate.upsert({
        where: { date: blockDate },
        update: { reason: blockReason || 'Bakery Closed' },
        create: { date: blockDate, reason: blockReason || 'Bakery Closed' },
      });
      return NextResponse.json({ blocked });
    }

    if (unblockDate) {
      await prisma.blockedDate.deleteMany({ where: { date: unblockDate } });
      return NextResponse.json({ success: true });
    }

    const updatedSlot = await prisma.deliverySlot.update({
      where: { id },
      data: {
        ...(maxCapacity !== undefined && { maxCapacity: Number(maxCapacity) }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
      },
    });

    return NextResponse.json({ slot: updatedSlot });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to update slot', details: error.message },
      { status: 500 }
    );
  }
}
