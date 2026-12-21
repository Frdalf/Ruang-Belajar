# UMM Class

Aplikasi LMS sederhana ala Google Classroom untuk mahasiswa UMM, dibuat untuk
**Praktikum Pemrograman Mobile – Modul 1 sampai Modul 6** (Lab Informatika UMM).
- Tujuan Modul 1: UI statis dengan komponen dasar React Native, styling
  (internal/external/inline), dan TypeScript dasar (type, interface, function, loop,
  array of objects).
- Tujuan Modul 2: state & hooks (`useState`, `useEffect`) serta navigasi antarhalaman
  dengan Expo Router (`_layout.tsx`, `<Stack.Screen>`, `router.push/back/...`).
- Tujuan Modul 3: pemrograman asynchronous (Promise, `resolve()`/`reject()`,
  `async`/`await`, `.then()`) dan API call `GET` ke External API (DummyJSON)
  yang hasilnya disimpan ke object ber-interface.
- Tujuan Modul 4: autentikasi Supabase (sign up/in/out), sesi tersimpan aman di
  `expo-secure-store`, `AuthContext` global dengan sesi real-time, dan route guard.
- Tujuan Modul 5: Native Device Access dan permission. Tiap anggota memakai 1 library
  device access dari modul (`expo-camera` / `expo-document-picker` / `expo-location`) dan
  1 library device access lain (`expo-battery` / `expo-haptics` / `expo-clipboard`).
- Tujuan Modul 6: Push Notification dengan `expo-notifications`: notifikasi lokal terjadwal,
  Expo Push Token untuk push jarak jauh (FCM v1), dan listener lifecycle notifikasi.

Stack: React Native + Expo SDK 58 (Expo Router) + TypeScript. Expo Go di HP harus versi SDK 58.
Sejak Modul 6 aplikasi dijalankan lewat **development build** "UMM Class" (bukan Expo Go), lihat di bawah.

> **Untuk AI agent / anggota baru:** baca README.md dan PROGRES.md dulu sebelum
> membuka file lain. Kedua file ini sudah merangkum isi project.
> Untuk Modul 3, lanjut baca `docs/modul3/MATERI_MODUL3.md` dan `docs/modul3/RENCANA_MODUL3.md`.
> Untuk Modul 4, lanjut baca `docs/modul4/MATERI_MODUL4.md` dan `docs/modul4/RENCANA_MODUL4.md`.
> Untuk Modul 5, lanjut baca `docs/modul5/MATERI_MODUL5.md` dan `docs/modul5/RENCANA_MODUL5.md`.
> Untuk Modul 6, lanjut baca `docs/modul6/MATERI_MODUL6.md` dan `docs/modul6/RENCANA_MODUL6.md`.

## Cara menjalankan (Modul 6: development build)
Push jarak jauh tidak didukung Expo Go Android sejak SDK 53, jadi project memakai
development build (APK dari `eas build --profile development`) + Firebase FCM v1.
```bash
npm install          # tanpa flag
npx expo start       # TANPA --go, lalu buka aplikasi "UMM Class" hasil build di HP
```
Build ulang APK hanya jika ada package native baru atau perubahan `app.json` (dilakukan Farid).

## Cara menjalankan (Modul 1–5, Expo Go)
```bash
npm install          # tanpa flag tambahan (jangan --legacy-peer-deps / --force)
npx expo start --go  # scan QR dengan aplikasi Expo Go
```
Untuk menjalankan di browser: `npx expo start --go`, lalu tekan `w` (butuh `react-native-web`, sudah terpasang).
Demo tetap memakai Expo Go di HP.
Cek tipe sebelum commit: `npx tsc --noEmit` harus lolos tanpa error.

## Isi `.env` (Modul 4, wajib sebelum menjalankan)
Aplikasi butuh credential Supabase. File `.env` **tidak** ada di GitHub (di-ignore).
```bash
cp .env.example .env
```
Lalu isi nilainya (didapat dari Farid secara pribadi, bukan lewat GitHub):
```
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co     # domain saja, tanpa /rest/v1
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...          # publishable/anon key
```
- Setelah mengubah `.env`, jalankan `npx expo start -c` (hapus cache).
- **Jangan** pernah memakai `service_role`/secret key (`sb_secret_...`) dan jangan commit `.env`.

## Langkah pertama anggota lain (Modul 6, setelah PR fondasi Modul 6 di-merge)
1. Instal APK **development build "UMM Class"** di HP Android (link dari Farid / halaman build di expo.dev).
2. Jalankan:
```bash
git checkout main && git pull && npm install   # tanpa flag, jangan pasang package sendiri
git checkout -b fitur/mahasiswa-modul6          # Dilla
git checkout -b fitur/dosen-modul6              # Ismail
npx expo start -c                               # TANPA --go, buka lewat app "UMM Class"
```

## Langkah pertama anggota lain (Modul 5, setelah PR fondasi Modul 5 di-merge)
Semua package Modul 5 sudah dipasang Farid. **Jangan memasang package sendiri**, cukup `npm install`.
```bash
git checkout main && git pull && npm install   # tanpa flag
git checkout -b fitur/mahasiswa-modul5          # Dilla
git checkout -b fitur/dosen-modul5              # Ismail
npx expo start -c                               # tes di Expo Go (HP asli)
```

## Langkah pertama anggota lain (Modul 4, setelah PR fitur/fondasi-modul4 di-merge)
```bash
git checkout main && git pull && npm install
cp .env.example .env                     # isi nilainya dari Farid
git checkout -b fitur/mahasiswa-modul4   # Dilla
git checkout -b fitur/dosen-modul4       # Ismail
```

## Langkah pertama anggota lain (Modul 3, setelah PR fitur/fondasi-modul3 di-merge)
```bash
git checkout main && git pull && npm install
git checkout -b fitur/mahasiswa-modul3   # Dilla
git checkout -b fitur/dosen-modul3       # Ismail
```

## Langkah pertama anggota lain (Modul 2, setelah PR fitur/admin-modul2 di-merge)
```bash
git checkout main
git pull
npm install                             # tanpa flag
git checkout -b fitur/mahasiswa-modul2  # Anggota 2
git checkout -b fitur/dosen-modul2      # Anggota 3
```

## Struktur folder
Project memakai app/ di root (template blank-typescript), bukan src/app.

| File | Fungsi |
|---|---|
| `app/_layout.tsx` | Root layout: `setNotificationHandler` Modul 6 (tingkat atas file, dilewati di web) + `AuthProvider` + `RootLayoutNav` (guard `useSegments()`: loading → `ActivityIndicator`, belum login → `/login`, sudah login → panel role; Modul 6: listener foreground/background/cold start `getLastNotificationResponseAsync` + `routeDariNotifikasi` dengan validasi panel role sendiri & pencegahan dobel + cleanup `.remove()`) + `<Stack.Screen>` untuk (auth)/login, index, admin, mahasiswa, & dosen |
| `app/index.tsx` | Halaman Home: header + "Mengarahkan ke panel..." (Modul 4: tombol panel dihapus, guard yang mengarahkan sesuai role) |
| `app/admin.tsx` | Halaman Panel Admin: guard role (`router.replace("/" + role)` jika bukan admin), `<AdminAkun />` (di atas) + `<AdminKamera />` (Modul 5) + `<AdminNotifikasi />` (Modul 6) + `<AdminSection />`, tombol Kembali (`canGoBack()` → `router.back()`) |
| `app/mahasiswa.tsx` | Halaman Panel Mahasiswa: guard role (`router.replace("/" + role)` jika bukan mahasiswa), `<MahasiswaAkun />` (di atas) + `<MahasiswaBerkas />` (Modul 5) + `<MahasiswaPengingat />` (Modul 6) + `<MahasiswaSection />`, tombol Kembali (`canGoBack()` → `router.back()`) |
| `app/dosen.tsx` | Halaman Dosen: guard role (`router.replace("/" + role)` jika bukan dosen), kartu `dariNotif` (`useLocalSearchParams`), `<DosenAkun />` (di atas) + `<DosenLokasi />` (Modul 5) + `<DosenNotifikasi />` (Modul 6) + `<DosenSection />`, tombol Kembali (`canGoBack()` → `router.back()`) |
| `components/AdminSection.tsx` | Section admin: kartu statistik per role (loop `for`) & daftar user (`.map()`), badge role (switch + inline style), tombol Kelola User (Alert), toggle daftar user (`useState` + `useEffect`); Modul 3: data user dimuat lewat `muatUserLokal()` (`getUsersLokal().then().catch()`) dengan early return `Loading`/`ErrorMessage`, tombol "Simulasi Server Gagal" (demo `reject()`), dan section "User dari Server" dari DummyJSON lewat `muatUserApi` (`async`/`await` + `delay` + `getUsersApi`) |
| `components/MahasiswaSection.tsx` | Section mahasiswa: daftar kelas dan tugas mendatang, counter kelas dibuka (`useState`), pencatatan render/efek (`useEffect`), kartu kelas interaktif (`Pressable`), custom function, loop `.map()`, dan ternary operator; Modul 3: data tugas dimuat lewat `muatTugas()` (`getTugasLokal().then().catch()`) dengan early return `Loading`/`ErrorMessage`, tombol "Simulasi Server Gagal" (demo `reject()`), dan section "To-Do Belajar" dari DummyJSON lewat `muatTodoApi` (`async`/`await` + `delay` + `getTodosApi`) |
| `components/DosenSection.tsx` | Section dosen: ringkasan & daftar kelas (loop `for`, `.map()`), toggle ringkasan (`useState`), efek parameter (`useEffect`), dan `router.setParams()` pada kartu kelas; Modul 3: data kelas dimuat lewat `muatKelas()` (`getKelasLokal().then().catch()`) dengan early return `Loading`/`ErrorMessage`, tombol "Simulasi Server Gagal" (demo `reject()`), dan section "Pengumuman Kelas" dari DummyJSON lewat `muatPostApi` (`async`/`await` + `delay` + `getPostsApi`) |
| `constants/types.ts` | Kontrak data (type & interface) |
| `constants/styles.ts` | External style bersama + objek `colors` |
| `constants/data.ts` | Data dummy: `users`, `kelasList`, `tugasList` |
| `docs/modul4/` | `MATERI_MODUL4.md` (transkripsi materi Modul 4) & `RENCANA_MODUL4.md` (keputusan tim, pembagian, pola kode acuan) |
| `.env.example` | Contoh nama variabel Supabase (nilai kosong). Salin menjadi `.env` lalu isi |
| `lib/supabase.ts` | Client Supabase singleton + adapter penyimpanan sesi ke SecureStore (web: localStorage) |
| `context/AuthContext.tsx` | `AuthProvider` + `useAuth()`: `user`, `session`, `isLoading`, `role`, `nama`, `signOut` |
| `app/(auth)/login.tsx` | Halaman Login/Register + pilih role |
| `components/AdminAkun.tsx` | Modul 4 Admin: kartu profil (`useAuth()`, + jabatan), PIN Admin `admin_pin` (SecureStore, Simpan/Tampilkan/Hapus), update jabatan (`updateUser` data + loading), Sign Out (loading) |
| `components/DosenAkun.tsx` | Modul 4 Dosen: kartu profil (`useAuth()`), Kode Presensi `dosen_kode_presensi` (SecureStore, Simpan/Tampilkan/Hapus), ganti password (`updateUser` password + loading), Sign Out (loading) |
| `components/MahasiswaAkun.tsx` | Modul 4 Mahasiswa: kartu profil (`useAuth()`), Token Ujian `token_ujian` (SecureStore, Simpan/Tampilkan/Hapus), ubah nama (`updateUser` data + loading), Sign Out (loading) |
| `docs/modul5/` | `MATERI_MODUL5.md` (ringkasan materi Modul 5) & `RENCANA_MODUL5.md` (keputusan tim, pembagian, pola kode acuan, checklist tes) |
| `components/AdminKamera.tsx` | Modul 5 Admin: kamera `expo-camera` (`useCameraPermissions` + early return izin, `CameraView` tinggi 300, tombol Balik Kamera) & Info Baterai `expo-battery` (`getBatteryLevelAsync`, -1 = tidak tersedia) |
| `components/MahasiswaBerkas.tsx` | Modul 5 Mahasiswa: pilih berkas dengan `expo-document-picker`, tampilkan empat info file, dan haptics saat pilih/hapus |
| `components/DosenLokasi.tsx` | Modul 5 Dosen: lokasi kelas `expo-location` (`requestForegroundPermissionsAsync`, `getCurrentPositionAsync`, tampilkan latitude/longitude/accuracy) & clipboard `expo-clipboard` (`setStringAsync` salin koordinat + `getStringAsync` tempel clipboard) |
| `docs/modul3/` | `MATERI_MODUL3.md` (transkripsi materi Modul 3) & `RENCANA_MODUL3.md` (keputusan tim, pembagian, pola kode acuan) |
| `types/api.ts` | Interface response API: `ApiResponse<T>` (generic) + `ApiUser`/`ApiUsersResponse`, `ApiTodo`/`ApiTodosResponse`, `ApiPost`/`ApiPostsResponse` (DummyJSON) |
| `utils/delay.ts` | `delay(ms): Promise<void>`, Promise yang di-`resolve()` setelah `setTimeout` (simulasi server lambat) |
| `services/api.ts` | `BASE_URL = "https://dummyjson.com"` (External API, hanya GET) |
| `services/adminService.ts` | Custom async function `getUsersLokal(gagal)` (`new Promise` + `setTimeout` 1,5 detik, `resolve()` data `users` / `reject()` jika gagal) & pre-built `getUsersApi()` (`fetch` GET `/users?limit=5`, `resolve(response.json())` jika `response.ok`, selain itu `reject()`) → `ApiUsersResponse` |
| `services/mahasiswaService.ts` | Custom async function `getTugasLokal(gagal)` (`new Promise` + `setTimeout` 1,5 detik, `resolve()` data `tugasList` / `reject()` jika gagal) & pre-built `getTodosApi()` (`fetch` GET `/todos?limit=5`, `resolve(response.json())` jika `response.ok`, selain itu `reject()`) → `ApiTodosResponse` |
| `services/dosenService.ts` | Custom async function `getKelasLokal(gagal)` (`new Promise` + `setTimeout` 1,5 detik, `resolve()` data `kelasList` / `reject()` jika gagal) & pre-built `getPostsApi()` (`fetch` GET `/posts?limit=5`, `resolve(response.json())` jika `response.ok`, selain itu `reject()`) → `ApiPostsResponse` |
| `components/Loading.tsx` | Indikator loading (`ActivityIndicator` + "Memuat data...") |
| `components/ErrorMessage.tsx` | Pesan error (props `pesan`, `onRetry`) + tombol "Coba Lagi" |
| `docs/modul6/` | `MATERI_MODUL6.md` (ringkasan materi Modul 6) & `RENCANA_MODUL6.md` (keputusan tim, pembagian, pola kode acuan, checklist tes) |
| `lib/notificationService.ts` | Modul 6: `registerForPushNotificationsAsync()` 4 langkah (cek `Device.isDevice`, channel Android, izin, `getExpoPushTokenAsync({ projectId })`) → token atau `null` |
| `components/AdminNotifikasi.tsx` | Modul 6 Admin: tombol "Dapatkan Token Push" (`registerForPushNotificationsAsync()` + loading, try/catch/finally), token `selectable` atau "Belum ada token", "Salin Token" (`expo-clipboard`), petunjuk tes expo.dev/notifications; di web hanya pesan "khusus HP" |
| `components/MahasiswaPengingat.tsx` | Modul 6 Mahasiswa: notifikasi lokal (`scheduleNotificationAsync` `trigger: null`, `TIME_INTERVAL` `DETIK_DEADLINE`, `DAILY` jam:menit tanpa `repeats`, batal via `cancelScheduledNotificationAsync`, `data: { screen: "/mahasiswa" }`); di web hanya pesan "khusus HP" |
| `components/DosenNotifikasi.tsx` | Modul 6 Dosen: tombol "Tes Routing (5 detik)" (`TIME_INTERVAL` 5 detik dengan `screen: "/dosen"`, `pesan`) dan "Tes Fallback" (`screen: "/admin"` → fallback ke `/dosen`), petunjuk uji routing; di web hanya pesan "khusus HP" |
| `eas.json` | Profil build EAS (`development` = development build dengan `expo-dev-client`) |
| `google-services.json` | Konfigurasi Firebase Android (FCM), boleh di-commit |
| `PROGRES.md` | Log progres + status rubrik |
| `assets/` | Ikon & gambar lokal |

## Kepemilikan file
| Anggota | File |
|---|---|
| Anggota 1 (Farid) | `.gitignore`, `README.md`, `PROGRES.md`, `constants/types.ts`, `constants/styles.ts`, `constants/data.ts` (array `users`), `app/_layout.tsx`, `app/index.tsx`, `app/admin.tsx`, `components/AdminSection.tsx`, fondasi Modul 3 (`docs/modul3/`, `types/api.ts`, `utils/delay.ts`, `services/api.ts`, `components/Loading.tsx`, `components/ErrorMessage.tsx`), `services/adminService.ts`, fondasi Modul 4 (`docs/modul4/`, `.env.example`, `lib/supabase.ts`, `context/AuthContext.tsx`, `app/(auth)/login.tsx`), `components/AdminAkun.tsx`, fondasi Modul 5 (`docs/modul5/`, `app.json`, `package.json`, `package-lock.json`), `components/AdminKamera.tsx`, fondasi Modul 6 (`docs/modul6/`, `lib/notificationService.ts`, `eas.json`, `google-services.json`), `components/AdminNotifikasi.tsx` |
| Anggota 2 (Dilla) | `app/mahasiswa.tsx`, `components/MahasiswaSection.tsx`, `constants/data.ts` (array `kelasList` & `tugasList`), `services/mahasiswaService.ts`, `components/MahasiswaAkun.tsx`, `components/MahasiswaBerkas.tsx`, `components/MahasiswaPengingat.tsx` |
| Anggota 3 (Ismail)| `app/dosen.tsx`, `components/DosenSection.tsx` (memakai `kelasList` & `tugasList`, tidak mengisinya), `services/dosenService.ts`, `components/DosenAkun.tsx`, `components/DosenLokasi.tsx`, `components/DosenNotifikasi.tsx` |

File fondasi Modul 3 & Modul 4 dipakai (di-import) semua anggota, tetapi hanya diubah Anggota 1.

Jangan mengubah file milik anggota lain. **Pengecualian:** Dilla dan Ismail **boleh**
mengubah `app/_layout.tsx` dan `app/index.tsx` HANYA pada komentar TODO milik
masing-masing (Stack.Screen, tombol navigasi, dan memindahkan section-nya ke halaman sendiri).

## Pembagian fungsi router (Modul 2)
Semua anggota wajib `useState`, `useEffect`, `router.push()`, `router.back()`,
`_layout.tsx` + `<Stack.Screen>`, ditambah satu fungsi router berikut:

| Anggota | Halaman | Fungsi router tambahan |
|---|---|---|
| Anggota 1 – Farid | `app/admin.tsx` | `router.replace()` |
| Anggota 2 – Dilla | `app/mahasiswa.tsx` | `router.canGoBack()` |
| Anggota 3 – Ismail | `app/dosen.tsx` | `router.setParams()` |

## Pembagian Modul 3 (Asynchronous & API Call)
Setiap anggota memenuhi semua poin rubrik di bagiannya sendiri. Tiap role punya dua sumber data:
data lokal lewat Promise buatan sendiri (`resolve()`/`reject()` + `setTimeout`) dan
External API DummyJSON lewat `fetch()` GET.

| | Anggota 1 – Farid (Admin) | Anggota 2 – Dilla (Mahasiswa) | Anggota 3 – Ismail (Dosen) |
|---|---|---|---|
| Branch | `fitur/fondasi-modul3`, lalu `fitur/admin-modul3` | `fitur/mahasiswa-modul3` | `fitur/dosen-modul3` |
| File service | `services/adminService.ts` | `services/mahasiswaService.ts` | `services/dosenService.ts` |
| Komponen yang diubah | `components/AdminSection.tsx` | `components/MahasiswaSection.tsx` | `components/DosenSection.tsx` |
| Custom function lokal | `getUsersLokal(gagal)` → `users` | `getTugasLokal(gagal)` → `tugasList` | `getKelasLokal(gagal)` → `kelasList` |
| External API | `getUsersApi()` → `GET /users?limit=5` | `getTodosApi()` → `GET /todos?limit=5` | `getPostsApi()` → `GET /posts?limit=5` |
| Interface hasil API | `ApiUser`, `ApiUsersResponse` | `ApiTodo`, `ApiTodosResponse` | `ApiPost`, `ApiPostsResponse` |
| Judul section API | "User dari Server" | "To-Do Belajar" | "Pengumuman Kelas" |

Pola service (contoh Admin, anggota lain tinggal ganti nama/tipe):
```ts
// Custom: Promise buatan sendiri, setTimeout = simulasi server lambat
export function getUsersLokal(gagal: boolean): Promise<ApiResponse<User[]>> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (gagal) {
        reject("Server lokal sedang down");
      } else {
        resolve({ success: true, data: users, message: "Data user berhasil dimuat" });
      }
    }, 1500);
  });
}

// Pre-built: fetch() GET, Promise di dalam Promise (pola getUser() di modul)
export function getUsersApi(): Promise<ApiUsersResponse> {
  return new Promise((resolve, reject) => {
    fetch(`${BASE_URL}/users?limit=5`)
      .then((response) => {
        if (response.ok) {
          resolve(response.json());
        } else {
          reject("Gagal mengambil user dari server");
        }
      })
      .catch(() => reject("Tidak ada koneksi internet"));
  });
}
```
Di komponen: `getUsersLokal(gagal).then(...).catch(...)` untuk data lokal, dan
`async` arrow function + `await delay(500)` + `await getUsersApi()` di `useEffect` untuk API.
Tambahkan tombol "Simulasi Server Gagal" yang memanggil versi `gagal = true` untuk demo `reject()`.
Field sensitif fiktif dari DummyJSON (`password`, `ssn`, `bank`) tidak dimasukkan ke interface dan tidak ditampilkan.

## Pembagian Modul 4 (Database & Autentikasi)
Detail lengkap + pola kode acuan: `docs/modul4/RENCANA_MODUL4.md`. Hanya **auth** yang memakai
Supabase (tanpa tabel/SQL baru); data Modul 1–3 tetap. Role dipilih saat register dan
disimpan di `user_metadata`. Setelah login, Home otomatis mengarahkan ke panel sesuai role.

| | Anggota 1 – Farid (Admin) | Anggota 2 – Dilla (Mahasiswa) | Anggota 3 – Ismail (Dosen) |
|---|---|---|---|
| Branch | `fitur/fondasi-modul4`, lalu `fitur/admin-modul4` | `fitur/mahasiswa-modul4` | `fitur/dosen-modul4` |
| Komponen baru | `components/AdminAkun.tsx` | `components/MahasiswaAkun.tsx` | `components/DosenAkun.tsx` |
| Secure Token Storage | PIN Admin (`admin_pin`) | Token Ujian (`token_ujian`) | Kode Presensi (`kode_presensi`) |
| Aksi `updateUser` | jabatan (`data`) | nama (`data`) | password |
| Guard role | `app/admin.tsx` | `app/mahasiswa.tsx` | `app/dosen.tsx` |

## Pembagian Modul 5 (Device Access)
Detail lengkap + pola kode acuan: `docs/modul5/RENCANA_MODUL5.md`. Komponen baru dirender
di bawah `<Role>Akun />` dan di atas `<Role>Section />`. Dilla dan Ismail memakai prompt
mandiri dan **tidak boleh memasang package sendiri** (semua sudah dipasang di fondasi).

| | Anggota 1 – Farid (Admin) | Anggota 2 – Dilla (Mahasiswa) | Anggota 3 – Ismail (Dosen) |
|---|---|---|---|
| Branch | `fitur/admin-modul5` | `fitur/mahasiswa-modul5` | `fitur/dosen-modul5` |
| Komponen baru | `components/AdminKamera.tsx` | `components/MahasiswaBerkas.tsx` | `components/DosenLokasi.tsx` |
| Library dari modul | `expo-camera` | `expo-document-picker` | `expo-location` |
| Library tambahan | `expo-battery` | `expo-haptics` | `expo-clipboard` |
| Dirender di halaman | `app/admin.tsx` | `app/mahasiswa.tsx` | `app/dosen.tsx` |

## Pembagian Modul 6 (Push Notification)
Detail lengkap + pola kode acuan: `docs/modul6/RENCANA_MODUL6.md`.

| | Anggota 1 – Farid (Admin) | Anggota 2 – Dilla (Mahasiswa) | Anggota 3 – Ismail (Dosen) |
|---|---|---|---|
| Branch | `fitur/fondasi-modul6`, lalu `fitur/admin-modul6` | `fitur/mahasiswa-modul6` | `fitur/dosen-modul6` |
| Fokus | push token + tes expo.dev/notifications | notifikasi lokal terjadwal + batal | 3 listener + cleanup `.remove()` |

## Kontrak data (`constants/types.ts`)
Jangan diubah tanpa mengabari tim.
- `Role` = `"mahasiswa" | "dosen" | "admin"`
- `StatusTugas` = `"belum" | "dikumpulkan" | "dinilai"`
- `User` { `readonly id`, `nama`, `nim?`, `email`, `role: Role` }
- `Kelas` { `readonly id`, `kode`, `nama`, `dosen`, `jumlahMahasiswa: number`, `sampul?` }
- `Tugas` { `readonly id`, `kelasId` (→ `Kelas.id`), `judul`, `deadline`, `status: StatusTugas`, `nilai?: number` }

## Style bersama (`constants/styles.ts`)
Import: `import { styles, colors } from "../constants/styles";`
- `styles`: `container`, `card`, `sectionTitle`, `subtitle`, `button`, `buttonText`, `badge`, `badgeText`
- `colors`: `primary` (biru tua), `accent` (oranye/kuning), `background`, `card`,
  `text`, `textMuted`, `border`, `white`, `mahasiswa`, `dosen`, `admin` (warna badge role)
- Style khusus satu section ditulis sebagai internal style (`StyleSheet.create`)
  di file section itu sendiri, bukan di sini.

## Data dummy (`constants/data.ts`)
- `users: User[]`: 7 user (4 mahasiswa, 2 dosen, 1 admin), diisi Anggota 1
- `kelasList: Kelas[]`, `tugasList: Tugas[]`: 3 kelas & 3 tugas, diisi Anggota 2

Aturan data dummy (wajib, siapa pun yang mengisi):
- NIM memakai pola `2099...` (contoh `209900000000001`), angkatan yang tidak mungkin ada
- Email selalu `@example.com`
- Semua nama dosen memakai pola `"Dosen Contoh ..."`, siapa pun yang mengisinya
- Gambar: asset lokal di `assets/` atau URL `https://picsum.photos/...` saja

## Batas materi Modul 1 – 3
> **ATURAN KETAT:** hanya gunakan sintaks yang ADA CONTOHNYA di Modul 1, 2, atau 3. Jika tidak ada di modul, jangan dipakai walaupun benar secara React Native (contoh: style array `style={[a, b]}`, `.map(namaFungsi)` → tulis `.map((item) => namaFungsi(item))`).
> **Atribut style** boleh dipakai jika ada di Tabel 3.1.1 modul (hlm. 14–15: backgroundColor, color, fontSize, fontWeight, padding, margin, marginTop, paddingTop, borderRadius, width, height, alignItems, justifyContent, flex, textAlign, elevation, shadowColor) ATAU muncul di contoh kode modul (mis. marginBottom, borderWidth, borderColor di hlm. 14, 16, 18, 19–20). Tidak boleh: flexDirection, flexWrap, gap, alignSelf, paddingVertical/Horizontal, marginVertical/Horizontal, marginRight/Left.

**Boleh:** View, Text, Image, TextInput, Button, Pressable, ScrollView, FlatList,
`Alert.alert()`, ikon `@expo/vector-icons` (Ionicons / MaterialCommunityIcons);
style internal/external/inline (termasuk inline dinamis dengan ternary); const/let
bertipe, union type, if/else, ternary, switch, arrow function, custom function yang
me-return komponen, callback, `.map()` dengan `key`, FlatList, loop for/while di luar
return, type, interface, readonly, properti opsional; import/export default & named.

**Boleh dari Modul 2:**
- Hooks: `useState`, `useEffect`, `useRef`, `useContext` + `createContext`, `useMemo`,
  `useLocalSearchParams`, `useRouter`.
- Routing: `_layout.tsx`, `<Stack>`, `<Stack.Screen name options>`, `<Slot />`,
  normal/index page, route group `( )`, dynamic `[id]`, catch-all `[...slug]`.
- Navigasi: `<Link href>`, `router.push()` (string atau `{ pathname, params }`),
  `back()`, `replace()`, `canGoBack()`, `dismiss()`, `dismissAll()`, `dismissTo()`, `setParams()`.

**Boleh dari Modul 3:**
- `async` arrow function, `await`
- `Promise<T>`, `new Promise((resolve, reject) => { ... })`, `resolve()`, `reject()`
- `Promise.resolve()`, `.then()` (termasuk berantai)
- `setTimeout`, `fetch()` (GET), `response.ok`, `response.json()`
- `JSON.stringify()`, interface generic `ApiResponse<T>`
- Folder `types/`, `utils/`, `services/`, `components/` seperti struktur codelab

**Pengecualian Modul 3 (disepakati tim, tidak ada contohnya di teks modul):**
- `.catch()` **hanya** untuk menangkap `reject()` di pemanggil. Tanpa `.catch()`,
  `reject()` menyebabkan *unhandled promise rejection* dan pesan error tidak bisa
  ditampilkan. Kalau kode codelab asisten memakai `try/catch`, ikuti codelab dan perbarui README.
- `ActivityIndicator` dari `react-native` untuk komponen Loading.
- Loading/error memakai early return `if`, bukan ternary komponen:
  ```tsx
  if (loading) {
    return <Loading />;
  }
  if (error !== "") {
    return <ErrorMessage pesan={error} onRetry={() => muatData(false)} />;
  }
  ```
  Teks yang berubah memakai ternary **nilai**, contohnya
  `const judulApi = loadingApi ? "Memuat data dari server..." : "User dari Server";`.

**Tetap dilarang:** `Tabs`, `Drawer` (hanya disebut di modul, tidak diajarkan),
`useReducer`, `useCallback`, `useLayoutEffect`, hook lain di luar daftar di atas,
Context selain pola modul, AsyncStorage (materi Modul 4), axios, `fetch` selain GET
(POST/PUT/PATCH/DELETE), body/token/headers, API key/secret, database/login, `.filter()`,
`.reduce()`, `.find()`, library UI pihak ketiga, tipe `any` (pakai interface), package baru.
`fetch()` GET ke DummyJSON sekarang **boleh** (Modul 3).
Ternary hanya untuk memilih **nilai**, bukan komponen/`null`
(contoh: `const daftar = tampil ? users : [];`).

**Koreksi salah tulis di modul (pakai versi benar):**
- `useEffect(() => { ... }, [deps]);` (bukan `useEffect(){ ... }`)
- `router.setParams(...)` (bukan `route.setParams`)

## Batas materi Modul 4 (tambahan)
**Boleh (ada contohnya di `docs/modul4/MATERI_MODUL4.md`):**
- `expo-secure-store` (`setItemAsync`, `getItemAsync`, `deleteItemAsync`) dan `@supabase/supabase-js`
  (`createClient`, `auth.signUp` + `options.data`, `signInWithPassword`, `signOut`, `getSession`,
  `onAuthStateChange`, `updateUser`)
- `createContext`/`useContext` + Provider, custom hook `useAuth()`, `useSegments()`, `router.replace()` untuk guard
- `ActivityIndicator`, `Alert.alert()`, `Platform.OS`, route group `(auth)`
- `try/catch/finally` + cek `{ error }` dari Supabase (pola codelab). `err: any` hanya di `catch`.
- `process.env.EXPO_PUBLIC_...`; `localStorage` hanya di cabang `Platform.OS === "web"`

**Tetap dilarang:** AsyncStorage, Redux, Zustand, React Query, package selain `expo-secure-store`
& `@supabase/supabase-js`, tabel/SQL baru (`supabase.from`), `service_role`/secret key,
hardcode URL/key, commit `.env`, ternary komponen, dan semua larangan lama di atas.

## Batas materi Modul 5 (tambahan)
**Boleh (ada contohnya di `docs/modul5/MATERI_MODUL5.md`):**
- `expo-camera`: `CameraView` (`style`, `facing`), `CameraType`, `useCameraPermissions()`, `permission.granted`
- `expo-location`: `requestForegroundPermissionsAsync()` + `{ status }`, `getCurrentPositionAsync({})`, `LocationObject`
- `expo-document-picker`: `getDocumentAsync()`, `result.canceled`, `result.assets[0]`, `DocumentPickerAsset`
- Early return untuk izin (`if (!permission) return <View />;`), `{x && (...)}`, state `X | null`,
  functional update `setFacing((current) => ...)`
- Gaya file: table of contents + section `// 1.1 IMPORT SECTION`, `// 1.2 EXPORT DEFAULT FUNCTION`
  (`// 2.1 STATE`, `// 2.2 FUNCTIONS`, `// 2.3 CONDITIONAL RENDERING`, `// 2.4 MAIN RENDER`), `// 1.3 STYLESHEET SECTION`
- Library tambahan (dari docs.expo.dev, seminimal mungkin): `expo-battery` (`getBatteryLevelAsync`),
  `expo-haptics`, `expo-clipboard` (`setStringAsync`)

**Tetap dilarang:** package selain 6 package Modul 5 (`expo-camera`, `expo-location`,
`expo-document-picker`, `expo-battery`, `expo-haptics`, `expo-clipboard`), memasang package
tanpa Farid, `--legacy-peer-deps`/`--force`, ternary komponen, dan semua larangan Modul 1–4.
Kamera di dalam `ScrollView` wajib diberi tinggi tetap (mis. `height: 300`), kalau tidak layar kamera kosong.

## Batas materi Modul 6 (tambahan)
**Boleh (ada contohnya di `docs/modul6/MATERI_MODUL6.md`):**
- `expo-notifications`: `setNotificationHandler` (hanya di `app/_layout.tsx`), `scheduleNotificationAsync`
  (`trigger` `null` / `TIME_INTERVAL` / `DAILY`), `cancelScheduledNotificationAsync`,
  `addNotificationReceivedListener`, `addNotificationResponseReceivedListener`,
  `getLastNotificationResponseAsync`, `.remove()` di cleanup `useEffect`
- `registerForPushNotificationsAsync()` dari `lib/notificationService.ts`; `expo-device` (`Device.isDevice`)
- Tes push lewat https://expo.dev/notifications

**Tetap dilarang:** package selain fondasi Modul 6, mengirim push dari kode (`fetch` POST), menyimpan token
ke database, mengubah `app.json`/`eas.json` selain Farid, commit `*firebase-adminsdk*.json`, opsi channel
`sound`/`lightColor`/`vibrationPattern`, `shouldShowAlert` (deprecated), dan semua larangan Modul 1–5.
Notifikasi `DAILY`/`DATE` di Android boleh terlambat beberapa menit (normal).

## Aturan keamanan
- Tidak ada secret di repo. Sejak Modul 4, credential Supabase (URL + publishable/anon key) hanya ada di `.env` lokal (di-ignore); repo hanya memuat `.env.example` dengan nilai kosong. Dilarang memakai `service_role`/secret key.
- Hanya data fiktif (lihat aturan data dummy di atas).
- Install package hanya lewat `npx expo install <pkg>` dan atas persetujuan tim.
  Setelah install, jalankan `npm audit`; **jangan** `npm audit fix --force`.
  (Per Modul 5: 8 temuan audit (cross-spawn, ws, node-forge, glob, minimatch, terser) berasal dari tooling Expo/Metro, bukan dari kode kita. `npm audit fix` sengaja tidak dijalankan.)
- Commit `package-lock.json`. Jangan commit `node_modules/`, `.env*`, atau file kunci (lihat `.gitignore`).
- Modul 6: `google-services.json` boleh di-commit; kunci Firebase Admin SDK (`*firebase-adminsdk*.json`) rahasia dan di-ignore.
- Dilarang: `eval()`, `new Function()`, memuat kode dari remote, `dangerouslySetInnerHTML`.

## Konvensi Git
- Branch per fitur: `fitur/admin`, `fitur/mahasiswa`, `fitur/dosen` (Modul 2: akhiran `-modul2`, Modul 3: `-modul3`, Modul 4: `-modul4`, Modul 5: `-modul5`, Modul 6: `-modul6`), lalu Pull Request ke `main`.
- Commit dilakukan sendiri oleh tiap anggota (kontribusi dinilai dari commit).
- Satu langkah = satu commit. Format pesan:
  `feat:` fitur/file baru · `fix:` perbaikan · `docs:` dokumentasi · `style:` styling · `chore:` setup/konfigurasi
- Cek `git status` sebelum commit, pastikan tidak ada file sensitif atau `node_modules/`.
