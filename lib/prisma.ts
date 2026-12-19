import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const cachedClient = globalForPrisma.prisma as
  | (PrismaClient & { socialPost?: unknown; studioJob?: unknown })
  | undefined;

// Recreate cached dev client if schema gained new models after server boot
if (cachedClient && (!cachedClient.socialPost || !cachedClient.studioJob)) {
  globalForPrisma.prisma = undefined;
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
