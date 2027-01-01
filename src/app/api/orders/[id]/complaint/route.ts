import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/auth';
import { enforceRateLimit } from '@/lib/rate-limit';
import { sendWhatsAppNotification } from '@/lib/whatsapp';
import { sendEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const limited = await enforceRateLimit(req, 'order-complaint', 10, 15 * 60 * 1000);
  if (limited) return limited;

  try {
    const body = await req.json().catch(() => ({}));
    const rawPhone = String(body?.phone || '').replace(/\D/g, '').slice(-10);
    const issueType = String(body?.issueType || '').trim();
    const description = String(body?.description || '').trim();
    const proofImageUrl = body?.proofImageUrl ? String(body.proofImageUrl).trim() : null;

    if (!issueType || description.length < 10) {
      return NextResponse.json(
        { error: 'Please select an issue type and describe the problem (min 10 characters).' },
        { status: 400 }
      );
    }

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
        { error: 'Please enter the 10-digit mobile number used for this order.' },
        { status: 403 }
      );
    }

    if (!['DELIVERED', 'DISPATCHED'].includes(order.orderStatus)) {
      return NextResponse.json(
        { error: 'Refund complaints can only be raised after dispatch/delivery. Use Cancel Order for active orders.' },
        { status: 400 }
      );
    }

    const ticketNote = `[REFUND/COMPLAINT: ${issueType}] ${description}${proofImageUrl ? ` | Photo Proof: ${proofImageUrl}` : ''}`;
    const updatedInternalNotes = order.internalNotes
      ? `${order.internalNotes}\n${ticketNote}`
      : ticketNote;

    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
        internalNotes: updatedInternalNotes,
        statusHistory: {
          create: {
            status: 'COMPLAINT_RAISED',
            note: ticketNote,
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
      templateName: 'order_complaint',
      messageText: `⚠️ REFUND/COMPLAINT #${updatedOrder.orderNumber}\nCustomer: ${updatedOrder.customerName} (${updatedOrder.customerPhone})\nIssue: ${issueType}\nDetails: ${description}`,
    });

    const adminEmail = process.env.SMTP_USER?.trim();
    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: `⚠️ Refund/Complaint Raised for #${updatedOrder.orderNumber} (${issueType})`,
        html: `
          <div style="font-family:sans-serif;max-width:540px;margin:0 auto;padding:24px;border:1px solid #fecaca;border-radius:16px;">
            <h2 style="margin:0 0 10px;color:#991b1b;">Customer Complaint &amp; Refund Request</h2>
            <p style="font-size:14px;color:#333;"><strong>Order:</strong> #${updatedOrder.orderNumber} (₹${updatedOrder.totalAmount})</p>
            <p style="font-size:14px;color:#333;"><strong>Customer:</strong> ${updatedOrder.customerName} (${updatedOrder.customerPhone})</p>
            <p style="font-size:14px;color:#333;"><strong>Issue:</strong> ${issueType}</p>
            <p style="font-size:14px;color:#333;"><strong>Details:</strong> ${description}</p>
            ${proofImageUrl ? `<p style="font-size:13px;"><a href="${proofImageUrl}">View Uploaded Photo Proof →</a></p>` : ''}
          </div>
        `,
      });
    }

    if (updatedOrder.customerEmail) {
      await sendEmail({
        to: updatedOrder.customerEmail,
        subject: `Complaint Received for #${updatedOrder.orderNumber} — Anvika Bakers`,
        html: `
          <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:16px;">
            <h2 style="margin:0 0 10px;color:#111111;">We Received Your Refund / Quality Request</h2>
            <p style="color:#444;font-size:14px;line-height:1.5;">
              Hi ${updatedOrder.customerName},<br/>
              We're sorry your experience with order <strong>#${updatedOrder.orderNumber}</strong> wasn't perfect. Our team has received your <strong>${issueType}</strong> report and will review it within <strong>24 hours</strong>.
            </p>
            <p style="color:#666;font-size:12px;">
              Per our Refund Policy, approved refunds are processed within 5–7 business days (24–48 hrs via UPI for COD).
            </p>
          </div>
        `,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Complaint & refund request submitted. Our team will contact you within 24 hours.',
      order: updatedOrder,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to submit complaint', details: err.message },
      { status: 500 }
    );
  }
}
