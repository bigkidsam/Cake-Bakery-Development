import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const addons = await prisma.addon.findMany({
      where: { isAvailable: true },
      orderBy: { price: 'asc' },
    });
    return NextResponse.json({ addons });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to fetch addons', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, category, price, imageUrl, isAvailable } = body;

    if (!name || price === undefined) {
      return NextResponse.json(
        { error: 'Name and price are required' },
        { status: 400 }
      );
    }

    const addon = await prisma.addon.create({
      data: {
        name,
        category: category || 'party',
        price: Number(price),
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=400&q=80',
        isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
      },
    });

    return NextResponse.json({ addon }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to create addon', details: error.message },
      { status: 500 }
    );
  }
}
