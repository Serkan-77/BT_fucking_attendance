"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = void 0;
const database_1 = require("../config/database");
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
        // (Not: Şimdilik şifreyi düz metin kontrol ediyoruz, daha sonra bcrypt ekleyeceğiz)
        if (user.password !== password) {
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
        res.status(200).json({
            message: 'Giriş başarılı!',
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
