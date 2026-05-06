# Android Test Plan

Bu dokuman, sistemi iOS olmadan sadece Android ogrenci cihazi ile test etmek icin hazirlandi.

## 1) Test Amaci

Asagidaki akisin Android cihaz ile calistigini dogrulamak:

1. Ogretmen (web veya TeacherAppExpo) login olur ve yoklama baslatir.
2. Sistem `beaconToken` ve `beaconName` (`ATTEND-XXXXXX`) uretir.
3. Ogretmen cihaz beacon advertise eder.
4. Android ogrenci uygulamasi beacon'i BLE ile yakalar.
5. Ogrenci yoklama atar, backend kaydeder, panel anlik guncellenir.

## 2) Gereksinimler

- Ayni Wi-Fi:
  - Backend calisan bilgisayar
  - Frontend acik bilgisayar/tarayici
  - Android ogrenci cihazi
  - Beacon yayinlayan cihaz (telefon olabilir)
- Node.js ve npm
- Android cihazda Bluetooth ve Location acik
- Ogrenci app icinde `API_URL` bilgisayarin LAN IP'si olmalı

## 3) Ortami Baslatma

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### TeacherAppExpo (opsiyonel ama onerilen)

```bash
cd TeacherAppExpo
npm install
npx expo run:android
```

### StudentAppExpo (Android)

```bash
cd StudentAppExpo
npm install
npx expo run:android
```

Not: USB ile bagli cihaz yoksa Android emulator kullanabilirsin. Gercek BLE testi icin fiziksel cihaz onerilir.

## 4) Ana Test (Happy Path)

1. Frontend panelde ogretmen login ol.
2. `courseId` gir.
3. `Yoklamayi Baslat` butonuna tikla.
4. Ekranda cikan `BLE Yayin Adi` degerini not al (`ATTEND-XXXXXX`).
5. Beacon uygulamasinda local name olarak bu degeri girip advertise baslat.
6. Android ogrenci app'te once login ol, sonra `Sinyal Ara ve Katil` butonuna bas.

Beklenen:

- [ ] Ogrenci app beacon bulur
- [ ] "Yoklamaniz basariyla alindi" mesaji gelir
- [ ] Ogretmen panelinde ogrenci satiri anlik gorunur

## 5) Negatif Testler

### A) Gecersiz beacon
- [ ] `ATTEND-XXXXXX` formatinda olmayan beacon yayinla
- [ ] Ogrenci app yoklama atamiyor

### B) Oturum suresi dolmus
- [ ] Oturum bitince tekrar yoklama dene
- [ ] Sistem reddeder

### C) Cift yoklama
- [ ] Ayni ogrenci ayni session'da ikinci kez dener
- [ ] Sistem reddeder

### D) Device lock
- [ ] Farkli `deviceId` ile dene
- [ ] Sistem guvenlik ihlali ile reddeder

### E) Enrollment
- [ ] Derse kayitli olmayan ogrenci ile dene
- [ ] Sistem reddeder

## 6) Hata Durumlari ve Cozum

- `BleManagerModule not found`
  - Expo Go ile acma. Android'de `npx expo run:android` veya dev client kullan.
- Ogrenci backend'e ulasamiyor
  - `API_URL` LAN IP kontrol et (localhost olamaz).
- Beacon bulunamiyor
  - Beacon local name birebir `ATTEND-XXXXXX` olmali.
  - Bluetooth/Location izinlerini kontrol et.

## 7) Test Raporu Formati

- Senaryo:
- Beklenen:
- Gerceklesen:
- Durum: PASS / FAIL
- Kanit: screenshot/log

