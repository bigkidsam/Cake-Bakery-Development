import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission, logAdminAudit } from '@/lib/rbac';

export async function GET() {
  const actor = await requirePermission('MANAGE_CUSTOMERS');
  if (!actor) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const customers = await prisma.customerUser.findMany({
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      internalNote: true,
      createdAt: true,
      addresses: true,
      reviews: true,
      orders: {
        select: {
          id: true,
          orderNumber: true,
          totalAmount: true,
          orderStatus: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const enriched = customers.map((c) => {
    const validOrders = c.orders.filter((o) => o.orderStatus !== 'CANCELLED');
    const totalSpent = validOrders.reduce((s, o) => s + o.totalAmount, 0);
    const totalOrders = validOrders.length;
    const lastOrderDate = validOrders[0]?.createdAt || null;

    let segment = 'New';
    if (totalSpent >= 3000 || totalOrders >= 3) segment = 'High-Value';
    else if (totalOrders >= 2) segment = 'Returning';
    else if (totalOrders === 0) segment = 'Registered (No Orders)';

    return {
      ...c,
      totalSpent,
      totalOrders,
      lastOrderDate,
      segment,
    };
  });

  return NextResponse.json({ customers: enriched });
}

export async function PATCH(req: Request) {
  const actor = await requirePermission('MANAGE_CUSTOMERS');
  if (!actor) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id, internalNote } = await req.json();
  const updated = await prisma.customerUser.update({
    where: { id },
    data: { internalNote: internalNote ?? null },
  });
  await logAdminAudit(actor, 'UPDATE_CUSTOMER_NOTE', id);
  return NextResponse.json({ customer: updated });
}
