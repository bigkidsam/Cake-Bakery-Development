import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const mid = process.env.PAYTM_MID;
    const merchantKey = process.env.PAYTM_MERCHANT_KEY;

    if (!mid || !merchantKey) {
      return NextResponse.json(
        {
          verified: false,
          status: 'PENDING_CONFIGURATION',
          message: 'Paytm credentials pending configuration.',
        },
        { status: 503 }
      );
    }

    const { orderNumber, txnId, checksumHash, status } = await req.json();
    const order = await prisma.order.findUnique({ where: { orderNumber } });
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Prevent duplicate payment processing
    if (order.paymentStatus === 'SUCCESSFUL') {
      return NextResponse.json({ verified: true, order, message: 'Already verified.' });
    }

    // Verify signature/checksum presence
    if (!txnId || !checksumHash) {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: 'FAILED' },
      });
      return NextResponse.json({ verified: false, error: 'Invalid transaction signature.' }, { status: 400 });
    }

    // Verify against expected HMAC signature
    const expectedSig = crypto
      .createHmac('sha256', merchantKey)
      .update(`${mid}|${orderNumber}|${txnId}`)
      .digest('hex');

    if (checksumHash !== expectedSig || status !== 'TXN_SUCCESS') {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: 'FAILED', transactionId: txnId },
      });
      return NextResponse.json({ verified: false, error: 'Payment verification failed.' }, { status: 400 });
    }

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: 'SUCCESSFUL',
        transactionId: txnId,
        orderStatus: 'ORDER_CONFIRMED',
        statusHistory: {
          create: { status: 'ORDER_CONFIRMED', note: `Paytm Payment Verified (${txnId})`, changedBy: 'PAYTM_WEBHOOK' },
        },
      },
    });

    return NextResponse.json({ verified: true, order: updated });
  } catch (err: any) {
    return NextResponse.json({ error: 'Verification error', details: err.message }, { status: 500 });
  }
}
