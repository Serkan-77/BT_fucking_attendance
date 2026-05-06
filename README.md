# Bluetooth Attendance System

Bluetooth tabanli yoklama sistemi. Ogretmen yoklama oturumu baslatir, ogrenci BLE uzerinden beacon sinyalini algilar ve yoklamayi gonderir.

## Proje Bilesenleri

- `backend`: Express + Prisma + Redis + Socket.IO
- `frontend`: React + Vite ogretmen paneli
- `StudentAppExpo`: Expo tabanli ogrenci mobil uygulamasi (BLE scan)

## Mimari Ozet

1. Ogretmen panelden yoklama baslatir (`/api/attendance/start`).
2. Backend session olusturur ve token uretir.
3. Backend token'i Redis'e TTL ile yazar.
4. Beacon local name olarak `ATTEND-<TOKEN>` formatinda yayinlanir.
5. Ogrenci app beacon'i tarar, token ve RSSI ile `/api/attendance/attend` endpoint'ine istek yollar.
6. Backend kontrol eder:
   - device lock
   - enrollment
   - session aktif/sure
   - duplicate attendance
7. Kayit basariliysa Socket.IO ile panel anlik guncellenir.

## Gereksinimler

- Node.js 18+
- npm
- PostgreSQL
- Redis
- Android cihaz (BLE test icin onerilir)

## Kurulum

## 1) Backend

```bash
cd backend
npm install
```

`backend/.env` dosyasina en az su degerleri eklenmeli:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB_NAME"
```

Prisma migration:

```bash
npx prisma migrate deploy
```

Gelistirme modunda calistir:

```bash
npm run dev
```

## 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

Varsayilan: `http://localhost:5173`

## 3) StudentAppExpo (Android)

```bash
cd StudentAppExpo
npm install
npx expo run:android
```

Onemli: `StudentAppExpo/App.tsx` icindeki `API_URL` bilgisayarin LAN IP'si olmali.
Ornek:

```ts
const API_URL = "http://192.168.1.45:3000/api";
```

## Veritabani Test Verisi

Minimum test icin su iliskiler lazim:

- 1 adet `TEACHER`
- 1 adet `STUDENT`
- 1 adet `COURSE` (teacher ile iliskili)
- 1 adet `ENROLLMENT` (student + course)

Frontend panelde `teacherId` ve `courseId` gerekli.

## Sistemi Calistirma Sirasi

1. Redis'i baslat
2. PostgreSQL erisilebilir oldugunu kontrol et
3. Backend'i calistir (`npm run dev`)
4. Frontend'i calistir (`npm run dev`)
5. Android ogrenci app'i ac
6. Ogretmen panelden oturum baslat
7. Beacon advertise et (`ATTEND-XXXXXX`)
8. Ogrenci app'ten yoklama at

## Test Dokumanlari

- Genel test plani: `TEST_PLAN.md`
- Android odakli test plani: `ANDROID_TEST_PLAN.md`

## Bilinen Sinirlar

- iOS'ta custom native BLE test icin Apple Developer hesabı gerekir.
- Su an ogretmen beacon yayini proje icinde native ogretmen app ile degil, harici beacon app ile yapiliyor.

## Sonraki Gelistirme Adimlari

- Ogretmen icin native beacon yayini yapan mobil app
- JWT + bcrypt ile auth sertlestirme
- Otomatik backend testleri (Jest + Supertest)
- CI pipeline ve temel smoke testler

