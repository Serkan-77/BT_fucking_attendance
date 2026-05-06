import { PrismaClient } from '@prisma/client';

// Prisma 5, URL'yi otomatik olarak .env dosyasından çekecek.
export const prisma = new PrismaClient();