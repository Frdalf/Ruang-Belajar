# MATERI MODUL 5 – Device Access (Ringkasan untuk tim UMM Class)

> Disusun dari PDF "MODUL 5 – DEVICE ACCESS" (Pemrograman Mobile, Lab Informatika UMM, versi 3.0, Agustus 2026).
> Kode di PDF aslinya berupa gambar, jadi potongan kode di bawah disusun ulang dari penjelasan modul. Cocokkan dengan PDF asli bila ada keraguan.

## 1. Tujuan & target
- Memahami konsep Native Device Access dan permission pada aplikasi mobile.
- Mengimplementasikan akses lokasi/GPS, document picker, dan kamera dengan Expo.
- Kata kunci: Native Device Access, Location/GPS, Document Picker, Camera, Documentation, Debugging, Logic Flow.

## 2. Konsep Native Device Access
Aplikasi tidak mengendalikan hardware secara langsung. Alurnya: kode JS/TS → API library (Expo) → sistem operasi → hardware. Karena OS yang memegang kendali, aplikasi harus meminta **permission** untuk fitur sensitif (lokasi, kamera). Library yang dipakai modul: `expo-location`, `expo-document-picker`, `expo-camera`. Instalasi:

```bash
npx expo install expo-camera expo-location expo-document-picker
```

## 3. Filosofi modul
Modul tidak menjelaskan satu per satu isi library. Yang diajarkan: **cara membaca dokumentasi library** (docs.expo.dev), menyusun logika, dan mencari penyebab error, supaya mahasiswa mampu memakai library lain yang tidak dibahas.

## 4. Struktur file & gaya penulisan
Setiap halaman diberi table of contents dan section bernomor `// x.y`:

```
// 1.1 IMPORT SECTION
// 1.2 EXPORT DEFAULT FUNCTION
//   2.1 STATE        (useState, hook)
//   2.2 FUNCTIONS
//   2.3 MAIN RENDER (atau CONDITIONAL RENDERING lalu MAIN RENDER)
// 1.3 STYLESHEET SECTION
```

## 5. Location/GPS (`expo-location`)
Alur: tombol ditekan → minta izin → jika ditolak tampilkan alert dan berhenti → jika diizinkan ambil posisi → simpan ke state → tampilkan.

```tsx
import * as Location from "expo-location";

const [location, setLocation] = useState<Location.LocationObject | null>(null);

const getLocation = async () => {
  // requestForegroundPermissionsAsync mengembalikan Promise<LocationPermissionResponse>
  // (turunan PermissionResponse) -> harus di-await, jadi function ikut async
  const { status } = await Location.requestForegroundPermissionsAsync(); // object destructuring
  // status bertipe PermissionStatus: "granted" | "denied" | "undetermined"
  if (status !== "granted") {
    alert("Permission denied");
    return;
  }
  const currentLocation = await Location.getCurrentPositionAsync({}); // CODELAB-1
  setLocation(currentLocation);
};

// State awal null -> error 'location' is possibly 'null' -> pakai conditional rendering
{location && (
  <View>
    <Text>Latitude: {location.coords.latitude}</Text>
    <Text>Longitude: {location.coords.longitude}</Text>
    <Text>Accuracy: {location.coords.accuracy}</Text>
  </View>
)}
```

Catatan: jika popup izin tidak muncul dan langsung diberi akses, HP sudah "Always Allow" untuk Expo Go. Jika selalu ditolak, cek pengaturan izin HP.

## 6. Document Picker (`expo-document-picker`)
Tidak membutuhkan permission. `getDocumentAsync()` menampilkan UI pemilih file dan mengembalikan `DocumentPickerResult`, yaitu union type: `DocumentPickerCanceledResult` (`canceled: true`) atau `DocumentPickerSuccessResult` (`canceled: false` + `assets`).

```tsx
import * as DocumentPicker from "expo-document-picker";

const [document, setDocument] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

const pickDocument = async () => {
  const result = await DocumentPicker.getDocumentAsync();
  if (!result.canceled) {
    setDocument(result.assets[0]); // assets = array, karena opsi multiple bisa true
  }
};
```

Properti `DocumentPickerAsset` yang ditampilkan: `name`, `size`, `mimeType`, `uri`. Secara default `multiple` bernilai `false` (modul tidak memakai multiple).

## 7. Camera (`expo-camera`)
Hook `useCameraPermissions()` mengembalikan `[permission, requestPermission]`. `!permission` berarti masih loading, `permission.granted` berarti izin sudah diberikan. Modul memakai beberapa `return` (early return) sebagai conditional rendering; main render hanya jalan jika izin sudah diberikan.

```tsx
import { CameraView, CameraType, useCameraPermissions } from "expo-camera";

const [permission, requestPermission] = useCameraPermissions();
const [facing, setFacing] = useState<CameraType>("front");

// 2.3 CONDITIONAL RENDERING
if (!permission) {
  return <View />;
}
if (!permission.granted) {
  return (
    <View style={styles.center}>
      <Text style={styles.title}>Aplikasi membutuhkan akses kamera</Text>
      <Pressable style={styles.button} onPress={requestPermission}>
        <Text style={styles.buttonText}>Grant Permission</Text>
      </Pressable>
    </View>
  );
}

// 2.4 MAIN RENDER
return (
  <View style={styles.container}>   {/* container wajib punya flex: 1 */}
    <CameraView style={styles.camera} facing={facing} />   {/* camera: flex: 1 */}
  </View>
);

// CODELAB-3: ganti kamera depan/belakang
const toggleCameraFacing = () => {
  setFacing((current) => (current === "back" ? "front" : "back"));
};
```

Debugging yang dicontohkan modul: izin sudah diberikan tetapi kamera tidak terlihat. Penyebabnya `View` dan `CameraView` belum diberi ukuran; solusinya menambahkan `flex: 1`.

## 8. Codelab
- **Codelab 1 (Location):** isi bagian yang kosong dengan `getCurrentPositionAsync` dan simpan ke state `location`, lalu tampilkan data lokasi dengan conditional rendering.
- **Codelab 2 (Document Picker):** buat state `DocumentPickerAsset`, tombol, function `getDocumentAsync`, cek `!result.canceled`, simpan `assets[0]`, tampilkan nama/ukuran/MIME/URI.
- **Codelab 3 (Camera):** tambahkan tombol untuk mengganti kamera depan dan belakang.

## 9. Tugas Pekan Demo
Kelompok 3 anggota, tema project unik, bekerja lewat GitHub agar kontribusi tiap anggota terlihat. Tugas berlanjut sepanjang Modul 1-6 dan semua modul sebelumnya ikut diperiksa di akhir. Tidak wajib build; boleh memakai Expo Go (`npx expo start --go`).

Di pekan demo, secara **individu**: (a) menunjukkan hasil kerja ke asprak, (b) menjawab pertanyaan asprak, (c) memodifikasi kode langsung sesuai permintaan asprak.

| Kriteria | Bobot |
|---|---|
| Codelab 1-3 | 20% |
| Tugas Pekan Demo | 80% |
| – Pakai ≥1 library Expo Device Access dari modul ini | 10% |
| – Pakai ≥1 library Expo Device Access lainnya (selain location, camera, document-picker) | 10% |
| – PDF 5-10 halaman yang mendokumentasikan alur logika kode | 10% |
| – Jawab pertanyaan | 20% |
| – Selesaikan modifikasi kode | 30% |
