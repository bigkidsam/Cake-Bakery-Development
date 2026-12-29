import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { signAdminToken } from '@/lib/auth';
import { enforceRateLimit } from '@/lib/rate-limit';
import { sendLoginAlertEmail } from '@/lib/email';

export async function POST(req: Request) {
  const limited = await enforceRateLimit(req, 'admin-login', 10, 15 * 60 * 1000);
  if (limited) return limited;

  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const admin = await prisma.adminUser.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!admin) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    if (admin.status === 'SUSPENDED') {
      return NextResponse.json(
        { error: 'This staff account has been suspended. Contact Super Admin.' },
        { status: 403 }
      );
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    await prisma.userSession.create({
      data: {
        userType: 'ADMIN',
        adminId: admin.id,
        deviceInfo: 'Admin Console',
        browser: req.headers.get('user-agent')?.slice(0, 60) || 'Browser',
        location: 'Gomti Nagar, Lucknow',
      },
    });

    await prisma.securityEvent.create({
      data: {
        adminId: admin.id,
        eventType: 'LOGIN_SUCCESS',
        details: 'Signed in to Anvika Admin Console',
        deviceInfo: req.headers.get('user-agent')?.slice(0, 60) || 'Browser',
      },
    });

    const token = signAdminToken({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });

    await sendLoginAlertEmail(admin.email, admin.name);

    const response = NextResponse.json({
      success: true,
      token,
      admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
    });

    response.cookies.set('anvika_admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Login failed', details: error.message },
      { status: 500 }
    );
  }
}
