'use client';

import { useAccount } from 'wagmi';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ConnectButton } from '@/components/ConnectButton';
import { HoldingsCard } from '@/components/HoldingsCard';
import { PortfolioValue } from '@/components/PortfolioValue';
import { RedemptionForm } from '@/components/RedemptionForm';
import { fetchTokens, ApiError } from '@/lib/api';
import type { Token } from '@/types';

export default function Dashboard() {
  const { address, isConnected } = useAccount();
  const router = useRouter();
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isConnected) {
      router.push('/');
    }
  }, [isConnected, router]);

  useEffect(() => {
    fetchTokens()
      .then(setTokens)
      .catch((err) => {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Failed to load tokens.');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (!address) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
        <h1 className="text-lg font-semibold text-gray-900">Investment Dashboard</h1>
        <ConnectButton />
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 space-y-6">
        {loading && (
          <p className="text-center text-gray-400">Loading portfolio…</p>
        )}

        {error && (
          <p className="text-center text-red-500">{error}</p>
        )}

        {!loading && !error && tokens.length > 0 && (
          <>
            <PortfolioValue tokens={tokens} walletAddress={address} />

            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Holdings</h2>
              <div className="space-y-3">
                {tokens.map((token) => (
                  <HoldingsCard key={token.contractAddress} token={token} walletAddress={address} />
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Redeem</h2>
              <RedemptionForm tokens={tokens} walletAddress={address} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
