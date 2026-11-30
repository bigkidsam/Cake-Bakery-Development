import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/auth';

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  let customer = await prisma.customerUser.findUnique({
    where: { id: session.id },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      avatarUrl: true,
      dateOfBirth: true,
      gender: true,
      preferredLanguage: true,
      city: true,
      emailVerified: true,
      phoneVerified: true,
      lastLoginAt: true,
      deletionRequestedAt: true,
      createdAt: true,
      addresses: { orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] },
      orders: {
        include: { items: true, statusHistory: { orderBy: { createdAt: 'desc' } } },
        orderBy: { createdAt: 'desc' },
      },
      wishlist: {
        include: { product: { include: { variants: true } } },
        orderBy: { createdAt: 'desc' },
      },
      savedDesigns: { orderBy: { createdAt: 'desc' } },
      celebrations: { orderBy: { eventDate: 'asc' } },
      preferences: true,
      notifications: { orderBy: { createdAt: 'desc' }, take: 30 },
      sessions: { where: { isActive: true }, orderBy: { lastActiveAt: 'desc' } },
    },
  });

  if (!customer) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  // Ensure default preferences record exists
  if (!customer.preferences) {
    const prefs = await prisma.customerPreference.create({
      data: { customerId: customer.id },
    });
    customer = { ...customer, preferences: prefs };
  }

  return NextResponse.json({ authenticated: true, customer });
}

export async function PATCH(req: Request) {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();

    // 1. Password Change
    if (body.newPassword) {
      if (!body.currentPassword || body.newPassword.length < 6) {
        return NextResponse.json(
          { error: 'Current password and new password (min 6 chars) required.' },
          { status: 400 }
        );
      }
      const user = await prisma.customerUser.findUnique({ where: { id: session.id } });
      if (!user || !(await bcrypt.compare(body.currentPassword, user.passwordHash))) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
      }
      const passwordHash = await bcrypt.hash(body.newPassword, 10);
      await prisma.customerUser.update({
        where: { id: session.id },
        data: { passwordHash },
      });
      await prisma.customerNotification.create({
        data: {
          customerId: session.id,
          category: 'ACCOUNT',
          title: 'Password Updated',
          message: 'Your account password was changed successfully.',
        },
      });
      return NextResponse.json({ success: true, message: 'Password updated successfully.' });
    }

    // 2. Contact Verification Action
    if (body.action === 'VERIFY_EMAIL') {
      await prisma.customerUser.update({
        where: { id: session.id },
        data: { emailVerified: true },
      });
      return NextResponse.json({ success: true, message: 'Email verified.' });
    }
    if (body.action === 'VERIFY_PHONE') {
      await prisma.customerUser.update({
        where: { id: session.id },
        data: { phoneVerified: true },
      });
      return NextResponse.json({ success: true, message: 'Mobile number verified.' });
    }

    // 3. Request Account Deletion (retains legal transaction records)
    if (body.action === 'REQUEST_DELETION') {
      await prisma.customerUser.update({
        where: { id: session.id },
        data: { deletionRequestedAt: new Date() },
      });
      return NextResponse.json({
        success: true,
        message: 'Account deletion request recorded. Legal transaction & order records are retained per compliance requirements.',
      });
    }

    // 4. Update Cake / Communication / Privacy Preferences
    if (body.preferences) {
      const p = body.preferences;
      const updatedPrefs = await prisma.customerPreference.upsert({
        where: { customerId: session.id },
        update: {
          ...(p.favoriteFlavors !== undefined && { favoriteFlavors: p.favoriteFlavors }),
          ...(p.preferredSizes !== undefined && { preferredSizes: p.preferredSizes }),
          ...(p.favoriteCategories !== undefined && { favoriteCategories: p.favoriteCategories }),
          ...(p.sweetnessLevel !== undefined && { sweetnessLevel: p.sweetnessLevel }),
          ...(p.decorationStyle !== undefined && { decorationStyle: p.decorationStyle }),
          ...(p.dietaryNotes !== undefined && { dietaryNotes: p.dietaryNotes }),
          ...(p.emailPromos !== undefined && { emailPromos: Boolean(p.emailPromos) }),
          ...(p.whatsappPromos !== undefined && { whatsappPromos: Boolean(p.whatsappPromos) }),
          ...(p.smsPromos !== undefined && { smsPromos: Boolean(p.smsPromos) }),
          ...(p.personalizationOptIn !== undefined && { personalizationOptIn: Boolean(p.personalizationOptIn) }),
          ...(p.birthdayReminders !== undefined && { birthdayReminders: Boolean(p.birthdayReminders) }),
          ...(p.notifyOrderUpdates !== undefined && { notifyOrderUpdates: Boolean(p.notifyOrderUpdates) }),
          ...(p.notifyDeliveryUpdates !== undefined && { notifyDeliveryUpdates: Boolean(p.notifyDeliveryUpdates) }),
          ...(p.notifyOffers !== undefined && { notifyOffers: Boolean(p.notifyOffers) }),
          ...(p.channelEmail !== undefined && { channelEmail: Boolean(p.channelEmail) }),
          ...(p.channelWhatsapp !== undefined && { channelWhatsapp: Boolean(p.channelWhatsapp) }),
          ...(p.channelSms !== undefined && { channelSms: Boolean(p.channelSms) }),
          ...(p.channelWeb !== undefined && { channelWeb: Boolean(p.channelWeb) }),
        },
        create: { customerId: session.id },
      });
      return NextResponse.json({ success: true, preferences: updatedPrefs });
    }

    // 5. Update Personal Profile Info
    const updated = await prisma.customerUser.update({
      where: { id: session.id },
      data: {
        ...(body.fullName?.trim() && { fullName: body.fullName.trim() }),
        ...(body.avatarUrl !== undefined && { avatarUrl: body.avatarUrl }),
        ...(body.dateOfBirth !== undefined && { dateOfBirth: body.dateOfBirth }),
        ...(body.gender !== undefined && { gender: body.gender }),
        ...(body.preferredLanguage !== undefined && { preferredLanguage: body.preferredLanguage }),
        ...(body.city !== undefined && { city: body.city }),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        avatarUrl: true,
        dateOfBirth: true,
        gender: true,
        preferredLanguage: true,
        city: true,
      },
    });
    return NextResponse.json({ success: true, customer: updated });
  } catch (err: any) {
    return NextResponse.json({ error: 'Update failed', details: err.message }, { status: 500 });
  }
}
