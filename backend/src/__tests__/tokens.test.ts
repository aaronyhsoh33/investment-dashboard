import request from 'supertest';
import app from '../index';
import { prisma } from '../db/client';

jest.mock('../db/client', () => ({
  prisma: {
    token: {
      findMany: jest.fn(),
    },
  },
}));

const mockFindMany = prisma.token.findMany as jest.Mock;

describe('GET /api/tokens', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns token list', async () => {
    mockFindMany.mockResolvedValue([
      {
        contractAddress: '0x1234567890123456789012345678901234567890',
        symbol: 'BFUND',
        name: 'Bond Fund',
        nav: 1.05,
        price: 1.05,
      },
    ]);

    const res = await request(app).get('/api/tokens');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      {
        contractAddress: '0x1234567890123456789012345678901234567890',
        symbol: 'BFUND',
        name: 'Bond Fund',
        nav: 1.05,
        price: 1.05,
      },
    ]);
  });

  it('returns empty array when no tokens exist', async () => {
    mockFindMany.mockResolvedValue([]);

    const res = await request(app).get('/api/tokens');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});
