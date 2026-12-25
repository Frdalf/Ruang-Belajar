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

const TOKEN_KEY = "token_ujian";

export default function MahasiswaAkunScreen() {
  const { user, nama, signOut } = useAuth();
  const router = useRouter();

  // State Token Ujian (SecureStore)
  const [tokenInput, setTokenInput] = useState<string>("");
  const [tokenTersimpan, setTokenTersimpan] = useState<string | null>(null);
  const [sudahCekToken, setSudahCekToken] = useState<boolean>(false);
  const [statusToken, setStatusToken] = useState<string>("");

  // State Ubah Nama (Supabase updateUser)
  const [namaBaru, setNamaBaru] = useState<string>("");
  const [loadingNama, setLoadingNama] = useState<boolean>(false);

  // State Sign Out
  const [loadingKeluar, setLoadingKeluar] = useState<boolean>(false);

  const inisial = nama ? nama.trim().charAt(0).toUpperCase() : "M";

  const simpanToken = async () => {
    const token = tokenInput.trim();
    if (!token) {
      Alert.alert("Token Kosong", "Masukkan kode token ujian terlebih dahulu.");
      return;
    }
    try {
      if (Platform.OS === "web") {
        localStorage.setItem(TOKEN_KEY, token);
      } else {
        await SecureStore.setItemAsync(TOKEN_KEY, token);
      }
      setTokenInput("");
      setTokenTersimpan(token);
      setSudahCekToken(true);
      setStatusToken("Token ujian berhasil disimpan secara terenkripsi.");
    } catch {
      setStatusToken("Gagal menyimpan token ujian ke penyimpanan perangkat.");
    }
  };

  const tampilkanToken = async () => {
    try {
      let token: string | null = null;
      if (Platform.OS === "web") {
        token = localStorage.getItem(TOKEN_KEY);
      } else {
        token = await SecureStore.getItemAsync(TOKEN_KEY);
      }
      setTokenTersimpan(token);
      setSudahCekToken(true);
      setStatusToken(
        token
          ? "Token ujian berhasil dibaca dari perangkat."
          : "Belum ada token ujian yang tersimpan."
      );
    } catch {
      setStatusToken("Gagal membaca token ujian dari perangkat.");
    }
  };

  const hapusToken = async () => {
    try {
      if (Platform.OS === "web") {
        localStorage.removeItem(TOKEN_KEY);
      } else {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
      }
      setTokenTersimpan(null);
      setSudahCekToken(true);
      setStatusToken("Token ujian telah dihapus dari perangkat.");
    } catch {
      setStatusToken("Gagal menghapus token ujian dari perangkat.");
    }
  };

  const ubahNama = async () => {
    const namaBersih = namaBaru.trim();
    if (!namaBersih) {
      Alert.alert("Nama Kosong", "Silakan isi nama lengkap baru terlebih dahulu.");
      return;
    }
    setLoadingNama(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { nama: namaBersih },
      });
      if (error) {
        Alert.alert(
          "Gagal Memperbarui Nama",
          "Perubahan nama belum dapat disimpan. Silakan coba beberapa saat lagi."
        );
      } else {
        Alert.alert("Berhasil", "Nama profil Anda telah diperbarui.");
        setNamaBaru("");
      }
    } catch {
      Alert.alert(
        "Koneksi Bermasalah",
        "Tidak dapat terhubung ke server. Periksa koneksi internet Anda."
      );
    } finally {
      setLoadingNama(false);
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
        {/* Header Profil Merah Marun */}
        <GradientHeader variant="maroon" title="Akun Mahasiswa">
          <View style={akunStyles.profileBox}>
            <View style={akunStyles.avatar}>
              <Text style={akunStyles.avatarText}>{inisial}</Text>
            </View>
            <View style={akunStyles.profileInfo}>
              <Text style={akunStyles.profileName}>{nama}</Text>
              <Text style={akunStyles.profileEmail}>{user?.email ?? "-"}</Text>
              <View style={akunStyles.roleBadgeWrap}>
                <StatusBadge role="mahasiswa" />
              </View>
            </View>
          </View>
        </GradientHeader>

        <View style={akunStyles.content}>
          {/* 1. Ubah Nama Lengkap */}
          <SurfaceCard style={akunStyles.cardGap}>
            <Text style={akunStyles.cardTitle}>Ubah Nama Profil</Text>
            <Text style={akunStyles.cardSubtitle}>
              Perbarui nama tampilan Anda secara real-time di seluruh kelas.
            </Text>
            <TextInput
              style={akunStyles.input}
              placeholder="Masukkan nama lengkap baru"
              placeholderTextColor={colors.textSecondary}
              value={namaBaru}
              onChangeText={setNamaBaru}
              editable={!loadingNama}
            />
            <AppButton
              title={loadingNama ? "Menyimpan..." : "Simpan Nama"}
              variant="primary"
              icon="create-outline"
              loading={loadingNama}
              onPress={ubahNama}
            />
          </SurfaceCard>

          {/* 2. Token Ujian (SecureStore) */}
          <SurfaceCard style={akunStyles.cardGap}>
            <Text style={akunStyles.cardTitle}>Token Ujian</Text>
            <Text style={akunStyles.cardSubtitle}>
              Simpan kode akses ujian secara terenkripsi di perangkat Anda.
            </Text>

            <View style={akunStyles.tokenDisplayBox}>
              <Ionicons
                name="key-outline"
                size={18}
                color={tokenTersimpan ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  akunStyles.tokenValue,
                  {
                    color: tokenTersimpan
                      ? colors.textPrimary
                      : colors.textSecondary,
                  },
                ]}
              >
                {tokenTersimpan
                  ? tokenTersimpan
                  : sudahCekToken
                    ? "Belum ada token ujian tersimpan"
                    : "Tekan Tampilkan Token untuk memeriksa"}
              </Text>
            </View>

            {statusToken !== "" ? (
              <Text style={akunStyles.statusCaption}>{statusToken}</Text>
            ) : null}

            <TextInput
              style={akunStyles.input}
              placeholder="Contoh: UAS-TIF-2026"
              placeholderTextColor={colors.textSecondary}
              value={tokenInput}
              onChangeText={setTokenInput}
              autoCapitalize="none"
            />

            <AppButton
              title="Simpan Token"
              variant="primary"
              icon="lock-closed-outline"
              onPress={simpanToken}
            />

            <View style={akunStyles.rowButtons}>
              <View style={akunStyles.halfBtn}>
                <AppButton
                  title="Tampilkan"
                  variant="secondary"
                  icon="eye-outline"
                  onPress={tampilkanToken}
                />
              </View>
              <View style={akunStyles.halfBtn}>
                <AppButton
                  title="Hapus"
                  variant="danger"
                  icon="trash-outline"
                  onPress={hapusToken}
                />
              </View>
            </View>
          </SurfaceCard>

          {/* 3. Menu Mode Pengujian / Demo UAP */}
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
                  Uji simulasi jaringan dan skenario evaluasi praktikum
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.textSecondary}
              />
            </Pressable>
          </SurfaceCard>

          {/* 4. Sign Out di Bagian Paling Bawah */}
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
  tokenDisplayBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.neutralBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  tokenValue: {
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
