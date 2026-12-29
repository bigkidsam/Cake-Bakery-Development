import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession, getCustomerSession } from '@/lib/auth';
import { sendWhatsAppNotification } from '@/lib/whatsapp';
import { enforceRateLimit } from '@/lib/rate-limit';
import { sendOrderReceiptEmail } from '@/lib/email';

export async function GET(req: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const slot = searchParams.get('slot');
    const rawLimit = Number(searchParams.get('limit') || 100);
    const take = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 250) : 100;

    const orders = await prisma.order.findMany({
      where: {
        ...(status && status !== 'ALL' ? { orderStatus: status } : {}),
        ...(slot && slot !== 'ALL' ? { slotWindow: slot } : {}),
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'desc' } },
      },
      orderBy: { createdAt: 'desc' },
      take,
    });

    return NextResponse.json({ orders });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to fetch orders', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const limited = await enforceRateLimit(req, 'create-order', 10, 15 * 60 * 1000);
  if (limited) return limited;

  try {
    const customerSession = await getCustomerSession();
    const body = await req.json();
    const {
      customerName,
      customerPhone,
      customerEmail,
      address,
      locality,
      pincode,
      slotDate,
      slotWindow,
      paymentMethod,
      couponCode,
      items,
    } = body;

    if (!customerName?.trim() || !customerPhone?.trim() || !address?.trim() || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Customer details, delivery address, and at least one item are required.' },
        { status: 400 }
      );
    }

    // 1. Validate Blocked Date
    const blocked = await prisma.blockedDate.findUnique({ where: { date: slotDate } });
    if (blocked) {
      return NextResponse.json(
        { error: `Deliveries are unavailable on ${slotDate} (${blocked.reason || 'Closed'}).` },
        { status: 400 }
      );
    }

    // 2. Validate Slot Capacity
    const slotConfig = await prisma.deliverySlot.findUnique({ where: { slotWindow } });
    if (!slotConfig || !slotConfig.isActive) {
      return NextResponse.json(
        { error: 'Selected delivery slot is currently unavailable.' },
        { status: 400 }
      );
    }

    const existingBookings = await prisma.order.count({
      where: { slotDate, slotWindow, orderStatus: { not: 'CANCELLED' } },
    });
    if (existingBookings >= slotConfig.maxCapacity) {
      return NextResponse.json(
        { error: `The ${slotWindow} slot for ${slotDate} is fully booked. Please select another slot.` },
        { status: 409 }
      );
    }

    // 3. Validate Delivery Zone
    const zones = await prisma.deliveryZone.findMany({ where: { isActive: true } });
    const matchedZone = zones.find(
      (z) =>
        z.name.toLowerCase() === (locality || '').toLowerCase() ||
        z.pincodes.split(',').some((p) => p.trim() === (pincode || '').trim())
    );
    const deliveryCharge = matchedZone ? matchedZone.deliveryCharge : 0;

    // 4. Calculate Server-Side Subtotal
    const subtotal = items.reduce(
      (sum: number, item: any) => sum + Number(item.totalPrice || item.basePrice * (item.quantity || 1)),
      0
    );

    if (matchedZone && subtotal < matchedZone.minOrderAmount) {
      return NextResponse.json(
        { error: `Minimum order of ₹${matchedZone.minOrderAmount} required for ${matchedZone.name}.` },
        { status: 400 }
      );
    }

    // 5. Server-Side Coupon Validation
    let discountAmount = 0;
    let appliedCouponId: string | null = null;
    if (couponCode?.trim()) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.trim().toUpperCase() },
      });
      if (
        coupon &&
        coupon.isActive &&
        coupon.usedCount < coupon.usageLimit &&
        subtotal >= coupon.minCartValue &&
        (!coupon.expiryDate || new Date() <= coupon.expiryDate)
      ) {
        if (coupon.discountType === 'PERCENTAGE') {
          discountAmount = (subtotal * coupon.discountValue) / 100;
          if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
            discountAmount = coupon.maxDiscount;
          }
        } else {
          discountAmount = coupon.discountValue;
        }
        discountAmount = Math.min(Math.round(discountAmount), subtotal);
        appliedCouponId = coupon.id;
      }
    }

    const totalAmount = Math.max(0, subtotal + deliveryCharge - discountAmount);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `ANV-${randomSuffix}`;

    const firstItem = items[0];
    const isCOD = paymentMethod === 'COD';

    const requestedProductIds = items
      .map((item: any) => item.productId)
      .filter((id: unknown): id is string => typeof id === 'string' && id.length > 0);
    const existingProducts =
      requestedProductIds.length > 0
        ? await prisma.product.findMany({
            where: { id: { in: requestedProductIds } },
            select: { id: true },
          })
        : [];
    const validProductIds = new Set(existingProducts.map((p) => p.id));

    const existingCustomer = customerSession?.id
      ? await prisma.customerUser.findUnique({
          where: { id: customerSession.id },
          select: { id: true },
        })
      : null;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerId: existingCustomer?.id || null,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail?.trim() || customerSession?.email || null,
        address: address.trim(),
        locality: matchedZone?.name || locality || 'Gomti Nagar',
        pincode: pincode || '226010',
        slotDate,
        slotWindow,
        cakeMessage: firstItem?.cakeMessage || null,
        selectedFlavor: firstItem?.selectedFlavor || null,
        creamType: firstItem?.creamType || 'Fresh Cream',
        photoUrl: firstItem?.photoUrl || null,
        specialNotes: firstItem?.specialNotes || null,
        subtotal,
        deliveryCharge,
        discountAmount,
        couponCode: appliedCouponId ? couponCode.trim().toUpperCase() : null,
        totalAmount,
        paymentMethod: isCOD ? 'COD' : 'PAYTM_UPI',
        // Never mark an online order as paid until Paytm backend verification succeeds
        paymentStatus: isCOD ? 'COD_PENDING' : 'PENDING',
        orderStatus: isCOD ? 'ORDER_PLACED' : 'ORDER_PLACED',
        items: {
          create: items.map((item: any) => ({
            productId: item.productId && validProductIds.has(item.productId) ? item.productId : null,
            productName: item.productName,
            weight: item.weightLabel,
            flavor: item.selectedFlavor || null,
            unitPrice: Number(item.basePrice),
            quantity: Number(item.quantity || 1),
            addonsJson: item.selectedAddons ? JSON.stringify(item.selectedAddons) : null,
          })),
        },
        statusHistory: {
          create: {
            status: 'ORDER_PLACED',
            note: isCOD ? 'Order placed via Cash on Delivery' : 'Order placed; awaiting Paytm verification',
            changedBy: 'CUSTOMER',
          },
        },
      },
      include: {
        items: true,
        statusHistory: true,
      },
    });

    if (appliedCouponId) {
      await prisma.coupon.update({
        where: { id: appliedCouponId },
        data: { usedCount: { increment: 1 } },
      });
      await prisma.couponUsage.create({
        data: {
          couponId: appliedCouponId,
          customerPhone: customerPhone.trim(),
          orderId: order.id,
        },
      });
    }

    // Trigger WhatsApp Notification to Bakery Admin
    const adminPhone = process.env.WHATSAPP_ADMIN_PHONE || '919876543210';
    const itemsSummary = order.items.map((i) => `${i.productName} (${i.weight}) x${i.quantity}`).join(', ');
    await sendWhatsAppNotification({
      recipientPhone: adminPhone,
      channel: 'WHATSAPP_ADMIN',
      templateName: 'new_bakery_order',
      messageText: `🎂 NEW ORDER #${order.orderNumber}\nCustomer: ${order.customerName} (${order.customerPhone})\nItems: ${itemsSummary}\nMessage: "${order.cakeMessage || 'None'}"\nSlot: ${order.slotDate} | ${order.slotWindow}\nAddress: ${order.address}, ${order.locality} - ${order.pincode}\nPayment: ${order.paymentMethod} (${order.paymentStatus})\nTotal: ₹${order.totalAmount}`,
    });

    if (order.customerEmail) {
      await sendOrderReceiptEmail({
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        address: order.address,
        locality: order.locality,
        pincode: order.pincode,
        slotDate: order.slotDate,
        slotWindow: order.slotWindow,
        subtotal: order.subtotal,
        deliveryCharge: order.deliveryCharge,
        discountAmount: order.discountAmount,
        couponCode: order.couponCode,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        items: order.items,
      });
    }

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to place order', details: error.message },
      { status: 500 }
    );
  }
}
