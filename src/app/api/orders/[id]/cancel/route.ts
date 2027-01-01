import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/auth';
import { enforceRateLimit } from '@/lib/rate-limit';
import { sendWhatsAppNotification } from '@/lib/whatsapp';
import { sendEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

const CANCELLABLE_STATUSES = ['PENDING', 'ORDER_PLACED', 'ORDER_CONFIRMED'];

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const limited = await enforceRateLimit(req, 'cancel-order', 10, 15 * 60 * 1000);
  if (limited) return limited;

  try {
    const body = await req.json().catch(() => ({}));
    const rawPhone = String(body?.phone || '').replace(/\D/g, '').slice(-10);
    const reason = String(body?.reason || '').trim();

    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id: params.id }, { orderNumber: params.id }],
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const customerSession = await getCustomerSession();
    const isOwner = Boolean(customerSession?.id && order.customerId === customerSession.id);
    const orderPhone = order.customerPhone.replace(/\D/g, '').slice(-10);
    const phoneMatches = rawPhone.length === 10 && rawPhone === orderPhone;

    if (!isOwner && !phoneMatches) {
      return NextResponse.json(
        { error: 'Please enter the 10-digit mobile number used for this order to cancel.' },
        { status: 403 }
      );
    }

    if (order.orderStatus === 'CANCELLED') {
      return NextResponse.json({ error: 'This order is already cancelled.' }, { status: 400 });
    }

    if (!CANCELLABLE_STATUSES.includes(order.orderStatus)) {
      return NextResponse.json(
        {
          error:
            'Your cake is already being baked/prepared in the kitchen and cannot be cancelled online. Please call Gomti Nagar Kitchen (+91 98765 43210).',
        },
        { status: 400 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
        orderStatus: 'CANCELLED',
        statusHistory: {
          create: {
            status: 'CANCELLED',
            note: reason ? `Cancelled by customer: ${reason}` : 'Cancelled by customer',
            changedBy: 'CUSTOMER',
          },
        },
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });

    const adminPhone = process.env.WHATSAPP_ADMIN_PHONE || '919876543210';
    await sendWhatsAppNotification({
      recipientPhone: adminPhone,
      channel: 'WHATSAPP_ADMIN',
      templateName: 'order_cancelled',
      messageText: `❌ ORDER CANCELLED #${updatedOrder.orderNumber}\nCustomer: ${updatedOrder.customerName} (${updatedOrder.customerPhone})\nReason: ${reason || 'Not specified'}`,
    });

    if (updatedOrder.customerEmail) {
      await sendEmail({
        to: updatedOrder.customerEmail,
        subject: `Order Cancelled #${updatedOrder.orderNumber} — Anvika Bakers`,
        html: `
          <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:16px;">
            <h2 style="margin:0 0 10px;color:#111111;">Order Cancelled (#${updatedOrder.orderNumber})</h2>
            <p style="color:#444;font-size:14px;line-height:1.5;">
              Hi ${updatedOrder.customerName},<br/>
              Your order <strong>#${updatedOrder.orderNumber}</strong> (₹${updatedOrder.totalAmount.toLocaleString('en-IN')}) has been cancelled as requested.
            </p>
            ${reason ? `<p style="color:#666;font-size:13px;"><strong>Reason:</strong> ${reason}</p>` : ''}
            <p style="color:#666;font-size:12px;">If you paid online, any applicable refund will be processed within 5–7 business days.</p>
          </div>
        `,
      });
    }

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to cancel order', details: err.message },
      { status: 500 }
    );
  }
}
