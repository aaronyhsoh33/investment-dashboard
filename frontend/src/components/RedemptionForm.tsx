'use client';

import { useState } from 'react';
import { useSignTypedData, useReadContract } from 'wagmi';
import { formatUnits, parseUnits } from 'viem';
import { ERC20_ABI } from '@/lib/contract';
import { getMockBalance } from '@/lib/mockBalances';
import { buildRedemptionDomain, REDEMPTION_TYPES } from '@/lib/eip712';
import { submitRedemption, ApiError } from '@/lib/api';
import type { Token } from '@/types';

interface RedemptionFormProps {
  tokens: Token[];
  walletAddress: `0x${string}`;
}

export function RedemptionForm({ tokens, walletAddress }: RedemptionFormProps) {
  const [selectedToken, setSelectedToken] = useState<Token>(tokens[0]);
  const [amount, setAmount] = useState('');
  const [amountError, setAmountError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'signing' | 'submitting' | 'success' | 'error'>('idle');
  const [requestId, setRequestId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: rawBalance } = useReadContract({
    address: selectedToken.contractAddress as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [walletAddress],
  });

  const effectiveBalance = rawBalance === 0n || rawBalance === undefined
    ? getMockBalance(selectedToken.contractAddress)
    : rawBalance;
  const balanceWhole = BigInt(formatUnits(effectiveBalance, 18).split('.')[0]);

  const { signTypedDataAsync } = useSignTypedData();

  function validateAmount(value: string): string | null {
    if (value === '') return null;
    if (!/^\d+$/.test(value)) return 'Amount must be a positive integer.';
    const parsed = BigInt(value);
    if (parsed <= 0n) return 'Amount must be greater than zero.';
    if (parsed > balanceWhole) return `Amount exceeds your balance of ${balanceWhole.toLocaleString()} ${selectedToken.symbol}.`;
    return null;
  }

  function handleAmountChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    setAmount(value);
    setAmountError(validateAmount(value));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    const validationError = validateAmount(amount);
    if (validationError) {
      setAmountError(validationError);
      return;
    }
    if (amount === '') {
      setAmountError('Enter an amount.');
      return;
    }

    const tokenAmountWei = parseUnits(amount, 18);
    const timestamp = Math.floor(Date.now() / 1000);
    const nonce = Date.now();

    const message = {
      investor: walletAddress,
      tokenAddress: selectedToken.contractAddress as `0x${string}`,
      tokenAmount: tokenAmountWei,
      timestamp: BigInt(timestamp),
      nonce: BigInt(nonce),
    };

    const domain = buildRedemptionDomain(selectedToken.contractAddress as `0x${string}`);

    try {
      setStatus('signing');
      const signature = await signTypedDataAsync({
        domain,
        types: REDEMPTION_TYPES,
        primaryType: 'RedemptionRequest',
        message,
      });

      setStatus('submitting');
      const response = await submitRedemption({
        walletAddress,
        tokenAddress: selectedToken.contractAddress,
        tokenAmount: tokenAmountWei.toString(),
        signature,
        typedData: {
          domain,
          types: REDEMPTION_TYPES,
          primaryType: 'RedemptionRequest',
          message: {
            investor: walletAddress,
            tokenAddress: selectedToken.contractAddress,
            tokenAmount: tokenAmountWei.toString(),
            timestamp,
            nonce,
          },
        },
      });

      setRequestId(response.requestId);
      setStatus('success');
      setAmount('');
      setAmountError(null);
    } catch (err) {
      setStatus('error');
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('An unexpected error occurred.');
      }
    }
  }

  if (status === 'success' && requestId) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-5">
        <p className="font-semibold text-green-800">Redemption request submitted</p>
        <p className="mt-1 text-sm text-green-700">
          Request ID: <span className="font-mono">{requestId}</span>
        </p>
        <button
          onClick={() => { setStatus('idle'); setRequestId(null); }}
          className="mt-3 text-sm text-green-700 underline"
        >
          Submit another
        </button>
      </div>
    );
  }

  const isSubmitting = status === 'signing' || status === 'submitting';

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-gray-900">Redeem Tokens</h2>

      <div className="mb-4">
        <label className="mb-1 block text-sm text-gray-600">Token</label>
        <select
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={selectedToken.contractAddress}
          onChange={(e) => {
            const token = tokens.find((t) => t.contractAddress === e.target.value);
            if (token) { setSelectedToken(token); setAmount(''); setAmountError(null); }
          }}
        >
          {tokens.map((t) => (
            <option key={t.contractAddress} value={t.contractAddress}>
              {t.symbol} — {t.name}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-gray-500">
          Balance: {balanceWhole.toLocaleString()} {selectedToken.symbol}
        </p>
      </div>

      <div className="mb-4">
        <label className="mb-1 block text-sm text-gray-600">Amount</label>
        <input
          type="number"
          min="1"
          step="1"
          placeholder="0"
          value={amount}
          onChange={handleAmountChange}
          className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
            amountError ? 'border-red-400' : 'border-gray-300'
          }`}
        />
        {amountError && (
          <p className="mt-1 text-xs text-red-600">{amountError}</p>
        )}
      </div>

      {errorMessage && (
        <p className="mb-3 text-sm text-red-600">{errorMessage}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || !!amountError}
        className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {status === 'signing' && 'Waiting for signature…'}
        {status === 'submitting' && 'Submitting…'}
        {(status === 'idle' || status === 'error') && 'Sign & Redeem'}
      </button>
    </form>
  );
}
