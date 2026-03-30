import { prisma } from '../db/client';
import type { Token } from '../types';

export async function getAllTokens(): Promise<Token[]> {
  const rows = await prisma.token.findMany({
    orderBy: { symbol: 'asc' },
  });

  return rows.map((row) => ({
    contractAddress: row.contractAddress,
    symbol: row.symbol,
    name: row.name,
    nav: row.nav,
    price: row.price,
  }));
}

export async function getTokenByAddress(contractAddress: string): Promise<Token | null> {
  const row = await prisma.token.findUnique({
    where: { contractAddress },
  });

  if (!row) return null;

  return {
    contractAddress: row.contractAddress,
    symbol: row.symbol,
    name: row.name,
    nav: row.nav,
    price: row.price,
  };
}
