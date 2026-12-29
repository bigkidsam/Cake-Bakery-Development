import nodemailer from 'nodemailer';

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export function isEmailConfigured(): boolean {
  return Boolean(
    (process.env.SMTP_USER && process.env.SMTP_PASS) || process.env.RESEND_API_KEY
  );
}

/**
 * Sends a transactional email via Nodemailer (SMTP/Gmail) or Resend REST API.
 * Fails gracefully so auth/checkout flows are never blocked if email is unconfigured.
 */
export async function sendEmail({
  to,
  subject,
  html,
}: SendEmailParams): Promise<{ sent: boolean; error?: string }> {
  // 1. Prefer Nodemailer SMTP (Gmail / custom SMTP) if configured
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const port = Number(process.env.SMTP_PORT || 465);
      const cleanPass = process.env.SMTP_PASS.replace(/\s+/g, '');
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port,
        secure: port === 465,
        auth: {
          user: process.env.SMTP_USER.trim(),
          pass: cleanPass,
        },
      });

      const from =
        process.env.EMAIL_FROM || `Anvika Bakers <${process.env.SMTP_USER.trim()}>`;
      await transporter.sendMail({ from, to, subject, html });
      return { sent: true };
    } catch (err: any) {
      console.error('[Email SMTP Error]', err?.message || err);
      return { sent: false, error: err?.message || 'SMTP send failed' };
    }
  }

  // 2. Fallback to Resend API if RESEND_API_KEY is configured
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false, error: 'No email provider configured' };
  }

  const from = process.env.EMAIL_FROM || 'Anvika Bakers <onboarding@resend.dev>';

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [to], subject, html }),
    });

    if (!res.ok) {
      const text = await res.text();
      return { sent: false, error: text || `HTTP ${res.status}` };
    }

    return { sent: true };
  } catch (err: any) {
    return { sent: false, error: err?.message || 'Network error' };
  }
}

export async function sendPasswordResetEmail(
  to: string,
  fullName: string,
  resetUrl: string,
  token: string
) {
  return sendEmail({
    to,
    subject: 'Reset your Anvika Bakers password',
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:16px;">
        <h2 style="margin:0 0 12px;color:#111111;">Reset Your Password</h2>
        <p style="color:#444;font-size:14px;line-height:1.5;">
          Hi ${fullName || 'there'},<br/>
          We received a request to reset your Anvika Bakers password. Click the button below within 30 minutes:
        </p>
        <p style="margin:24px 0;">
          <a href="${resetUrl}" style="background:#111111;color:#ffffff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:700;font-size:14px;">
            Reset Password
          </a>
        </p>
        <p style="color:#666;font-size:12px;">
          Or paste this token manually: <strong>${token}</strong>
        </p>
      </div>
    `,
  });
}

export async function sendLoginAlertEmail(to: string, fullName: string) {
  const timeStr = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  return sendEmail({
    to,
    subject: 'New sign-in to your Anvika Bakers account',
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:16px;">
        <h2 style="margin:0 0 12px;color:#111111;">Sign-In Alert</h2>
        <p style="color:#444;font-size:14px;line-height:1.5;">
          Hi ${fullName || 'there'},<br/>
          A new sign-in to your Anvika Bakers account was recorded on <strong>${timeStr} IST</strong>.
        </p>
        <p style="color:#666;font-size:12px;">
          If this was you, no action is needed. If not, please reset your password immediately.
        </p>
      </div>
    `,
  });
}

export async function sendWelcomeEmail(to: string, fullName: string) {
  return sendEmail({
    to,
    subject: 'Welcome to Anvika Bakers, Lucknow!',
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:16px;">
        <h2 style="margin:0 0 12px;color:#111111;">Welcome to Anvika Bakers!</h2>
        <p style="color:#444;font-size:14px;line-height:1.5;">
          Hi ${fullName || 'there'},<br/>
          Thank you for joining Anvika Bakers (100% Pure Vegetarian &amp; Eggless Patisserie, Gomti Nagar, Lucknow).
        </p>
        <p style="color:#444;font-size:14px;">
          You can now save delivery addresses, design custom cakes, and track live orders anytime.
        </p>
      </div>
    `,
  });
}

export interface OrderReceiptData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  address: string;
  locality: string;
  pincode: string;
  slotDate: string;
  slotWindow: string;
  subtotal: number;
  deliveryCharge: number;
  discountAmount: number;
  couponCode?: string | null;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  items: Array<{
    productName: string;
    weight: string;
    quantity: number;
    unitPrice: number;
  }>;
}

function getSiteOrigin(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return 'https://cake-bakery-development.vercel.app';
}

function buildReceiptHtml(
  order: OrderReceiptData,
  heading: string,
  subtitle: string,
  ctaLabel: string,
  ctaUrl: string
): string {
  const rows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #f0ebe3;font-size:13px;color:#222;">
          ${item.productName} (${item.weight}) &times; ${item.quantity}
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #f0ebe3;font-size:13px;color:#222;text-align:right;font-weight:600;">
          &#8377;${(item.unitPrice * item.quantity).toLocaleString('en-IN')}
        </td>
      </tr>`
    )
    .join('');

  return `
    <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #eadbc8;border-radius:18px;background:#ffffff;">
      <div style="border-bottom:1px solid #f0ebe3;padding-bottom:14px;margin-bottom:16px;">
        <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#75102E;">
          Anvika Bakers • Gomti Nagar, Lucknow
        </p>
        <h2 style="margin:6px 0 4px;color:#111111;font-size:20px;">${heading}</h2>
        <p style="margin:0;color:#555;font-size:13px;">${subtitle}</p>
      </div>

      <div style="background:#faf7f2;border-radius:12px;padding:12px 14px;margin-bottom:16px;font-size:13px;color:#333;">
        <p style="margin:0 0 4px;"><strong>Order ID:</strong> #${order.orderNumber}</p>
        <p style="margin:0 0 4px;"><strong>Delivery Slot:</strong> ${order.slotDate} (${order.slotWindow})</p>
        <p style="margin:0 0 4px;"><strong>Deliver To:</strong> ${order.customerName} — ${order.address}, ${order.locality} - ${order.pincode}</p>
        <p style="margin:0;"><strong>Payment:</strong> ${order.paymentMethod} (${order.paymentStatus.replace(/_/g, ' ')})</p>
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:14px;">
        <thead>
          <tr>
            <th style="text-align:left;padding-bottom:6px;border-bottom:2px solid #eadbc8;font-size:11px;text-transform:uppercase;color:#777;">Item</th>
            <th style="text-align:right;padding-bottom:6px;border-bottom:2px solid #eadbc8;font-size:11px;text-transform:uppercase;color:#777;">Amount</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <div style="font-size:13px;color:#444;space-y:4px;">
        <p style="margin:4px 0;display:flex;justify-content:space-between;">
          <span>Subtotal:</span> <strong>&#8377;${order.subtotal.toLocaleString('en-IN')}</strong>
        </p>
        <p style="margin:4px 0;display:flex;justify-content:space-between;">
          <span>Delivery Fee:</span> <strong>${order.deliveryCharge === 0 ? 'FREE' : `&#8377;${order.deliveryCharge}`}</strong>
        </p>
        ${
          order.discountAmount > 0
            ? `<p style="margin:4px 0;color:#0f6e2e;">Coupon (${order.couponCode || 'DISCOUNT'}): <strong>-&#8377;${order.discountAmount}</strong></p>`
            : ''
        }
        <p style="margin:10px 0 0;padding-top:10px;border-top:2px solid #111111;font-size:16px;color:#111111;">
          <strong>Total: &#8377;${order.totalAmount.toLocaleString('en-IN')}</strong>
        </p>
      </div>

      <p style="margin:22px 0 8px;text-align:center;">
        <a href="${ctaUrl}" style="display:inline-block;background:#111111;color:#ffffff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:700;font-size:13px;">
          ${ctaLabel}
        </a>
      </p>
      <p style="margin:0;text-align:center;font-size:11px;color:#888;">
        100% Pure Vegetarian &amp; Eggless Patisserie • Thank you for celebrating with us!
      </p>
    </div>
  `;
}

export async function sendOrderReceiptEmail(order: OrderReceiptData) {
  const trackUrl = `${getSiteOrigin()}/track/${encodeURIComponent(order.orderNumber)}`;
  return sendEmail({
    to: order.customerEmail,
    subject: `Order Confirmed #${order.orderNumber} — Anvika Bakers Receipt`,
    html: buildReceiptHtml(
      order,
      `Order Placed Successfully! #${order.orderNumber}`,
      `Hi ${order.customerName}, we have received your order and our kitchen will begin fresh preparation shortly.`,
      'Track Live Order →',
      trackUrl
    ),
  });
}

export async function sendOrderDeliveredEmail(order: OrderReceiptData) {
  const trackUrl = `${getSiteOrigin()}/track/${encodeURIComponent(order.orderNumber)}`;
  return sendEmail({
    to: order.customerEmail,
    subject: `Delivered #${order.orderNumber} — Thank You from Anvika Bakers!`,
    html: buildReceiptHtml(
      order,
      `Order Delivered Successfully! 🎉`,
      `Hi ${order.customerName}, your order #${order.orderNumber} has been delivered. Here is your final receipt.`,
      'View Order & Rate Us →',
      trackUrl
    ),
  });
}
