import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
    prismadb?: PrismaClient;
};

const prisma = globalForPrisma.prismadb ?? new PrismaClient();

if (!('users' in prisma)) {
    Object.defineProperty(prisma, 'users', {
        get() {
            return (prisma as any).user;
        },
        configurable: true,
    });
}
if (!('sellers' in prisma)) {
    Object.defineProperty(prisma, 'sellers', {
        get() {
            return (prisma as any).seller;
        },
        configurable: true,
    });
}
if (!('shops' in prisma)) {
    Object.defineProperty(prisma, 'shops', {
        get() {
            return (prisma as any).shop;
        },
        configurable: true,
    });
}



if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prismadb = prisma;
}
export default prisma;