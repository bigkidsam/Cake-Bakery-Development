import { prisma } from '@/lib/prisma';
import { LUCKNOW_ZONES, DELIVERY_SLOTS } from '@/lib/utils';

// Helper to call Gemini REST API if GEMINI_API_KEY exists, otherwise fallback to local semantic RAG
export async function callGemini(systemPrompt: string, userPrompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nUser Question:\n${userPrompt}` }],
            },
          ],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 600,
          },
        }),
      }
    );

    if (!res.ok) {
      console.warn('Gemini API returned error status:', res.status);
      return null;
    }

    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (err) {
    console.error('Gemini API call failed:', err);
    return null;
  }
}

// 1. Customer RAG Context Gatherer
export async function getCustomerRAGContext() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: { variants: { where: { isAvailable: true } } },
  });

  const slots = await prisma.deliverySlot.findMany({
    where: { isActive: true },
  });

  const productSummary = products.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    description: p.description,
    isPhotoCake: p.isPhotoCake,
    variants: p.variants.map((v) => `${v.weightLabel} for ₹${v.price}`).join(', '),
  }));

  return {
    bakeryName: 'Anvika Bakers',
    location: 'Gomti Nagar, Lucknow, Uttar Pradesh',
    dietaryPromise: '100% Certified Pure Vegetarian & Eggless bakery. No eggs or animal products used ever.',
    deliveryZones: LUCKNOW_ZONES.map((z) => `${z.name} (Pincode: ${z.pincode})`),
    slots: slots.map((s) => s.slotWindow),
    menu: productSummary,
  };
}

// 2. Admin RAG Context Gatherer
export async function getAdminKitchenRAGContext() {
  const today = new Date().toISOString().split('T')[0];

  const orders = await prisma.order.findMany({
    where: {
      orderStatus: { in: ['PENDING', 'BAKING', 'DISPATCHED'] },
    },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });

  const slots = await prisma.deliverySlot.findMany();

  return {
    todayDate: today,
    totalActiveOrders: orders.length,
    orders: orders.map((o) => ({
      orderNumber: o.orderNumber,
      status: o.orderStatus,
      slot: o.slotWindow,
      customer: `${o.customerName} (${o.locality})`,
      messageOnCake: o.cakeMessage,
      hasPhotoAttachment: Boolean(o.photoUrl),
      fleetAssigned: o.assignedFleet || 'UNASSIGNED',
      items: o.items.map((i) => `${i.productName} (${i.weight}) x${i.quantity}`),
      total: `₹${o.totalAmount}`,
    })),
    slots: slots.map((s) => ({
      window: s.slotWindow,
      capacity: s.maxCapacity,
      active: s.isActive,
    })),
  };
}
