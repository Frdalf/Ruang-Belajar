import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as SecureStore from "expo-secure-store";
import * as Location from "expo-location";
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../context/AuthContext";
import { colors, fontFamily, typography } from "../../constants/styles";
import {
  AppButton,
  GradientHeader,
  StatusBadge,
  SurfaceCard,
} from "../../components/ui";

// Mempertahankan key SecureStore Modul 4 Dosen untuk Kode Akses / PIN Penilaian Dosen
const KODE_AKSES_KEY = "dosen_kode_presensi";

export default function DosenAkunScreen() {
  const { user, nama, signOut } = useAuth();
  const router = useRouter();

  // State Modul 4: Kode Akses / PIN Penilaian Dosen (SecureStore)
  const [kodeInput, setKodeInput] = useState<string>("");
  const [kodeTersimpan, setKodeTersimpan] = useState<string | null>(null);
  const [sudahCekKode, setSudahCekKode] = useState<boolean>(false);
  const [statusKode, setStatusKode] = useState<string>("");

  // State Modul 4: Ganti Password (updateUser)
  const [passwordBaru, setPasswordBaru] = useState<string>("");
  const [konfirmasiPassword, setKonfirmasiPassword] = useState<string>("");
  const [tampilPassword, setTampilPassword] = useState<boolean>(false);
  const [loadingPassword, setLoadingPassword] = useState<boolean>(false);

  // State Modul 5: Utilitas Perangkat (Lokasi Ruang Kelas GPS & Clipboard) - ringkas/collapsible
  const [bukaUtilitas, setBukaUtilitas] = useState<boolean>(false);
  const [lokasi, setLokasi] = useState<Location.LocationObject | null>(null);
  const [loadingLokasi, setLoadingLokasi] = useState<boolean>(false);
  const [pesanClipboard, setPesanClipboard] = useState<string>("");
  const [hasilTempel, setHasilTempel] = useState<string>("");

  // State Sign Out
  const [loadingKeluar, setLoadingKeluar] = useState<boolean>(false);

  const inisial = nama ? nama.trim().charAt(0).toUpperCase() : "D";

  // ===== 1. KODE AKSES / PIN PENILAIAN DOSEN (SecureStore) =====
  const simpanKode = async () => {
    const kode = kodeInput.trim();
    if (!kode) {
      Alert.alert(
        "Kode Kosong",
        "Masukkan Kode Akses atau PIN Penilaian Dosen terlebih dahulu."
      );
      return;
    }
    try {
      if (Platform.OS === "web") {
        localStorage.setItem(KODE_AKSES_KEY, kode);
      } else {
        await SecureStore.setItemAsync(KODE_AKSES_KEY, kode);
      }
      setKodeInput("");
      setKodeTersimpan(kode);
      setSudahCekKode(true);
      setStatusKode("Kode akses penilaian tersimpan secara terenkripsi.");
    } catch {
      setStatusKode("Gagal menyimpan kode akses ke perangkat.");
    }
  };

  const tampilkanKode = async () => {
    try {
      let kode: string | null = null;
      if (Platform.OS === "web") {
        kode = localStorage.getItem(KODE_AKSES_KEY);
      } else {
        kode = await SecureStore.getItemAsync(KODE_AKSES_KEY);
      }
      setKodeTersimpan(kode);
      setSudahCekKode(true);
      setStatusKode(
        kode
          ? "Kode akses berhasil dimuat dari SecureStore."
          : "Belum ada kode akses penilaian tersimpan."
      );
    } catch {
      setStatusKode("Gagal membaca kode akses dari perangkat.");
    }
  };

  const hapusKode = async () => {
    try {
      if (Platform.OS === "web") {
        localStorage.removeItem(KODE_AKSES_KEY);
      } else {
        await SecureStore.deleteItemAsync(KODE_AKSES_KEY);
      }
      setKodeTersimpan(null);
      setSudahCekKode(true);
      setStatusKode("Kode akses penilaian telah dihapus.");
    } catch {
      setStatusKode("Gagal menghapus kode akses dari perangkat.");
    }
  };

  // ===== 2. GANTI PASSWORD =====
  const gantiPassword = async () => {
    const p1 = passwordBaru.trim();
    const p2 = konfirmasiPassword.trim();
    if (p1.length < 6) {
      Alert.alert(
        "Password Terlalu Pendek",
        "Password baru minimal terdiri dari 6 karakter."
      );
      return;
    }
    if (p1 !== p2) {
      Alert.alert(
        "Konfirmasi Belum Cocok",
        "Password baru dan konfirmasi password harus sama."
      );
      return;
    }
    setLoadingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: p1 });
      if (error) {
        Alert.alert(
          "Gagal Mengubah Password",
          "Pastikan password baru berbeda dari password sebelumnya lalu coba lagi."
        );
      } else {
        Alert.alert(
          "Berhasil",
          "Password berhasil diperbarui. Sesi login Anda tetap aktif."
        );
        setPasswordBaru("");
        setKonfirmasiPassword("");
      }
    } catch {
      Alert.alert(
        "Koneksi Bermasalah",
        "Tidak dapat terhubung ke server. Periksa jaringan internet Anda."
      );
    } finally {
      setLoadingPassword(false);
    }
  };

  // ===== 3. UTILITAS LOKASI RUANG & CLIPBOARD (Modul 5) =====
  const catatLokasi = async () => {
    setLoadingLokasi(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Izin Lokasi Ditolak",
          "Izinkan akses lokasi pada perangkat untuk membaca koordinat ruang kelas."
        );
        return;
      }
      const posisi = await Location.getCurrentPositionAsync({});
      setLokasi(posisi);
      setPesanClipboard("");
    } catch {
      Alert.alert(
        "Lokasi Belum Tersedia",
        "Pastikan layanan GPS perangkat Anda aktif lalu coba kembali."
      );
    } finally {
      setLoadingLokasi(false);
    }
  };

  const salinKoordinat = async () => {
    if (!lokasi) return;
    const teksKoordinat = `${lokasi.coords.latitude}, ${lokasi.coords.longitude}`;
    await Clipboard.setStringAsync(teksKoordinat);
    setPesanClipboard("Koordinat ruang kelas berhasil disalin ke clipboard.");
  };

  const tempelClipboard = async () => {
    const teks = await Clipboard.getStringAsync();
    setHasilTempel(teks === "" ? "(Clipboard kosong)" : teks);
  };

  const keluar = async () => {
    setLoadingKeluar(true);
    await signOut();
    setLoadingKeluar(false);
  };

  return (
    <KeyboardAvoidingView
      style={akunStyles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={akunStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <GradientHeader variant="maroon" title="Akun Dosen">
          <View style={akunStyles.profileBox}>
            <View style={akunStyles.avatar}>
              <Text style={akunStyles.avatarText}>{inisial}</Text>
            </View>
            <View style={akunStyles.profileInfo}>
              <Text style={akunStyles.profileName}>{nama}</Text>
              <Text style={akunStyles.profileEmail}>{user?.email ?? "-"}</Text>
              <View style={akunStyles.roleBadgeWrap}>
                <StatusBadge role="dosen" />
              </View>
            </View>
          </View>
        </GradientHeader>

        <View style={akunStyles.content}>
          {/* 1. Kode Akses / PIN Penilaian Dosen (SecureStore Modul 4) */}
          <SurfaceCard style={akunStyles.cardGap}>
            <View style={akunStyles.cardTopRow}>
              <Text style={akunStyles.cardTitle}>
                Kode Akses Penilaian Dosen
              </Text>
              <StatusBadge
                label={kodeTersimpan ? "Tersimpan" : "SecureStore"}
                tone={kodeTersimpan ? "success" : "gold"}
              />
            </View>
            <Text style={akunStyles.cardSubtitle}>
              Simpan kode gabung kelas atau PIN verifikasi penilaian secara terenkripsi di perangkat.
            </Text>

            <View style={akunStyles.kodeBox}>
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={kodeTersimpan ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  akunStyles.kodeValue,
                  {
                    color: kodeTersimpan
                      ? colors.textPrimary
                      : colors.textSecondary,
                  },
                ]}
              >
                {kodeTersimpan
                  ? kodeTersimpan
                  : sudahCekKode
                    ? "Belum ada kode akses tersimpan"
                    : "Tekan Tampilkan untuk memeriksa"}
              </Text>
            </View>

            {statusKode !== "" ? (
              <Text style={akunStyles.feedbackCaption}>{statusKode}</Text>
            ) : null}

            <TextInput
              style={akunStyles.input}
              placeholder="Contoh: NILAI-TIF-2026"
              placeholderTextColor={colors.textSecondary}
              value={kodeInput}
              onChangeText={setKodeInput}
              autoCapitalize="none"
            />

            <AppButton
              title="Simpan Kode Akses"
              variant="primary"
              icon="lock-closed-outline"
              onPress={simpanKode}
            />

            <View style={akunStyles.rowButtons}>
              <View style={akunStyles.halfBtn}>
                <AppButton
                  title="Tampilkan"
                  variant="secondary"
                  icon="eye-outline"
                  onPress={tampilkanKode}
                />
              </View>
              <View style={akunStyles.halfBtn}>
                <AppButton
                  title="Hapus"
                  variant="danger"
                  icon="trash-outline"
                  onPress={hapusKode}
                />
              </View>
            </View>
          </SurfaceCard>

          {/* 2. Ganti Password */}
          <SurfaceCard style={akunStyles.cardGap}>
            <View style={akunStyles.cardTopRow}>
              <Text style={akunStyles.cardTitle}>Ganti Password</Text>
              <Pressable
                onPress={() => setTampilPassword((prev) => !prev)}
                accessibilityRole="button"
                accessibilityLabel={
                  tampilPassword
                    ? "Sembunyikan password"
                    : "Tampilkan password"
                }
              >
                <Text style={akunStyles.toggleEyeText}>
                  {tampilPassword ? "Sembunyikan" : "Tampilkan"}
                </Text>
              </Pressable>
            </View>
            <Text style={akunStyles.cardSubtitle}>
              Gunakan minimal 6 karakter. Sesi login Anda tetap aktif setelah diperbarui.
            </Text>

            <TextInput
              style={akunStyles.input}
              placeholder="Password baru"
              placeholderTextColor={colors.textSecondary}
              value={passwordBaru}
              onChangeText={setPasswordBaru}
              secureTextEntry={!tampilPassword}
              autoCapitalize="none"
              editable={!loadingPassword}
            />

            <TextInput
              style={akunStyles.input}
              placeholder="Konfirmasi password baru"
              placeholderTextColor={colors.textSecondary}
              value={konfirmasiPassword}
              onChangeText={setKonfirmasiPassword}
              secureTextEntry={!tampilPassword}
              autoCapitalize="none"
              editable={!loadingPassword}
            />

            <AppButton
              title={loadingPassword ? "Menyimpan..." : "Perbarui Password"}
              variant="primary"
              icon="key-outline"
              loading={loadingPassword}
              onPress={gantiPassword}
            />
          </SurfaceCard>

          {/* 3. Menu Utilitas Perangkat (Lokasi Ruang & Clipboard - Modul 5) */}
          <SurfaceCard padding={0} style={akunStyles.cardGap}>
            <Pressable
              onPress={() => setBukaUtilitas((prev) => !prev)}
              accessibilityRole="button"
              accessibilityLabel="Utilitas Perangkat Lokasi Ruang Kelas dan Clipboard"
              style={({ pressed }) => [
                akunStyles.menuRow,
                pressed ? akunStyles.pressed : null,
              ]}
            >
              <View style={akunStyles.menuIconBox}>
                <Ionicons
                  name="location-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>
              <View style={akunStyles.menuTextCol}>
                <Text style={akunStyles.menuTitle}>
                  Utilitas Lokasi Ruang & Clipboard
                </Text>
                <Text style={akunStyles.menuSubtitle}>
                  Catat koordinat GPS ruang pengumpulan tugas dan salin clipboard
                </Text>
              </View>
              <Ionicons
                name={bukaUtilitas ? "chevron-up" : "chevron-down"}
                size={20}
                color={colors.textSecondary}
              />
            </Pressable>

            {bukaUtilitas ? (
              <View style={akunStyles.utilBody}>
                <AppButton
                  title="Catat Lokasi GPS Ruang"
                  variant="primary"
                  icon="navigate-outline"
                  loading={loadingLokasi}
                  onPress={catatLokasi}
                />

                {lokasi ? (
                  <View style={akunStyles.gpsBox}>
                    <View style={akunStyles.metricRow}>
                      <Text style={akunStyles.metricLabel}>Latitude</Text>
                      <Text style={akunStyles.metricVal}>
                        {lokasi.coords.latitude}
                      </Text>
                    </View>
                    <View style={akunStyles.metricRow}>
                      <Text style={akunStyles.metricLabel}>Longitude</Text>
                      <Text style={akunStyles.metricVal}>
                        {lokasi.coords.longitude}
                      </Text>
                    </View>
                    <View style={akunStyles.metricRow}>
                      <Text style={akunStyles.metricLabel}>Akurasi</Text>
                      <Text style={akunStyles.metricVal}>
                        {lokasi.coords.accuracy !== null
                          ? `±${Math.round(lokasi.coords.accuracy)} m`
                          : "-"}
                      </Text>
                    </View>

                    <View style={akunStyles.utilBtnGap}>
                      <AppButton
                        title="Salin Koordinat"
                        variant="secondary"
                        icon="copy-outline"
                        onPress={salinKoordinat}
                      />
                    </View>
                  </View>
                ) : null}

                {pesanClipboard !== "" ? (
                  <Text style={akunStyles.successCaption}>
                    {pesanClipboard}
                  </Text>
                ) : null}

                <View style={akunStyles.utilBtnGap}>
                  <AppButton
                    title="Tempel dari Clipboard"
                    variant="secondary"
                    icon="clipboard-outline"
                    onPress={tempelClipboard}
                  />
                </View>

                {hasilTempel !== "" ? (
                  <View style={akunStyles.clipboardBox}>
                    <Text style={akunStyles.metricLabel}>Isi Clipboard</Text>
                    <Text selectable style={akunStyles.metricVal}>
                      {hasilTempel}
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </SurfaceCard>

          {/* 4. Menu Panel Pengujian & Demo */}
          <SurfaceCard padding={0} style={akunStyles.cardGap}>
            <Pressable
              onPress={() => router.push("/demo")}
              accessibilityRole="button"
              accessibilityLabel="Buka Panel Pengujian dan Demo"
              style={({ pressed }) => [
                akunStyles.menuRow,
                pressed ? akunStyles.pressed : null,
              ]}
            >
              <View style={akunStyles.menuIconBox}>
                <Ionicons
                  name="flask-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>
              <View style={akunStyles.menuTextCol}>
                <Text style={akunStyles.menuTitle}>Panel Pengujian & Demo</Text>
                <Text style={akunStyles.menuSubtitle}>
                  Uji routing notifikasi, fallback role, dan simulasi jaringan
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.textSecondary}
              />
            </Pressable>
          </SurfaceCard>

          {/* 5. Sign Out di Paling Bawah */}
          <View style={akunStyles.signOutWrap}>
            <AppButton
              title={loadingKeluar ? "Keluar..." : "Sign Out"}
              variant="danger"
              solidDanger
              icon="log-out-outline"
              loading={loadingKeluar}
              onPress={keluar}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const akunStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  profileBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceGlass,
    borderRadius: 16,
    padding: 14,
    gap: 14,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    ...typography.display,
    color: colors.primary,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    ...typography.h1,
    color: colors.textOnPrimary,
  },
  profileEmail: {
    ...typography.caption,
    color: "rgba(255, 255, 255, 0.88)",
    marginTop: 2,
  },
  roleBadgeWrap: {
    marginTop: 8,
  },
  content: {
    padding: 16,
  },
  cardGap: {
    marginBottom: 14,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  cardTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    flex: 1,
  },
  toggleEyeText: {
    ...typography.label,
    color: colors.primary,
  },
  cardSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 12,
  },
  kodeBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.neutralBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  kodeValue: {
    ...typography.bodyMedium,
    flex: 1,
    fontVariant: ["tabular-nums"],
  },
  feedbackCaption: {
    ...typography.caption,
    color: colors.primary,
    marginBottom: 10,
  },
  rowButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
  halfBtn: {
    flex: 1,
  },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.textPrimary,
  },
  menuSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  utilBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  gpsBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metricRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  metricVal: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.textPrimary,
    fontVariant: ["tabular-nums"],
  },
  utilBtnGap: {
    marginTop: 10,
  },
  successCaption: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.successText,
    marginTop: 8,
  },
  clipboardBox: {
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.neutralBg,
    gap: 4,
  },
  pressed: {
    opacity: 0.8,
  },
  signOutWrap: {
    marginTop: 6,
  },
});
