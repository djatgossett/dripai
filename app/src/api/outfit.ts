import { Vibe, Occasion, OutfitResult } from '../types/outfit';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001';

export async function buildOutfit(params: {
  imageBase64?: string;
  mediaType?: string;
  vibe: Vibe;
  occasion: Occasion;
  demo?: boolean;
}): Promise<OutfitResult> {
  const response = await fetch(`${API_URL}/api/outfit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error((err as any).error ?? `Server error ${response.status}`);
  }

  return response.json() as Promise<OutfitResult>;
}
