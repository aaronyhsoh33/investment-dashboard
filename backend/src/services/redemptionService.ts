import { verifyTypedData } from 'viem';
import { prisma } from '../db/client';
import { SignatureError } from '../errors/SignatureError';
import { NotFoundError } from '../errors/NotFoundError';
import type { RedemptionRequestBody, RedemptionResponse } from '../types';

export async function createRedemptionRequest(
  body: RedemptionRequestBody,
): Promise<RedemptionResponse> {
  const { walletAddress, tokenAddress, tokenAmount, signature, typedData } = body;

  const token = await prisma.token.findUnique({
    where: { contractAddress: tokenAddress },
  });

  if (!token) {
    throw new NotFoundError(`Token not found: ${tokenAddress}`);
  }

  let valid: boolean;
  try {
    valid = await verifyTypedData({
      address: walletAddress as `0x${string}`,
      domain: {
        name: 'InvestmentDashboard',
        version: '1',
        chainId: typedData.domain.chainId,
        verifyingContract: token.contractAddress as `0x${string}`,
      },
      types: typedData.types,
      primaryType: 'RedemptionRequest',
      message: typedData.message,
      signature: signature as `0x${string}`,
    });
  } catch {
    throw new SignatureError();
  }

  if (!valid) {
    throw new SignatureError();
  }

  const request = await prisma.redemptionRequest.create({
    data: {
      walletAddress,
      tokenAddress,
      tokenAmount,
      signature,
      status: 'pending',
    },
  });

  return { requestId: request.id, status: 'pending' };
}
