import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler';
import { getAllTokens } from '../services/tokenService';

const router = Router();

router.get('/', asyncHandler(async (_req, res) => {
  const tokens = await getAllTokens();
  res.json(tokens);
}));

export default router;
