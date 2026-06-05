import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

const schema = z.object({
  vibe: z.enum(['Baddie', 'Y2K', 'Streetwear', 'Old Money', 'Soft Girl', 'Boho']),
  occasion: z.enum(['Going Out', 'Brunch', 'Date Night', 'Everyday Slay']),
  demo: z.boolean().optional(),
  imageBase64: z.string().optional(),
  mediaType: z.string().optional(),
});

export function validateOutfitBody(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten().fieldErrors });
    return;
  }
  if (!result.data.demo && !result.data.imageBase64) {
    res.status(400).json({
      error: 'imageBase64 is required when not in demo mode',
    });
    return;
  }
  next();
}
