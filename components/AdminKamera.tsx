// KAMERA & BATERAI ADMIN (Modul 5: Device Access)
//
// TABLE OF CONTENTS
// 1.1 IMPORT SECTION
// 1.2 EXPORT DEFAULT FUNCTION
//     2.1 STATE
//     2.2 FUNCTIONS (+ variabel JSX kartuBaterai)
//     2.3 CONDITIONAL RENDERING (izin kamera)
//     2.4 MAIN RENDER (kamera + info baterai)
// 1.3 STYLESHEET SECTION

// 1.1 IMPORT SECTION
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CameraView, CameraType, useCameraPermissions } from "expo-camera"; // library dari modul
import * as Battery from "expo-battery"; // library tambahan (di luar modul)
import { colors, styles } from "../constants/styles"; // external style

// 1.2 EXPORT DEFAULT FUNCTION
export default function AdminKamera() {
  // 2.1 STATE
  // useCameraPermissions mengembalikan [status izin, fungsi untuk meminta izin]
  const [permission, requestPermission] = useCameraPermissions();
  // Kamera yang dipakai: "back" (belakang) atau "front" (depan)
  const [facing, setFacing] = useState<CameraType>("back");
  // Level baterai: null = belum dicek, 0 sampai 1 = level, -1 = tidak tersedia
  const [level, setLevel] = useState<number | null>(null);

  // 2.2 FUNCTIONS
  // Ganti kamera depan/belakang (Codelab 3)
  const toggleCameraFacing = () => {
    setFacing((current) => (current === "back" ? "front" : "back"));
  };

  // getBatteryLevelAsync mengembalikan Promise<number>, jadi harus di-await
  // dan function-nya harus async
  const cekBaterai = async () => {
    const hasil = await Battery.getBatteryLevelAsync();
    setLevel(hasil);
  };

  // KARTU BATERAI disimpan di variabel JSX (dibuat SEBELUM early return),
  // supaya bisa dirender di ketiga return: loading, belum diizinkan, dan main render.
  // Jadi info baterai selalu tampil, tidak bergantung pada izin kamera.
  const kartuBaterai = (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Info Baterai</Text>
      <Pressable style={styles.button} onPress={cekBaterai}>
        <Text style={styles.buttonText}>Cek Baterai</Text>
      </Pressable>
      {/* Conditional rendering: hanya tampil setelah tombol ditekan */}
      {level !== null && (
        <Text style={kameraStyles.nilai}>
          {level === -1 ? "Tidak tersedia di perangkat ini" : Math.round(level * 100) + "%"}
        </Text>
      )}
    </View>
  );

  // 2.3 CONDITIONAL RENDERING
  // permission masih null: status izin sedang dimuat
  if (!permission) {
    return <View>{kartuBaterai}</View>;
  }

  // Izin belum diberikan: tampilkan tombol untuk meminta izin
  if (!permission.granted) {
    return (
      <View>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Kamera Admin</Text>
          <Text style={styles.subtitle}>Aplikasi membutuhkan akses kamera</Text>
          <Pressable style={styles.button} onPress={requestPermission}>
            <Text style={styles.buttonText}>Beri Izin Kamera</Text>
          </Pressable>
        </View>

        {kartuBaterai}
      </View>
    );
  }

  // 2.4 MAIN RENDER (hanya jalan jika izin kamera sudah diberikan)
  return (
    <View>
      {/* BAGIAN 1: KAMERA */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Kamera Admin</Text>
        {/* Di dalam ScrollView, kamera wajib diberi tinggi tetap agar tidak kosong */}
        <View style={kameraStyles.kotakKamera}>
          <CameraView style={kameraStyles.kamera} facing={facing} />
        </View>
        <Text style={styles.subtitle}>Kamera aktif: {facing}</Text>
        <Pressable style={styles.button} onPress={toggleCameraFacing}>
          <Text style={styles.buttonText}>Balik Kamera</Text>
        </Pressable>
      </View>

      {/* BAGIAN 2: INFO BATERAI */}
      {kartuBaterai}
    </View>
  );
}

// 1.3 STYLESHEET SECTION (internal style khusus AdminKamera)
const kameraStyles = StyleSheet.create({
  kotakKamera: {
    height: 300,
    marginBottom: 8,
  },
  kamera: {
    flex: 1,
  },
  nilai: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginTop: 8,
  },
});
