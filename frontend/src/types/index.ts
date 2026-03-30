export interface Token {
  contractAddress: string;
  symbol: string;
  name: string;
  nav: number;
  price: number;
}

export interface EIP712TypedData {
  domain: {
    name: string;
    version: string;
    chainId: number;
    verifyingContract: string;
  };
  types: {
    RedemptionRequest: ReadonlyArray<{ readonly name: string; readonly type: string }>;
  };
  primaryType: string;
  message: {
    investor: string;
    tokenAddress: string;
    tokenAmount: string;
    timestamp: number | bigint;
    nonce: number | bigint;
  };
}

export interface RedemptionRequestBody {
  walletAddress: string;
  tokenAddress: string;
  tokenAmount: string;
  signature: string;
  typedData: EIP712TypedData;
}

export interface RedemptionResponse {
  requestId: string;
  status: 'pending';
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
