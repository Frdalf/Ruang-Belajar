// HALAMAN LOGIN MAHASISWA (Default) — UMM Class (Tema Visual myUMM)
// Memetakan NIM menjadi email virtual `${nim.trim()}@student.umm.ac.id` dan PIC sebagai password.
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
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../lib/supabase";
import { colors, fontFamily, typography } from "../../constants/styles";
import { AppButton, GradientHeader, SurfaceCard } from "../../components/ui";

function terjemahkanErrorMahasiswa(pesanAsli: string): string {
  const pesan = pesanAsli.toLowerCase();
  if (pesan.includes("invalid login credentials")) {
    return "NIM atau PIC yang Anda masukkan belum sesuai. Silakan periksa kembali atau hubungi INFOKOM.";
  }
  if (pesan.includes("email not confirmed")) {
    return "Akun mahasiswa Anda belum aktif. Silakan hubungi Biro INFOKOM.";
  }
  if (pesan.includes("rate limit") || pesan.includes("too many requests")) {
    return "Terlalu banyak percobaan masuk. Silakan tunggu beberapa saat lalu coba kembali.";
  }
  if (pesan.includes("network") || pesan.includes("fetch")) {
    return "Koneksi internet bermasalah. Periksa jaringan Anda lalu coba lagi.";
  }
  return "Tidak dapat memproses login saat ini. Periksa kembali NIM dan PIC Anda.";
}

export default function LoginMahasiswaScreen() {
  const router = useRouter();

  const [nim, setNim] = useState<string>("");
  const [pic, setPic] = useState<string>("");
  const [showPic, setShowPic] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const handleLoginMahasiswa = async () => {
    const cleanNim = nim.trim();
    const cleanPic = pic.trim();

    if (!cleanNim || !cleanPic) {
      Alert.alert(
        "Data Belum Lengkap",
        "Silakan masukkan NIM / Student ID dan PIC Anda terlebih dahulu."
      );
      return;
    }

    // Pemetaan otomatis NIM -> email virtual mahasiswa UMM (atau gunakan email penuh jika mengandung '@')
    const emailVirtual = cleanNim.includes("@")
      ? cleanNim
      : `${cleanNim}@student.umm.ac.id`;

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: emailVirtual,
        password: cleanPic,
      });

      if (error) {
        Alert.alert("Gagal Masuk", terjemahkanErrorMahasiswa(error.message));
      }
      // Jika berhasil, onAuthStateChange di AuthContext + guard di app/_layout.tsx
      // otomatis mengarahkan ke panel sesuai role akun.
    } catch (err: any) {
      Alert.alert(
        "Koneksi Bermasalah",
        "Tidak dapat terhubung ke server akademik. Periksa koneksi internet Anda."
      );
      console.error("Student Auth Exception:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={loginStyles.screen}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={loginStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header Hero Gradasi myUMM */}
        <GradientHeader
          variant="hero"
          title="UMM Class"
          subtitle="Ruang kelas online mahasiswa UMM"
          style={loginStyles.heroHeader}
        >
          <View style={loginStyles.brandBadgeRow}>
            <View style={loginStyles.togaBadge}>
              <Ionicons name="school" size={26} color={colors.accentGoldLight} />
            </View>
            <View style={loginStyles.brandTextCol}>
              <Text style={loginStyles.brandCaption}>Portal Akademik Mahasiswa</Text>
              <Text style={loginStyles.brandHint}>
                Masuk menggunakan NIM dan PIC akun akademik kampus
              </Text>
            </View>
          </View>
        </GradientHeader>

        {/* Kartu Form Login Mahasiswa */}
        <View style={loginStyles.cardWrapper}>
          <SurfaceCard radius={20} padding={20}>
            <Text style={loginStyles.formTitle}>Masuk Mahasiswa</Text>
            <Text style={loginStyles.formSubtitle}>
              Gunakan kredensial resmi mahasiswa Universitas Muhammadiyah Malang.
            </Text>

            <Text style={loginStyles.label}>Email/NIM/Student ID</Text>
            <View style={loginStyles.inputRow}>
              <Ionicons
                name="card-outline"
                size={18}
                color={colors.textSecondary}
                style={loginStyles.inputIcon}
              />
              <TextInput
                style={loginStyles.inputField}
                placeholder="Contoh: 202310370311001"
                placeholderTextColor={colors.textSecondary}
                value={nim}
                onChangeText={setNim}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                returnKeyType="next"
              />
            </View>

            <Text style={loginStyles.label}>PIC</Text>
            <View style={loginStyles.inputRow}>
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={colors.textSecondary}
                style={loginStyles.inputIcon}
              />
              <TextInput
                style={loginStyles.inputField}
                placeholder="Masukkan PIC Anda"
                placeholderTextColor={colors.textSecondary}
                value={pic}
                onChangeText={setPic}
                secureTextEntry={!showPic}
                autoCapitalize="none"
                editable={!loading}
                returnKeyType="done"
                onSubmitEditing={handleLoginMahasiswa}
              />
              <Pressable
                onPress={() => setShowPic((prev) => !prev)}
                accessibilityRole="button"
                accessibilityLabel={showPic ? "Sembunyikan PIC" : "Tampilkan PIC"}
                hitSlop={8}
                style={loginStyles.eyeButton}
              >
                <Ionicons
                  name={showPic ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>

            <View style={loginStyles.submitWrap}>
              <AppButton
                title="Masuk"
                onPress={handleLoginMahasiswa}
                loading={loading}
                disabled={loading}
                variant="primary"
                icon="log-in-outline"
              />
            </View>

            <View style={loginStyles.dividerRow}>
              <View style={loginStyles.dividerLine} />
              <Text style={loginStyles.dividerLabel}>Akses Staf Kampus</Text>
              <View style={loginStyles.dividerLine} />
            </View>

            {/* Tautan menuju Halaman Dosen & Admin */}
            <Pressable
              onPress={() => router.push("/(auth)/login-staff")}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel="Buka Halaman Dosen dan Admin"
              style={({ pressed }) => [
                loginStyles.staffLinkCard,
                pressed ? loginStyles.pressed : null,
              ]}
            >
              <View style={loginStyles.staffIconWrap}>
                <Ionicons
                  name="briefcase-outline"
                  size={18}
                  color={colors.primary}
                />
              </View>
              <Text style={loginStyles.staffLinkText}>Halaman Dosen & Admin</Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.primary}
              />
            </Pressable>
          </SurfaceCard>

          {/* Tautan Narahubung INFOKOM di Bagian Bawah */}
          <Pressable
            onPress={() => router.push("/(auth)/bantuan")}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Kendala akun? Hubungi INFOKOM"
            style={({ pressed }) => [
              loginStyles.helpFooterButton,
              pressed ? loginStyles.pressed : null,
            ]}
          >
            <Ionicons
              name="help-circle-outline"
              size={18}
              color={colors.textSecondary}
            />
            <Text style={loginStyles.helpPrompt}>Kendala akun? </Text>
            <Text style={loginStyles.helpAction}>Hubungi INFOKOM</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const loginStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  heroHeader: {
    paddingBottom: 36,
  },
  brandBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceGlass,
    borderRadius: 16,
    padding: 12,
    gap: 12,
  },
  togaBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "rgba(125, 9, 27, 0.36)",
    justifyContent: "center",
    alignItems: "center",
  },
  brandTextCol: {
    flex: 1,
  },
  brandCaption: {
    ...typography.label,
    color: colors.accentGoldLight,
  },
  brandHint: {
    ...typography.caption,
    color: colors.textOnPrimary,
    marginTop: 2,
  },
  cardWrapper: {
    paddingHorizontal: 16,
    marginTop: -20,
  },
  formTitle: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  formSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 8,
  },
  label: {
    ...typography.label,
    color: colors.textPrimary,
    marginTop: 12,
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 10,
  },
  inputField: {
    ...typography.body,
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: 10,
    fontVariant: ["tabular-nums"],
  },
  eyeButton: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 4,
  },
  submitWrap: {
    marginTop: 20,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  staffLinkCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  staffIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  staffLinkText: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
    flex: 1,
  },
  helpFooterButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    minHeight: 44,
    marginTop: 14,
    gap: 4,
  },
  helpPrompt: {
    ...typography.body,
    color: colors.textSecondary,
  },
  helpAction: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
});
