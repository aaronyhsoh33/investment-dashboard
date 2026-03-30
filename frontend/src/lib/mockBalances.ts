// Mock balances used when no real contract is deployed on Sepolia.
// Keyed by contract address (lowercase).
export const MOCK_BALANCES: Record<string, bigint> = {
  '0x1234567890123456789012345678901234567890': 5000n * 10n ** 18n, // 5,000 BFUND
  '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd': 10000n * 10n ** 18n, // 10,000 MMFUND
};

export function getMockBalance(contractAddress: string): bigint {
  return MOCK_BALANCES[contractAddress.toLowerCase()] ?? 0n;
}
