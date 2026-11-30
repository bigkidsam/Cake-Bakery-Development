import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const [orders, totalCustomers, notifications] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.customerUser.count(),
    prisma.notificationLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
  ]);

  const todayStr = new Date().toISOString().split('T')[0];
  const validOrders = orders.filter((o) => o.orderStatus !== 'CANCELLED');
  const todayOrders = validOrders.filter((o) => o.createdAt.toISOString().startsWith(todayStr));

  const totalRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
  const todayRevenue = todayOrders.reduce((s, o) => s + o.totalAmount, 0);
  const avgOrderValue = validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;

  const codCollected = validOrders
    .filter((o) => o.paymentStatus === 'COD_COLLECTED')
    .reduce((s, o) => s + o.totalAmount, 0);
  const codPending = validOrders
    .filter((o) => o.paymentStatus === 'COD_PENDING')
    .reduce((s, o) => s + o.totalAmount, 0);
  const onlineVerified = validOrders
    .filter((o) => o.paymentStatus === 'SUCCESSFUL')
    .reduce((s, o) => s + o.totalAmount, 0);

  // Bestselling products
  const productCounts: Record<string, { name: string; count: number; revenue: number }> = {};
  for (const ord of validOrders) {
    for (const item of ord.items) {
      if (!productCounts[item.productName]) {
        productCounts[item.productName] = { name: item.productName, count: 0, revenue: 0 };
      }
      productCounts[item.productName].count += item.quantity;
      productCounts[item.productName].revenue += item.unitPrice * item.quantity;
    }
  }

  const bestsellers = Object.values(productCounts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return NextResponse.json({
    metrics: {
      todayRevenue,
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders: orders.filter((o) => o.orderStatus === 'ORDER_PLACED' || o.orderStatus === 'PENDING').length,
      preparingOrders: orders.filter((o) => ['ORDER_CONFIRMED', 'BAKING', 'DECORATION', 'QUALITY_CHECK', 'READY_FOR_DISPATCH'].includes(o.orderStatus)).length,
      dispatchedOrders: orders.filter((o) => o.orderStatus === 'DISPATCHED').length,
      deliveredOrders: orders.filter((o) => o.orderStatus === 'DELIVERED').length,
      cancelledOrders: orders.filter((o) => o.orderStatus === 'CANCELLED').length,
      totalCustomers,
      avgOrderValue,
      codCollected,
      codPending,
      onlineVerified,
    },
    bestsellers,
    notifications,
  });
}
