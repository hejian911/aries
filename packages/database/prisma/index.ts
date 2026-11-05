import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
    prismadb?: PrismaClient;
};

const prisma = globalForPrisma.prismadb ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prismadb = prisma;
}
export default prisma;