import { prisma } from '@/lib/prisma';

interface WhatsAppParams {
  recipientPhone: string;
  channel: 'WHATSAPP_ADMIN' | 'WHATSAPP_CUSTOMER';
  templateName: string;
  messageText: string;
}

export async function sendWhatsAppNotification({
  recipientPhone,
  channel,
  templateName,
  messageText,
}: WhatsAppParams) {
  const token = process.env.WHATSAPP_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const cleanPhone = recipientPhone.replace(/\D/g, '');
  const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
  const waMeFallbackUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(messageText)}`;

  // If official WhatsApp Business API credentials are not configured, log as PENDING_CONFIG
  if (!token || !phoneNumberId) {
    await prisma.notificationLog.create({
      data: {
        recipient: formattedPhone,
        channel,
        template: templateName,
        payload: messageText,
        status: 'PENDING_CONFIG',
      },
    });
    return {
      sent: false,
      status: 'PENDING_CONFIG',
      message: 'WhatsApp Business API credentials pending configuration in .env',
      waMeFallbackUrl,
    };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v19.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: formattedPhone,
        type: 'text',
        text: { body: messageText },
      }),
    });

    const status = res.ok ? 'SENT' : 'FAILED';
    await prisma.notificationLog.create({
      data: {
        recipient: formattedPhone,
        channel,
        template: templateName,
        payload: messageText,
        status,
      },
    });

    return { sent: res.ok, status, waMeFallbackUrl };
  } catch {
    await prisma.notificationLog.create({
      data: {
        recipient: formattedPhone,
        channel,
        template: templateName,
        payload: messageText,
        status: 'FAILED',
      },
    });
    return { sent: false, status: 'FAILED', waMeFallbackUrl };
  }
}
