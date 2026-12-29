import { NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { isEmailConfigured, sendPasswordResetEmail } from '@/lib/email';

export async function POST(req: Request) {
  try {
    const { email, resetToken, newPassword } = await req.json();

    // Step 2: Complete Reset with token
    if (resetToken && newPassword) {
      if (newPassword.length < 6) {
        return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
      }
      const user = await prisma.customerUser.findFirst({
        where: {
          resetToken,
          resetExpiry: { gt: new Date() },
        },
      });
      if (!user) {
        return NextResponse.json({ error: 'Invalid or expired reset token.' }, { status: 400 });
      }

      const passwordHash = await bcrypt.hash(newPassword, 10);
      await prisma.customerUser.update({
        where: { id: user.id },
        data: { passwordHash, resetToken: null, resetExpiry: null },
      });

      return NextResponse.json({ success: true, message: 'Password has been reset successfully.' });
    }

    // Step 1: Request reset token
    if (!email?.trim()) {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 });
    }

    const user = await prisma.customerUser.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      return NextResponse.json({
        success: true,
        message: 'If an account exists for that email, a reset link has been prepared.',
      });
    }

    const token = crypto.randomBytes(20).toString('hex');
    const expiry = new Date(Date.now() + 30 * 60 * 1000); // 30 mins

    await prisma.customerUser.update({
      where: { id: user.id },
      data: { resetToken: token, resetExpiry: expiry },
    });

    const origin =
      process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : null) ||
      req.headers.get('origin') ||
      'https://cake-bakery-development-jbzi.vercel.app';
    const resetUrl = `${origin}/forgot-password?token=${token}`;

    if (isEmailConfigured()) {
      const emailResult = await sendPasswordResetEmail(user.email, user.fullName, resetUrl, token);
      if (!emailResult.sent) {
        return NextResponse.json(
          { error: `Could not send reset email (${emailResult.error || 'SMTP error'}).` },
          { status: 500 }
        );
      }
      return NextResponse.json({
        success: true,
        message: 'Password reset link & token sent to your registered email.',
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Reset token generated (Add RESEND_API_KEY in Vercel to send real emails).',
      demoResetToken: token,
    });
  } catch (err: any) {
    return NextResponse.json({ error: 'Password reset failed', details: err.message }, { status: 500 });
  }
}
