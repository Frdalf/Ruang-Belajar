# RENCANA MODUL 6 – UMM Class (Push Notification)

> **Untuk AI agent:** baca berurutan `README.md` → `PROGRES.md` → `docs/modul6/MATERI_MODUL6.md` → file ini. File ini berisi keputusan tim, pembagian tugas, dan **pola kode acuan** yang wajib diikuti semua anggota.

## 1. Keputusan tim (final)
1. Package `expo-notifications`, `expo-device`, `expo-dev-client` **sudah dipasang Farid** di fondasi. **Dilla dan Ismail TIDAK boleh memasang package sendiri.**
2. `app.json` (`android.package`, `android.googleServicesFile`, plugin `expo-notifications`, `extra.eas.projectId`) dan `eas.json` hanya diubah Farid.
3. **Push jarak jauh tidak didukung Expo Go Android sejak SDK 53.** Project memakai **DEVELOPMENT BUILD** (APK dari `eas build --profile development`) + **Firebase FCM v1**.
   - Jalankan dengan `npx expo start` (**tanpa** `--go`), lalu buka lewat aplikasi **"UMM Class"** hasil build (bukan Expo Go).
   - Build ulang **hanya** jika ada package native baru atau perubahan `app.json`. Perubahan kode JS/TS cukup reload.
4. `google-services.json` boleh di-commit (konfigurasi publik). Kunci Firebase Admin SDK (`*firebase-adminsdk*.json`) **rahasia**, sudah di `.gitignore`, jangan pernah di-commit.
5. `lib/notificationService.ts` (`registerForPushNotificationsAsync`) dan `setNotificationHandler` di `app/_layout.tsx` adalah fondasi milik Farid, dipakai semua anggota.
6. Tiap anggota membuat **satu komponen baru** di halaman role-nya. Fitur Modul 1–5 tidak diubah.
7. Kode **sesederhana mungkin**, komentar bahasa Indonesia, gaya file modul (table of contents + section bernomor).
8. Notifikasi terjadwal berbasis jam (`DAILY`/`DATE`) di Android bisa **terlambat beberapa menit**. Ini normal (penghematan baterai Android), bukan bug.

## 2. Pembagian tugas
| | Anggota 1 – Farid (Admin) | Anggota 2 – Dilla (Mahasiswa) | Anggota 3 – Ismail (Dosen) |
|---|---|---|---|
| Branch | `fitur/fondasi-modul6`, lalu `fitur/admin-modul6` | `fitur/mahasiswa-modul6` | `fitur/dosen-modul6` |
| Komponen baru | `components/AdminNotifikasi.tsx` | `components/MahasiswaNotifikasi.tsx` | `components/DosenNotifikasi.tsx` |
| Fokus materi | push token (4 langkah) + tes kirim dari expo.dev/notifications | notifikasi lokal: `trigger` null / `TIME_INTERVAL` / `DAILY` + `cancelScheduledNotificationAsync` | 3 API listener + cleanup `.remove()` |
| Dirender di halaman | `app/admin.tsx` | `app/mahasiswa.tsx` | `app/dosen.tsx` |

Komponen baru dirender **di bawah** komponen Modul 5 dan **di atas** `<Role>Section />`.

### 2.1 Fondasi (Farid, branch `fitur/fondasi-modul6`)
| File | Isi |
|---|---|
| `package.json`, `package-lock.json` | `expo-notifications`, `expo-device`, `expo-dev-client` |
| `app.json`, `eas.json`, `google-services.json` | konfigurasi development build + FCM |
| `.gitignore` | pola `*firebase-adminsdk*.json` |
| `lib/notificationService.ts` | `registerForPushNotificationsAsync()` |
| `app/_layout.tsx` | `setNotificationHandler` (tingkat atas file) |
| `docs/modul6/` | `MATERI_MODUL6.md` + file ini |
| `README.md`, `PROGRES.md` | tujuan, langkah pertama, batas materi, tabel rubrik Modul 6 |

### 2.2 Urutan kerja
1. **Farid**: fondasi → PR → merge ke `main`, lalu bagikan link APK development build ke Dilla & Ismail.
2. Semua anggota: instal APK "UMM Class" (development build) di HP Android, lalu:
   ```bash
   git checkout main && git pull && npm install   # tanpa flag
   git checkout -b fitur/<role>-modul6
   npx expo start -c                              # TANPA --go
   ```
   Buka aplikasi "UMM Class" di HP → sambungkan ke server dev (scan QR / pilih dari daftar).
3. Paralel di branch masing-masing → PR ke `main` → tes bersama di HP asli.

## 3. Batas materi Modul 6 (tambahan untuk aturan README)
**Boleh (ada contohnya di MATERI_MODUL6.md):**
- `Notifications.setNotificationHandler` (hanya di `app/_layout.tsx`, sudah dibuat Farid)
- `Notifications.scheduleNotificationAsync({ content: { title, body, data }, trigger })` dengan `trigger` `null`, `TIME_INTERVAL` (`seconds`), `DAILY` (`hour`, `minute`) lewat `Notifications.SchedulableTriggerInputTypes`
- `Notifications.cancelScheduledNotificationAsync(id)`
- `registerForPushNotificationsAsync()` dari `lib/notificationService.ts` (jangan menulis ulang 4 langkah)
- `addNotificationReceivedListener`, `addNotificationResponseReceivedListener`, `getLastNotificationResponseAsync`, cleanup `.remove()` di `useEffect`
- `Device.isDevice`, `Platform.OS`, `alert()` / `Alert.alert()`, state `X | null`, `{x && (...)}`

**Tetap dilarang:** package selain fondasi, memasang package sendiri (Dilla/Ismail), mengirim push dari kode aplikasi (`fetch` POST ke server Expo), menyimpan token ke database, mengubah `app.json`/`eas.json` (kecuali Farid), commit kunci `*firebase-adminsdk*.json`, opsi channel `sound`/`lightColor`/`vibrationPattern`, `shouldShowAlert` (deprecated), ternary komponen, dan semua larangan Modul 1–5.

## 4. Pola kode acuan

### 4.1 Push token (Farid)
```tsx
import { registerForPushNotificationsAsync } from "../lib/notificationService";

const [token, setToken] = useState<string | null>(null);

const ambilToken = async () => {
  const hasil = await registerForPushNotificationsAsync();
  setToken(hasil);
};

{token && <Text selectable>{token}</Text>}
```

### 4.2 Notifikasi lokal (Dilla)
```tsx
import * as Notifications from "expo-notifications";

const [idJadwal, setIdJadwal] = useState<string | null>(null);

const kirimSekarang = async () => {
  await Notifications.scheduleNotificationAsync({
    content: { title: "Tugas", body: "Jangan lupa kumpulkan tugas!" },
    trigger: null,
  });
};

const kirim5Detik = async () => {
  const id = await Notifications.scheduleNotificationAsync({
    content: { title: "Pengingat", body: "5 detik sudah lewat" },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
  });
  setIdJadwal(id);
};

const batalkan = async () => {
  if (idJadwal === null) return;
  await Notifications.cancelScheduledNotificationAsync(idJadwal);
  setIdJadwal(null);
};
```

### 4.3 Listener (Ismail)
```tsx
import * as Notifications from "expo-notifications";

const [terakhir, setTerakhir] = useState<string>("-");

useEffect(() => {
  const subMasuk = Notifications.addNotificationReceivedListener((notification) => {
    setTerakhir("Masuk: " + notification.request.content.title);
  });
  const subKetuk = Notifications.addNotificationResponseReceivedListener((response) => {
    setTerakhir("Diketuk: " + response.notification.request.content.title);
  });
  return () => {
    subMasuk.remove();
    subKetuk.remove();
  };
}, []);
```

## 5. Definition of done (tiap anggota)
- `npx tsc --noEmit` lolos dan `npx expo install --check` tidak menambah peringatan baru.
- Komponen baru memakai gaya file modul dan komentar bahasa Indonesia.
- Fitur Modul 1–5 di bagiannya masih jalan.
- Tidak ada package baru, perubahan `package.json`/`app.json`/`.env`, atau secret di commit anggota (kecuali fondasi Farid).
- Entri `PROGRES.md` ditambahkan, kolom anggota dicentang hanya untuk poin yang benar-benar selesai, README diperbarui.

### 5.1 Checklist tes manual (development build "UMM Class", HP Android asli)
**Fondasi (Farid)**
- [ ] APK development build terpasang, `npx expo start` (tanpa `--go`) tersambung, login seperti Modul 4 tetap jalan
- [ ] Web (`w`) tetap terbuka tanpa error (handler dilewati di web)

**Admin (Farid)**
- [ ] Tombol ambil token → popup izin → izinkan → token `ExponentPushToken[...]` tampil & tercetak di console
- [ ] Tolak izin → alert "Izin notifikasi ditolak", tidak crash
- [ ] Kirim dari expo.dev/notifications: muncul saat aplikasi foreground, background, dan ditutup

**Mahasiswa (Dilla)**
- [ ] Trigger `null` → notifikasi langsung muncul (banner + suara)
- [ ] `TIME_INTERVAL` 5 detik → muncul setelah ±5 detik
- [ ] Batalkan sebelum 5 detik → notifikasi tidak muncul
- [ ] `DAILY` → terjadwal (boleh terlambat beberapa menit)

**Dosen (Ismail)**
- [ ] Notifikasi masuk saat foreground → teks "Masuk: ..." berubah
- [ ] Ketuk notifikasi → teks "Diketuk: ..." berubah
- [ ] Buka aplikasi dari keadaan ditutup lewat notifikasi → `getLastNotificationResponseAsync` membaca notifikasinya
- [ ] Pindah halaman lalu kembali → listener tidak dobel (cleanup `.remove()`)
