const { PrismaClient } = require('@prisma/client');

// Prevent multiple instances of Prisma Client in development
const globalForPrisma = global;

const prisma = globalForPrisma.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

const isRemoteDb = Boolean(
  process.env.DATABASE_URL &&
  !/localhost|127\.0\.0\.1/i.test(process.env.DATABASE_URL)
);
const isStrictDbMode = process.env.NODE_ENV === 'production' || isRemoteDb;

let dbRetryAfter = 0;

prisma.isStrictDbMode = isStrictDbMode;
prisma.shouldUseDb = () => isStrictDbMode || Date.now() >= dbRetryAfter;
prisma.markDbUp = () => {
  dbRetryAfter = 0;
};
prisma.markDbDown = () => {
  if (!isStrictDbMode) {
    dbRetryAfter = Date.now() + 15000;
  }
};
prisma.withDbTimeout = (promise, ms = isStrictDbMode ? 15000 : 800) => {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('DB Timeout')), ms);
    })
  ]).finally(() => clearTimeout(timer));
};

module.exports = prisma;
