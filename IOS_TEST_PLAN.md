# Bluetooth Attendance System - Test Plan

Bu dokuman, proje teslimi oncesi arkadaslarin sistemi standart bir sekilde test etmesi icin hazirlandi.

## 1) Hedef

Asagidaki uc noktadan uca akislarin calistigini dogrulamak:

- Ogretmen web panelinden yoklama baslatir
- Sistem `beaconToken` ve `beaconName` (`ATTEND-XXXXXX`) uretir
- Ogrenci mobil uygulamasi BLE ile beacon yakalar ve yoklama yollar
- Yoklama backend'e kaydolur
- Ogretmen ekranina anlik duser (Socket.IO)

## 2) Test Ortami

- Tum cihazlar ayni Wi-Fi aginda olmali
- Backend calisiyor olmali (`backend` klasorunde `npm run dev`)
- Frontend calisiyor olmali (`frontend` klasorunde `npm run dev`)
- Ogrenci uygulamasi cihaza kurulu olmali (Android dev-client onerilir)
- Ogretmen cihazinda beacon advertise eden bir uygulama olmali (orn. nRF Connect)

## 3) On Kontroller

- [ ] Backend ayağa kalkti ve hata vermiyor
- [ ] Frontend panel aciliyor
- [ ] Veritabaninda test icin `teacher`, `course`, `student`, `enrollment` kayitlari var
- [ ] Ogrenci uygulamasindaki `API_URL` bilgisayarin LAN IP'sine ayarli
- [ ] Bluetooth ve location izinleri ogrenci cihazinda verildi

## 4) Test Senaryolari

### A) Happy Path (Ana Akis)

1. Ogretmen panelde `teacherId` ve `courseId` girer.
2. `Yoklamayi Baslat` butonuna basar.
3. Ekranda `Canli Sifre` ve `BLE Yayin Adi` gorunur.
4. Ogretmen cihazinda beacon local name olarak paneldeki `BLE Yayin Adi` (`ATTEND-XXXXXX`) ile advertise baslatilir.
5. Ogrenci cihazinda `Sinyal Ara ve Katil` butonuna basilir.

Beklenen:

- [ ] Ogrenci uygulamasi beacon bulur
- [ ] Yoklama basarili mesaji alinir
- [ ] Ogretmen panelinde ogrenci anlik listede gorunur

### B) Gecersiz Token

Beklenen:

- [ ] Yanlis beacon/token ile yoklama reddedilir
- [ ] Hata mesaji: gecersiz veya suresi dolmus token

### C) Suresi Dolmus Oturum

Beklenen:

- [ ] Oturum suresi bittikten sonra yoklama reddedilir

### D) Cift Yoklama Engeli

Beklenen:

- [ ] Ayni ogrenci ayni session'da ikinci kez yoklama atamaz

### E) Device Lock Kontrolu

Beklenen:

- [ ] Kayitli olmayan farkli `deviceId` ile yoklama reddedilir

### F) Enrollment Kontrolu

Beklenen:

- [ ] Derse kayitli olmayan ogrenci yoklama veremez

### G) Dusuk Sinyal (RSSI)

Beklenen:

- [ ] Cok dusuk RSSI degeriyle istek reddedilir (kural: `rssiValue < -85`)

## 5) Sonuc Rapor Formati

Her test icin su format kullanilsin:

- Senaryo:
- Beklenen:
- Gerceklesen:
- Durum: PASS / FAIL
- Kanit: ekran goruntusu veya log

## 6) MVP Kabul Kriteri

Asagidaki maddelerin tamami PASS ise MVP testten gecmis sayilir:

- [ ] Happy Path
- [ ] Gecersiz Token Kontrolu
- [ ] Oturum Suresi Kontrolu
- [ ] Cift Yoklama Engeli
- [ ] Device Lock Kontrolu
- [ ] Enrollment Kontrolu

## 7) Bilinen Sinirlar

- iOS'ta custom BLE test icin Apple Developer uyeligi gerekebilir
- Ogretmenin beacon yayini su an projeye gomulu bir ogretmen app yerine harici BLE advertise uygulamasiyla yapiliyor

