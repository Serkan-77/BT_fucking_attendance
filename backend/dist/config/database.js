"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const client_1 = require("@prisma/client");
// Prisma 5, URL'yi otomatik olarak .env dosyasından çekecek.
exports.prisma = new client_1.PrismaClient();
