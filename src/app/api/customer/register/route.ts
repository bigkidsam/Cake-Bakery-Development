import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { signCustomerToken } from '@/lib/auth';
import { sendWelcomeEmail } from '@/lib/email';

export async function POST(req: Request) {
  try {
    const { fullName, email, phone, password } = await req.json();

    if (!fullName?.trim() || !email?.trim() || !phone?.trim() || !password) {
      return NextResponse.json(
        { error: 'Full Name, Mobile Number, Email, and Password are required.' },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (cleanPhone.length !== 10) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    const existing = await prisma.customerUser.findFirst({
      where: {
        OR: [{ email: email.toLowerCase().trim() }, { phone: cleanPhone }],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email or mobile number already exists.' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const customer = await prisma.customerUser.create({
      data: {
        fullName: fullName.trim(),
        email: email.toLowerCase().trim(),
        phone: cleanPhone,
        passwordHash,
      },
    });

    const token = signCustomerToken({
      id: customer.id,
      email: customer.email,
      fullName: customer.fullName,
      phone: customer.phone,
    });

    await sendWelcomeEmail(customer.email, customer.fullName);

    const res = NextResponse.json(
      {
        success: true,
        customer: {
          id: customer.id,
          fullName: customer.fullName,
          email: customer.email,
          phone: customer.phone,
        },
      },
      { status: 201 }
    );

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
      { error: 'Registration failed', details: err.message },
      { status: 500 }
    );
  }
}
