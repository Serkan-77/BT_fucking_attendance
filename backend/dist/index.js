"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
require("dotenv/config");
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const attendanceRoutes_1 = __importDefault(require("./routes/attendanceRoutes"));
require("./config/redis");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
// --- 1. MIDDLEWARES (Önce Bunlar Gelmeli!) ---
app.use((0, cors_1.default)({
    origin: FRONTEND_ORIGIN,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));
app.use(express_1.default.json());
// --- 2. HTTP ve SOCKET.IO KURULUMU ---
const httpServer = (0, http_1.createServer)(app);
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: FRONTEND_ORIGIN,
        methods: ["GET", "POST"],
        credentials: true
    }
});
// io objesini controller'lara aktar
app.set('io', io);
// --- 3. SOCKET.IO MANTIĞI ---
io.on('connection', (socket) => {
    console.log(`Yeni bir web ekranı bağlandı: ${socket.id}`);
    socket.on('join-room', (courseId) => {
        socket.join(courseId);
        console.log(`Hoca, ${courseId} dersinin canlı yayınına katıldı.`);
    });
    socket.on('disconnect', () => {
        console.log(`Ekran koptu: ${socket.id}`);
    });
});
// --- 4. ROUTES (Middleware'lerden Sonra Gelmeli!) ---
app.use('/api/auth', authRoutes_1.default);
app.use('/api/attendance', attendanceRoutes_1.default);
// --- 5. SERVER BAŞLATMA ---
httpServer.listen(PORT, () => {
    console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor...`);
    console.log(`Redis bağlantısı kontrol ediliyor...`);
});
