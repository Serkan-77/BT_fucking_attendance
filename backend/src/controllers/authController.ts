import { Request, Response } from 'express';
import { prisma } from '../config/database';
import bcrypt from 'bcryptjs';
import { signAccessToken } from '../utils/jwt';

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, deviceId } = req.body;

    // 1. Kullanıcıyı bul
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
      return;
    }

    let passwordMatches = await bcrypt.compare(password, user.password);
    // Geriye dönük uyumluluk: eski plain password kayıtlarını ilk girişte hash'e yükselt
    if (!passwordMatches && user.password === password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await prisma.user.update({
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
        await prisma.user.update({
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
    const token = signAccessToken({ userId: user.id, role: user.role });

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

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ error: 'Sunucu hatası.' });
  }
};