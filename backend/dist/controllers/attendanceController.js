"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.markAttendance = exports.startSession = void 0;
const database_1 = require("../config/database");
const redis_1 = require("../config/redis");
const crypto_1 = __importDefault(require("crypto"));
const startSession = async (req, res) => {
    try {
        const teacherId = req.user?.id;
        const { courseId, durationInMinutes = 10 } = req.body;
        if (!teacherId) {
            res.status(401).json({ error: 'Yetkisiz erişim.' });
            return;
        }
        // 1. Dersi ve Hocayı Doğrula (Güvenlik)
        const course = await database_1.prisma.course.findFirst({
            where: { id: courseId, teacherId: teacherId }
        });
        if (!course) {
            res.status(403).json({ error: 'Bu dersi başlatma yetkiniz yok veya ders bulunamadı.' });
            return;
        }
        // 2. Dinamik Beacon Token (Şifre) Üret - Örn: "A7F9B2"
        const beaconToken = crypto_1.default.randomBytes(3).toString('hex').toUpperCase();
        // Bitiş zamanını hesapla
        const expiresAt = new Date(Date.now() + durationInMinutes * 60 * 1000);
        // 3. Kalıcı Veritabanına (PostgreSQL) Kaydet
        const session = await database_1.prisma.attendanceSession.create({
            data: {
                courseId,
                beaconToken,
                expiresAt,
                status: 'ACTIVE'
            }
        });
        // 4. MÜHENDİSLİK DOKUNUŞU: Hızlı erişim için REDIS'e kaydet!
        // (Öğrenciler token yolladığında saniyeler içinde buradan doğrulayacağız)
        const redisKey = `session:${beaconToken}`;
        const redisValue = JSON.stringify({ sessionId: session.id, courseId: courseId });
        const ttlInSeconds = durationInMinutes * 60;
        // Redis'e süreli (TTL) olarak ekle. Süre bitince otomatik silinir!
        await redis_1.redis.setex(redisKey, ttlInSeconds, redisValue);
        const beaconName = `ATTEND-${beaconToken}`;
        res.status(200).json({
            message: 'Yoklama oturumu başarıyla başlatıldı!',
            beaconToken: beaconToken,
            beaconName,
            expiresAt: expiresAt,
            sessionDetails: session
        });
    }
    catch (error) {
        console.error('Start Session Error:', error);
        res.status(500).json({ error: 'Sunucu hatası.' });
    }
};
exports.startSession = startSession;
const markAttendance = async (req, res) => {
    try {
        const studentId = req.user?.id;
        const { deviceId, beaconToken, rssiValue } = req.body;
        if (!studentId) {
            res.status(401).json({ error: 'Yetkisiz erişim.' });
            return;
        }
        // 1. Önce cihaz kontrolü (Sistemi kandırmaya çalışıyor mu?)
        const student = await database_1.prisma.user.findUnique({
            where: { id: studentId }
        });
        if (!student || student.role !== 'STUDENT') {
            res.status(403).json({ error: 'Geçersiz öğrenci bilgisi.' });
            return;
        }
        if (student.deviceId !== deviceId) {
            res.status(403).json({ error: 'Güvenlik ihlali: Sadece kendi kayıtlı telefonunuzdan yoklama verebilirsiniz!' });
            return;
        }
        // 2. Sinyal Gücü (RSSI) Kontrolü (Sınıfın dışında mı?)
        // (Örn: -85'ten daha düşük bir sinyalse kapı dışındadır)
        if (rssiValue < -85) {
            res.status(400).json({ error: 'Sinyal çok zayıf. Lütfen sınıfın içine girin ve hocaya yaklaşın.' });
            return;
        }
        // 3. IŞIK HIZINDA KONTROL: Redis'ten Token'ı Ara!
        const redisKey = `session:${beaconToken}`;
        const sessionDataStr = await redis_1.redis.get(redisKey);
        if (!sessionDataStr) {
            res.status(404).json({ error: 'Geçersiz veya süresi dolmuş yoklama şifresi (Token).' });
            return;
        }
        const sessionData = JSON.parse(sessionDataStr);
        const sessionId = sessionData.sessionId;
        const courseId = sessionData.courseId;
        // 4. Redis'te token olsa bile veritabanında ACTIVE ve süresi geçmemiş olmalı
        const session = await database_1.prisma.attendanceSession.findUnique({
            where: { id: sessionId }
        });
        if (!session || session.status !== 'ACTIVE' || session.expiresAt.getTime() <= Date.now()) {
            res.status(400).json({ error: 'Yoklama oturumu aktif değil veya süresi dolmuş.' });
            return;
        }
        // 5. Öğrenci bu derse kayıtlı mı?
        const enrollment = await database_1.prisma.enrollment.findUnique({
            where: {
                courseId_studentId: {
                    courseId,
                    studentId
                }
            }
        });
        if (!enrollment) {
            res.status(403).json({ error: 'Bu derse kayıtlı değilsiniz, yoklama veremezsiniz.' });
            return;
        }
        // 6. Öğrenci daha önce imza atmış mı? (Double Check)
        const existingRecord = await database_1.prisma.attendanceRecord.findUnique({
            where: {
                sessionId_studentId: {
                    sessionId: sessionId,
                    studentId: studentId
                }
            }
        });
        if (existingRecord) {
            res.status(400).json({ error: 'Zaten bu derste yoklamanız alınmış.' });
            return;
        }
        // 7. Her şey mükemmel: Yoklamayı Kaydet!
        const newRecord = await database_1.prisma.attendanceRecord.create({
            data: {
                sessionId: sessionId,
                studentId: studentId,
                rssiValue: rssiValue
            },
            include: {
                student: true // Öğrencinin İSMİNİ almak için Prisma'ya tabloyu birleştir diyoruz
            }
        });
        // 8. SOCKET.IO SİHRİ: Hocanın ekranına anlık sinyal ateşle!
        const io = req.app.get('io');
        // Sadece bu dersin odasında bekleyen hocaya gönder
        io.to(courseId).emit('student-attended', {
            studentId: newRecord.studentId,
            studentName: newRecord.student.name,
            rssiValue: newRecord.rssiValue,
            time: newRecord.scannedAt
        });
        res.status(200).json({
            message: 'Yoklamanız başarıyla alındı!',
            record: newRecord
        });
    }
    catch (error) {
        console.error('Mark Attendance Error:', error);
        res.status(500).json({ error: 'Sunucu hatası.' });
    }
};
exports.markAttendance = markAttendance;
