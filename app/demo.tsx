// PANEL PENGUJIAN & MODE DEMO UAP — UMM Class
// Memusatkan tombol pengujian teknis Modul 3 (Simulasi Server Gagal / reject())
// dan Modul 6 (Tes Routing Notifikasi, Tes Fallback, serta panduan payload expo.dev/notifications).
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import * as Notifications from "expo-notifications";
import * as Clipboard from "expo-clipboard";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { colors, fontFamily, typography } from "../constants/styles";
import { getUsersLokal } from "../services/adminService";
import { getTugasLokal } from "../services/mahasiswaService";
import { getKelasLokal } from "../services/dosenService";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import {
  AppButton,
  GradientHeader,
  StatusBadge,
  SurfaceCard,
} from "../components/ui";

type TargetServiceLokal = "admin" | "mahasiswa" | "dosen";

const CONTOH_PAYLOAD = [
  {
    id: "p-admin",
    label: "Payload Admin",
    json: '{"screen":"/admin","pesan":"Uji push jarak jauh Admin"}',
  },
  {
    id: "p-dosen",
    label: "Payload Dosen",
    json: '{"screen":"/dosen","pesan":"Jadwal mengajar dimulai 10 menit lagi"}',
  },
  {
    id: "p-mhs",
    label: "Payload Mahasiswa",
    json: '{"screen":"/mahasiswa","pesan":"Pengingat pengumpulan tugas UAP"}',
  },
];

export default function DemoUapScreen() {
  const router = useRouter();
  const { role } = useAuth();

  // State Modul 3: Simulasi Server Gagal (Promise resolve / reject)
  const [targetService, setTargetService] =
    useState<TargetServiceLokal>("mahasiswa");
  const [loadingSimulasi, setLoadingSimulasi] = useState<boolean>(false);
  const [errorSimulasi, setErrorSimulasi] = useState<string>("");
  const [suksesSimulasi, setSuksesSimulasi] = useState<string>("");

  // State Modul 6: Uji Routing & Fallback Notifikasi (DosenNotifikasi)
  const [statusNotif, setStatusNotif] = useState<string>("");

  // Navigasi kembali memakai router.back() (syarat Modul 2)
  const handleKembali = () => {
    if (router.canGoBack()) {
      router.back();
    } else if (role === "admin") {
      router.replace("/(admin)/akun");
    } else if (role === "dosen") {
      router.replace("/(dosen)/akun");
    } else {
      router.replace("/(mahasiswa)/akun");
    }
  };

  // Menjalankan Promise lokal dengan gagal = true (demo reject) atau gagal = false (demo resolve)
  const jalankanPromiseLokal = (
    layanan: TargetServiceLokal,
    gagal: boolean
  ) => {
    setTargetService(layanan);
    setLoadingSimulasi(true);
    setErrorSimulasi("");
    setSuksesSimulasi("");

    if (layanan === "admin") {
      getUsersLokal(gagal)
        .then((res) => {
          setSuksesSimulasi(
            `Berhasil dimuat ulang (resolve): ${res.data.length} pengguna lokal diterima.`
          );
          setLoadingSimulasi(false);
        })
        .catch((pesan) => {
          setErrorSimulasi(
            `Simulasi Gagal (Admin): ${String(pesan)}. Tekan Coba Lagi untuk memulihkan data.`
          );
          setLoadingSimulasi(false);
        });
    } else if (layanan === "dosen") {
      getKelasLokal(gagal)
        .then((res) => {
          setSuksesSimulasi(
            `Berhasil dimuat ulang (resolve): ${res.data.length} ruang kelas diterima.`
          );
          setLoadingSimulasi(false);
        })
        .catch((pesan) => {
          setErrorSimulasi(
            `Simulasi Gagal (Dosen): ${String(pesan)}. Tekan Coba Lagi untuk memulihkan data.`
          );
          setLoadingSimulasi(false);
        });
    } else {
      getTugasLokal(gagal)
        .then((res) => {
          setSuksesSimulasi(
            `Berhasil dimuat ulang (resolve): ${res.data.length} daftar tugas diterima.`
          );
          setLoadingSimulasi(false);
        })
        .catch((pesan) => {
          setErrorSimulasi(
            `Simulasi Gagal (Mahasiswa): ${String(pesan)}. Tekan Coba Lagi untuk memulihkan data.`
          );
          setLoadingSimulasi(false);
        });
    }
  };

  const pastikanIzinNotif = async (): Promise<boolean> => {
    const izinSaatIni = await Notifications.getPermissionsAsync();
    let statusIzin = izinSaatIni.status;

    if (statusIzin !== "granted") {
      const hasilMinta = await Notifications.requestPermissionsAsync();
      statusIzin = hasilMinta.status;
    }

    if (statusIzin !== "granted") {
      Alert.alert(
        "Izin Ditolak",
        "Izin notifikasi diperlukan pada perangkat untuk menguji routing payload."
      );
      return false;
    }

    return true;
  };

  // Modul 6 (DosenNotifikasi): Tes Routing 5 detik menuju panel role yang sedang login
  const tesRouting = async () => {
    try {
      const boleh = await pastikanIzinNotif();
      if (!boleh) return;

      const roleAktif = role ?? "dosen";
      const targetScreen = "/" + roleAktif;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Jadwal Mengajar & Perkuliahan",
          body: "Jadwal mengajar dimulai 10 menit lagi",
          data: {
            screen: targetScreen,
            pesan: "Jadwal mengajar dimulai 10 menit lagi",
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
        },
      });

      setStatusNotif(
        `Tes Routing (${targetScreen}) dijadwalkan dalam 5 detik. Minimize aplikasi lalu ketuk notifikasi yang muncul.`
      );
    } catch (err: any) {
      Alert.alert(
        "Gagal Menjadwalkan",
        "Notifikasi tes routing tidak dapat dijadwalkan: " + err.message
      );
    }
  };

  // Modul 6 (DosenNotifikasi): Tes Fallback 5 detik dengan target role berbeda
  const tesFallback = async () => {
    try {
      const boleh = await pastikanIzinNotif();
      if (!boleh) return;

      // Pilih target screen milik role LAIN untuk membuktikan guard fallback bekerja
      const roleAsing = role === "admin" ? "/dosen" : "/admin";

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Tes Fallback Routing",
          body: `Payload target ${roleAsing} otomatis dialihkan ke panel role Anda`,
          data: {
            screen: roleAsing,
            pesan: `uji fallback dari target ${roleAsing}`,
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
        },
      });

      setStatusNotif(
        `Tes Fallback (target ${roleAsing}) dijadwalkan dalam 5 detik. Ketuk notifikasi untuk memverifikasi pengalihan aman.`
      );
    } catch (err: any) {
      Alert.alert(
        "Gagal Menjadwalkan",
        "Notifikasi tes fallback tidak dapat dijadwalkan: " + err.message
      );
    }
  };

  const salinPayload = async (json: string) => {
    await Clipboard.setStringAsync(json);
    Alert.alert("Payload Disalin", "JSON Data berhasil disalin ke clipboard.");
  };

  return (
    <ScrollView
      style={demoStyles.screen}
      contentContainerStyle={demoStyles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <GradientHeader
        variant="maroon"
        eyebrow="Mode Evaluasi Praktikum"
        title="Panel Pengujian & Demo"
        subtitle="Pusat demonstrasi Promise reject(), routing notifikasi, dan API"
        onBack={handleKembali}
      >
        <View style={demoStyles.roleHeaderBar}>
          <Text style={demoStyles.roleHeaderText}>Sesi aktif saat ini:</Text>
          {role ? (
            <StatusBadge role={role} />
          ) : (
            <StatusBadge label="Tamu" tone="neutral" />
          )}
        </View>
      </GradientHeader>

      <View style={demoStyles.content}>
        {/* KARTU 1: SIMULASI SERVER GAGAL (MODUL 3) */}
        <SurfaceCard style={demoStyles.cardGap}>
          <View style={demoStyles.headerRow}>
            <Text style={demoStyles.cardTitle}>1. Simulasi Server Gagal</Text>
            <StatusBadge label="Modul 3" tone="primary" />
          </View>
          <Text style={demoStyles.cardSubtitle}>
            Menguji cabang reject() pada custom Promise lokal (jeda 1,5 detik) beserta pemulihan resolve() melalui tombol Coba Lagi.
          </Text>

          <AppButton
            title="Simulasi Server Gagal (Mahasiswa)"
            variant="danger"
            icon="cloud-offline-outline"
            disabled={loadingSimulasi}
            onPress={() => jalankanPromiseLokal("mahasiswa", true)}
          />

          <View style={demoStyles.btnGap}>
            <AppButton
              title="Simulasi Server Gagal (Dosen)"
              variant="danger"
              icon="cloud-offline-outline"
              disabled={loadingSimulasi}
              onPress={() => jalankanPromiseLokal("dosen", true)}
            />
          </View>

          <View style={demoStyles.btnGap}>
            <AppButton
              title="Simulasi Server Gagal (Admin)"
              variant="danger"
              icon="cloud-offline-outline"
              disabled={loadingSimulasi}
              onPress={() => jalankanPromiseLokal("admin", true)}
            />
          </View>

          {loadingSimulasi ? (
            <View style={demoStyles.resultArea}>
              <Loading />
            </View>
          ) : errorSimulasi !== "" ? (
            <View style={demoStyles.resultArea}>
              <ErrorMessage
                pesan={errorSimulasi}
                onRetry={() => jalankanPromiseLokal(targetService, false)}
              />
            </View>
          ) : suksesSimulasi !== "" ? (
            <View style={demoStyles.successBox}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={colors.successText}
              />
              <Text style={demoStyles.successText}>{suksesSimulasi}</Text>
            </View>
          ) : null}
        </SurfaceCard>

        {/* KARTU 2: UJI ROUTING & FALLBACK NOTIFIKASI (MODUL 6 - DosenNotifikasi) */}
        <SurfaceCard style={demoStyles.cardGap}>
          <View style={demoStyles.headerRow}>
            <Text style={demoStyles.cardTitle}>
              2. Uji Routing & Fallback Notifikasi
            </Text>
            <StatusBadge label="Modul 6" tone="gold" />
          </View>
          <Text style={demoStyles.cardSubtitle}>
            Tekan salah satu tombol, lalu minimize atau tutup aplikasi, kemudian ketuk notifikasi yang muncul setelah 5 detik.
          </Text>

          {Platform.OS === "web" ? (
            <View style={demoStyles.infoBox}>
              <Ionicons
                name="phone-portrait-outline"
                size={20}
                color={colors.textSecondary}
              />
              <Text style={demoStyles.infoText}>
                Pengujian penjadwalan dan ketukan notifikasi hanya tersedia di perangkat HP fisik.
              </Text>
            </View>
          ) : (
            <View>
              <AppButton
                title="Tes Routing (5 detik)"
                variant="primary"
                icon="navigate-circle-outline"
                onPress={tesRouting}
              />

              <View style={demoStyles.btnGap}>
                <AppButton
                  title="Tes Fallback Lintas Role (5 detik)"
                  variant="secondary"
                  icon="shield-half-outline"
                  onPress={tesFallback}
                />
              </View>

              {statusNotif !== "" ? (
                <View style={demoStyles.statusBanner}>
                  <Text style={demoStyles.statusText}>{statusNotif}</Text>
                </View>
              ) : null}
            </View>
          )}
        </SurfaceCard>

        {/* KARTU 3: PANDUAN PAYLOAD EXPO.DEV/NOTIFICATIONS & SUMBER API */}
        <SurfaceCard style={demoStyles.cardGap}>
          <View style={demoStyles.headerRow}>
            <Text style={demoStyles.cardTitle}>
              3. Referensi Push & External API
            </Text>
            <StatusBadge label="Teknis" tone="neutral" />
          </View>
          <Text style={demoStyles.cardSubtitle}>
            Salin contoh JSON Data di bawah untuk pengujian push jarak jauh (FCM v1) melalui halaman expo.dev/notifications:
          </Text>

          {CONTOH_PAYLOAD.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => salinPayload(item.json)}
              accessibilityRole="button"
              accessibilityLabel={`Salin ${item.label}`}
              style={({ pressed }) => [
                demoStyles.payloadItem,
                pressed ? demoStyles.pressed : null,
              ]}
            >
              <View style={demoStyles.payloadCol}>
                <Text style={demoStyles.payloadLabel}>{item.label}</Text>
                <Text selectable style={demoStyles.payloadCode}>
                  {item.json}
                </Text>
              </View>
              <Ionicons name="copy-outline" size={18} color={colors.primary} />
            </Pressable>
          ))}

          <View style={demoStyles.apiMetaBox}>
            <Text style={demoStyles.apiMetaTitle}>Sumber: DummyJSON</Text>
            <Text style={demoStyles.apiMetaItem}>
              • Admin: GET https://dummyjson.com/users?limit=5
            </Text>
            <Text style={demoStyles.apiMetaItem}>
              • Mahasiswa: GET https://dummyjson.com/todos?limit=5
            </Text>
            <Text style={demoStyles.apiMetaItem}>
              • Dosen: GET https://dummyjson.com/posts?limit=5
            </Text>
          </View>
        </SurfaceCard>
      </View>
    </ScrollView>
  );
}

const demoStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  roleHeaderBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surfaceGlass,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  roleHeaderText: {
    ...typography.caption,
    fontFamily: fontFamily.medium,
    color: colors.textOnPrimary,
  },
  content: {
    padding: 16,
  },
  cardGap: {
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  cardTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    flex: 1,
  },
  cardSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: 14,
  },
  btnGap: {
    marginTop: 10,
  },
  resultArea: {
    marginTop: 14,
  },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 14,
    backgroundColor: colors.successBg,
    borderRadius: 12,
    padding: 12,
  },
  successText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.successText,
    flex: 1,
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.neutralBg,
    borderRadius: 12,
    padding: 12,
  },
  infoText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  statusBanner: {
    marginTop: 12,
    backgroundColor: colors.accentGoldLight,
    borderRadius: 12,
    padding: 12,
  },
  statusText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.accentGoldDark,
  },
  payloadItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  payloadCol: {
    flex: 1,
  },
  payloadLabel: {
    ...typography.label,
    color: colors.primary,
    marginBottom: 2,
  },
  payloadCode: {
    ...typography.caption,
    color: colors.textPrimary,
    fontVariant: ["tabular-nums"],
  },
  pressed: {
    opacity: 0.8,
  },
  apiMetaBox: {
    marginTop: 6,
    backgroundColor: colors.neutralBg,
    borderRadius: 12,
    padding: 12,
  },
  apiMetaTitle: {
    ...typography.label,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  apiMetaItem: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
