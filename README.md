# Investment Dashboard

A mini investment dashboard for tokenized real-world assets. Connect your Ethereum wallet to view token holdings, portfolio value, and submit signed redemption requests.

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) + React + TypeScript |
| Backend | Express + TypeScript |
| Database | PostgreSQL + Prisma |
| Wallet | wagmi v2 + viem + RainbowKit |
| UI | Tailwind CSS |
| Signing | EIP-712 typed structured data |
| Testing | Jest + Supertest |
| Testnet | Sepolia |

---

## Quick Start (Docker)

The fastest way to run the full stack locally.

**Prerequisites:** [Docker Desktop](https://www.docker.com/products/docker-desktop/)

**1. Copy and configure the root environment file**

```bash
cp .env.example .env
```

Edit `.env` and set your WalletConnect project ID (get one free at [cloud.walletconnect.com](https://cloud.walletconnect.com)):

```
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here
```

**2. Build and start all services**

```bash
docker compose up --build
```

This starts PostgreSQL, runs migrations and seeds the database, then starts the backend and frontend.

**3. Open the app**

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:4000 |

---

## Manual Setup

Run each service individually for local development.

### Prerequisites

- Node.js 18+
- pnpm 9+
- PostgreSQL 14+

### Backend

**1. Configure environment**

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```
DATABASE_URL="postgresql://postgres:local@localhost:5432/investment_dashboard"
FRONTEND_URL=http://localhost:3000
PORT=4000
```

**2. Install dependencies**

```bash
pnpm install
```

**3. Create the database**

```bash
createdb investment_dashboard
```

**4. Run migrations and seed**

```bash
cd backend
pnpm db:migrate
pnpm db:seed
```

**5. Start the backend**

```bash
# Development (watch mode)
pnpm dev:backend

# Production
cd backend && pnpm build && pnpm start
```

Backend runs at http://localhost:4000.

---

### Frontend

**1. Configure environment**

```bash
cp frontend/.env.local.example frontend/.env.local
```

Edit `frontend/.env.local`:

```
NEXT_PUBLIC_BACKEND_URL=http://localhost:4000
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here
```

**2. Start the frontend**

```bash
# Development
pnpm dev:frontend

# Production
cd frontend && pnpm build && pnpm start
```

Frontend runs at http://localhost:3000.

---

## API Reference

### `GET /api/tokens`

Returns the list of available fund tokens.

**Response:**
```json
[
  {
    "contractAddress": "0x...",
    "symbol": "BFUND",
    "name": "Bond Fund",
    "nav": 1.05,
    "price": 1.05
  }
]
```

---

### `POST /api/redemption`

Submit a signed redemption request.

**Body:**
```json
{
  "walletAddress": "0x...",
  "tokenAddress": "0x...",
  "tokenAmount": "1000000000000000000",
  "signature": "0x...",
  "typedData": { "..." }
}
```

**Response:**
```json
{
  "requestId": "uuid",
  "status": "pending"
}
```

---

## Running Tests

```bash
pnpm test:backend
```

---

## Architecture Notes

**Why signed redemption requests through an API?**

RWA fund tokens can't be redeemed by directly calling a smart contract because:

- Underlying assets (bonds, T-bills) settle on T+1/T+2 in traditional markets
- Redemption price is based on NAV, calculated off-chain by fund administrators
- KYC/AML compliance checks must happen before processing
- Fund managers may impose redemption gates to prevent bank-run dynamics
- Batching multiple requests into one on-chain transaction saves gas

The EIP-712 signature proves the investor authorised the request without requiring an on-chain transaction at submission time.
