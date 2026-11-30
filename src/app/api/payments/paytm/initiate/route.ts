import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { orderNumber } = await req.json();
    const mid = process.env.PAYTM_MID;
    const merchantKey = process.env.PAYTM_MERCHANT_KEY;

    if (!mid || !merchantKey) {
      return NextResponse.json(
        {
          configured: false,
          status: 'PENDING_CONFIGURATION',
          message:
            'Paytm Payment Gateway credentials (PAYTM_MID and PAYTM_MERCHANT_KEY) are pending configuration in .env. Please use Cash on Delivery for now.',
        },
        { status: 503 }
      );
    }

    const order = await prisma.order.findUnique({ where: { orderNumber } });
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (order.paymentStatus === 'SUCCESSFUL') {
      return NextResponse.json({ error: 'Order is already paid.' }, { status: 400 });
    }

    // Server-side Paytm Initiate Transaction API structure
    const paytmEnv = process.env.PAYTM_ENV === 'production' ? 'securegw.paytm.in' : 'securegw-stage.paytm.in';
    return NextResponse.json({
      configured: true,
      mid,
      orderId: order.orderNumber,
      amount: order.totalAmount.toFixed(2),
      gatewayHost: paytmEnv,
      message: 'Ready to initiate Paytm checksum transaction.',
    });
  } catch (err: any) {
    return NextResponse.json({ error: 'Paytm initiation error', details: err.message }, { status: 500 });
  }
}
