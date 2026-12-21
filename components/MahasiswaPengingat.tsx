// PENGINGAT DEADLINE & BELAJAR MAHASISWA (Modul 6: Push Notification)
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

// Konstanta jadwal pengingat (tidak di-hardcode di tombol atau Alert)
const DETIK_DEADLINE = 10;
const JAM_BELAJAR = 19;
const MENIT_BELAJAR = 0;

// Memformat angka jam/menit menjadi 2 digit (contoh: 7 -> "07")
const formatDuaDigit = (angka: number): string => {
  return angka < 10 ? "0" + angka : String(angka);
};

// 1.2 EXPORT DEFAULT FUNCTION
export default function MahasiswaPengingat() {
  // 2.1 STATE
  // Menyimpan ID notifikasi terjadwal agar bisa dibatalkan jika tugas selesai
  const [pengingatId, setPengingatId] = useState<string | null>(null);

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
      Alert.alert("Izin Ditolak", "Izin notifikasi diperlukan untuk pengingat tugas.");
      return false;
    }

    return true;
  };

  // 1. Notifikasi langsung tampil (trigger: null)
  const kirimNotifikasiSekarang = async () => {
    try {
      const boleh = await pastikanIzin();
      if (!boleh) return;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Pengingat Kuliah",
          body: "Cek daftar tugas minggu ini dan pastikan tidak ada deadline terlewat.",
          data: { screen: "/mahasiswa" },
        },
        trigger: null,
      });
    } catch (err: any) {
      Alert.alert("Gagal", "Tidak dapat mengirim notifikasi: " + err.message);
    }
  };

  // 2. Pengingat deadline dengan TIME_INTERVAL memakai konstanta DETIK_DEADLINE
  const jadwalkanDeadline = async () => {
    try {
      const boleh = await pastikanIzin();
      if (!boleh) return;

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Deadline Tugas Mendekat",
          body: `Tugas Pemrograman Mobile harus segera dikumpulkan (${DETIK_DEADLINE} detik pengingat).`,
          data: { screen: "/mahasiswa" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: DETIK_DEADLINE,
        },
      });

      setPengingatId(id);
      Alert.alert(
        "Pengingat Aktif",
        `Pengingat deadline akan muncul dalam ${DETIK_DEADLINE} detik.`
      );
    } catch (err: any) {
      Alert.alert("Gagal", "Tidak dapat menjadwalkan pengingat: " + err.message);
    }
  };

  // 3. Batalkan pengingat deadline jika ada ID aktif
  const batalkanPengingat = async () => {
    if (pengingatId === null) {
      Alert.alert("Info", "Tidak ada pengingat aktif");
      return;
    }

    try {
      await Notifications.cancelScheduledNotificationAsync(pengingatId);
      setPengingatId(null);
      Alert.alert("Tugas Selesai", "Pengingat deadline berhasil dibatalkan.");
    } catch (err: any) {
      Alert.alert("Gagal", "Tidak dapat membatalkan pengingat: " + err.message);
    }
  };

  // 4. Pengingat belajar harian dengan DAILY (tanpa properti repeats)
  const jadwalkanBelajarHarian = async () => {
    try {
      const boleh = await pastikanIzin();
      if (!boleh) return;

      const jamTeks = `${formatDuaDigit(JAM_BELAJAR)}:${formatDuaDigit(MENIT_BELAJAR)}`;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Waktunya Belajar Mandiri",
          body: `Jadwal belajar harian pukul ${jamTeks}. Yuk review materi kuliah hari ini!`,
          data: { screen: "/mahasiswa" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: JAM_BELAJAR,
          minute: MENIT_BELAJAR,
        },
      });

      Alert.alert(
        "Jadwal Harian Aktif",
        `Pengingat belajar harian diatur untuk pukul ${jamTeks} setiap hari.`
      );
    } catch (err: any) {
      Alert.alert("Gagal", "Tidak dapat mengatur jadwal harian: " + err.message);
    }
  };

  // 2.3 CONDITIONAL RENDERING
  // expo-notifications tidak mendukung web
  if (Platform.OS === "web") {
    return (
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Pengingat Tugas & Belajar</Text>
        <Text style={styles.subtitle}>Fitur ini hanya bisa dipakai di HP.</Text>
      </View>
    );
  }

  const labelJamBelajar = `${formatDuaDigit(JAM_BELAJAR)}:${formatDuaDigit(MENIT_BELAJAR)}`;

  // 2.4 MAIN RENDER
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Pengingat Tugas & Belajar</Text>
      <Text style={styles.subtitle}>
        Atur notifikasi lokal untuk deadline tugas dan jadwal belajar harian.
      </Text>

      <Pressable style={styles.button} onPress={kirimNotifikasiSekarang}>
        <Text style={styles.buttonText}>Notifikasi Sekarang</Text>
      </Pressable>

      <View style={pengingatStyles.jarakTombol}>
        <Pressable style={styles.button} onPress={jadwalkanDeadline}>
          <Text style={styles.buttonText}>
            Ingatkan Deadline ({DETIK_DEADLINE} detik)
          </Text>
        </Pressable>
      </View>

      <View style={pengingatStyles.jarakTombol}>
        <Pressable style={styles.button} onPress={batalkanPengingat}>
          <Text style={styles.buttonText}>Tugas Selesai (Batalkan Pengingat)</Text>
        </Pressable>
      </View>

      <View style={pengingatStyles.jarakTombol}>
        <Pressable style={styles.button} onPress={jadwalkanBelajarHarian}>
          <Text style={styles.buttonText}>
            Pengingat Belajar Harian ({labelJamBelajar})
          </Text>
        </Pressable>
      </View>

      {pengingatId !== null && (
        <Text style={pengingatStyles.statusAktif}>
          Pengingat deadline aktif (ID: {pengingatId})
        </Text>
      )}
    </View>
  );
}

// 1.3 STYLESHEET SECTION (internal style khusus MahasiswaPengingat)
const pengingatStyles = StyleSheet.create({
  jarakTombol: {
    marginTop: 10,
  },
  statusAktif: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.mahasiswa,
    marginTop: 10,
  },
});
