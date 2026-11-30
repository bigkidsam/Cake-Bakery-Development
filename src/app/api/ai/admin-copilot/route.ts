import { NextResponse } from 'next/server';
import { getAdminKitchenRAGContext, callGemini } from '@/lib/ai-agent';
import { getAdminSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prompt } = await req.json();
    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const context = await getAdminKitchenRAGContext();

    const systemPrompt = `You are the "Anvika Kitchen Copilot", an AI operations dispatcher for the head baker and logistics manager at Anvika Bakers (Gomti Nagar, Lucknow).
Answer operational queries using ONLY the live database orders below.

Live Kitchen Queue & Orders Data (RAG Context):
- Date: ${context.todayDate}
- Total Active Orders: ${context.totalActiveOrders}
- Orders:
${context.orders
  .map(
    (o) =>
      `  * Order #${o.orderNumber} | Status: ${o.status} | Slot: ${o.slot} | Customer: ${o.customer} | Items: ${o.items.join(', ')} | Piped Message: "${o.messageOnCake || 'None'}" | Photo: ${o.hasPhotoAttachment} | Rider: ${o.fleetAssigned} | Total: ${o.total}`
  )
  .join('\n')}

Rules:
1. Answer directly and crisply for a busy kitchen environment.
2. Group cakes by preparation priority or slot if asked about what to bake.
3. Highlight unassigned delivery fleets or orders needing urgent attention.`;

    const geminiText = await callGemini(systemPrompt, prompt);

    if (geminiText) {
      return NextResponse.json({ reply: geminiText, source: 'gemini-1.5-flash' });
    }

    // Intelligent Local Semantic Fallback
    const lower = prompt.toLowerCase();
    let reply = '';

    if (lower.includes('bake') || lower.includes('oven') || lower.includes('cook') || lower.includes('prep')) {
      const pendingBakes = context.orders.filter(
        (o) => o.status === 'PENDING' || o.status === 'BAKING'
      );
      if (pendingBakes.length === 0) {
        reply = `✨ The baking queue is clear! All active orders have been baked or are already out for delivery.`;
      } else {
        reply = `🎂 Active Baking Queue (${pendingBakes.length} orders):
${pendingBakes.map((o) => `• #${o.orderNumber} (${o.slot}): ${o.items.join(', ')} [Message: "${o.messageOnCake || 'None'}"]`).join('\n')}
Priority: Prep cakes for the earliest upcoming slot first.`;
      }
    } else if (lower.includes('rider') || lower.includes('driver') || lower.includes('fleet') || lower.includes('dispatch') || lower.includes('porter')) {
      const unassigned = context.orders.filter(
        (o) => o.fleetAssigned === 'UNASSIGNED' && o.status !== 'DELIVERED'
      );
      if (unassigned.length === 0) {
        reply = `🚚 All active orders have riders assigned!`;
      } else {
        reply = `⚠️ ${unassigned.length} order(s) need delivery fleet assignment:
${unassigned.map((o) => `• #${o.orderNumber} for ${o.customer} (${o.slot})`).join('\n')}
Assign Porter or Borzo riders to prevent dispatch delays.`;
      }
    } else {
      reply = `📊 Kitchen Summary for Today:
• Total Active Orders: ${context.totalActiveOrders}
• Orders in Baking/Pending: ${context.orders.filter((o) => o.status === 'PENDING' || o.status === 'BAKING').length}
• Orders Out for Delivery: ${context.orders.filter((o) => o.status === 'DISPATCHED').length}
All orders are 100% pure veg and routed across Gomti Nagar, Indira Nagar, and Chinhat.`;
    }

    return NextResponse.json({ reply, source: 'local-rag-engine' });
  } catch (err: any) {
    return NextResponse.json({ error: 'Copilot failed', details: err.message }, { status: 500 });
  }
}
