export type Vibe = 'Baddie' | 'Y2K' | 'Streetwear' | 'Old Money' | 'Soft Girl' | 'Boho';
export type Occasion = 'Going Out' | 'Brunch' | 'Date Night' | 'Everyday Slay';

export interface OutfitPiece {
  type: string;
  name: string;
  brand: string;
  priceRange: string;
  whyItWorks: string;
  emoji: string;
  bgColor: string;
}

export interface OutfitResult {
  stylistNote: string;
  pieces: OutfitPiece[];
}

export type AppScreenParams = {
  Home: undefined;
  Results: { result: OutfitResult; vibe: Vibe; occasion: Occasion };
};
