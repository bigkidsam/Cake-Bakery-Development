import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get('all') === 'true';

    const products = await prisma.product.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: {
        variants: { where: includeInactive ? {} : { isAvailable: true } },
        reviews: { where: { isApproved: true }, select: { rating: true } },
      },
      orderBy: [{ isBestseller: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ products });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to fetch products', details: error.message },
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
    const {
      name,
      category,
      occasion,
      description,
      imageUrl,
      galleryJson,
      flavorsJson,
      ingredientsJson,
      prepTimeHours,
      isBestseller,
      isFeatured,
      isPhotoCake,
      variants,
    } = body;

    if (!name || !category || !imageUrl || !variants || variants.length === 0) {
      return NextResponse.json(
        { error: 'Name, category, imageUrl, and at least one variant are required.' },
        { status: 400 }
      );
    }

    const slug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') + `-${Date.now().toString().slice(-4)}`;

    const newProduct = await prisma.product.create({
      data: {
        name,
        slug,
        category,
        occasion: occasion || 'Birthday',
        description: description || '',
        imageUrl,
        galleryJson: galleryJson ?? null,
        ingredientsJson: ingredientsJson ?? null,
        flavorsJson: flavorsJson || JSON.stringify(['Belgian Chocolate', 'Vanilla Cream']),
        prepTimeHours: Number(prepTimeHours || 3),
        isBestseller: Boolean(isBestseller),
        isFeatured: Boolean(isFeatured),
        isPhotoCake: Boolean(isPhotoCake),
        variants: {
          create: variants.map((v: { weightLabel: string; price: number }) => ({
            weightLabel: v.weightLabel,
            price: Number(v.price),
          })),
        },
      },
      include: { variants: true },
    });

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to create product', details: error.message },
      { status: 500 }
    );
  }
}
