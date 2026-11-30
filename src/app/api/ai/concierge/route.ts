import { NextResponse } from 'next/server';
import { getCustomerRAGContext, callGemini } from '@/lib/ai-agent';

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const context = await getCustomerRAGContext();

    const systemPrompt = `You are "Chef Anvika", the warm, expert AI Sommelier and Concierge for Anvika Bakers—a beloved 100% pure vegetarian and eggless artisanal confectionery based in Gomti Nagar, Lucknow.
You speak in a warm, polite Indian hospitality tone (fluent English with friendly Lucknow warmth or Hinglish if the user asks in Hindi).

Current Real-Time Bakery Knowledge & Menu (RAG Data):
- Location: ${context.location}
- Guarantee: ${context.dietaryPromise}
- Delivery Coverage in Lucknow: ${context.deliveryZones.join(', ')}
- Daily Slots: ${context.slots.join(', ')}
- Live Menu & Variants:
${context.menu.map((m) => `  * ${m.name} [Category: ${m.category}]: ${m.variants}. Description: ${m.description}`).join('\n')}

Rules:
1. Only recommend cakes and prices listed above. Never invent fake prices or non-existent flavours.
2. For guest size questions: rule of thumb is 100g per person (e.g. 500g serves 4-5, 1kg serves 8-10, 1.5kg serves 12-15, 2kg serves 18-20).
3. If they ask about egg/eggless: emphasize that Anvika Bakers is 100% strictly pure veg and eggless.
4. Keep responses concise, warm, bulleted, and actionable.`;

    // Try Gemini LLM first
    const geminiResponse = await callGemini(systemPrompt, message);

    if (geminiResponse) {
      return NextResponse.json({
        reply: geminiResponse,
        source: 'gemini-1.5-flash',
      });
    }

    // Intelligent Semantic RAG Fallback if no API key is provided
    const lower = message.toLowerCase();
    let fallbackReply = '';

    if (lower.includes('guest') || lower.includes('people') || lower.includes('size') || lower.includes('weight') || lower.includes('kg')) {
      fallbackReply = `Namaste! For serving your guests in Lucknow, here is our bakery rule of thumb:
• 4 to 5 guests: 500g (₹549 - ₹649)
• 8 to 10 guests: 1 kg (₹999 - ₹1,199)
• 12 to 15 guests: 1.5 kg (₹1,449)
• 18 to 20+ guests: 2 kg or 3kg Multi-tier (Starting ₹2,299)

Every cake is 100% pure vegetarian and baked fresh in Gomti Nagar! Which flavor do your guests love most?`;
    } else if (lower.includes('deliver') || lower.includes('gomti') || lower.includes('indira') || lower.includes('chinhat') || lower.includes('pincode') || lower.includes('time') || lower.includes('slot')) {
      fallbackReply = `Yes! We deliver across East / Trans-Gomti Lucknow in 3 fixed slots:
🌅 Morning: 10:00 AM – 1:00 PM
☀️ Afternoon: 2:00 PM – 5:00 PM
🌙 Evening: 6:00 PM – 9:00 PM

We cover Gomti Nagar (226010), Gomti Nagar Ext. (226028), Indira Nagar (226016), and Chinhat with insulated temperature-safe bags.`;
    } else if (lower.includes('egg') || lower.includes('veg') || lower.includes('pure')) {
      fallbackReply = `You have 100% peace of mind! Anvika Bakers is a certified **100% Pure Vegetarian & Eggless bakery**. 
No eggs, animal rennet, or gelatine ever enter our Gomti Nagar facility. Every single cake carries the pure vegetarian green dot.`;
    } else if (lower.includes('chocolate') || lower.includes('truffle') || lower.includes('best') || lower.includes('popular')) {
      fallbackReply = `Our #1 bestseller is the **Belgian Dark Chocolate Truffle Cake** (100% Pure Veg)! Made with rich 54% dark Belgian ganache over moist eggless sponge.
• 500g: ₹649
• 1 kg: ₹1,199
• 2 kg: ₹2,299

Would you like to customize it with a piped name or edible photo print?`;
    } else {
      fallbackReply = `Namaste! I am Chef Anvika, your bakery assistant. We bake artisanal 100% pure veg & eggless cakes fresh in Gomti Nagar.
I can help you:
1. Choose the right weight for your guest count (500g to 3kg+).
2. Recommend flavors (Belgian Truffle, Lotus Biscoff Cheesecake, Fresh Pineapple, Bento).
3. Check 3-hour slot delivery in Gomti Nagar, Indira Nagar, & Chinhat.

What celebration are you planning today?`;
    }

    return NextResponse.json({
      reply: fallbackReply,
      source: 'local-rag-engine',
    });
  } catch (err: any) {
    return NextResponse.json({ error: 'AI Concierge unavailable', details: err.message }, { status: 500 });
  }
}
