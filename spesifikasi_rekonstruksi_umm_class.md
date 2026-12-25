# Spesifikasi Rekonstruksi — UMM Class (UAP Pemrograman Mobile)

Dokumen ini adalah acuan utama bagi agent di Antigravity IDE untuk merekonstruksi UI/UX dan arsitektur navigasi **UMM Class** agar menjadi *Learning Management System* (LMS) yang sederhana, bersih, bertema **myUMM**, serta tetap memenuhi seluruh ketentuan wajib **Ujian Akhir Praktikum (UAP) Modul 1–6**.

> **Instruksi untuk Agent:** Selalu baca dokumen ini bersamaan dengan `DOKUMENTASI_PROJECT.md` sebelum memulai perubahan kode agar konteks library, `AuthContext`, `services/`, dan kontrak data `types/api.ts` tetap terjaga.

---

## 1. Aturan & Batasan Wajib

1. **Jangan merusak fitur inti Modul 1–6** yang sudah berjalan.
2. **Jangan mengubah file sensitif / inti berikut tanpa izin eksplisit:**
   - `lib/supabase.ts`
   - `lib/notificationService.ts`
   - `google-services.json`
   - `.env`
   - Logika sesi & `onAuthStateChange` di `context/AuthContext.tsx`
3. **Pastikan semua syarat teknis UAP tetap terpenuhi:**
   - **Modul 1:** Custom function, loops, `type`/`interface`, array of objects, inline & external styles.
   - **Modul 2:** `useState`, `useEffect`, `_layout.tsx`, `<Stack.Screen>`, **`router.push()`**, **`router.back()`**, dan minimal 1 fungsi router lain (mis. `router.replace()`).
   - **Modul 3:** `fetch` API eksternal (DummyJSON) yang dipetakan ke Interface TypeScript, custom & pre-built async function, serta `.then()`, `resolve()`, dan `reject()`.
   - **Modul 4:** Supabase Auth + `expo-secure-store` (persisten saat aplikasi ditutup dan dibuka kembali).
   - **Modul 5:** Minimal 1 dari `location` / `camera` / `document-picker` + minimal 1 pustaka perangkat Expo lainnya (`haptics`, `clipboard`, `battery`).
   - **Modul 6:** Push notification (`expo-notifications` / FCM v1), notifikasi lokal terjadwal, dan routing payload.
   - **Auth & RBAC:** Tampilan sebelum login, sesudah login, dan pembatasan akses 3 role (`admin`, `mahasiswa`, `dosen`).
4. **Build & Branding UAP:**
   - Pastikan `eas.json` memiliki profil `preview` untuk build standalone APK (`eas build -p android --profile preview`).
   - Pertahankan nama aplikasi **UMM Class** dan ikon kustom pada `app.json`.

---

## 2. Dependensi Visual yang Digunakan

Pasang sebelum memulai Fase 1:

```bash
npx expo install expo-linear-gradient expo-font @expo-google-fonts/plus-jakarta-sans
```

---

## 3. Sistem Desain (Tema Visual myUMM)

*Catatan: Hanya mengadaptasi palet warna, gradasi, permukaan kartu, dan tipografi dari myUMM—tata letak dan alur tetap berfokus sebagai LMS sederhana ala Google Classroom.*

### A. Token Warna (`constants/styles.ts`)

```ts
export const colors = {
  // Brand UMM
  primary: '#A30D24',
  primaryDark: '#7D091B',
  primaryLight: '#FDE8EC',
  accentGold: '#C8A236',
  accentGoldDark: '#A88420',
  accentGoldLight: '#FDF6DC',

  // Gradient Stops
  heroGradient: ['#A30D24', '#C95D3A', '#C9A23C'] as const,
  goldGradient: ['#D9B64E', '#B89028'] as const,

  // Surface & Glass
  background: '#F5F6F8',
  surface: '#FFFFFF',
  surfaceGlass: 'rgba(255, 255, 255, 0.24)',
  surfaceGlassStrong: 'rgba(255, 255, 255, 0.80)',
  border: '#E5E7EB',

  // Text
  textPrimary: '#1F2937',
  textSecondary: '#6B7280',
  textOnPrimary: '#FFFFFF',

  // Semantic (Pastel Badge)
  successBg: '#DCFCE7',
  successText: '#166534',
  warningBg: '#FEF3C7',
  warningText: '#B45309',
  dangerBg: '#FEE2E2',
  dangerText: '#B91C1C',
  neutralBg: '#F3F4F6',
  neutralText: '#6B7280',
};
```

### B. Tipografi (`Plus Jakarta Sans`)

Muat 4 ketebalan font (`400`, `500`, `600`, `700`) menggunakan `useFonts()` di `app/_layout.tsx` saat *perisai loading* aktif.

```ts
export const fontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const typography = {
  display: { fontFamily: fontFamily.bold, fontSize: 22, lineHeight: 28 },
  h1: { fontFamily: fontFamily.bold, fontSize: 18, lineHeight: 24 },
  h2: { fontFamily: fontFamily.semiBold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  bodyMedium: { fontFamily: fontFamily.medium, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fontFamily.semiBold, fontSize: 12, lineHeight: 16 },
  caption: { fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  tabLabel: { fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 14 },
} as const;
```

- Gunakan `fontVariant: ['tabular-nums']` untuk angka statistik, nilai, NIM, dan kode presensi.
- Hindari teks `ALL CAPS` kecuali kode mata kuliah (`TIF101`, `TIF102`) dan singkatan (`NIM`, `GPS`, `PIN`).

### C. Standar Komponen UI (`components/ui/`)

- **`AppButton`:** Tinggi standar `48 dp`, `justifyContent: 'center'`, `alignItems: 'center'`, ikon sejajar horizontal (`flexDirection: 'row'`). Varian:
  - `primary`: Merah marun solid (`#A30D24`), teks putih.
  - `secondary`: Outline abu-abu/marun, latar transparan/putih.
  - `danger`: Latar `#FEE2E2` teks `#B91C1C` (atau marun solid khusus tombol Logout/Sign Out di tab Akun).
- **`StatusBadge`:** Pill pastel untuk status tugas (*Dinilai* hijau, *Dikumpulkan* kuning, *Belum* merah, *Selesai/Draft* abu-abu) dan role user.
- **`SurfaceCard`:** Latar `#FFFFFF`, `borderRadius: 16`–`20`, bayangan halus, padding konsisten `16 dp`.
- **`GradientHeader`:** Header merah marun (atau `heroGradient` untuk Login/Register dan Beranda) dengan sudut bawah melengkung dan penanganan `SafeAreaView` / `paddingTop` yang aman terhadap status bar.

---

## 4. Peta Struktur Folder `app/` (Target Expo Router)

Gunakan route group per role berbasis `<Tabs>` agar *route guard* tetap rapi dan URL redirect di `app/_layout.tsx` / `app/index.tsx` mudah dipetakan:

```text
app/
├── _layout.tsx                 # Root Stack, load fonts, AuthProvider, route guard, listener notifikasi
├── index.tsx                   # Redirect otomatis berdasarkan role -> /(mahasiswa), /(dosen), /(admin)
├── (auth)/
│   └── login.tsx               # Login & Register + segmented control role 3 kolom
├── (mahasiswa)/
│   ├── _layout.tsx             # Bottom Tabs (4 tab datar marun) + guard role mahasiswa
│   ├── index.tsx               # Tab 1: Kelas (default)
│   ├── tugas.tsx               # Tab 2: Tugas + filter status + To-Do eksternal
│   ├── pengingat.tsx           # Tab 3: Pengingat lokal terjadwal
│   └── akun.tsx                # Tab 4: Akun (Profil, Ubah Nama, Token Ujian, Demo, Sign Out)
├── (dosen)/
│   ├── _layout.tsx             # Bottom Tabs (4 tab datar marun) + guard role dosen
│   ├── index.tsx               # Tab 1: Kelas (default) + ringkasan emas
│   ├── presensi.tsx            # Tab 2: Presensi (Kode Presensi + GPS + Clipboard)
│   ├── pengumuman.tsx          # Tab 3: Pengumuman kelas (API DummyJSON)
│   └── akun.tsx                # Tab 4: Akun (Profil, Ganti Password, Demo, Sign Out)
├── (admin)/
│   ├── _layout.tsx             # Bottom Tabs (4 tab datar marun) + guard role admin
│   ├── index.tsx               # Tab 1: Dashboard (grid statistik 2×2)
│   ├── pengguna.tsx            # Tab 2: Pengguna (filter Lokal / Server DummyJSON)
│   ├── sistem.tsx              # Tab 3: Sistem (Push Token, Baterai, Kamera)
│   └── akun.tsx                # Tab 4: Akun (Profil, Update Jabatan, PIN Admin, Demo, Sign Out)
├── kelas/
│   └── [id].tsx                # Stack Detail Kelas (tab internal: Forum, Tugas, Anggota)
├── tugas/
│   └── [id].tsx                # Stack Detail Tugas Mahasiswa (integrasi kumpul berkas + haptics)
└── demo.tsx                    # Stack Panel Pengujian / Demo UAP (akses dari Tab Akun)
```

> **Catatan Route Guard:** Pastikan redirect di `app/_layout.tsx`, `app/index.tsx`, dan validasi `data.screen` notifikasi mendukung path baru `/(mahasiswa)`, `/(dosen)`, `/(admin)` (atau alias `/mahasiswa`, `/dosen`, `/admin` jika masih dipertahankan).

---

## 5. Pemetaan Komponen Lama → Lokasi Baru

Gunakan tabel ini agar tidak ada logika Modul 1–6 yang terhapus atau terduplikasi saat refactoring:

| Komponen Lama | Lokasi / Integrasi Baru | Catatan Penyesuaian |
|---|---|---|
| `AdminAkun.tsx` | `app/(admin)/akun.tsx` | Header profil marun; tombol *Sign Out* dipindah ke paling bawah |
| `AdminKamera.tsx` | `app/(admin)/sistem.tsx` | Digabung dengan info baterai dalam kartu terpisah yang rapi |
| `AdminNotifikasi.tsx` | `app/(admin)/sistem.tsx` | Instruksi payload `expo.dev/notifications` dipindah ke `app/demo.tsx` |
| `AdminSection.tsx` | `app/(admin)/index.tsx` & `pengguna.tsx` | Statistik dipindah ke grid **2×2** di Dashboard; daftar user Lokal/Server disatukan pakai *segmented filter* di tab Pengguna; tombol *Simulasi Server Gagal* dipindah ke `app/demo.tsx` |
| `MahasiswaAkun.tsx` | `app/(mahasiswa)/akun.tsx` | Header profil marun; Token Ujian (`SecureStore`) + Ubah Nama + akses *Mode Demo* + *Sign Out* di paling bawah |
| `MahasiswaBerkas.tsx` | `app/tugas/[id].tsx` | Menyatu langsung di dalam halaman detail tugas (pilih/batal berkas + haptics) |
| `MahasiswaPengingat.tsx` | `app/(mahasiswa)/pengingat.tsx` | Gunakan hierarki warna tombol (`primary` untuk jadwal, `danger`/`secondary` untuk batal) |
| `MahasiswaSection.tsx` | `app/(mahasiswa)/index.tsx` & `tugas.tsx` | Kartu kelas di tab **Kelas** (`router.push('/kelas/[id]')`); tugas + filter + To-Do API di tab **Tugas** (`router.push('/tugas/[id]')`); tombol *Simulasi Server Gagal* dipindah ke `app/demo.tsx` |
| `DosenAkun.tsx` | `app/(dosen)/akun.tsx` | Header profil marun; Kode Presensi dipindah ke tab **Presensi**; Ganti Password + akses *Mode Demo* + *Sign Out* di paling bawah |
| `DosenLokasi.tsx` | `app/(dosen)/presensi.tsx` | Digabung dengan **Kode Presensi** (`SecureStore`) menjadi satu alur *Buka Sesi Presensi* |
| `DosenNotifikasi.tsx` | `app/demo.tsx` | Tombol *Tes Routing (5 detik)* & *Tes Fallback* dipindahkan ke halaman demo terpisah |
| `DosenSection.tsx` | `app/(dosen)/index.tsx` & `pengumuman.tsx` | Ringkasan emas (*Total Mahasiswa Diajar*) & kartu kelas di tab **Kelas**; feed pengumuman DummyJSON di tab **Pengumuman**; tombol *Simulasi Server Gagal* dipindah ke `app/demo.tsx` |

---

## 6. Spesifikasi Bottom Tab Bar & Layar Utama

### A. Bottom Tab Bar (4 Tab Datar)
- Warna latar tab bar: `#A30D24` (Merah Marun UMM).
- Warna ikon & label aktif: `#FFFFFF`.
- Warna ikon & label nonaktif: `rgba(255, 255, 255, 0.65)`.
- Tanpa tombol tengah menonjol (4 tab datar sejajar).

### B. Perbaikan Halaman Login & Registrasi (`app/(auth)/login.tsx`)
- Header atas memakai `heroGradient` dengan ikon toga putih/emas.
- Form berada di dalam kartu putih sudut membulat (`borderRadius: 20`).
- Pilihan role (*Mahasiswa*, *Dosen*, *Admin*) pada mode Registrasi diubah menjadi **segmented control horizontal 3 kolom** agar form lebih ringkas.
- Perbaiki alignment dan tinggi tombol *Masuk* / *Daftar* (`48 dp`).
- Bungkus form dengan `KeyboardAvoidingView`.

### C. Penyesuaian UI/UX & Penghapusan dari Layar Utama
- **Hapus tombol `Kembali` besar** di bagian bawah tiap panel utama (sudah digantikan Bottom Tab Bar).
- **Pindahkan `Sign Out`** dari tengah halaman ke bagian paling bawah tab **Akun** masing-masing role.
- **Sembunyikan tombol pengujian & teks teknis** (*Simulasi Server Gagal*, *Tes Routing*, *Tes Fallback*, label *Sumber: DummyJSON*, instruksi `expo.dev/notifications`) dari layar utama dan pindahkan ke `app/demo.tsx`.
- **Terjemahkan pesan error teknis** (jaringan/Supabase) menjadi bahasa Indonesia yang ramah dengan tombol *Coba Lagi*.
- **Tambahkan *empty state*** yang informatif saat belum ada token, berkas, atau notifikasi terjadwal.

---

## 7. Panduan Eksekusi Bertahap untuk Agent

Kerjakan satu fase per instruksi dan jalankan `npx tsc --noEmit` setiap selesai satu fase:

1. **Fase 1 — Design System & Komponen Dasar:** Perbarui `constants/styles.ts`, muat font `Plus Jakarta Sans` di `app/_layout.tsx`, dan buat komponen reusable di `components/ui/`.
2. **Fase 2 — Auth & Registrasi:** Rombak `app/(auth)/login.tsx` sesuai sistem desain dan segmented control role.
3. **Fase 3 — Struktur 4 Tab per Role:** Bangun `app/(mahasiswa)/`, `app/(dosen)/`, dan `app/(admin)/` berbasis `<Tabs>` serta perbarui redirect route guard di `app/_layout.tsx` & `app/index.tsx`.
4. **Fase 4 — Halaman Stack Detail & Demo:** Buat `app/kelas/[id].tsx`, `app/tugas/[id].tsx` (integrasi `MahasiswaBerkas`), dan `app/demo.tsx` menggunakan `router.push()` dan `router.back()`.
5. **Fase 5 — Verifikasi & Audit UAP:** Jalankan `npx tsc --noEmit`, cek `eas.json` (profil `preview` untuk APK) dan `app.json` (nama & ikon), lalu pastikan semua checklist Modul 1–6 berfungsi.