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
