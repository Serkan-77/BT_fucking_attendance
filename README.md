# Bluetooth Attendance System

Bluetooth tabanli akilli yoklama sistemi:
- Ogretmen oturumu baslatir
- Beacon adi (`ATTEND-XXXXXX`) yayinlanir
- Ogrenci BLE scan ile beacon'i bulur
- Yoklama backend'e kaydedilir
- Ogretmen paneli anlik guncellenir

## Proje Bilesenleri

- `backend`: Express + Prisma + Redis + Socket.IO + JWT auth
- `frontend`: React + Vite ogretmen web paneli
- `StudentAppExpo`: Ogrenci Android uygulamasi (BLE scan + JWT login)
- `TeacherAppExpo`: Ogretmen Android uygulamasi (JWT login + session start + BLE advertise)

## Mimari Akis

1. Ogretmen login olur (`/api/auth/login`).
2. Ogretmen session baslatir (`/api/attendance/start`).
3. Backend token ve `beaconName` uretir, Redis'e TTL ile kaydeder.
4. Beacon local name `ATTEND-<TOKEN>` olarak yayinlanir.
5. Ogrenci beacon'i tarar, login token + beacon token + rssi ile `/api/attendance/attend` gonderir.
6. Backend su kontrolleri yapar:
   - role ve JWT
   - device lock
   - enrollment
   - session active/sure
   - duplicate attendance
7. Basarili kayit Socket.IO ile ogretmen paneline anlik iletilir.

## Gereksinimler

- Node.js 18+
- npm
- PostgreSQL
- Redis
- Android cihazlar (test icin onerilen)

## Backend Kurulumu

```bash
cd backend
npm install
```

`backend/.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB_NAME"
JWT_SECRET="replace-with-long-random-secret"
FRONTEND_ORIGIN="http://localhost:5173"
```

Migration:

```bash
npx prisma migrate deploy
```

Calistirma:

```bash
npm run dev
```

## Frontend Kurulumu

```bash
cd frontend
npm install
npm run dev
```

Panel: `http://localhost:5173`

## StudentAppExpo (Android)

```bash
cd StudentAppExpo
npm install
npx expo run:android
```

Not: `StudentAppExpo/App.tsx` icindeki `API_URL`, backend calisan bilgisayarin LAN IP'si olmali.
Ornek: `http://192.168.1.45:3000/api`

## TeacherAppExpo (Android)

```bash
cd TeacherAppExpo
npm install
npx expo run:android
```

Not: `TeacherAppExpo/App.tsx` icindeki `API_URL`, backend calisan bilgisayarin LAN IP'si olmali.

## Minimum Test Verisi (DB)

Test icin en az:
- 1 `TEACHER`
- 1 `STUDENT`
- 1 `COURSE` (teacher ile bagli)
- 1 `ENROLLMENT` (student-course baglantisi)

## Hizli Calistirma Sirasi

1. Redis'i baslat
2. PostgreSQL baglantisini dogrula
3. Backend `npm run dev`
4. Frontend `npm run dev`
5. Teacher app veya web panelden login + session baslat
6. Student app ile login + BLE scan + yoklama

## Test Dokumanlari

- Genel: `TEST_PLAN.md`
- Android odakli: `ANDROID_TEST_PLAN.md`
- iOS notlari: `IOS_TEST_PLAN.md`

## Test ve CI

- Backend unit/integration test: `cd backend && npm test`
- Backend build: `cd backend && npm run build`
- Frontend build: `cd frontend && npm run build`
- Student type-check: `cd StudentAppExpo && npx tsc --noEmit`
- Teacher type-check: `cd TeacherAppExpo && npm run type-check`
- CI workflow: `.github/workflows/ci.yml`

## Bilinen Sinirlar

- iOS native BLE testleri icin Apple Developer hesabi gerekebilir.
- BLE davranisi cihaza ve Android surumune gore degisiklik gosterebilir.

