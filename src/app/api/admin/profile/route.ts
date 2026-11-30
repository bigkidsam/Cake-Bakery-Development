import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { logAdminAudit } from '@/lib/rbac';

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let admin = await prisma.adminUser.findUnique({
    where: { id: session.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      avatarUrl: true,
      phone: true,
      jobTitle: true,
      preferredLanguage: true,
      timeZone: true,
      status: true,
      twoFactorEnabled: true,
      emailVerified: true,
      phoneVerified: true,
      lastLoginAt: true,
      createdAt: true,
      preferences: true,
      sessions: { where: { isActive: true }, orderBy: { lastActiveAt: 'desc' } },
      securityEvents: { orderBy: { createdAt: 'desc' }, take: 20 },
    },
  });

  if (!admin) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (!admin.preferences) {
    const prefs = await prisma.adminPreference.create({ data: { adminId: admin.id } });
    admin = { ...admin, preferences: prefs };
  }

  return NextResponse.json({
    admin,
    integrations: {
      paytmConfigured: Boolean(process.env.PAYTM_MID && process.env.PAYTM_MERCHANT_KEY),
      whatsappConfigured: Boolean(process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    },
  });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();

    // Never allow self-role escalation through profile endpoint
    if (body.role !== undefined) {
      return NextResponse.json(
        { error: 'Forbidden: Administrators cannot modify their own role through profile settings.' },
        { status: 403 }
      );
    }

    // 1. Change Password
    if (body.newPassword) {
      if (!body.currentPassword || body.newPassword.length < 8) {
        return NextResponse.json(
          { error: 'Current password and new password (min 8 chars) required.' },
          { status: 400 }
        );
      }
      const user = await prisma.adminUser.findUnique({ where: { id: session.id } });
      if (!user || !(await bcrypt.compare(body.currentPassword, user.passwordHash))) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
      }
      const passwordHash = await bcrypt.hash(body.newPassword, 10);
      await prisma.adminUser.update({ where: { id: session.id }, data: { passwordHash } });
      await prisma.securityEvent.create({
        data: { adminId: session.id, eventType: 'PASSWORD_CHANGED', details: 'Admin password updated' },
      });
      await logAdminAudit(session, 'ADMIN_PASSWORD_CHANGED', session.id);
      return NextResponse.json({ success: true, message: 'Password updated securely.' });
    }

    // 2. Toggle 2FA
    if (body.twoFactorEnabled !== undefined) {
      const enabled = Boolean(body.twoFactorEnabled);
      await prisma.adminUser.update({
        where: { id: session.id },
        data: { twoFactorEnabled: enabled },
      });
      await prisma.securityEvent.create({
        data: {
          adminId: session.id,
          eventType: '2FA_TOGGLED',
          details: `Two-factor authentication ${enabled ? 'enabled' : 'disabled'}`,
        },
      });
      return NextResponse.json({ success: true, twoFactorEnabled: enabled });
    }

    // 3. Revoke Session
    if (body.revokeSessionId) {
      await prisma.userSession.updateMany({
        where: { id: body.revokeSessionId, adminId: session.id },
        data: { isActive: false },
      });
      await prisma.securityEvent.create({
        data: { adminId: session.id, eventType: 'SESSION_REVOKED', details: `Session ${body.revokeSessionId} revoked` },
      });
      return NextResponse.json({ success: true });
    }

    // 4. Update Admin Dashboard & Notification Preferences
    if (body.preferences) {
      const p = body.preferences;
      const updatedPrefs = await prisma.adminPreference.upsert({
        where: { adminId: session.id },
        update: {
          ...(p.defaultLandingPage !== undefined && { defaultLandingPage: p.defaultLandingPage }),
          ...(p.defaultOrderView !== undefined && { defaultOrderView: p.defaultOrderView }),
          ...(p.defaultDateRange !== undefined && { defaultDateRange: p.defaultDateRange }),
          ...(p.density !== undefined && { density: p.density }),
          ...(p.notifyNewOrder !== undefined && { notifyNewOrder: Boolean(p.notifyNewOrder) }),
          ...(p.notifyPaymentFail !== undefined && { notifyPaymentFail: Boolean(p.notifyPaymentFail) }),
          ...(p.notifyCancellation !== undefined && { notifyCancellation: Boolean(p.notifyCancellation) }),
          ...(p.notifyDelayedDelivery !== undefined && { notifyDelayedDelivery: Boolean(p.notifyDelayedDelivery) }),
          ...(p.notifyLowStock !== undefined && { notifyLowStock: Boolean(p.notifyLowStock) }),
          ...(p.channelInApp !== undefined && { channelInApp: Boolean(p.channelInApp) }),
          ...(p.channelEmail !== undefined && { channelEmail: Boolean(p.channelEmail) }),
          ...(p.channelWhatsapp !== undefined && { channelWhatsapp: Boolean(p.channelWhatsapp) }),
        },
        create: { adminId: session.id },
      });
      return NextResponse.json({ success: true, preferences: updatedPrefs });
    }

    // 5. Update Personal Information
    const updated = await prisma.adminUser.update({
      where: { id: session.id },
      data: {
        ...(body.name?.trim() && { name: body.name.trim() }),
        ...(body.avatarUrl !== undefined && { avatarUrl: body.avatarUrl }),
        ...(body.phone !== undefined && { phone: body.phone }),
        ...(body.jobTitle !== undefined && { jobTitle: body.jobTitle }),
        ...(body.preferredLanguage !== undefined && { preferredLanguage: body.preferredLanguage }),
        ...(body.timeZone !== undefined && { timeZone: body.timeZone }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        phone: true,
        jobTitle: true,
        preferredLanguage: true,
        timeZone: true,
      },
    });
    await logAdminAudit(session, 'ADMIN_PROFILE_UPDATED', session.id);
    return NextResponse.json({ success: true, admin: updated });
  } catch (err: any) {
    return NextResponse.json({ error: 'Profile update failed', details: err.message }, { status: 500 });
  }
}
