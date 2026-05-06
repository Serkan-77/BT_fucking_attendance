import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import 'dotenv/config';
import authRoutes from './routes/authRoutes';
import attendanceRoutes from './routes/attendanceRoutes';
import './config/redis';

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

// --- 1. MIDDLEWARES (Önce Bunlar Gelmeli!) ---
app.use(cors({
  origin: FRONTEND_ORIGIN,
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));
app.use(express.json());

// --- 2. HTTP ve SOCKET.IO KURULUMU ---
const httpServer = createServer(app);
const io = new Server(httpServer, {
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
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);

// --- 5. SERVER BAŞLATMA ---
httpServer.listen(PORT, () => {
  console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor...`);
  console.log(`Redis bağlantısı kontrol ediliyor...`);
});