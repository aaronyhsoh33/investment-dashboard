import request from 'supertest';
import { privateKeyToAccount } from 'viem/accounts';
import { signTypedData } from 'viem/actions';
import { createWalletClient, http } from 'viem';
import { sepolia } from 'viem/chains';
import app from '../index';
import { prisma } from '../db/client';

jest.mock('../db/client', () => ({
  prisma: {
    token: {
      findUnique: jest.fn(),
    },
    redemptionRequest: {
      create: jest.fn(),
    },
  },
}));

const mockFindUnique = prisma.token.findUnique as jest.Mock;
const mockCreate = prisma.redemptionRequest.create as jest.Mock;

const PRIVATE_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
const account = privateKeyToAccount(PRIVATE_KEY);

const TOKEN_ADDRESS = '0x1234567890123456789012345678901234567890';

const domain = {
  name: 'InvestmentDashboard',
  version: '1',
  chainId: 11155111,
  verifyingContract: TOKEN_ADDRESS as `0x${string}`,
};

const types = {
  RedemptionRequest: [
    { name: 'investor', type: 'address' },
    { name: 'tokenAddress', type: 'address' },
    { name: 'tokenAmount', type: 'uint256' },
    { name: 'timestamp', type: 'uint256' },
    { name: 'nonce', type: 'uint256' },
  ],
};

async function buildValidRequest() {
  const message = {
    investor: account.address,
    tokenAddress: TOKEN_ADDRESS as `0x${string}`,
    tokenAmount: '1000000000000000000',
    timestamp: Math.floor(Date.now() / 1000),
    nonce: 1,
  };

  const client = createWalletClient({ account, chain: sepolia, transport: http() });
  const signature = await signTypedData(client, { domain, types, primaryType: 'RedemptionRequest', message });

  return {
    walletAddress: account.address,
    tokenAddress: TOKEN_ADDRESS,
    tokenAmount: '1000000000000000000',
    signature,
    typedData: {
      domain,
      types,
      primaryType: 'RedemptionRequest',
      message: {
        ...message,
        tokenAddress: message.tokenAddress as string,
        tokenAmount: message.tokenAmount as string,
      },
    },
  };
}

describe('POST /api/redemption', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 201 with requestId on valid request', async () => {
    mockFindUnique.mockResolvedValue({ contractAddress: TOKEN_ADDRESS });
    mockCreate.mockResolvedValue({ id: 'test-uuid-1234', status: 'pending' });

    const body = await buildValidRequest();
    const res = await request(app).post('/api/redemption').send(body);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ requestId: 'test-uuid-1234', status: 'pending' });
  });

  it('returns 400 SignatureError for invalid signature', async () => {
    mockFindUnique.mockResolvedValue({ contractAddress: TOKEN_ADDRESS });

    const body = await buildValidRequest();
    // tamper with the signature — flip one byte
    body.signature = (body.signature.slice(0, 4) + 'dead' + body.signature.slice(8)) as `0x${string}`;

    const res = await request(app).post('/api/redemption').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('SIGNATURE_ERROR');
  });

  it('returns 400 ValidationError for malformed body', async () => {
    const res = await request(app)
      .post('/api/redemption')
      .send({ walletAddress: 'not-an-address' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 404 when token does not exist', async () => {
    mockFindUnique.mockResolvedValue(null);

    const body = await buildValidRequest();
    const res = await request(app).post('/api/redemption').send(body);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('returns 400 ValidationError for zero tokenAmount', async () => {
    mockFindUnique.mockResolvedValue({ contractAddress: TOKEN_ADDRESS });
    const body = await buildValidRequest();
    body.tokenAmount = '0';

    const res = await request(app).post('/api/redemption').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 ValidationError for non-numeric tokenAmount', async () => {
    mockFindUnique.mockResolvedValue({ contractAddress: TOKEN_ADDRESS });
    const body = await buildValidRequest();
    body.tokenAmount = 'abc';

    const res = await request(app).post('/api/redemption').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 ValidationError for negative tokenAmount', async () => {
    mockFindUnique.mockResolvedValue({ contractAddress: TOKEN_ADDRESS });
    const body = await buildValidRequest();
    body.tokenAmount = '-1';

    const res = await request(app).post('/api/redemption').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
