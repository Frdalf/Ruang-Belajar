# RENCANA MODUL 5 – UMM Class (Device Access)

> **Untuk AI agent:** baca berurutan `README.md` → `PROGRES.md` → `docs/modul5/MATERI_MODUL5.md` → file ini. File ini berisi keputusan tim, pembagian tugas, dan **pola kode acuan** yang wajib diikuti semua anggota supaya kodenya seragam.

## 1. Keputusan tim (final)
1. Tiap anggota memakai **1 library device access dari modul** dan **1 library device access lain** (di luar location, camera, document-picker), sesuai tabel di bagian 2.
2. **Semua 6 package sudah dipasang Farid** di fondasi (`npx expo install`, tanpa `--legacy-peer-deps`/`--force`). **Dilla dan Ismail TIDAK boleh memasang package sendiri.** Jika butuh package lain, kabari Farid dulu.
3. Config plugin izin sudah ada di `app.json`: `expo-camera` (`cameraPermission`) dan `expo-location` (`locationWhenInUsePermission`), teks berbahasa Indonesia. `expo-document-picker`, `expo-battery`, `expo-haptics`, `expo-clipboard` tidak butuh permission.
4. **Dilla dan Ismail memakai prompt mandiri** (prompt AI masing-masing), tetapi tetap wajib mengikuti file ini dan README.
5. Tiap anggota membuat **satu komponen baru** dan merendernya di halaman role-nya sendiri. Fitur Modul 1–4 tidak diubah.
6. Git: Farid mengerjakan fondasi dulu → PR → merge ke `main`. Setelah itu ketiga anggota bekerja paralel di branch masing-masing.
7. Kode **sesederhana mungkin** dengan komentar bahasa Indonesia. Tiap anggota harus bisa menjelaskan dan memodifikasi kodenya **tanpa AI** (live coding saat demo).
8. Dokumentasi PDF (5–10 halaman, alur logika kode) dikerjakan belakangan, per anggota.

## 2. Pembagian tugas
| | Anggota 1 – Farid (Admin) | Anggota 2 – Dilla (Mahasiswa) | Anggota 3 – Ismail (Dosen) |
|---|---|---|---|
| Branch | `fitur/admin-modul5` | `fitur/mahasiswa-modul5` | `fitur/dosen-modul5` |
| Komponen baru | `components/AdminKamera.tsx` | `components/MahasiswaBerkas.tsx` | `components/DosenLokasi.tsx` |
| Library dari modul | `expo-camera` | `expo-document-picker` | `expo-location` |
| Library tambahan | `expo-battery` | `expo-haptics` | `expo-clipboard` |
| Dirender di halaman | `app/admin.tsx` | `app/mahasiswa.tsx` | `app/dosen.tsx` |

Komponen baru dirender **di bawah** `<Role>Akun />` dan **di atas** `<Role>Section />`.

### 2.1 Fondasi (Farid, branch `fitur/fondasi-modul5`)
| File | Isi |
|---|---|
| `package.json`, `package-lock.json` | 6 package Modul 5 |
| `app.json` | config plugin `expo-camera` & `expo-location` (teks izin Indonesia) |
| `docs/modul5/MATERI_MODUL5.md` | ringkasan materi modul (tidak diubah) |
| `docs/modul5/RENCANA_MODUL5.md` | file ini |
| `README.md`, `PROGRES.md` | tujuan, pembagian, batas materi, tabel rubrik Modul 5 |

### 2.2 Urutan kerja
1. **Farid**: fondasi → PR → merge ke `main`, lalu kabari Dilla & Ismail.
2. Semua anggota:
   ```bash
   git checkout main && git pull && npm install   # tanpa flag
   git checkout -b fitur/<role>-modul5
   npx expo start -c
   ```
3. Paralel: Farid `fitur/admin-modul5`, Dilla `fitur/mahasiswa-modul5`, Ismail `fitur/dosen-modul5`.
4. Tiap anggota membuat PR ke `main`, lalu tes bersama di Expo Go (HP asli, karena kamera/lokasi/baterai/haptics tidak lengkap di web/simulator).

## 3. Batas materi Modul 5 (tambahan untuk aturan README)
**Boleh (ada contohnya di MATERI_MODUL5.md):**
- `expo-camera`: `CameraView` (prop `style`, `facing`), `CameraType`, `useCameraPermissions()` → `[permission, requestPermission]`, `permission.granted`
- `expo-location`: `requestForegroundPermissionsAsync()` (destructuring `{ status }`), `getCurrentPositionAsync({})`, `Location.LocationObject`, `coords.latitude/longitude/accuracy`
- `expo-document-picker`: `getDocumentAsync()`, `result.canceled`, `result.assets[0]`, `DocumentPickerAsset` (`name`, `size`, `mimeType`, `uri`)
- Early return sebagai conditional rendering (`if (!permission) return ...`), `{x && (...)}`, `alert()` / `Alert.alert()`
- State bertipe `X | null`, functional update `setFacing((current) => ...)`
- Gaya file: table of contents + section `// 1.1 IMPORT SECTION`, `// 1.2 EXPORT DEFAULT FUNCTION` (`// 2.1 STATE`, `// 2.2 FUNCTIONS`, `// 2.3 CONDITIONAL RENDERING`, `// 2.4 MAIN RENDER`), `// 1.3 STYLESHEET SECTION`

**Library tambahan (tidak ada di modul, dibaca dari docs.expo.dev, dipakai seminimal mungkin):**
- `expo-battery` (Farid): `Battery.getBatteryLevelAsync()` → `Promise<number>` 0–1, `-1` jika tidak tersedia
- `expo-haptics` (Dilla): satu fungsi getar sederhana dari dokumentasi (mis. `Haptics.notificationAsync(...)`)
- `expo-clipboard` (Ismail): `Clipboard.setStringAsync(teks)` untuk menyalin teks
- Pola sama dengan Modul 3: function yang memakai `await` harus `async`.

**Tetap dilarang:** package selain 6 package di atas, memasang package sendiri (Dilla/Ismail), `--legacy-peer-deps`/`--force`, `expo-image-picker`/`expo-media-library`/`takePictureAsync` (di luar pembagian), ternary untuk memilih komponen, `.filter()`/`.reduce()`/`.find()`, larangan style lama (lihat README), secret di kode, dan semua larangan Modul 1–4.

**Jebakan kamera:** `CameraView` dan `View` pembungkusnya harus punya ukuran. Di dalam `ScrollView`, `flex: 1` tidak cukup → beri tinggi tetap (mis. `height: 300`).

## 4. Pola kode acuan

### 4.1 Kamera (Farid)
```tsx
import { CameraView, CameraType, useCameraPermissions } from "expo-camera";

const [permission, requestPermission] = useCameraPermissions();
const [facing, setFacing] = useState<CameraType>("back");

if (!permission) {
  return <View />; // masih loading
}
if (!permission.granted) {
  return (
    <View>
      <Text>Aplikasi membutuhkan akses kamera</Text>
      <Pressable onPress={requestPermission}><Text>Beri Izin Kamera</Text></Pressable>
    </View>
  );
}

<CameraView style={{ height: 300 }} facing={facing} />

const toggleCameraFacing = () => {
  setFacing((current) => (current === "back" ? "front" : "back"));
};
```

### 4.2 Lokasi (Ismail) — lihat MATERI_MODUL5.md bagian 5
### 4.3 Document Picker (Dilla) — lihat MATERI_MODUL5.md bagian 6

### 4.4 Library tambahan (contoh baterai)
```tsx
import * as Battery from "expo-battery";

const [level, setLevel] = useState<number | null>(null);

const cekBaterai = async () => {
  const hasil = await Battery.getBatteryLevelAsync();
  setLevel(hasil);
};

{level !== null && (
  <Text>{level === -1 ? "Tidak tersedia di perangkat ini" : Math.round(level * 100) + "%"}</Text>
)}
```

## 5. Peta rubrik
| Rubrik (bobot) | Admin | Mahasiswa | Dosen |
|---|---|---|---|
| Library device access dari modul (10%) | `expo-camera` | `expo-document-picker` | `expo-location` |
| Library device access lain (10%) | `expo-battery` | `expo-haptics` | `expo-clipboard` |
| PDF 5–10 halaman alur logika (10%) | dikerjakan belakangan | dikerjakan belakangan | dikerjakan belakangan |
| Jawab pertanyaan (20%) | saat demo | saat demo | saat demo |
| Modifikasi kode (30%) | saat demo | saat demo | saat demo |

## 6. Definition of done (tiap anggota)
- `npx tsc --noEmit` lolos dan `npx expo install --check` bersih.
- Komponen baru memakai gaya file Modul 5 (table of contents + section bernomor) dan komentar bahasa Indonesia.
- Fitur Modul 1–4 di bagiannya masih jalan.
- Tidak ada package baru, perubahan `package.json`, `.env`, atau secret di commit anggota (kecuali fondasi Farid).
- Entri `PROGRES.md` ditambahkan, kolom anggota dicentang hanya untuk poin yang benar-benar selesai, README diperbarui.

### 6.1 Checklist tes manual (`npx expo start -c`, Expo Go di HP)
**Fondasi (Farid)**
- [ ] `npm install` bersih tanpa flag, aplikasi masih bisa dibuka & login seperti Modul 4

**Admin (Farid)**
- [ ] Pertama kali: muncul teks "Aplikasi membutuhkan akses kamera" + tombol "Beri Izin Kamera"
- [ ] Tekan tombol → popup izin OS → izinkan → preview kamera tampil (tinggi 300)
- [ ] "Balik Kamera" → berpindah kamera depan/belakang
- [ ] Halaman masih bisa di-scroll sampai tombol Kembali
- [ ] Kartu Info Baterai sudah tampil SEBELUM izin kamera diberikan (juga saat izin ditolak)
- [ ] "Cek Baterai" → persentase tampil; di web/simulator → "Tidak tersedia di perangkat ini"

**Mahasiswa (Dilla)**
- [ ] Tombol pilih berkas → pemilih file terbuka → pilih file → nama, ukuran, MIME, URI tampil
- [ ] Batal memilih → data lama tidak hilang/tidak crash
- [ ] Fitur haptics → HP bergetar (di web tidak bergetar, tidak crash)

**Dosen (Ismail)**
- [ ] Tombol ambil lokasi → popup izin → izinkan → latitude, longitude, akurasi tampil
- [ ] Tolak izin → alert "Permission denied", tidak crash
- [ ] Salin koordinat (clipboard) → tempel di aplikasi lain berhasil
