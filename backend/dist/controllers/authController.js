"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = void 0;
const database_1 = require("../config/database");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jwt_1 = require("../utils/jwt");
const login = async (req, res) => {
    try {
        const { email, password, deviceId } = req.body;
        // 1. Kullanıcıyı bul
        const user = await database_1.prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
            return;
        }
        let passwordMatches = await bcryptjs_1.default.compare(password, user.password);
        // Geriye dönük uyumluluk: eski plain password kayıtlarını ilk girişte hash'e yükselt
        if (!passwordMatches && user.password === password) {
            const hashedPassword = await bcryptjs_1.default.hash(password, 10);
            await database_1.prisma.user.update({
                where: { id: user.id },
                data: { password: hashedPassword }
            });
            passwordMatches = true;
        }
        if (!passwordMatches) {
            res.status(401).json({ error: 'Hatalı şifre.' });
            return;
        }
        // 2. GÜVENLİK DUVARI: Device ID Kontrolü
        if (user.role === 'STUDENT') {
            if (!deviceId) {
                res.status(400).json({ error: 'Öğrenci girişi için cihaz ID (deviceId) zorunludur.' });
                return;
            }
            // Eğer kullanıcının daha önce kaydedilmiş bir cihazı yoksa (ilk giriş)
            if (!user.deviceId) {
                await database_1.prisma.user.update({
                    where: { id: user.id },
                    data: { deviceId: deviceId },
                });
                console.log(`İlk giriş: ${user.name} kullanıcısının cihazı kilitlendi: ${deviceId}`);
            }
            // Eğer daha önce cihaz kaydedilmişse ve gelen cihaz ID farklıysa!
            else if (user.deviceId !== deviceId) {
                res.status(403).json({ error: 'Güvenlik ihlali: Sadece kayıtlı telefonunuzdan yoklama verebilirsiniz!' });
                return;
            }
        }
        // 3. Başarılı Giriş
        const token = (0, jwt_1.signAccessToken)({ userId: user.id, role: user.role });
        res.status(200).json({
            message: 'Giriş başarılı!',
            accessToken: token,
            user: {
                id: user.id,
                name: user.name,
                role: user.role,
                deviceId: user.deviceId || deviceId,
            },
        });
    }
    catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ error: 'Sunucu hatası.' });
    }
};
exports.login = login;
