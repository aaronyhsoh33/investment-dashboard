import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const tokens = [
  {
    contractAddress: '0x1234567890123456789012345678901234567890',
    symbol: 'BFUND',
    name: 'Bond Fund',
    nav: 1.05,
    price: 1.05,
  },
  {
    contractAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
    symbol: 'MMFUND',
    name: 'Money Market Fund',
    nav: 1.00,
    price: 1.00,
  },
];

async function main() {
  console.log('Seeding tokens...');
  for (const token of tokens) {
    await prisma.token.upsert({
      where: { contractAddress: token.contractAddress },
      update: { nav: token.nav, price: token.price },
      create: token,
    });
    console.log(`  Upserted ${token.symbol} (${token.contractAddress})`);
  }
  console.log('Done.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
