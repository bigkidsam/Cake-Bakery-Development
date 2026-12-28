import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  let settings = await prisma.siteSetting.findUnique({ where: { id: 'default' } });
  if (!settings) {
    settings = await prisma.siteSetting.create({ data: { id: 'default' } });
  }

  return NextResponse.json({
    settings,
    integrations: {
      paytmConfigured: Boolean(process.env.PAYTM_MID && process.env.PAYTM_MERCHANT_KEY),
      whatsappConfigured: Boolean(process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    },
  });
}

export async function PUT(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const updated = await prisma.siteSetting.upsert({
    where: { id: 'default' },
    update: {
      bakeryName: body.bakeryName,
      contactPhone: body.contactPhone,
      whatsappNumber: body.whatsappNumber,
      email: body.email,
      kitchenAddress: body.kitchenAddress,
      allowGuestCheckout: Boolean(body.allowGuestCheckout),
      isGstRegistered: Boolean(body.isGstRegistered),
      gstNumber: body.gstNumber || null,
      gstRatePercent: Number(body.gstRatePercent || 0),
      cancellationPolicy: body.cancellationPolicy,
    },
    create: { id: 'default' },
  });
  return NextResponse.json({ settings: updated });
}
