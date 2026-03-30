'use client';

import { useReadContracts } from 'wagmi';
import { formatUnits } from 'viem';
import { ERC20_ABI } from '@/lib/contract';
import { getMockBalance } from '@/lib/mockBalances';
import type { Token } from '@/types';

interface PortfolioValueProps {
  tokens: Token[];
  walletAddress: `0x${string}`;
}

export function PortfolioValue({ tokens, walletAddress }: PortfolioValueProps) {
  const contracts = tokens.map((token) => ({
    address: token.contractAddress as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'balanceOf' as const,
    args: [walletAddress] as [`0x${string}`],
  }));

  const { data, isLoading } = useReadContracts({ contracts });

  const totalValue = data
    ? data.reduce((sum, result, i) => {
        const raw = result.status === 'success' ? (result.result as bigint) : 0n;
        const effective = raw === 0n ? getMockBalance(tokens[i].contractAddress) : raw;
        const balance = parseFloat(formatUnits(effective, 18));
        return sum + balance * tokens[i].price;
      }, 0)
    : null;

  return (
    <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">
      <p className="text-sm font-medium text-indigo-700">Total Portfolio Value</p>
      {isLoading ? (
        <p className="mt-1 text-3xl font-bold text-indigo-400">Loading…</p>
      ) : (
        <p className="mt-1 text-3xl font-bold text-indigo-900">
          {totalValue !== null
            ? `$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            : '—'}
        </p>
      )}
    </div>
  );
}
