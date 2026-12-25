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

const PIN_KEY = "admin_pin";

export default function AdminAkunScreen() {
  const { user, nama, signOut } = useAuth();
  const router = useRouter();

  // State PIN Admin (SecureStore)
  const [pinInput, setPinInput] = useState<string>("");
  const [pinTersimpan, setPinTersimpan] = useState<string | null>(null);
  const [sudahCekPin, setSudahCekPin] = useState<boolean>(false);
  const [statusPin, setStatusPin] = useState<string>("");

  // State Update Jabatan (Supabase updateUser)
  const [jabatan, setJabatan] = useState<string>("");
  const [loadingUpdate, setLoadingUpdate] = useState<boolean>(false);

  // State Sign Out
  const [loadingKeluar, setLoadingKeluar] = useState<boolean>(false);

  const jabatanSekarang: string = user?.user_metadata?.jabatan ?? "-";
  const inisial = nama ? nama.trim().charAt(0).toUpperCase() : "A";

  const simpanPin = async () => {
    const pin = pinInput.trim();
    if (pin.length < 4 || pin.length > 6 || isNaN(Number(pin))) {
      Alert.alert("PIN Belum Valid", "PIN Admin harus terdiri dari 4 hingga 6 digit angka.");
      return;
    }
    try {
      if (Platform.OS === "web") {
        localStorage.setItem(PIN_KEY, pin);
      } else {
        await SecureStore.setItemAsync(PIN_KEY, pin);
      }
      setPinInput("");
      setPinTersimpan(pin);
      setSudahCekPin(true);
      setStatusPin("PIN Admin berhasil disimpan secara terenkripsi.");
    } catch {
      setStatusPin("Gagal menyimpan PIN Admin ke perangkat.");
    }
  };

  const tampilkanPin = async () => {
    try {
      let pin: string | null = null;
      if (Platform.OS === "web") {
        pin = localStorage.getItem(PIN_KEY);
      } else {
        pin = await SecureStore.getItemAsync(PIN_KEY);
      }
      setPinTersimpan(pin);
      setSudahCekPin(true);
      setStatusPin(
        pin
          ? "PIN Admin berhasil dibaca dari penyimpanan aman."
          : "Belum ada PIN Admin tersimpan."
      );
    } catch {
      setStatusPin("Gagal membaca PIN Admin dari perangkat.");
    }
  };

  const hapusPin = async () => {
    try {
      if (Platform.OS === "web") {
        localStorage.removeItem(PIN_KEY);
      } else {
        await SecureStore.deleteItemAsync(PIN_KEY);
      }
      setPinTersimpan(null);
      setSudahCekPin(true);
      setStatusPin("PIN Admin telah dihapus.");
    } catch {
      setStatusPin("Gagal menghapus PIN Admin dari perangkat.");
    }
  };

  const updateJabatan = async () => {
    const jabatanBaru = jabatan.trim();
    if (!jabatanBaru) {
      Alert.alert("Jabatan Kosong", "Silakan isi nama jabatan terlebih dahulu.");
      return;
    }
    setLoadingUpdate(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { jabatan: jabatanBaru },
      });
      if (error) {
        Alert.alert(
          "Gagal Memperbarui",
          "Jabatan belum dapat disimpan saat ini. Silakan coba lagi."
        );
      } else {
        Alert.alert("Berhasil", "Jabatan administrator telah diperbarui.");
        setJabatan("");
      }
    } catch {
      Alert.alert(
        "Koneksi Bermasalah",
        "Tidak dapat terhubung ke server. Periksa koneksi internet Anda."
      );
    } finally {
      setLoadingUpdate(false);
    }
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
        <GradientHeader variant="maroon" title="Akun Administrator">
          <View style={akunStyles.profileBox}>
            <View style={akunStyles.avatar}>
              <Text style={akunStyles.avatarText}>{inisial}</Text>
            </View>
            <View style={akunStyles.profileInfo}>
              <Text style={akunStyles.profileName}>{nama}</Text>
              <Text style={akunStyles.profileEmail}>{user?.email ?? "-"}</Text>
              <View style={akunStyles.badgeGroup}>
                <StatusBadge role="admin" />
                <StatusBadge
                  label={`Jabatan: ${jabatanSekarang}`}
                  tone="gold"
                />
              </View>
            </View>
          </View>
        </GradientHeader>

        <View style={akunStyles.content}>
          {/* 1. Update Jabatan */}
          <SurfaceCard style={akunStyles.cardGap}>
            <Text style={akunStyles.cardTitle}>Update Jabatan</Text>
            <Text style={akunStyles.cardSubtitle}>
              Jabatan aktif saat ini: {jabatanSekarang}
            </Text>

            <TextInput
              style={akunStyles.input}
              placeholder="Contoh: Kepala Lab Informatika"
              placeholderTextColor={colors.textSecondary}
              value={jabatan}
              onChangeText={setJabatan}
              editable={!loadingUpdate}
            />

            <AppButton
              title={loadingUpdate ? "Menyimpan..." : "Simpan Jabatan"}
              variant="primary"
              icon="briefcase-outline"
              loading={loadingUpdate}
              onPress={updateJabatan}
            />
          </SurfaceCard>

          {/* 2. PIN Admin (SecureStore) */}
          <SurfaceCard style={akunStyles.cardGap}>
            <Text style={akunStyles.cardTitle}>PIN Keamanan Admin</Text>
            <Text style={akunStyles.cardSubtitle}>
              Simpan 4–6 digit PIN otorisasi terenkripsi di perangkat Anda.
            </Text>

            <View style={akunStyles.pinDisplayBox}>
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={pinTersimpan ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  akunStyles.pinValue,
                  {
                    color: pinTersimpan
                      ? colors.textPrimary
                      : colors.textSecondary,
                  },
                ]}
              >
                {pinTersimpan
                  ? pinTersimpan
                  : sudahCekPin
                    ? "Belum ada PIN Admin tersimpan"
                    : "Tekan Tampilkan PIN untuk memeriksa"}
              </Text>
            </View>

            {statusPin !== "" ? (
              <Text style={akunStyles.statusCaption}>{statusPin}</Text>
            ) : null}

            <TextInput
              style={akunStyles.input}
              placeholder="Masukkan 4–6 digit angka"
              placeholderTextColor={colors.textSecondary}
              value={pinInput}
              onChangeText={setPinInput}
              keyboardType="numeric"
              secureTextEntry
              maxLength={6}
            />

            <AppButton
              title="Simpan PIN"
              variant="primary"
              icon="lock-closed-outline"
              onPress={simpanPin}
            />

            <View style={akunStyles.rowButtons}>
              <View style={akunStyles.halfBtn}>
                <AppButton
                  title="Tampilkan"
                  variant="secondary"
                  icon="eye-outline"
                  onPress={tampilkanPin}
                />
              </View>
              <View style={akunStyles.halfBtn}>
                <AppButton
                  title="Hapus"
                  variant="danger"
                  icon="trash-outline"
                  onPress={hapusPin}
                />
              </View>
            </View>
          </SurfaceCard>

          {/* 3. Menu Panel Pengujian & Demo */}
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
                  Panduan payload push notification dan simulasi error jaringan
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.textSecondary}
              />
            </Pressable>
          </SurfaceCard>

          {/* 4. Sign Out di Paling Bawah */}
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
  badgeGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  content: {
    padding: 16,
  },
  cardGap: {
    marginBottom: 14,
  },
  cardTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  cardSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 12,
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
  pinDisplayBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.neutralBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  pinValue: {
    ...typography.bodyMedium,
    flex: 1,
    fontVariant: ["tabular-nums"],
  },
  statusCaption: {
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
  pressed: {
    opacity: 0.8,
  },
  signOutWrap: {
    marginTop: 6,
  },
});
