import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/auth';

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ designs: [] });

  const designs = await prisma.savedCakeDesign.findMany({
    where: { customerId: session.id },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ designs });
}

export async function POST(req: Request) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Please sign in to save cake designs.' }, { status: 401 });

  const body = await req.json();
  const design = await prisma.savedCakeDesign.create({
    data: {
      customerId: session.id,
      title: body.title || `${body.occasion} Custom Cake`,
      occasion: body.occasion || 'Birthday',
      weightLabel: body.weightLabel || '1kg',
      flavor: body.flavor || 'Belgian Chocolate',
      designStyle: body.designStyle || 'Signature Buttercream',
      decorations: body.decorations || null,
      cakeMessage: body.cakeMessage || null,
      estimatedPrice: Number(body.estimatedPrice || 1199),
    },
  });
  return NextResponse.json({ design }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, title, cakeMessage } = await req.json();
  if (!id) return NextResponse.json({ error: 'Design ID required' }, { status: 400 });

  await prisma.savedCakeDesign.updateMany({
    where: { id, customerId: session.id },
    data: {
      ...(title?.trim() && { title: title.trim() }),
      ...(cakeMessage !== undefined && { cakeMessage }),
    },
  });
  return NextResponse.json({ success: true });
}

export async function DELETE(req: Request) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  await prisma.savedCakeDesign.deleteMany({
    where: { id, customerId: session.id },
  });
  return NextResponse.json({ success: true });
}
