import { sepolia } from 'wagmi/chains';

export const REDEMPTION_TYPES = {
  RedemptionRequest: [
    { name: 'investor', type: 'address' },
    { name: 'tokenAddress', type: 'address' },
    { name: 'tokenAmount', type: 'uint256' },
    { name: 'timestamp', type: 'uint256' },
    { name: 'nonce', type: 'uint256' },
  ],
} as const;

export function buildRedemptionDomain(tokenAddress: `0x${string}`) {
  return {
    name: 'InvestmentDashboard',
    version: '1',
    chainId: sepolia.id,
    verifyingContract: tokenAddress,
  } as const;
}
