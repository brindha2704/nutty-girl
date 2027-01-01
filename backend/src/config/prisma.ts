import { PrismaClient } from '@prisma/client';

// Prevent BigInt serialization error with JSON.stringify
(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export default prisma;
