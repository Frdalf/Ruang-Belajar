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
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Kelas, Tugas } from "../../constants/types";
import { colors, fontFamily, typography } from "../../constants/styles";
import { getKelasLokal } from "../../services/dosenService";
import { useAuth } from "../../context/AuthContext";
import { useClassData } from "../../context/ClassDataContext";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import {
  AppButton,
  GradientHeader,
  StatusBadge,
  SurfaceCard,
} from "../../components/ui";

function hitungTotalMahasiswa(daftarKelas: Kelas[]): number {
  let total = 0;
  for (let i = 0; i < daftarKelas.length; i++) {
    total = total + daftarKelas[i].jumlahMahasiswa;
  }
  return total;
}

function hitungTugasPerKelas(daftarTugas: Tugas[], kelasId: string): number {
  let jumlah = 0;
  for (let i = 0; i < daftarTugas.length; i++) {
    if (daftarTugas[i].kelasId === kelasId) {
      jumlah = jumlah + 1;
    }
  }
  return jumlah;
}

export default function DosenKelasScreen() {
  const { nama } = useAuth();
  const { daftarKelas, daftarTugas } = useClassData();
  const router = useRouter();
  const { dariNotif, kelasDipilih } = useLocalSearchParams<{
    dariNotif?: string;
    kelasDipilih?: string;
  }>();

  const [tampilkanRingkasan, setTampilkanRingkasan] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  function muatKelas(gagal: boolean) {
    setLoading(true);
    setError("");
    getKelasLokal(gagal)
      .then(() => {
        setLoading(false);
      })
      .catch((pesan) => {
        const teks = String(pesan);
        setError(
          teks.toLowerCase().includes("down")
            ? "Layanan data kelas sedang tidak merespons. Silakan coba lagi."
            : teks
        );
        setLoading(false);
      });
  }

  useEffect(() => {
    muatKelas(false);
  }, []);

  useEffect(() => {
    console.log("Kelas dipilih berubah:", kelasDipilih);
  }, [kelasDipilih]);

  const totalMahasiswa = hitungTotalMahasiswa(daftarKelas);

  const handleSalinKode = async (kodeGabung: string, namaKelas: string) => {
    await Clipboard.setStringAsync(kodeGabung);
    if (Platform.OS !== "web") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    Alert.alert(
      "Kode Kelas Disalin",
      `Kode gabung ${kodeGabung} untuk kelas ${namaKelas} berhasil disalin. Bagikan kepada mahasiswa Anda.`
    );
  };

  const renderKelasCard = (kelas: Kelas) => {
    const dipilih = kelasDipilih === kelas.kode;
    const jumlahTugas = hitungTugasPerKelas(daftarTugas, kelas.id);
    const kodeGabung = kelas.kodeGabung ?? kelas.kode;

    return (
      <SurfaceCard
        key={kelas.id}
        variant={dipilih ? "tintedPrimary" : "default"}
        onPress={() => router.push(`/kelas/${kelas.id}`)}
        accessibilityLabel={`Buka ruang kelas ${kelas.kode} ${kelas.nama}`}
        style={dosenStyles.cardGap}
      >
        <View style={dosenStyles.cardHeaderRow}>
          <StatusBadge label={kelas.kode} tone={dipilih ? "primary" : "gold"} />
          <StatusBadge
            label={`${kelas.jumlahMahasiswa} Mahasiswa`}
            tone="success"
            icon="people-outline"
          />
        </View>

        <Text style={dosenStyles.namaKelas}>{kelas.nama}</Text>

        {/* Kode Gabung Kelas + Tombol Salin */}
        <View style={dosenStyles.joinCodeBar}>
          <View style={dosenStyles.joinCodeLeft}>
            <Ionicons name="key-outline" size={15} color={colors.primary} />
            <Text style={dosenStyles.joinCodeLabel}>Kode Gabung: </Text>
            <Text selectable style={dosenStyles.joinCodeValue}>
              {kodeGabung}
            </Text>
          </View>
          <Pressable
            onPress={() => handleSalinKode(kodeGabung, kelas.nama)}
            accessibilityRole="button"
            accessibilityLabel={`Salin kode gabung ${kodeGabung}`}
            hitSlop={6}
            style={({ pressed }) => [
              dosenStyles.copyCodeBtn,
              pressed ? { opacity: 0.75 } : null,
            ]}
          >
            <Ionicons name="copy-outline" size={13} color={colors.primary} />
            <Text style={dosenStyles.copyCodeText}>Salin Kode</Text>
          </Pressable>
        </View>

        <View style={dosenStyles.cardFooterRow}>
          <View style={dosenStyles.metaRow}>
            <Ionicons
              name="clipboard-outline"
              size={15}
              color={colors.textSecondary}
            />
            <Text style={dosenStyles.metaText}>
              {jumlahTugas} Tugas Kelas
            </Text>
          </View>

          <Pressable
            onPress={() => router.setParams({ kelasDipilih: kelas.kode })}
            accessibilityRole="button"
            accessibilityLabel={`Tandai kelas aktif ${kelas.kode}`}
            hitSlop={6}
            style={dosenStyles.pinChip}
          >
            <Ionicons
              name={dipilih ? "bookmark" : "bookmark-outline"}
              size={14}
              color={colors.primary}
            />
            <Text style={dosenStyles.pinChipText}>
              {dipilih ? "Ditandai" : "Tandai"}
            </Text>
          </Pressable>
        </View>
      </SurfaceCard>
    );
  };

  return (
    <ScrollView
      style={dosenStyles.screen}
      contentContainerStyle={dosenStyles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <GradientHeader
        variant="maroon"
        eyebrow="Portal Dosen Pengampu"
        title={`Halo, ${nama}`}
        subtitle="Pilih ruang kelas untuk mengelola forum, tugas, dan penilaian"
      />

      <View style={dosenStyles.content}>
        {dariNotif ? (
          <SurfaceCard variant="tintedGold" style={dosenStyles.notifCard}>
            <View style={dosenStyles.notifRow}>
              <View style={dosenStyles.notifIconWrap}>
                <Ionicons
                  name="notifications"
                  size={20}
                  color={colors.accentGoldDark}
                />
              </View>
              <View style={dosenStyles.notifTextCol}>
                <Text style={dosenStyles.notifTitle}>Notifikasi Diterima</Text>
                <Text style={dosenStyles.notifSubtitle}>
                  Dibuka dari notifikasi: {dariNotif}
                </Text>
              </View>
            </View>
          </SurfaceCard>
        ) : null}

        {loading ? (
          <Loading />
        ) : error !== "" ? (
          <ErrorMessage pesan={error} onRetry={() => muatKelas(false)} />
        ) : (
          <View>
            {tampilkanRingkasan ? (
              <LinearGradient
                colors={colors.goldGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={dosenStyles.goldHeroCard}
              >
                <View style={dosenStyles.goldTopRow}>
                  <View style={dosenStyles.goldIconBadge}>
                    <Ionicons
                      name="school"
                      size={22}
                      color={colors.textOnPrimary}
                    />
                  </View>
                  <Pressable
                    onPress={() => setTampilkanRingkasan(false)}
                    accessibilityRole="button"
                    accessibilityLabel="Sembunyikan ringkasan"
                    style={dosenStyles.goldTogglePill}
                  >
                    <Text style={dosenStyles.goldToggleText}>Sembunyikan</Text>
                  </Pressable>
                </View>

                <Text style={dosenStyles.goldLabel}>
                  Total Mahasiswa Diajar
                </Text>
                <Text style={dosenStyles.goldBigNumber}>{totalMahasiswa}</Text>

                <View style={dosenStyles.goldFooterRow}>
                  <Text style={dosenStyles.goldFooterText}>
                    {daftarKelas.length} Kelas Aktif
                  </Text>
                  <Text style={dosenStyles.goldFooterText}>
                    Kelas dipilih: {kelasDipilih ? kelasDipilih : "-"}
                  </Text>
                </View>
              </LinearGradient>
            ) : (
              <View style={dosenStyles.cardGap}>
                <AppButton
                  title="Tampilkan Ringkasan Mahasiswa"
                  variant="secondary"
                  icon="bar-chart-outline"
                  onPress={() => setTampilkanRingkasan(true)}
                />
              </View>
            )}

            <View style={dosenStyles.listHeaderRow}>
              <Text style={dosenStyles.sectionHeading}>
                Daftar Kelas Diampu
              </Text>
              {kelasDipilih ? (
                <StatusBadge
                  label={`Aktif: ${kelasDipilih}`}
                  tone="primary"
                />
              ) : null}
            </View>

            {daftarKelas.map((kelas) => renderKelasCard(kelas))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const dosenStyles = StyleSheet.create({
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
  notifCard: {
    marginBottom: 14,
  },
  notifRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  notifIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(200, 162, 54, 0.22)",
    justifyContent: "center",
    alignItems: "center",
  },
  notifTextCol: {
    flex: 1,
  },
  notifTitle: {
    ...typography.label,
    color: colors.accentGoldDark,
  },
  notifSubtitle: {
    ...typography.body,
    color: colors.textPrimary,
    marginTop: 2,
  },
  goldHeroCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 18,
  },
  goldTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  goldIconBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.24)",
    justifyContent: "center",
    alignItems: "center",
  },
  goldTogglePill: {
    backgroundColor: "rgba(255, 255, 255, 0.24)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  goldToggleText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.textOnPrimary,
  },
  goldLabel: {
    ...typography.bodyMedium,
    color: "rgba(255, 255, 255, 0.92)",
  },
  goldBigNumber: {
    fontFamily: fontFamily.bold,
    fontSize: 34,
    lineHeight: 42,
    color: colors.textOnPrimary,
    fontVariant: ["tabular-nums"],
    marginTop: 2,
  },
  goldFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.28)",
  },
  goldFooterText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.textOnPrimary,
    fontVariant: ["tabular-nums"],
  },
  listHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionHeading: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  cardGap: {
    marginBottom: 12,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  namaKelas: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  joinCodeBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 10,
    gap: 8,
  },
  joinCodeLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  joinCodeLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 5,
  },
  joinCodeValue: {
    ...typography.label,
    fontFamily: fontFamily.bold,
    color: colors.primary,
    fontVariant: ["tabular-nums"],
  },
  copyCodeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.surface,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  copyCodeText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  cardFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  pinChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pinChipText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
  },
});
