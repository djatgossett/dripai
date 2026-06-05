import Anthropic from '@anthropic-ai/sdk';
import { OutfitResult, Vibe, Occasion } from '../types/outfit';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are Drip AI, a Gen Z fashion stylist who specializes in Black fashion culture, urban streetwear, baddie aesthetics, Y2K, and elevated street style. You know brands like Fashion Nova, PrettyLittleThing, Zara, ASOS, Revolve, SHEIN, Savage x Fenty, and luxury brands. You understand what influencers like Ari Fletcher, Cardi B, Jayda Cheaves, and similar urban style icons wear. Respond ONLY with valid JSON — no markdown, no backticks, no preamble.`;

function buildPrompt(vibe: Vibe, occasion: Occasion, demo: boolean): string {
  const piece = demo
    ? `a stylish ${vibe}-aesthetic clothing piece`
    : 'the clothing item in this photo';
  return `Build a complete outfit around ${piece} for a ${occasion} occasion with a ${vibe} aesthetic. Target: young Black women aged 16–35 who follow urban influencers like Ari Fletcher.

Return ONLY this JSON:
{
  "stylistNote": "2-3 sentence hype message from the AI stylist in Gen Z voice, Black girl energy, references the vibe and occasion, use emojis",
  "pieces": [
    {
      "type": "Bottoms | Shoes | Outerwear | Bag | Jewelry | Top | Dress | Bodysuit | Accessories",
      "name": "specific product name (e.g. Faux Leather Mini Skirt)",
      "brand": "real brand name",
      "priceRange": "$XX–$XX",
      "whyItWorks": "short one-liner",
      "emoji": "single relevant emoji",
      "bgColor": "one of: #FFF0F5, #F0F0FF, #F0FFF5, #FFFAF0, #F5F0FF, #FFF5F0"
    }
  ]
}

Return exactly 6 pieces that complete the outfit. Mix affordable and mid-range prices realistic for the target audience.`;
}

export async function generateOutfit(
  vibe: Vibe,
  occasion: Occasion,
  demo: boolean,
  imageBase64?: string,
  mediaType?: string
): Promise<OutfitResult> {
  const messageContent: Anthropic.MessageParam['content'] = demo
    ? buildPrompt(vibe, occasion, true)
    : [
        {
          type: 'image',
          source: {
            type: 'base64',
            media_type: (mediaType || 'image/jpeg') as
              | 'image/jpeg'
              | 'image/png'
              | 'image/gif'
              | 'image/webp',
            data: imageBase64!,
          },
        },
        { type: 'text', text: buildPrompt(vibe, occasion, false) },
      ];

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 1500,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: messageContent }],
  });

  const raw = response.content
    .map((b) => (b.type === 'text' ? b.text : ''))
    .join('');
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean) as OutfitResult;
}
