import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, category, description, imageUrl, galleryJson, ingredientsJson, isPhotoCake, isActive, variants } = body;

    // Update main product details
    await prisma.product.update({
      where: { id: params.id },
      data: {
        ...(name && { name }),
        ...(category && { category }),
        ...(description !== undefined && { description }),
        ...(imageUrl && { imageUrl }),
        ...(galleryJson !== undefined && { galleryJson }),
        ...(isPhotoCake !== undefined && { isPhotoCake: Boolean(isPhotoCake) }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
      },
    });

    if (ingredientsJson !== undefined) {
      await prisma.$executeRaw`UPDATE Product SET ingredientsJson = ${ingredientsJson ?? null} WHERE id = ${params.id}`;
    }

    // If variants were supplied, update or recreate them
    if (variants && Array.isArray(variants)) {
      await prisma.productVariant.deleteMany({ where: { productId: params.id } });
      await prisma.productVariant.createMany({
        data: variants.map((v: { weightLabel: string; price: number }) => ({
          productId: params.id,
          weightLabel: v.weightLabel,
          price: Number(v.price),
        })),
      });
    }

    const fullProduct = await prisma.product.findUnique({
      where: { id: params.id },
      include: { variants: true },
    });

    return NextResponse.json({ product: fullProduct });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to update product', details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await prisma.product.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, message: 'Product deleted' });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to delete product', details: error.message },
      { status: 500 }
    );
  }
}
