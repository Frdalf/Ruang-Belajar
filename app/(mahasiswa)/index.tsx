import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { Kelas } from "../../constants/types";
import { colors, fontFamily, typography } from "../../constants/styles";
import { useAuth } from "../../context/AuthContext";
import { useClassData } from "../../context/ClassDataContext";
import {
  AppButton,
  GradientHeader,
  StatusBadge,
  SurfaceCard,
} from "../../components/ui";

export default function MahasiswaKelasScreen() {
  const { user, nama } = useAuth();
  const { ambilKelasMahasiswa, gabungKelasDenganKode } = useClassData();
  const router = useRouter();
  const { dariNotif } = useLocalSearchParams<{ dariNotif?: string }>();

  const [jumlahDibuka, setJumlahDibuka] = useState<number>(0);

  // State Modal Gabung Kelas dengan Kode
  const [bukaModalGabung, setBukaModalGabung] = useState<boolean>(false);
  const [kodeInput, setKodeInput] = useState<string>("");
  const [pesanErrorGabung, setPesanErrorGabung] = useState<string>("");
  const [memprosesGabung, setMemprosesGabung] = useState<boolean>(false);

  const daftarKelasSaya = ambilKelasMahasiswa(user?.email);

  useEffect(() => {
    console.log("Tab Kelas Mahasiswa dibuka");
  }, []);

  useEffect(() => {
    console.log("Jumlah kelas dibuka:", jumlahDibuka);
  }, [jumlahDibuka]);

  const bukaModal = () => {
    setKodeInput("");
    setPesanErrorGabung("");
    setBukaModalGabung(true);
  };

  const handleGabungDenganKode = async () => {
    const emailSaya = user?.email ?? "mahasiswa@student.umm.ac.id";
    setMemprosesGabung(true);
    setPesanErrorGabung("");

    try {
      const hasil = await gabungKelasDenganKode(kodeInput, {
        email: emailSaya,
        nama: nama || "Mahasiswa",
        nim: user?.user_metadata?.nim,
      });

      if (!hasil.ok) {
        setPesanErrorGabung(hasil.pesan);
        if (Platform.OS !== "web") {
          await Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Error
          );
        }
        return;
      }

      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      }
      setBukaModalGabung(false);
      setKodeInput("");
      Alert.alert("Berhasil Bergabung", hasil.pesan);
    } finally {
      setMemprosesGabung(false);
    }
  };

  const renderKelasCard = (kelas: Kelas) => {
    const sampulUrl = kelas.sampul
      ? kelas.sampul
      : "https://picsum.photos/400/200";

    return (
      <SurfaceCard
        key={kelas.id}
        padding={0}
        radius={18}
        onPress={() => {
          setJumlahDibuka((prev) => prev + 1);
          router.push(`/kelas/${kelas.id}`);
        }}
        accessibilityLabel={`Buka detail kelas ${kelas.nama}`}
        style={kelasStyles.cardOuter}
      >
        <Image source={{ uri: sampulUrl }} style={kelasStyles.coverImage} />

        <View style={kelasStyles.cardBody}>
          <View style={kelasStyles.badgeRow}>
            <StatusBadge label={kelas.kode} tone="gold" />
            <View style={kelasStyles.pesertaInline}>
              <Ionicons
                name="people-outline"
                size={14}
                color={colors.textSecondary}
              />
              <Text style={kelasStyles.pesertaText}>
                {kelas.jumlahMahasiswa} Mahasiswa
              </Text>
            </View>
          </View>

          <Text style={kelasStyles.namaKelas}>{kelas.nama}</Text>

          <View style={kelasStyles.dosenRow}>
            <Ionicons
              name="person-circle-outline"
              size={16}
              color={colors.primary}
            />
            <Text style={kelasStyles.namaDosen}>{kelas.dosen}</Text>
          </View>
        </View>
      </SurfaceCard>
    );
  };

  return (
    <View style={kelasStyles.screen}>
      <ScrollView
        contentContainerStyle={kelasStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <GradientHeader
          variant="hero"
          eyebrow="Ruang Belajar Mahasiswa"
          title={`Halo, ${nama}`}
          subtitle="Pilih kelas untuk melihat materi dan aktivitas perkuliahan"
          rightAction={
            <Pressable
              onPress={bukaModal}
              accessibilityRole="button"
              accessibilityLabel="Gabung Kelas Baru"
              style={({ pressed }) => [
                kelasStyles.addButton,
                pressed ? kelasStyles.pressed : null,
              ]}
            >
              <Ionicons name="add" size={24} color={colors.textOnPrimary} />
            </Pressable>
          }
        >
          <View style={kelasStyles.heroStatsRow}>
            <View style={kelasStyles.heroStatItem}>
              <Ionicons
                name="library-outline"
                size={16}
                color={colors.accentGoldLight}
              />
              <Text style={kelasStyles.heroStatText}>
                {daftarKelasSaya.length} Kelas Diikuti
              </Text>
            </View>
            <View style={kelasStyles.heroDivider} />
            <View style={kelasStyles.heroStatItem}>
              <Ionicons
                name="eye-outline"
                size={16}
                color={colors.accentGoldLight}
              />
              <Text style={kelasStyles.heroStatText}>
                Dibuka {jumlahDibuka} kali
              </Text>
            </View>
          </View>
        </GradientHeader>

        <View style={kelasStyles.content}>
          {dariNotif ? (
            <SurfaceCard variant="tintedGold" style={kelasStyles.notifBanner}>
              <View style={kelasStyles.notifRow}>
                <Ionicons
                  name="notifications"
                  size={20}
                  color={colors.accentGoldDark}
                />
                <View style={kelasStyles.notifTextCol}>
                  <Text style={kelasStyles.notifTitle}>Notifikasi Diterima</Text>
                  <Text style={kelasStyles.notifBody}>{dariNotif}</Text>
                </View>
              </View>
            </SurfaceCard>
          ) : null}

          <View style={kelasStyles.sectionHeaderRow}>
            <Text style={kelasStyles.sectionHeading}>Daftar Kelas Aktif</Text>
            <Pressable
              onPress={bukaModal}
              accessibilityRole="button"
              accessibilityLabel="Gabung Kelas"
            >
              <Text style={kelasStyles.joinLink}>+ Gabung Kelas</Text>
            </Pressable>
          </View>

          {daftarKelasSaya.map((kelas) => renderKelasCard(kelas))}
        </View>
      </ScrollView>

      {/* Modal Gabung Kelas dengan Kode */}
      <Modal
        visible={bukaModalGabung}
        transparent
        animationType="fade"
        onRequestClose={() => setBukaModalGabung(false)}
      >
        <KeyboardAvoidingView
          style={kelasStyles.modalBackdrop}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={kelasStyles.modalCard}>
            <View style={kelasStyles.modalHeader}>
              <Text style={kelasStyles.modalTitle}>Gabung Kelas Baru</Text>
              <Pressable
                onPress={() => setBukaModalGabung(false)}
                disabled={memprosesGabung}
                hitSlop={8}
              >
                <Ionicons
                  name="close"
                  size={22}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>
            <Text style={kelasStyles.modalSubtitle}>
              Masukkan 6 karakter kode gabung yang dibagikan oleh dosen pengampu Anda.
            </Text>

            <TextInput
              style={kelasStyles.kodeInput}
              placeholder="Contoh: WEB24A"
              placeholderTextColor={colors.textSecondary}
              value={kodeInput}
              onChangeText={(teks) => {
                setKodeInput(teks.toUpperCase());
                setPesanErrorGabung("");
              }}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={8}
              editable={!memprosesGabung}
            />

            {pesanErrorGabung !== "" ? (
              <Text style={kelasStyles.errorInline}>{pesanErrorGabung}</Text>
            ) : null}

            <View style={kelasStyles.modalActions}>
              <View style={kelasStyles.halfBtn}>
                <AppButton
                  title="Batal"
                  variant="secondary"
                  disabled={memprosesGabung}
                  onPress={() => setBukaModalGabung(false)}
                />
              </View>
              <View style={kelasStyles.halfBtn}>
                <AppButton
                  title={memprosesGabung ? "Memproses..." : "Gabung"}
                  variant="primary"
                  icon="enter-outline"
                  loading={memprosesGabung}
                  onPress={handleGabungDenganKode}
                />
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const kelasStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.surfaceGlass,
    justifyContent: "center",
    alignItems: "center",
  },
  pressed: {
    opacity: 0.8,
  },
  heroStatsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceGlass,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 12,
  },
  heroStatItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  heroDivider: {
    width: 1,
    height: 16,
    backgroundColor: "rgba(255, 255, 255, 0.35)",
  },
  heroStatText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.textOnPrimary,
    fontVariant: ["tabular-nums"],
  },
  content: {
    padding: 16,
  },
  notifBanner: {
    marginBottom: 16,
  },
  notifRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  notifTextCol: {
    flex: 1,
  },
  notifTitle: {
    ...typography.label,
    color: colors.accentGoldDark,
  },
  notifBody: {
    ...typography.body,
    color: colors.textPrimary,
    marginTop: 2,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionHeading: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  joinLink: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
  },
  cardOuter: {
    marginBottom: 14,
    overflow: "hidden",
  },
  coverImage: {
    width: "100%",
    height: 132,
    backgroundColor: colors.neutralBg,
  },
  cardBody: {
    padding: 16,
  },
  badgeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  pesertaInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pesertaText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  namaKelas: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  dosenRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  namaDosen: {
    ...typography.body,
    color: colors.textSecondary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(17, 24, 39, 0.52)",
    justifyContent: "center",
    padding: 18,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  modalSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 14,
  },
  kodeInput: {
    ...typography.h2,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    minHeight: 50,
    paddingHorizontal: 14,
    textAlign: "center",
    letterSpacing: 3,
    fontVariant: ["tabular-nums"],
  },
  errorInline: {
    ...typography.caption,
    color: colors.dangerText,
    marginTop: 8,
    textAlign: "center",
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  halfBtn: {
    flex: 1,
  },
});
