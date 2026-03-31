import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getPrisma(): Promise<PrismaClient> {
  return prisma;
}

export default prisma;