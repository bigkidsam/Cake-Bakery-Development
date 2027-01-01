import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession, getCustomerSession } from '@/lib/auth';
import { hasPermission, logAdminAudit } from '@/lib/rbac';
import { sendWhatsAppNotification } from '@/lib/whatsapp';
import { sendOrderDeliveredEmail, sendEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

// Validated state machine transitions
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  PENDING: ['ORDER_CONFIRMED', 'BAKING', 'CANCELLED'],
  ORDER_PLACED: ['ORDER_CONFIRMED', 'BAKING', 'CANCELLED'],
  ORDER_CONFIRMED: ['BAKING', 'CANCELLED'],
  BAKING: ['DECORATION', 'QUALITY_CHECK', 'READY_FOR_DISPATCH', 'DISPATCHED', 'CANCELLED'],
  DECORATION: ['QUALITY_CHECK', 'READY_FOR_DISPATCH', 'CANCELLED'],
  QUALITY_CHECK: ['READY_FOR_DISPATCH', 'DISPATCHED', 'CANCELLED'],
  READY_FOR_DISPATCH: ['DISPATCHED', 'CANCELLED'],
  DISPATCHED: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id: params.id }, { orderNumber: params.id }],
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const [admin, customer] = await Promise.all([getAdminSession(), getCustomerSession()]);
    const isAuthorizedOwner = Boolean(admin) || Boolean(customer && order.customerId === customer.id);

    if (isAuthorizedOwner) {
      return NextResponse.json({ order });
    }

    // Public tracking view: strip sensitive PII (phone, email, street address, internal notes)
    return NextResponse.json({
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customerName.split(' ')[0],
        locality: order.locality,
        slotDate: order.slotDate,
        slotWindow: order.slotWindow,
        orderStatus: order.orderStatus,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        subtotal: order.subtotal,
        deliveryCharge: order.deliveryCharge,
        discountAmount: order.discountAmount,
        totalAmount: order.totalAmount,
        assignedFleet: order.assignedFleet,
        riderName: order.riderName,
        trackingUrl: order.trackingUrl,
        createdAt: order.createdAt,
        items: order.items,
        statusHistory: order.statusHistory,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to fetch order', details: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      orderStatus,
      assignedFleet,
      riderName,
      riderPhone,
      trackingUrl,
      paymentStatus,
      internalNotes,
      prepChecklist,
      note,
    } = body;

    const existing = await prisma.order.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // RBAC Check: Kitchen staff can only update preparation stages & checklist, never financial fields
    if (paymentStatus !== undefined && !hasPermission(admin.role, 'MANAGE_ORDERS')) {
      return NextResponse.json(
        { error: 'Forbidden: Your role cannot modify payment status.' },
        { status: 403 }
      );
    }

    if (orderStatus && orderStatus !== existing.orderStatus) {
      const kitchenAllowed = ['ORDER_CONFIRMED', 'BAKING', 'DECORATION', 'QUALITY_CHECK', 'READY_FOR_DISPATCH'];
      const isKitchenStep = kitchenAllowed.includes(orderStatus);
      const canDoKitchen = hasPermission(admin.role, 'UPDATE_KITCHEN_PREP');
      const canDoOrders = hasPermission(admin.role, 'MANAGE_ORDERS') || hasPermission(admin.role, 'MANAGE_DELIVERY');

      if (!canDoOrders && !(isKitchenStep && canDoKitchen)) {
        return NextResponse.json({ error: 'Forbidden: Insufficient permissions for this status.' }, { status: 403 });
      }

      const allowedNext = ALLOWED_TRANSITIONS[existing.orderStatus] || [];
      if (!allowedNext.includes(orderStatus)) {
        return NextResponse.json(
          { error: `Invalid status transition from ${existing.orderStatus} to ${orderStatus}.` },
          { status: 400 }
        );
      }
    }

    const nextPaymentStatus =
      paymentStatus !== undefined
        ? paymentStatus
        : orderStatus === 'DELIVERED' && existing.paymentMethod === 'COD'
        ? 'COD_COLLECTED'
        : undefined;

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: {
        ...(orderStatus && { orderStatus }),
        ...(assignedFleet !== undefined && { assignedFleet }),
        ...(riderName !== undefined && { riderName }),
        ...(riderPhone !== undefined && { riderPhone }),
        ...(trackingUrl !== undefined && { trackingUrl }),
        ...(internalNotes !== undefined && { internalNotes }),
        ...(prepChecklist !== undefined && { prepChecklist }),
        ...(nextPaymentStatus !== undefined && { paymentStatus: nextPaymentStatus }),
        ...(orderStatus === 'DISPATCHED' && { dispatchedAt: new Date() }),
        ...(orderStatus === 'DELIVERED' && { deliveredAt: new Date() }),
        ...(orderStatus && {
          statusHistory: {
            create: {
              status: orderStatus,
              note: note || `Status updated to ${orderStatus}`,
              changedBy: `${admin.name} (${admin.role})`,
            },
          },
        }),
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });

    await logAdminAudit(
      admin,
      orderStatus ? `ORDER_STATUS_${orderStatus}` : 'ORDER_UPDATED',
      updatedOrder.orderNumber,
      note || undefined
    );

    if (
      orderStatus &&
      ['ORDER_CONFIRMED', 'BAKING', 'READY_FOR_DISPATCH', 'DISPATCHED', 'DELIVERED'].includes(orderStatus)
    ) {
      const riderInfo =
        orderStatus === 'DISPATCHED' && updatedOrder.riderName
          ? ` Assigned Rider: ${updatedOrder.riderName} (${updatedOrder.assignedFleet || 'Delivery Partner'}, ${updatedOrder.riderPhone || ''}).`
          : '';
      await sendWhatsAppNotification({
        recipientPhone: updatedOrder.customerPhone,
        channel: 'WHATSAPP_CUSTOMER',
        templateName: `order_${orderStatus.toLowerCase()}`,
        messageText: `Hi ${updatedOrder.customerName}! Update from Anvika Bakers (Gomti Nagar): Your order #${updatedOrder.orderNumber} is now ${orderStatus.replace(/_/g, ' ')}.${riderInfo}`,
      });
    }

    if (orderStatus === 'DELIVERED' && updatedOrder.customerEmail) {
      await sendOrderDeliveredEmail({
        orderNumber: updatedOrder.orderNumber,
        customerName: updatedOrder.customerName,
        customerEmail: updatedOrder.customerEmail,
        address: updatedOrder.address,
        locality: updatedOrder.locality,
        pincode: updatedOrder.pincode,
        slotDate: updatedOrder.slotDate,
        slotWindow: updatedOrder.slotWindow,
        subtotal: updatedOrder.subtotal,
        deliveryCharge: updatedOrder.deliveryCharge,
        discountAmount: updatedOrder.discountAmount,
        couponCode: updatedOrder.couponCode,
        totalAmount: updatedOrder.totalAmount,
        paymentMethod: updatedOrder.paymentMethod,
        paymentStatus: updatedOrder.paymentStatus,
        items: updatedOrder.items,
      });
    }

    if (paymentStatus === 'REFUNDED' && updatedOrder.customerEmail) {
      await sendEmail({
        to: updatedOrder.customerEmail,
        subject: `Refund Processed for #${updatedOrder.orderNumber} — Anvika Bakers`,
        html: `
          <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #bbf7d0;border-radius:16px;">
            <h2 style="margin:0 0 10px;color:#0f6e2e;">Refund Processed (#${updatedOrder.orderNumber})</h2>
            <p style="color:#444;font-size:14px;line-height:1.5;">
              Hi ${updatedOrder.customerName},<br/>
              Your refund of <strong>₹${updatedOrder.totalAmount.toLocaleString('en-IN')}</strong> for order <strong>#${updatedOrder.orderNumber}</strong> has been initiated.
            </p>
            <p style="color:#666;font-size:12px;">
              Online/UPI refunds appear within 5–7 business days. Thank you for giving us the opportunity to make it right.
            </p>
          </div>
        `,
      });
    }

    return NextResponse.json({ order: updatedOrder });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to update order status', details: error.message },
      { status: 500 }
    );
  }
}
