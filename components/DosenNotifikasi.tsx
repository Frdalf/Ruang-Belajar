// UJI ROUTING NOTIFIKASI DOSEN (Modul 6: Push Notification)
//
// TABLE OF CONTENTS
// 1.1 IMPORT SECTION
// 1.2 EXPORT DEFAULT FUNCTION
//     2.1 STATE
//     2.2 FUNCTIONS
//     2.3 CONDITIONAL RENDERING (web)
//     2.4 MAIN RENDER
// 1.3 STYLESHEET SECTION

// 1.1 IMPORT SECTION
import { useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import * as Notifications from "expo-notifications";
import { colors, styles } from "../constants/styles"; // external style

// 1.2 EXPORT DEFAULT FUNCTION
export default function DosenNotifikasi() {
  // 2.1 STATE
  // Menyimpan pesan status setelah tombol tes ditekan
  const [status, setStatus] = useState<string>("");

  // 2.2 FUNCTIONS
  // Memastikan izin notifikasi sudah diberikan sebelum menjadwalkan notifikasi lokal
  const pastikanIzin = async (): Promise<boolean> => {
    const izinSaatIni = await Notifications.getPermissionsAsync();
    let statusIzin = izinSaatIni.status;

    if (statusIzin !== "granted") {
      const hasilMinta = await Notifications.requestPermissionsAsync();
      statusIzin = hasilMinta.status;
    }

    if (statusIzin !== "granted") {
      Alert.alert("Izin Ditolak", "Izin notifikasi diperlukan untuk menguji routing.");
      return false;
    }

    return true;
  };

  // Menjadwalkan notifikasi lokal 5 detik dengan payload screen sesuai role dosen
  const tesRouting = async () => {
    try {
      const boleh = await pastikanIzin();
      if (!boleh) return;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Jadwal Mengajar",
          body: "Jadwal mengajar dimulai 10 menit lagi",
          data: {
            screen: "/dosen",
            pesan: "Jadwal mengajar dimulai 10 menit lagi",
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
        },
      });

      setStatus("Notifikasi Tes Routing dijadwalkan dalam 5 detik.");
    } catch (err: any) {
      Alert.alert("Gagal", "Tidak dapat menjadwalkan notifikasi: " + err.message);
    }
  };

  // Menjadwalkan notifikasi lokal 5 detik dengan screen="/admin" (bukan panel dosen)
  // untuk menguji fallback agar tetap diarahkan ke /dosen
  const tesFallback = async () => {
    try {
      const boleh = await pastikanIzin();
      if (!boleh) return;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Tes Fallback Routing",
          body: "Target /admin harus otomatis kembali ke /dosen",
          data: {
            screen: "/admin",
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
        },
      });

      setStatus("Notifikasi Tes Fallback dijadwalkan dalam 5 detik.");
    } catch (err: any) {
      Alert.alert("Gagal", "Tidak dapat menjadwalkan notifikasi: " + err.message);
    }
  };

  // 2.3 CONDITIONAL RENDERING
  // expo-notifications tidak mendukung web
  if (Platform.OS === "web") {
    return (
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Notifikasi & Routing Dosen</Text>
        <Text style={styles.subtitle}>Fitur ini hanya bisa dipakai di HP.</Text>
      </View>
    );
  }

  // 2.4 MAIN RENDER
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Notifikasi & Routing Dosen</Text>
      <Text style={styles.subtitle}>
        Petunjuk: tekan tombol di bawah, lalu minimize atau tutup aplikasi, kemudian ketuk notifikasi yang muncul.
      </Text>

      <Pressable style={styles.button} onPress={tesRouting}>
        <Text style={styles.buttonText}>Tes Routing (5 detik)</Text>
      </Pressable>

      <View style={notifStyles.jarakTombol}>
        <Pressable style={styles.button} onPress={tesFallback}>
          <Text style={styles.buttonText}>Tes Fallback</Text>
        </Pressable>
      </View>

      {status !== "" && <Text style={notifStyles.status}>{status}</Text>}
    </View>
  );
}

// 1.3 STYLESHEET SECTION (internal style khusus DosenNotifikasi)
const notifStyles = StyleSheet.create({
  jarakTombol: {
    marginTop: 10,
  },
  status: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.dosen,
    marginTop: 10,
  },
});
