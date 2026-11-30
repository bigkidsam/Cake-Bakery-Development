import { NextResponse } from 'next/server';
import { callGemini } from '@/lib/ai-agent';

export async function POST(req: Request) {
  try {
    const { occasion, recipient, tone } = await req.json();

    const systemPrompt = `You are an expert cake decorator for Anvika Bakers in Lucknow.
Generate exactly 3 short, charming, creative cake messages to be piped in cream.
STRICT CONSTRAINT: Each message MUST be under 38 characters (inclusive of spaces and emojis) so it fits on a cake top.

Occasion: ${occasion || 'Birthday'}
Recipient: ${recipient || 'Friend'}
Tone: ${tone || 'Sweet'}

Output format: Return ONLY a JSON array of 3 strings, with no surrounding markdown or explanation, e.g.:
["Happy Birthday Aarav! 🎂", "Another Year Sweeter! ❤️", "To Many More Adventures! 🌟"]`;

    const geminiText = await callGemini(systemPrompt, 'Generate 3 cake messages now');

    if (geminiText) {
      try {
        const clean = geminiText.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(clean);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return NextResponse.json({ suggestions: parsed.slice(0, 3) });
        }
      } catch (e) {
        console.warn('Failed to parse gemini JSON, using fallback');
      }
    }

    // High quality intelligent fallback tailored by occasion
    const fallbacks: Record<string, string[]> = {
      anniversary: [
        'Happy 25th Anniversary Mummy & Papa ❤️',
        'Together Forever & Always 🥂',
        'To Our Sweet Love Story 💍',
      ],
      birthday: [
        'Happy Birthday To Our Superstar! ⭐',
        'Level Up & Stay Sweet! 🎂',
        'Happy Birthday From All Of Us! 🎈',
      ],
      farewell: [
        'You Will Be Missed! Best Wishes 🌟',
        'Good Luck On Your Next Chapter! 🚀',
        'Bon Voyage! Keep In Touch ✨',
      ],
      love: [
        'Forever My Sweetest One ❤️',
        'You Complete My World 🌹',
        'My Heart Beats For You 💕',
      ],
    };

    const occKey = (occasion || 'birthday').toLowerCase();
    const matched = fallbacks[occKey] || fallbacks.birthday;

    return NextResponse.json({ suggestions: matched });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to generate messages', details: err.message }, { status: 500 });
  }
}
