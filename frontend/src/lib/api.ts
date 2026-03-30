import type { Token, RedemptionRequestBody, RedemptionResponse, ApiErrorResponse } from '@/types';

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:4000';

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json()) as ApiErrorResponse;
    throw new ApiError(body.error.code, body.error.message, body.error.details);
  }
  return res.json() as Promise<T>;
}

export async function fetchTokens(): Promise<Token[]> {
  const res = await fetch(`${BASE_URL}/api/tokens`);
  return handleResponse<Token[]>(res);
}

export async function submitRedemption(body: RedemptionRequestBody): Promise<RedemptionResponse> {
  const res = await fetch(`${BASE_URL}/api/redemption`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return handleResponse<RedemptionResponse>(res);
}
