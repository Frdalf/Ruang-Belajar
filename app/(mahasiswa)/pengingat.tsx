import React, { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import { Ionicons } from "@expo/vector-icons";
import { colors, fontFamily, typography } from "../../constants/styles";
import {
  AppButton,
  GradientHeader,
  StatusBadge,
  SurfaceCard,
} from "../../components/ui";

const DETIK_DEADLINE = 10;
const KEY_JADWAL_HARIAN = "umm_class_pengingat_harian_v1";

interface JadwalHarianTersimpan {
  hour: number;
  minute: number;
  dailyNotificationId: string | null;
}

const formatDuaDigit = (angka: number): string => {
  return angka < 10 ? "0" + angka : String(angka);
};

async function bacaJadwalHarian(): Promise<JadwalHarianTersimpan | null> {
  try {
    let raw: string | null = null;
    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        raw = window.localStorage.getItem(KEY_JADWAL_HARIAN);
      }
    } else {
      raw = await SecureStore.getItemAsync(KEY_JADWAL_HARIAN);
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      typeof parsed.hour === "number" &&
      typeof parsed.minute === "number"
    ) {
      return {
        hour: parsed.hour,
        minute: parsed.minute,
        dailyNotificationId:
          typeof parsed.dailyNotificationId === "string"
            ? parsed.dailyNotificationId
            : null,
      };
    }
    return null;
  } catch {
    return null;
  }
}

async function simpanJadwalHarian(data: JadwalHarianTersimpan): Promise<void> {
  try {
    const serialized = JSON.stringify(data);
    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(KEY_JADWAL_HARIAN, serialized);
      }
      return;
    }
    await SecureStore.setItemAsync(KEY_JADWAL_HARIAN, serialized);
  } catch (err) {
    console.warn("Gagal menyimpan jadwal pengingat harian:", err);
  }
}

export default function MahasiswaPengingatScreen() {
  // Pengingat deadline (TIME_INTERVAL)
  const [pengingatId, setPengingatId] = useState<string | null>(null);

  // Pengingat belajar harian (DAILY) yang bisa diatur mahasiswa (00-23 & 00-59)
  const [jamBelajar, setJamBelajar] = useState<number>(19);
  const [menitBelajar, setMenitBelajar] = useState<number>(0);
  const [dailyNotificationId, setDailyNotificationId] = useState<string | null>(
    null
  );

  // Rehidrasi waktu & ID pengingat harian tersimpan
  useEffect(() => {
    const muat = async () => {
      const tersimpan = await bacaJadwalHarian();
      if (tersimpan) {
        setJamBelajar(tersimpan.hour);
        setMenitBelajar(tersimpan.minute);
        setDailyNotificationId(tersimpan.dailyNotificationId);
      }
    };
    muat();
  }, []);

  const labelJamBelajar = `${formatDuaDigit(jamBelajar)}:${formatDuaDigit(menitBelajar)}`;

  const ubahJam = (delta: number) => {
    setJamBelajar((prev) => (prev + delta + 24) % 24);
  };

  const ubahMenit = (delta: number) => {
    setMenitBelajar((prev) => (prev + delta + 60) % 60);
  };

  const pastikanIzin = async (): Promise<boolean> => {
    const izinSaatIni = await Notifications.getPermissionsAsync();
    let statusIzin = izinSaatIni.status;

    if (statusIzin !== "granted") {
      const hasilMinta = await Notifications.requestPermissionsAsync();
      statusIzin = hasilMinta.status;
    }

    if (statusIzin !== "granted") {
      Alert.alert(
        "Izin Diperlukan",
        "Aktifkan izin notifikasi di pengaturan perangkat agar pengingat kuliah dapat muncul."
      );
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
          body: "Periksa daftar tugas minggu ini dan pastikan tidak ada tenggat terlewat.",
          data: { screen: "/(mahasiswa)" },
        },
        trigger: null,
      });
    } catch {
      Alert.alert(
        "Gagal Mengirim",
        "Notifikasi tidak dapat ditampilkan saat ini. Silakan coba kembali."
      );
    }
  };

  // 2. Pengingat deadline dengan TIME_INTERVAL memakai DETIK_DEADLINE
  const jadwalkanDeadline = async () => {
    try {
      const boleh = await pastikanIzin();
      if (!boleh) return;

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Tenggat Tugas Mendekat",
          body: `Tugas Pemrograman Mobile perlu segera dikumpulkan (${DETIK_DEADLINE} detik pengingat).`,
          data: { screen: "/(mahasiswa)" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: DETIK_DEADLINE,
        },
      });

      setPengingatId(id);
      Alert.alert(
        "Pengingat Aktif",
        `Pengingat tenggat tugas dijadwalkan muncul dalam ${DETIK_DEADLINE} detik.`
      );
    } catch {
      Alert.alert(
        "Gagal Menjadwalkan",
        "Pengingat tenggat tidak dapat diatur saat ini. Silakan coba kembali."
      );
    }
  };

  // 3. Batalkan pengingat deadline terjadwal
  const batalkanPengingat = async () => {
    if (pengingatId === null) {
      Alert.alert(
        "Informasi",
        "Tidak ada pengingat tenggat aktif untuk dibatalkan."
      );
      return;
    }

    try {
      await Notifications.cancelScheduledNotificationAsync(pengingatId);
      setPengingatId(null);
      Alert.alert("Tugas Selesai", "Pengingat tenggat tugas berhasil dibatalkan.");
    } catch {
      Alert.alert(
        "Gagal Membatalkan",
        "Pengingat tidak dapat dibatalkan saat ini. Silakan coba kembali."
      );
    }
  };

  // 4. Aktifkan / Perbarui Pengingat Belajar Harian (DAILY) sesuai jam & menit pilihan
  const aktifkanAtauPerbaruiHarian = async () => {
    try {
      const boleh = await pastikanIzin();
      if (!boleh) return;

      // Batalkan jadwal harian lama terlebih dahulu jika sudah ada
      if (dailyNotificationId !== null) {
        try {
          await Notifications.cancelScheduledNotificationAsync(
            dailyNotificationId
          );
        } catch {}
      }

      const idBaru = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Waktunya Belajar Mandiri",
          body: `Jadwal belajar harian pukul ${labelJamBelajar}. Mari ulas materi kuliah hari ini!`,
          data: { screen: "/(mahasiswa)" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: jamBelajar,
          minute: menitBelajar,
        },
      });

      setDailyNotificationId(idBaru);
      await simpanJadwalHarian({
        hour: jamBelajar,
        minute: menitBelajar,
        dailyNotificationId: idBaru,
      });

      Alert.alert(
        "Jadwal Harian Disimpan",
        `Pengingat belajar mandiri aktif setiap hari pukul ${labelJamBelajar}.`
      );
    } catch {
      Alert.alert(
        "Gagal Menjadwalkan",
        "Jadwal belajar harian belum dapat diatur. Silakan coba kembali."
      );
    }
  };

  // 5. Nonaktifkan / Batalkan Pengingat Belajar Harian
  const nonaktifkanHarian = async () => {
    if (dailyNotificationId === null) {
      Alert.alert("Informasi", "Pengingat belajar harian belum diaktifkan.");
      return;
    }

    try {
      await Notifications.cancelScheduledNotificationAsync(dailyNotificationId);
      setDailyNotificationId(null);
      await simpanJadwalHarian({
        hour: jamBelajar,
        minute: menitBelajar,
        dailyNotificationId: null,
      });
      Alert.alert(
        "Jadwal Dinonaktifkan",
        "Pengingat belajar harian berhasil dibatalkan."
      );
    } catch {
      Alert.alert(
        "Gagal Membatalkan",
        "Pengingat belajar harian tidak dapat dibatalkan saat ini."
      );
    }
  };

  if (Platform.OS === "web") {
    return (
      <View style={pengingatStyles.screen}>
        <GradientHeader
          variant="maroon"
          title="Pengingat Kuliah"
          subtitle="Pengingat lokal tenggat tugas dan jadwal belajar harian"
        />
        <View style={pengingatStyles.content}>
          <SurfaceCard style={pengingatStyles.emptyCard}>
            <Ionicons
              name="phone-portrait-outline"
              size={40}
              color={colors.primary}
            />
            <Text style={pengingatStyles.emptyTitle}>
              Tersedia di Perangkat HP
            </Text>
            <Text style={pengingatStyles.emptyBody}>
              Fitur notifikasi pengingat lokal hanya tersedia saat aplikasi dibuka di perangkat Android atau iOS.
            </Text>
          </SurfaceCard>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={pengingatStyles.screen}
      contentContainerStyle={pengingatStyles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <GradientHeader
        variant="maroon"
        title="Pengingat Kuliah"
        subtitle="Atur pengingat tenggat tugas dan jadwal belajar mandiri"
      />

      <View style={pengingatStyles.content}>
        {/* Status / Empty State Pengingat Tenggat */}
        <SurfaceCard
          variant={pengingatId !== null ? "tintedGold" : "default"}
          style={pengingatStyles.cardGap}
        >
          <View style={pengingatStyles.statusHeader}>
            <Text style={pengingatStyles.cardTitle}>Status Pengingat</Text>
            <StatusBadge
              label={pengingatId !== null ? "Terjadwal" : "Belum Ada"}
              tone={pengingatId !== null ? "success" : "neutral"}
            />
          </View>

          {pengingatId !== null ? (
            <Text style={pengingatStyles.statusBody}>
              Pengingat tenggat tugas sedang aktif (ID: {pengingatId}). Tekan tombol batalkan di bawah bila tugas sudah selesai.
            </Text>
          ) : (
            <Text style={pengingatStyles.statusBody}>
              Belum ada pengingat tenggat tugas yang dijadwalkan saat ini.
            </Text>
          )}
        </SurfaceCard>

        {/* Kartu Pengingat Tenggat Tugas */}
        <SurfaceCard style={pengingatStyles.cardGap}>
          <Text style={pengingatStyles.cardTitle}>Pengingat Tenggat Tugas</Text>
          <Text style={pengingatStyles.cardSubtitle}>
            Jadwalkan pengingat hitung mundur atau batalkan ketika tugas selesai dikerjakan.
          </Text>

          <AppButton
            title={`Ingatkan Tenggat (${DETIK_DEADLINE} detik)`}
            variant="primary"
            icon="alarm-outline"
            onPress={jadwalkanDeadline}
          />

          <View style={pengingatStyles.buttonGap}>
            <AppButton
              title="Notifikasi Sekarang"
              variant="secondary"
              icon="notifications-outline"
              onPress={kirimNotifikasiSekarang}
            />
          </View>

          <View style={pengingatStyles.buttonGap}>
            <AppButton
              title="Tugas Selesai (Batalkan Pengingat)"
              variant="danger"
              icon="close-circle-outline"
              onPress={batalkanPengingat}
            />
          </View>
        </SurfaceCard>

        {/* Kartu Jadwal Belajar Harian (Waktu Bebas Diatur Mahasiswa) */}
        <SurfaceCard style={pengingatStyles.cardGap}>
          <View style={pengingatStyles.statusHeader}>
            <Text style={pengingatStyles.cardTitle}>Jadwal Belajar Harian</Text>
            <StatusBadge
              label={
                dailyNotificationId !== null
                  ? `Aktif ${labelJamBelajar}`
                  : "Nonaktif"
              }
              tone={dailyNotificationId !== null ? "gold" : "neutral"}
            />
          </View>
          <Text style={pengingatStyles.cardSubtitle}>
            Pilih jam (00–23) dan menit (00–59) pengingat belajar rutin Anda setiap hari.
          </Text>

          {/* Pemilih Waktu Stepper + / - Lintas Platform */}
          <View style={pengingatStyles.timePickerBox}>
            {/* Kolom Jam */}
            <View style={pengingatStyles.timeUnitCol}>
              <Text style={pengingatStyles.timeUnitLabel}>Jam</Text>
              <View style={pengingatStyles.stepperRow}>
                <Pressable
                  onPress={() => ubahJam(-1)}
                  accessibilityRole="button"
                  accessibilityLabel="Kurangi jam"
                  style={({ pressed }) => [
                    pengingatStyles.stepBtn,
                    pressed ? pengingatStyles.pressed : null,
                  ]}
                >
                  <Ionicons name="remove" size={20} color={colors.primary} />
                </Pressable>

                <Text style={pengingatStyles.timeDigits}>
                  {formatDuaDigit(jamBelajar)}
                </Text>

                <Pressable
                  onPress={() => ubahJam(1)}
                  accessibilityRole="button"
                  accessibilityLabel="Tambah jam"
                  style={({ pressed }) => [
                    pengingatStyles.stepBtn,
                    pressed ? pengingatStyles.pressed : null,
                  ]}
                >
                  <Ionicons name="add" size={20} color={colors.primary} />
                </Pressable>
              </View>
            </View>

            <Text style={pengingatStyles.timeColon}>:</Text>

            {/* Kolom Menit */}
            <View style={pengingatStyles.timeUnitCol}>
              <Text style={pengingatStyles.timeUnitLabel}>Menit</Text>
              <View style={pengingatStyles.stepperRow}>
                <Pressable
                  onPress={() => ubahMenit(-1)}
                  accessibilityRole="button"
                  accessibilityLabel="Kurangi menit"
                  style={({ pressed }) => [
                    pengingatStyles.stepBtn,
                    pressed ? pengingatStyles.pressed : null,
                  ]}
                >
                  <Ionicons name="remove" size={20} color={colors.primary} />
                </Pressable>

                <Text style={pengingatStyles.timeDigits}>
                  {formatDuaDigit(menitBelajar)}
                </Text>

                <Pressable
                  onPress={() => ubahMenit(1)}
                  accessibilityRole="button"
                  accessibilityLabel="Tambah menit"
                  style={({ pressed }) => [
                    pengingatStyles.stepBtn,
                    pressed ? pengingatStyles.pressed : null,
                  ]}
                >
                  <Ionicons name="add" size={20} color={colors.primary} />
                </Pressable>
              </View>
            </View>
          </View>

          <AppButton
            title={
              dailyNotificationId !== null
                ? `Perbarui Pengingat (${labelJamBelajar})`
                : `Aktifkan Pengingat (${labelJamBelajar})`
            }
            variant="primary"
            icon="calendar-outline"
            onPress={aktifkanAtauPerbaruiHarian}
          />

          <View style={pengingatStyles.buttonGap}>
            <AppButton
              title="Nonaktifkan / Batalkan Pengingat Harian"
              variant={dailyNotificationId !== null ? "danger" : "secondary"}
              icon="notifications-off-outline"
              onPress={nonaktifkanHarian}
            />
          </View>
        </SurfaceCard>
      </View>
    </ScrollView>
  );
}

const pengingatStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  content: {
    padding: 16,
  },
  cardGap: {
    marginBottom: 14,
  },
  statusHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  cardTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  cardSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 14,
  },
  statusBody: {
    ...typography.body,
    color: colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  timePickerBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    paddingHorizontal: 10,
    marginBottom: 16,
    gap: 8,
  },
  timeUnitCol: {
    flex: 1,
    alignItems: "center",
  },
  timeUnitLabel: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  pressed: {
    opacity: 0.75,
  },
  timeDigits: {
    fontFamily: fontFamily.bold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.textPrimary,
    minWidth: 42,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  timeColon: {
    fontFamily: fontFamily.bold,
    fontSize: 26,
    color: colors.primary,
    marginTop: 18,
  },
  buttonGap: {
    marginTop: 10,
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: 28,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginTop: 12,
  },
  emptyBody: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 6,
  },
});
