'use client';

import { useAccount } from 'wagmi';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ConnectButton } from '@/components/ConnectButton';

export default function Home() {
  const { isConnected } = useAccount();
  const router = useRouter();

  useEffect(() => {
    if (isConnected) {
      router.push('/dashboard');
    }
  }, [isConnected, router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Investment Dashboard</h1>
        <p className="mt-2 text-gray-500">Connect your wallet to view your holdings and redeem tokens.</p>
      </div>
      <ConnectButton />
    </main>
  );
}
