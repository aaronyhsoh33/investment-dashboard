'use client';

import { useReadContract } from 'wagmi';
import { formatUnits } from 'viem';
import { ERC20_ABI } from '@/lib/contract';
import { getMockBalance } from '@/lib/mockBalances';
import type { Token } from '@/types';

interface HoldingsCardProps {
  token: Token;
  walletAddress: `0x${string}`;
}

export function HoldingsCard({ token, walletAddress }: HoldingsCardProps) {
  const { data: rawBalance, isLoading } = useReadContract({
    address: token.contractAddress as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [walletAddress],
  });

  const effectiveBalance = rawBalance === 0n || rawBalance === undefined
    ? getMockBalance(token.contractAddress)
    : rawBalance;
  const balance = !isLoading ? parseFloat(formatUnits(effectiveBalance, 18)) : null;
  const usdValue = balance !== null ? (balance * token.price).toFixed(2) : null;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{token.symbol}</p>
          <p className="mt-0.5 text-sm text-gray-700">{token.name}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">NAV</p>
          <p className="text-sm font-semibold text-gray-900">${token.nav.toFixed(4)}</p>
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-xs text-gray-500">Balance</p>
          {isLoading ? (
            <p className="text-sm text-gray-400">Loading…</p>
          ) : (
            <p className="text-lg font-bold text-gray-900">
              {balance !== null ? balance.toLocaleString(undefined, { maximumFractionDigits: 4 }) : '—'}
            </p>
          )}
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Value</p>
          {isLoading ? (
            <p className="text-sm text-gray-400">Loading…</p>
          ) : (
            <p className="text-lg font-bold text-indigo-600">
              {usdValue !== null ? `$${parseFloat(usdValue).toLocaleString()}` : '—'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
