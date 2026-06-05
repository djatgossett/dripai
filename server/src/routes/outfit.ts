import { Router, Request, Response, NextFunction } from 'express';
import { validateOutfitBody } from '../middleware/validateOutfitBody';
import { generateOutfit } from '../services/anthropicService';
import { OutfitRequestBody } from '../types/outfit';

const router = Router();

router.post(
  '/outfit',
  validateOutfitBody,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        vibe,
        occasion,
        demo = false,
        imageBase64,
        mediaType,
      } = req.body as OutfitRequestBody;
      const result = await generateOutfit(
        vibe,
        occasion,
        demo,
        imageBase64,
        mediaType
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
