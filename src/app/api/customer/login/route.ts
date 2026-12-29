import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { signCustomerToken } from '@/lib/auth';
import { enforceRateLimit } from '@/lib/rate-limit';
import { sendLoginAlertEmail } from '@/lib/email';

export async function POST(req: Request) {
  const limited = await enforceRateLimit(req, 'customer-login', 10, 15 * 60 * 1000);
  if (limited) return limited;

  try {
    const { identifier, password } = await req.json();

    if (!identifier?.trim() || !password) {
      return NextResponse.json(
        { error: 'Email/Phone and Password are required.' },
        { status: 400 }
      );
    }

    const clean = identifier.trim().toLowerCase();
    const digits = identifier.replace(/\D/g, '').slice(-10);

    const customer = await prisma.customerUser.findFirst({
      where: {
        OR: [{ email: clean }, ...(digits.length === 10 ? [{ phone: digits }] : [])],
      },
    });

    if (!customer) {
      return NextResponse.json(
        { error: 'Invalid credentials. Please check your email/phone and password.' },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(password, customer.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { error: 'Invalid credentials. Please check your email/phone and password.' },
        { status: 401 }
      );
    }

    const token = signCustomerToken({
      id: customer.id,
      email: customer.email,
      fullName: customer.fullName,
      phone: customer.phone,
    });

    await prisma.customerUser.update({
      where: { id: customer.id },
      data: { lastLoginAt: new Date() },
    });

    await prisma.userSession.create({
      data: {
        userType: 'CUSTOMER',
        customerId: customer.id,
        deviceInfo: 'Web Browser',
        browser: req.headers.get('user-agent')?.slice(0, 60) || 'Browser',
        location: 'Lucknow, India',
      },
    });

    await sendLoginAlertEmail(customer.email, customer.fullName);

    const res = NextResponse.json({
      success: true,
      customer: {
        id: customer.id,
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
      },
    });

    res.cookies.set('anvika_customer_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    return res;
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Login failed', details: err.message },
      { status: 500 }
    );
  }
}
