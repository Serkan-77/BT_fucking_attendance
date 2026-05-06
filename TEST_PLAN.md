# General Test Plan

Bu dosya tum test akisini ozetler. Platform bazli detaylar:

- Android: `ANDROID_TEST_PLAN.md`
- iOS: `IOS_TEST_PLAN.md`

## MVP Kabul Kontrol Listesi

- [ ] Ogretmen login (web veya TeacherAppExpo)
- [ ] Session start ve `ATTEND-XXXXXX` beacon adi uretimi
- [ ] Ogrenci login (StudentAppExpo)
- [ ] BLE scan ile beacon yakalama
- [ ] Attendance kaydi ve panelde anlik gorunum
- [ ] Negative cases:
  - [ ] invalid token
  - [ ] expired session
  - [ ] duplicate attendance
  - [ ] device mismatch
  - [ ] enrollment missing

## Test Ciktisi Formatı

- Senaryo:
- Beklenen:
- Gerceklesen:
- Durum: PASS / FAIL
- Kanit: screenshot/log

