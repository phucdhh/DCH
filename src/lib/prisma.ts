import { PrismaClient } from "@prisma/client";

// Một client dùng chung cho các request trong cùng process (tránh HMR tạo mới)
// SAFETY: globalThis trong một process Next.js chỉ cache PrismaClient để
// tránh tạo mới khi HMR ở dev; shape runtime không đổi, key duy nhất này.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
