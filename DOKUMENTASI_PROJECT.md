# Dokumentasi Lengkap Project — UMM Class

Dokumen ini mendokumentasikan secara rinci arsitektur, fitur, penerapan materi, library, struktur folder, dan alur kerja aplikasi **UMM Class** sebagai acuan lengkap untuk memahami maupun merekonstruksi aplikasi agar lebih fungsional, ramah pengguna, dan mudah digunakan oleh berbagai kalangan.

---

## 1. Identitas & Deskripsi Aplikasi

- **Nama Aplikasi**: UMM Class
- **Tagline**: *Ruang kelas online mahasiswa UMM*
- **Package / Scheme**: `com.frdalf.ummclass` / `ummclass://`
- **Versi**: `1.0.0` (Expo SDK 58)
- **Konteks**: Praktikum Pemrograman Mobile — Modul 1 sampai Modul 6 (Lab Informatika UMM)
- **Deskripsi**:
  **UMM Class** adalah aplikasi *Learning Management System* (LMS) sederhana ala Google Classroom berbasis mobile (React Native + Expo) yang dirancang untuk mendukung aktivitas perkuliahan tiga peran pengguna: **Admin**, **Mahasiswa**, dan **Dosen**.
- **Tujuan Pembuatan**:
  1. Menyediakan satu aplikasi terintegrasi dengan pemisahan hak akses (*role-based access*) untuk Admin, Mahasiswa, dan Dosen.
  2. Menerapkan konsep pemrograman mobile secara bertahap dan terstruktur:
     - **Modul 1**: UI statis, komponen dasar React Native, styling, dan TypeScript dasar.
     - **Modul 2**: Manajemen state & hooks (`useState`, `useEffect`) serta navigasi *file-based* (Expo Router).
     - **Modul 3**: Pemrograman asynchronous (`Promise`, `async`/`await`, `.then()`/`.catch()`) dan integrasi *External API* (`GET` DummyJSON).
     - **Modul 4**: Autentikasi cloud (Supabase Auth), penyimpanan sesi & token aman (`expo-secure-store`), *real-time session* (`AuthContext`), dan *route protection guard*.
     - **Modul 5**: Akses perangkat native (*camera*, *battery*, *document picker*, *haptics*, *location*, *clipboard*) beserta penanganan izin (*permissions*).
     - **Modul 6**: Push Notification (FCM v1 & Expo Push Token), notifikasi lokal terjadwal, serta *lifecycle listener* dan *routing payload*.

---

## 2. Target Pengguna (Role)

| Role | Deskripsi | Halaman Utama |
|---|---|---|
| **Admin** | Mengelola statistik pengguna, daftar akun, konfigurasi perangkat (kamera & baterai), keamanan PIN Admin, dan pengujian token push notification. | `app/admin.tsx` |
| **Mahasiswa** | Melihat daftar kelas & tugas, memantau to-do belajar dari server, mengelola token ujian, memilih berkas tugas dengan umpan balik getaran (haptics), serta mengatur pengingat deadline/belajar. | `app/mahasiswa.tsx` |
| **Dosen** | Melihat ringkasan kelas & pengumuman dari server, mengelola kode presensi & ganti password, mencatat lokasi GPS kelas, salin/tempel clipboard, serta menguji routing notifikasi. | `app/dosen.tsx` |

---

## 3. Tech Stack & Daftar Library

| Kategori | Library / Teknologi | Versi (`package.json`) | Fungsi Utama |
|---|---|---|---|
| **Framework & Runtime** | `react`, `react-native`, `expo` | `19.3.0`, `0.88.1`, `~58.1.1` | Fondasi aplikasi mobile cross-platform |
| **Web Support** | `react-dom`, `react-native-web` | `19.3.0`, `^0.21.4` | Menjalankan & menguji tampilan aplikasi di browser |
| **Bahasa** | `typescript`, `@types/react` | `~6.0.3`, `~19.3.0` | Type safety, interface kontrak data, pencegahan bug tipe |
| **Navigasi** | `expo-router`, `expo-linking`, `react-native-screens`, `react-native-safe-area-context` | `~58.0.34`, `~58.0.17`, `~4.30.1`, `~5.11.1` | *File-based routing*, Stack Navigator, route group `(auth)`, parameter URL |
| **Ikon & UI** | `@expo/vector-icons`, `expo-status-bar` | `^15.0.2`, `~58.0.5` | Ikon Ionicons & status bar |
| **Backend & Auth** | `@supabase/supabase-js` | `^2.119.2` | Sign Up, Sign In, Sign Out, `updateUser`, sesi JWT & `onAuthStateChange` |
| **Secure Storage** | `expo-secure-store` | `~58.0.3` | Penyimpanan terenkripsi untuk sesi Supabase & token sensitif per role (web fallback: `localStorage`) |
| **Device Access (Modul 5)** | `expo-camera` | `~58.0.14` | Preview kamera & ganti kamera depan/belakang (Admin) |
| | `expo-battery` | `~58.0.4` | Membaca level baterai perangkat (Admin) |
| | `expo-document-picker` | `~58.0.5` | Memilih berkas dokumen dari perangkat (Mahasiswa) |
| | `expo-haptics` | `~58.0.8` | Umpan balik getaran saat memilih/menghapus berkas (Mahasiswa) |
| | `expo-location` | `~58.0.24` | Mengambil koordinat GPS (`latitude`, `longitude`, `accuracy`) (Dosen) |
| | `expo-clipboard` | `~58.0.4` | Salin & tempel teks (koordinat Dosen, token push Admin) |
| **Notifikasi (Modul 6)** | `expo-notifications` | `~58.1.12` | Notifikasi lokal terjadwal, push token, channel Android, listener lifecycle |
| | `expo-device` | `~58.0.5` | Memastikan registrasi push hanya berjalan di perangkat fisik |
| | `expo-constants` | `~58.0.15` | Membaca `projectId` EAS dari `app.json` |
| | `expo-dev-client` | `~58.0.23` | Menjalankan aplikasi sebagai *development build* (diperlukan untuk push FCM v1) |
| **External API** | DummyJSON (`https://dummyjson.com`) | REST (`GET`) | Sumber data eksternal untuk `/users`, `/todos`, `/posts` |

---

## 4. Struktur Folder & Penjelasan File

```text
Ruang-Belajar/
├── app/                          # File-based routing (Expo Router)
│   ├── _layout.tsx               # Root layout: notificationHandler, AuthProvider, route guard, listener notifikasi
│   ├── index.tsx                 # Halaman awal (Home): mengarahkan otomatis ke panel sesuai role
│   ├── (auth)/
│   │   └── login.tsx             # Halaman Login & Register + pilihan role (mahasiswa/dosen/admin)
│   ├── admin.tsx                 # Halaman Panel Admin + guard role admin
│   ├── mahasiswa.tsx             # Halaman Panel Mahasiswa + guard role mahasiswa
│   └── dosen.tsx                 # Halaman Panel Dosen + guard role dosen + kartu dariNotif
├── components/                   # Komponen UI modular
│   ├── AdminAkun.tsx             # Profil, PIN Admin (SecureStore), update jabatan, Sign Out
│   ├── AdminKamera.tsx           # Kamera (expo-camera) & info baterai (expo-battery)
│   ├── AdminNotifikasi.tsx       # Pengambilan & penyalinan Expo Push Token
│   ├── AdminSection.tsx          # Statistik role, daftar user lokal (Promise), User dari Server (API)
│   ├── MahasiswaAkun.tsx         # Profil, Token Ujian (SecureStore), ubah nama, Sign Out
│   ├── MahasiswaBerkas.tsx       # Pemilih dokumen & umpan balik haptics
│   ├── MahasiswaPengingat.tsx    # Notifikasi lokal langsung, deadline (10 dtk), batal, harian (19:00)
│   ├── MahasiswaSection.tsx      # Daftar kelas & tugas lokal (Promise), To-Do Belajar (API)
│   ├── DosenAkun.tsx             # Profil, Kode Presensi (SecureStore), ganti password, Sign Out
│   ├── DosenLokasi.tsx           # Koordinat GPS kelas & salin/tempel clipboard
│   ├── DosenNotifikasi.tsx       # Uji routing notifikasi lokal & uji fallback role
│   ├── DosenSection.tsx          # Ringkasan & daftar kelas lokal (Promise), Pengumuman Kelas (API)
│   ├── Loading.tsx               # Indikator loading reusable (ActivityIndicator)
│   └── ErrorMessage.tsx          # Tampilan pesan error reusable + tombol "Coba Lagi"
├── constants/
│   ├── types.ts                  # Kontrak data TypeScript (Role, StatusTugas, User, Kelas, Tugas)
│   ├── styles.ts                 # External style bersama & palet warna (colors)
│   └── data.ts                   # Data dummy fiktif (users, kelasList, tugasList)
├── context/
│   └── AuthContext.tsx           # Global state autentikasi (AuthProvider & useAuth)
├── lib/
│   ├── supabase.ts               # Singleton Supabase client + adapter SecureStore
│   └── notificationService.ts    # Fungsi 4 langkah registrasi Expo Push Token
├── services/
│   ├── api.ts                    # Konfigurasi BASE_URL DummyJSON
│   ├── adminService.ts           # getUsersLokal() & getUsersApi()
│   ├── mahasiswaService.ts       # getTugasLokal() & getTodosApi()
│   └── dosenService.ts           # getKelasLokal() & getPostsApi()
├── types/
│   └── api.ts                    # Interface generic ApiResponse<T> & response DummyJSON
├── utils/
│   └── delay.ts                  # Helper delay(ms) berbasis Promise
├── docs/                         # Materi & rencana praktikum Modul 3–6
├── assets/                       # Ikon aplikasi & adaptive icon
├── .env.example                  # Template variabel lingkungan Supabase
├── app.json                      # Konfigurasi Expo, izin native, plugin, EAS projectId
├── eas.json                      # Profil build EAS (development build)
├── google-services.json          # Konfigurasi Firebase Cloud Messaging (FCM v1) Android
├── package.json                  # Daftar dependency & skrip npm
├── tsconfig.json                 # Konfigurasi TypeScript
├── README.md                     # Panduan ringkas tim & aturan project
└── PROGRES.md                    # Log progres & status rubrik Modul 1–6
```

---

## 5. Tabel Lengkap Fitur Aplikasi

| No | Modul | Role / Area | Fitur | Penerapan Materi | Library | File Sumber |
|---|---|---|---|---|---|---|
| 1 | Fondasi | Semua | Root Layout & Stack Navigator | Layout global, `<Stack.Screen>` | `expo-router` | `app/_layout.tsx` |
| 2 | Fondasi | Semua | Kontrak Data & Style Bersama | Type, interface, `readonly`, external style | TypeScript, React Native | `constants/types.ts`, `constants/styles.ts`, `constants/data.ts` |
| 3 | Fondasi | Semua | Komponen Loading & Error | Reusable component, props interface, early return | React Native, `@expo/vector-icons` | `components/Loading.tsx`, `components/ErrorMessage.tsx` |
| 4 | Modul 1–2 | Admin | Statistik User & Daftar User | Loop `for`, `.map()`, `switch`, inline style dinamis, `useState`, `useEffect`, `router.replace()` | React Native, `expo-router` | `app/admin.tsx`, `components/AdminSection.tsx` |
| 5 | Modul 1–2 | Mahasiswa | Daftar Kelas, Tugas & Counter Buka Kelas | Custom function, `.map()`, ternary nilai, `useState`, `useEffect`, `router.canGoBack()` | React Native, `expo-router` | `app/mahasiswa.tsx`, `components/MahasiswaSection.tsx` |
| 6 | Modul 1–2 | Dosen | Ringkasan Kelas & Pilihan Kelas | Loop `for`, `.map()`, `useState`, `useEffect`, `router.setParams()` | React Native, `expo-router` | `app/dosen.tsx`, `components/DosenSection.tsx` |
| 7 | Modul 3 | Admin | Data User Lokal (Promise) & Simulasi Gagal | `new Promise`, `setTimeout`, `resolve()`/`reject()`, `.then()`/`.catch()` | TypeScript | `services/adminService.ts`, `components/AdminSection.tsx` |
| 8 | Modul 3 | Admin | User dari Server (DummyJSON) | `async`/`await`, `fetch` GET `/users?limit=5`, interface `ApiUsersResponse` | Fetch API | `services/adminService.ts`, `types/api.ts`, `components/AdminSection.tsx` |
| 9 | Modul 3 | Mahasiswa | Data Tugas Lokal (Promise) & Simulasi Gagal | `new Promise`, `setTimeout`, `resolve()`/`reject()`, `.then()`/`.catch()` | TypeScript | `services/mahasiswaService.ts`, `components/MahasiswaSection.tsx` |
| 10 | Modul 3 | Mahasiswa | To-Do Belajar (DummyJSON) | `async`/`await`, `fetch` GET `/todos?limit=5`, interface `ApiTodosResponse` | Fetch API | `services/mahasiswaService.ts`, `types/api.ts`, `components/MahasiswaSection.tsx` |
| 11 | Modul 3 | Dosen | Data Kelas Lokal (Promise) & Simulasi Gagal | `new Promise`, `setTimeout`, `resolve()`/`reject()`, `.then()`/`.catch()` | TypeScript | `services/dosenService.ts`, `components/DosenSection.tsx` |
| 12 | Modul 3 | Dosen | Pengumuman Kelas (DummyJSON) | `async`/`await`, `fetch` GET `/posts?limit=5`, interface `ApiPostsResponse` | Fetch API | `services/dosenService.ts`, `types/api.ts`, `components/DosenSection.tsx` |
| 13 | Modul 4 | Semua | Client Supabase & Secure Storage Adapter | Singleton client, `Platform.OS` web fallback, env var | `@supabase/supabase-js`, `expo-secure-store` | `lib/supabase.ts` |
| 14 | Modul 4 | Semua | AuthContext & Sesi Real-time | `createContext`, `useContext`, `getSession()`, `onAuthStateChange()`, custom hook `useAuth()` | `@supabase/supabase-js` | `context/AuthContext.tsx` |
| 15 | Modul 4 | Semua | Login & Register + Pilih Role | Route group `(auth)`, `signUp`/`signInWithPassword`, `user_metadata`, validasi & loading | `@supabase/supabase-js`, React Native | `app/(auth)/login.tsx` |
| 16 | Modul 4 | Semua | Route Guard Global & Redirect Home | `useSegments()`, `router.replace()`, perisai loading anti-flicker, penanganan akun tanpa role | `expo-router` | `app/_layout.tsx`, `app/index.tsx` |
| 17 | Modul 4 | Admin | Profil, PIN Admin, Update Jabatan & Sign Out | `SecureStore` (`admin_pin`), `updateUser({ data })`, guard role admin | `expo-secure-store`, `@supabase/supabase-js` | `components/AdminAkun.tsx`, `app/admin.tsx` |
| 18 | Modul 4 | Mahasiswa | Profil, Token Ujian, Ubah Nama & Sign Out | `SecureStore` (`token_ujian`), `updateUser({ data })`, guard role mahasiswa | `expo-secure-store`, `@supabase/supabase-js` | `components/MahasiswaAkun.tsx`, `app/mahasiswa.tsx` |
| 19 | Modul 4 | Dosen | Profil, Kode Presensi, Ganti Password & Sign Out | `SecureStore` (`dosen_kode_presensi`), `updateUser({ password })`, guard role dosen | `expo-secure-store`, `@supabase/supabase-js` | `components/DosenAkun.tsx`, `app/dosen.tsx` |
| 20 | Modul 5 | Admin | Preview Kamera & Info Baterai | `useCameraPermissions()`, `CameraView`, balik kamera, `getBatteryLevelAsync()` | `expo-camera`, `expo-battery` | `components/AdminKamera.tsx` |
| 21 | Modul 5 | Mahasiswa | Pemilih Berkas & Haptics | `getDocumentAsync()`, tampilkan metadata berkas, getaran saat pilih/hapus | `expo-document-picker`, `expo-haptics` | `components/MahasiswaBerkas.tsx` |
| 22 | Modul 5 | Dosen | Lokasi GPS Kelas & Clipboard | `requestForegroundPermissionsAsync()`, `getCurrentPositionAsync()`, salin/tempel clipboard | `expo-location`, `expo-clipboard` | `components/DosenLokasi.tsx` |
| 23 | Modul 6 | Semua | Registrasi Push Token & Foreground Handler | 4 langkah registrasi token, `setNotificationHandler` tingkat atas file | `expo-notifications`, `expo-device`, `expo-constants` | `lib/notificationService.ts`, `app/_layout.tsx` |
| 24 | Modul 6 | Admin | Ambil & Salin Token Push | Memanggil `registerForPushNotificationsAsync()`, `Text selectable`, salin ke clipboard | `expo-notifications`, `expo-clipboard` | `components/AdminNotifikasi.tsx` |
| 25 | Modul 6 | Mahasiswa | Notifikasi Lokal & Terjadwal | `scheduleNotificationAsync` (`null`, `TIME_INTERVAL`, `DAILY`), `cancelScheduledNotificationAsync` | `expo-notifications` | `components/MahasiswaPengingat.tsx` |
| 26 | Modul 6 | Dosen & Semua | Listener Lifecycle & Routing Payload | Foreground, background tap, cold start (`getLastNotificationResponseAsync`), cleanup `.remove()`, validasi `data.screen` + fallback, kartu `dariNotif` | `expo-notifications`, `expo-router` | `app/_layout.tsx`, `components/DosenNotifikasi.tsx`, `app/dosen.tsx` |

---

## 6. Deskripsi Detail Fitur

### A. Autentikasi, Sesi & Route Guard (Modul 4)
1. **Login & Register (`app/(auth)/login.tsx`)**:
   - Satu layar dengan mode *toggle* antara **Masuk** dan **Daftar Akun**.
   - Saat mendaftar, pengguna mengisi **Nama Lengkap**, **Email**, **Password** (minimal 6 karakter), dan memilih **Role** (`mahasiswa`, `dosen`, atau `admin`).
   - Input dibersihkan dengan `.trim()` dan tombol dinonaktifkan (`disabled={loading}`) dengan `ActivityIndicator` agar tidak terjadi permintaan ganda.
   - `role` dan `nama` disimpan di `user_metadata` Supabase lewat `options.data`.
2. **AuthContext (`context/AuthContext.tsx`)**:
   - Saat aplikasi dibuka, `getSession()` membaca sesi tersimpan dari `SecureStore` (rehidrasi).
   - `onAuthStateChange()` mendengarkan perubahan status (`SIGNED_IN`, `SIGNED_OUT`, `TOKEN_REFRESHED`, `USER_UPDATED`) secara real-time sehingga seluruh layar langsung terbarui.
3. **Route Guard Global (`app/_layout.tsx`) & Redirect (`app/index.tsx`)**:
   - Selama `isLoading` bernilai `true`, layar menampilkan `ActivityIndicator` (*perisai loading anti-flicker*).
   - Belum login & membuka halaman privat → otomatis `router.replace("/login")`.
   - Sudah login & punya role tetapi masih di `/login` atau `/` → otomatis diarahkan ke `"/" + role`.
   - Sudah login tetapi tidak punya role (akun lama) → diarahkan ke Home dengan pesan informatif dan tombol **Keluar**.
4. **Guard Per Role & Penyimpanan Aman**:
   - Setiap halaman panel memeriksa `role` dan melakukan `router.replace("/" + role)` jika diakses oleh role yang salah.
   - Setiap panel memiliki fitur *Secure Storage* khusus (Simpan, Tampilkan, Hapus):
     - **Admin**: PIN Admin (`admin_pin`) + update jabatan (`updateUser`).
     - **Mahasiswa**: Token Ujian (`token_ujian`) + ubah nama (`updateUser`).
     - **Dosen**: Kode Presensi (`dosen_kode_presensi`) + ganti password (`updateUser`).

### B. Data Asinkron & External API (Modul 3)
Setiap panel menggabungkan **dua sumber data**:
1. **Data Lokal Berbasis Promise Buatan Sendiri**:
   - Mensimulasikan latensi jaringan selama `1500 ms` menggunakan `setTimeout`.
   - Menampilkan komponen `<Loading />` saat menunggu.
   - Dilengkapi tombol **Simulasi Server Gagal** untuk menguji cabang `reject()`, yang menampilkan `<ErrorMessage />` beserta tombol **Coba Lagi**.
2. **External API DummyJSON (`GET`)**:
   - Menggunakan `async`/`await` + helper `delay(500)` + `fetch()` GET tanpa autentikasi/token.
   - Respons dipetakan ke interface TypeScript ketat tanpa memasukkan field sensitif (seperti `password`, `ssn`, `bank`).
   - Endpoint per role:
     - Admin → `/users?limit=5` (**User dari Server**)
     - Mahasiswa → `/todos?limit=5` (**To-Do Belajar**)
     - Dosen → `/posts?limit=5` (**Pengumuman Kelas**)

### C. Akses Perangkat Native (Modul 5)
1. **Admin (`AdminKamera.tsx`)**:
   - **Kamera (`expo-camera`)**: Meminta izin dengan `useCameraPermissions()`, menampilkan *preview* kamera di dalam container bertinggi tetap `300` (agar aman di dalam `ScrollView`), dan tombol **Balik Kamera** (depan/belakang).
   - **Baterai (`expo-battery`)**: Tombol **Cek Baterai** membaca persentase baterai via `getBatteryLevelAsync()` (menangani nilai `-1` bila tidak tersedia).
2. **Mahasiswa (`MahasiswaBerkas.tsx`)**:
   - **Dokumen (`expo-document-picker`)**: Memilih satu berkas lalu menampilkan nama, ukuran byte, MIME type, dan URI. Jika dibatalkan, state tidak berubah.
   - **Haptics (`expo-haptics`)**: Memberikan getaran notifikasi saat berkas berhasil dipilih dan getaran ringan saat berkas dihapus.
3. **Dosen (`DosenLokasi.tsx`)**:
   - **Lokasi GPS (`expo-location`)**: Meminta izin lokasi *foreground*, lalu mengambil dan menampilkan `latitude`, `longitude`, dan `accuracy`.
   - **Clipboard (`expo-clipboard`)**: Menyalin koordinat ke clipboard (`setStringAsync`) dan menempel teks dari clipboard (`getStringAsync`).

### D. Push Notification & Routing (Modul 6)
1. **Konfigurasi Foreground (`app/_layout.tsx`)**:
   - `setNotificationHandler` dijalankan di tingkat atas file (dilewati di web) agar notifikasi tetap tampil sebagai banner dan berbunyi saat aplikasi sedang dibuka.
2. **Registrasi Push Token (`lib/notificationService.ts` & `AdminNotifikasi.tsx`)**:
   - 4 langkah: cek perangkat fisik (`Device.isDevice`), buat channel Android `default` (`MAX`), cek/minta izin notifikasi, dan ambil `Expo Push Token` dengan `projectId` EAS dari `app.json`.
   - Di Panel Admin, token ditampilkan secara `selectable` dengan tombol **Salin Token** untuk pengujian melalui `https://expo.dev/notifications`.
3. **Notifikasi Lokal & Terjadwal (`MahasiswaPengingat.tsx`)**:
   - **Notifikasi Sekarang** (`trigger: null`).
   - **Ingatkan Deadline (10 detik)** (`TIME_INTERVAL`) — menyimpan ID notifikasi agar dapat dibatalkan.
   - **Tugas Selesai (Batalkan Pengingat)** (`cancelScheduledNotificationAsync`).
   - **Pengingat Belajar Harian (19:00)** (`DAILY`).
4. **Listener Lifecycle & Routing Payload (`app/_layout.tsx`, `DosenNotifikasi.tsx`, `app/dosen.tsx`)**:
   - Menangani 3 kondisi: **foreground** (`addNotificationReceivedListener`), **background tap** (`addNotificationResponseReceivedListener`), dan **cold start** (`getLastNotificationResponseAsync` yang ditunda sampai `AuthContext` selesai).
   - Validasi keamanan: `data.screen` hanya boleh mengarah ke `"/" + role` milik pengguna yang sedang login; selain itu otomatis *fallback* ke `"/" + role`.
   - Pencegahan routing dobel menggunakan `useRef` (`idNotifTerakhir` berdasarkan `request.identifier`).
   - Cleanup wajib dengan `.remove()` pada kedua subscription.

---

## 7. Alur Kerja Aplikasi (Diagram)

```mermaid
flowchart TD
    A["Buka Aplikasi UMM Class"] --> B["AuthProvider: getSession() & onAuthStateChange()"]
    B --> C{"isLoading?"}
    C -- Ya --> D["Tampilkan ActivityIndicator"]
    C -- Tidak --> E{"Sudah Login?"}
    E -- Tidak --> F["Redirect ke /(auth)/login"]
    F --> G["Sign In / Sign Up (+ pilih role)"]
    G --> E
    E -- Ya --> H{"Punya Role?"}
    H -- Tidak --> I["Home: Pesan Akun Belum Punya Role + Keluar"]
    H -- Ya --> J{"Role Pengguna"}
    J -- admin --> K["Panel Admin: Akun, Kamera/Baterai, Push Token, Section"]
    J -- mahasiswa --> L["Panel Mahasiswa: Akun, Berkas/Haptics, Pengingat, Section"]
    J -- dosen --> M["Panel Dosen: dariNotif, Akun, Lokasi/Clipboard, Uji Routing, Section"]
```

---

## 8. Panduan Rekonstruksi (Agar Mudah Digunakan Berbagai Kalangan)

Saat merekonstruksi aplikasi ini agar lebih intuitif, inklusif, dan mudah digunakan oleh pengguna dari berbagai latar belakang (mahasiswa, dosen, admin, maupun pengguna baru):

1. **Peningkatan UI/UX & Navigasi**:
   - Gunakan *tab bar* atau menu ringkas per kategori (mis. **Beranda**, **Tugas/Kelas**, **Utilitas**, **Akun**) daripada menumpuk seluruh modul dalam satu halaman `ScrollView` yang panjang.
   - Berikan *label* dan ikon yang jelas pada setiap tombol, ukuran area sentuh minimal `44×44 dp`, dan kontras warna teks yang memenuhi standar keterbacaan (WCAG AA).
   - Tambahkan *empty state* yang ramah ketika belum ada data/token/berkas/notifikasi aktif.
2. **Feedback & Bahasa Ramah Pengguna**:
   - Hindari pesan teknis mentah (mis. pesan error jaringan/Supabase asli); terjemahkan ke bahasa Indonesia yang mudah dipahami beserta saran tindakan berikutnya (mis. *"Koneksi internet terputus. Periksa jaringan Anda lalu tekan Coba Lagi."*).
   - Berikan *loading indicator* yang konsisten dan nonaktifkan tombol selama proses asynchronous berlangsung.
3. **Aksesibilitas**:
   - Tambahkan `accessibilityLabel` dan `accessibilityRole` pada tombol, ikon, dan input penting.
   - Pastikan form mendukung navigasi keyboard, *auto-scroll* saat keyboard muncul (`KeyboardAvoidingView`), dan validasi *inline* di bawah input.
4. **Pemisahan Fitur Demo vs Produksi**:
   - Simpan tombol pengujian (seperti *Simulasi Server Gagal*, *Tes Routing*, *Tes Fallback*) di dalam bagian khusus *"Panel Pengujian / Demo"* agar tidak membingungkan pengguna umum.
   - Pastikan data dummy pada Modul 1–3 bisa secara bertahap diganti dengan tabel database nyata (mis. Supabase PostgreSQL) jika aplikasi dikembangkan melampaui ruang lingkup praktikum.
5. **Keamanan & Konfigurasi**:
   - Jangan pernah menyimpan *secret key* (`service_role` Supabase atau `*firebase-adminsdk*.json`) di dalam repositori.
   - Simpan variabel lingkungan di `.env` lokal berdasarkan `.env.example`.

---

## 9. Cara Instalasi, Konfigurasi & Menjalankan

1. **Instalasi dependency**:
   ```bash
   npm install
   ```
2. **Konfigurasi Supabase (`.env`)**:
   Salin `.env.example` menjadi `.env`, lalu isi:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
   ```
3. **Cek tipe TypeScript**:
   ```bash
   npx tsc --noEmit
   ```
4. **Menjalankan aplikasi**:
   - **Modul 6 (Development Build — direkomendasikan untuk Push Notification FCM v1)**:
     ```bash
     npx expo start -c
     ```
     Lalu buka aplikasi **UMM Class** hasil build EAS di HP Android.
   - **Mode Web (pengujian UI cepat tanpa fitur native/notifikasi)**:
     ```bash
     npx expo start --web
     ```
