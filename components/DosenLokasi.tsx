// LOKASI KELAS DOSEN (Modul 5: Device Access)
//
// TABLE OF CONTENTS
// 1.1 IMPORT SECTION
// 1.2 EXPORT DEFAULT FUNCTION
//     2.1 STATE
//     2.2 FUNCTIONS
//     2.3 MAIN RENDER
// 1.3 STYLESHEET SECTION

// 1.1 IMPORT SECTION
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import * as Location from "expo-location"; // library dari modul
import * as Clipboard from "expo-clipboard"; // library tambahan (di luar modul)
import { colors, styles } from "../constants/styles"; // external style

// 1.2 EXPORT DEFAULT FUNCTION
export default function DosenLokasi() {
  // 2.1 STATE
  // Lokasi GPS kelas: awal null karena lokasi belum dicatat.
  // Bertipe LocationObject | null supaya TypeScript tahu nilainya bisa kosong.
  const [lokasi, setLokasi] = useState<Location.LocationObject | null>(null);
  // Pesan status setelah koordinat berhasil disalin ke clipboard
  const [pesan, setPesan] = useState<string>("");
  // Teks hasil baca (tempel) dari clipboard perangkat
  const [hasilTempel, setHasilTempel] = useState<string>("");

  // 2.2 FUNCTIONS
  // Meminta izin lokasi ke OS lalu mengambil posisi GPS perangkat saat ini.
  // Harus async karena di dalamnya ada await (fungsi expo-location mengembalikan Promise).
  const catatLokasi = async () => {
    // Mengembalikan Promise<LocationPermissionResponse> -> harus di-await.
    // Object destructuring: ambil properti status saja ("granted" | "denied" | "undetermined").
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Error", "Permission denied");
      return;
    }

    // Jika izin diberikan, ambil koordinat GPS saat ini dan simpan ke state lokasi
    const posisi = await Location.getCurrentPositionAsync({});
    setLokasi(posisi);
    setPesan("");
  };

  // Menyalin teks koordinat "latitude, longitude" ke clipboard perangkat.
  // Memakai async/await karena Clipboard.setStringAsync mengembalikan Promise.
  const salinKoordinat = async () => {
    // Guard: pastikan lokasi tidak null sebelum membaca properti coords
    if (!lokasi) {
      return;
    }
    const teksKoordinat = `${lokasi.coords.latitude}, ${lokasi.coords.longitude}`;
    await Clipboard.setStringAsync(teksKoordinat);
    setPesan("Koordinat berhasil disalin ke clipboard.");
  };

  // Membaca (menempel) teks dari clipboard perangkat dan menyimpannya ke state
  // untuk memastikan koordinat benar-benar sudah tersalin.
  const tempelClipboard = async () => {
    const teks = await Clipboard.getStringAsync();
    setHasilTempel(teks === "" ? "(clipboard kosong)" : teks);
  };

  // 2.3 MAIN RENDER
  return (
    <View>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Lokasi Kelas</Text>
        <Text style={styles.subtitle}>
          Catat koordinat GPS kelas dan salin ke clipboard
        </Text>

        {/* BAGIAN 1: LOCATION (expo-location) */}
        <Pressable style={styles.button} onPress={catatLokasi}>
          <Text style={styles.buttonText}>Catat Lokasi Kelas</Text>
        </Pressable>

        {/* State awal null -> pakai conditional rendering agar aman dari error 'lokasi' is possibly 'null' */}
        {lokasi && (
          <View style={lokasiStyles.kotakHasil}>
            <Text style={lokasiStyles.label}>Latitude</Text>
            <Text style={lokasiStyles.nilai}>{lokasi.coords.latitude}</Text>
            <Text style={lokasiStyles.label}>Longitude</Text>
            <Text style={lokasiStyles.nilai}>{lokasi.coords.longitude}</Text>
            <Text style={lokasiStyles.label}>Accuracy</Text>
            <Text style={lokasiStyles.nilai}>{lokasi.coords.accuracy}</Text>

            {/* BAGIAN 2: CLIPBOARD - tombol Salin hanya tampil jika lokasi sudah ada */}
            <View style={lokasiStyles.jarakTombol}>
              <Pressable style={styles.button} onPress={salinKoordinat}>
                <Text style={styles.buttonText}>Salin Koordinat</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Pesan sukses setelah koordinat disalin */}
        {pesan !== "" && <Text style={lokasiStyles.pesan}>{pesan}</Text>}

        {/* BAGIAN 2: CLIPBOARD - tombol Tempel untuk membaca kembali isi clipboard */}
        <View style={lokasiStyles.jarakTombol}>
          <Pressable style={styles.button} onPress={tempelClipboard}>
            <Text style={styles.buttonText}>Tempel dari Clipboard</Text>
          </Pressable>
        </View>

        {/* Menampilkan teks hasil tempel dari clipboard jika sudah ada */}
        {hasilTempel !== "" && (
          <View style={lokasiStyles.kotakHasil}>
            <Text style={lokasiStyles.label}>Isi Clipboard</Text>
            <Text style={lokasiStyles.nilai}>{hasilTempel}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

// 1.3 STYLESHEET SECTION (internal style khusus DosenLokasi)
const lokasiStyles = StyleSheet.create({
  kotakHasil: {
    marginTop: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  label: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  nilai: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
  },
  jarakTombol: {
    marginTop: 10,
  },
  pesan: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.dosen,
    marginTop: 8,
  },
});
