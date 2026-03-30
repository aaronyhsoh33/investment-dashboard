import { Router } from 'express';
import { z } from 'zod';
import { isAddress, isHex, size } from 'viem';
import { asyncHandler } from '../middleware/asyncHandler';
import { createRedemptionRequest } from '../services/redemptionService';
import { ValidationError } from '../errors/ValidationError';

const router = Router();

const ethereumAddress = z.string().refine(isAddress, { message: 'Invalid Ethereum address' });

const redemptionRequestSchema = z.object({
  walletAddress: ethereumAddress,
  tokenAddress: ethereumAddress,
  tokenAmount: z.string().refine(
    (val) => /^[1-9]\d*$/.test(val),
    { message: 'tokenAmount must be a positive integer string' },
  ),
  signature: z.string().refine(
    (sig) => isHex(sig) && size(sig as `0x${string}`) === 65,
    { message: 'Invalid signature: must be a 65-byte hex string' },
  ),
  typedData: z.object({
    domain: z.object({
      name: z.string(),
      version: z.string(),
      chainId: z.number(),
      verifyingContract: z.string(),
    }),
    types: z.object({
      RedemptionRequest: z.array(z.object({ name: z.string(), type: z.string() })),
    }),
    primaryType: z.string(),
    message: z.object({
      investor: z.string(),
      tokenAddress: z.string(),
      tokenAmount: z.string(),
      timestamp: z.union([z.number(), z.bigint()]),
      nonce: z.union([z.number(), z.bigint()]),
    }),
  }),
});

router.post('/', asyncHandler(async (req, res) => {
  const result = redemptionRequestSchema.safeParse(req.body);

  if (!result.success) {
    throw new ValidationError('Invalid request body', result.error.errors);
  }

  const response = await createRedemptionRequest(result.data);
  res.status(201).json(response);
}));

export default router;
