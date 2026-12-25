// HALAMAN LOGIN DOSEN & ADMIN — UMM Class (Tema Visual myUMM)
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

type RoleStaff = "dosen" | "admin";

interface OpsiTabStaff {
  readonly nilai: RoleStaff;
  readonly label: string;
}

const TAB_STAFF: OpsiTabStaff[] = [
  { nilai: "dosen", label: "Dosen" },
  { nilai: "admin", label: "Admin" },
];

function terjemahkanErrorStaff(pesanAsli: string): string {
  const pesan = pesanAsli.toLowerCase();
  if (pesan.includes("invalid login credentials")) {
    return "Email / ID Pegawai atau Password / PIC belum sesuai. Silakan periksa kembali.";
  }
  if (pesan.includes("email not confirmed")) {
    return "Akun pegawai belum dikonfirmasi. Silakan hubungi Biro INFOKOM.";
  }
  if (pesan.includes("rate limit") || pesan.includes("too many requests")) {
    return "Terlalu banyak percobaan masuk. Tunggu beberapa saat lalu coba kembali.";
  }
  if (pesan.includes("network") || pesan.includes("fetch")) {
    return "Koneksi internet bermasalah. Periksa jaringan Anda lalu coba lagi.";
  }
  return "Tidak dapat memproses login saat ini. Periksa kembali kredensial Anda.";
}

function formatNamaRole(role?: string): string {
  if (role === "admin") return "Admin";
  if (role === "dosen") return "Dosen";
  if (role === "mahasiswa") return "Mahasiswa";
  return "Pengguna";
}

export default function LoginStaffScreen() {
  const router = useRouter();

  const [roleDipilih, setRoleDipilih] = useState<RoleStaff>("dosen"); // Dosen default aktif
  const [identitas, setIdentitas] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const handleKembaliMahasiswa = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(auth)/login");
    }
  };

  const handleLoginStaff = async () => {
    const cleanIdentitas = identitas.trim();
    const cleanPassword = password.trim();

    if (!cleanIdentitas || !cleanPassword) {
      Alert.alert(
        "Data Belum Lengkap",
        "Silakan isi Email / ID Pegawai dan Password / PIC terlebih dahulu."
      );
      return;
    }

    // Jika pengguna memasukkan ID Pegawai tanpa '@', petakan ke domain staf kampus
    const emailLogin = cleanIdentitas.includes("@")
      ? cleanIdentitas
      : `${cleanIdentitas}@umm.ac.id`;

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailLogin,
        password: cleanPassword,
      });

      if (error) {
        Alert.alert("Gagal Masuk", terjemahkanErrorStaff(error.message));
        return;
      }

      // Validasi user_metadata.role terhadap tab yang dipilih
      const roleAkun = data.user?.user_metadata?.role as string | undefined;
      if (roleAkun && roleAkun !== roleDipilih) {
        Alert.alert(
          "Penyesuaian Peran Akun",
          `Akun ini terdaftar sebagai ${formatNamaRole(roleAkun)}. Anda otomatis diarahkan ke panel ${formatNamaRole(roleAkun)}.`
        );
      }
      // Route guard di app/_layout.tsx otomatis mengarahkan ke panel sesuai user_metadata.role
    } catch (err: any) {
      Alert.alert(
        "Koneksi Bermasalah",
        "Tidak dapat terhubung ke server akademik. Periksa koneksi internet Anda."
      );
      console.error("Staff Auth Exception:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={staffStyles.screen}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={staffStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header Hero Gradasi myUMM */}
        <GradientHeader
          variant="hero"
          title="UMM Class"
          subtitle="Portal Dosen Pengampu & Administrator"
          onBack={handleKembaliMahasiswa}
          style={staffStyles.heroHeader}
        >
          <View style={staffStyles.brandBadgeRow}>
            <View style={staffStyles.iconBadge}>
              <Ionicons
                name="briefcase"
                size={24}
                color={colors.accentGoldLight}
              />
            </View>
            <View style={staffStyles.brandTextCol}>
              <Text style={staffStyles.brandCaption}>Akses Sivitas Pegawai</Text>
              <Text style={staffStyles.brandHint}>
                Pilih peran Dosen atau Admin sebelum masuk ke sistem
              </Text>
            </View>
          </View>
        </GradientHeader>

        <View style={staffStyles.cardWrapper}>
          <SurfaceCard radius={20} padding={20}>
            <Text style={staffStyles.formTitle}>Masuk Dosen & Admin</Text>
            <Text style={staffStyles.formSubtitle}>
              Gunakan Email resmi atau ID Pegawai beserta Password / PIC Anda.
            </Text>

            {/* Segmented Control Horizontal 2 Kolom: Dosen | Admin */}
            <Text style={staffStyles.label}>Peran Masuk</Text>
            <View
              style={staffStyles.segmentedContainer}
              accessibilityRole="radiogroup"
            >
              {TAB_STAFF.map((item) => {
                const aktif = roleDipilih === item.nilai;
                return (
                  <Pressable
                    key={item.nilai}
                    onPress={() => setRoleDipilih(item.nilai)}
                    disabled={loading}
                    accessibilityRole="radio"
                    accessibilityLabel={`Masuk sebagai ${item.label}`}
                    accessibilityState={{ selected: aktif, disabled: loading }}
                    style={[
                      staffStyles.segmentItem,
                      {
                        backgroundColor: aktif ? colors.primary : "transparent",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        staffStyles.segmentText,
                        {
                          color: aktif
                            ? colors.textOnPrimary
                            : colors.textSecondary,
                          fontFamily: aktif
                            ? fontFamily.semiBold
                            : fontFamily.medium,
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={staffStyles.label}>Email / ID Pegawai</Text>
            <View style={staffStyles.inputRow}>
              <Ionicons
                name="person-outline"
                size={18}
                color={colors.textSecondary}
                style={staffStyles.inputIcon}
              />
              <TextInput
                style={staffStyles.inputField}
                placeholder={
                  roleDipilih === "dosen"
                    ? "dosen@umm.ac.id atau ID Pegawai"
                    : "admin@umm.ac.id atau ID Pegawai"
                }
                placeholderTextColor={colors.textSecondary}
                value={identitas}
                onChangeText={setIdentitas}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                returnKeyType="next"
              />
            </View>

            <Text style={staffStyles.label}>Password / PIC</Text>
            <View style={staffStyles.inputRow}>
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={colors.textSecondary}
                style={staffStyles.inputIcon}
              />
              <TextInput
                style={staffStyles.inputField}
                placeholder="Masukkan Password atau PIC"
                placeholderTextColor={colors.textSecondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                editable={!loading}
                returnKeyType="done"
                onSubmitEditing={handleLoginStaff}
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword
                    ? "Sembunyikan Password"
                    : "Tampilkan Password"
                }
                hitSlop={8}
                style={staffStyles.eyeButton}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>

            <View style={staffStyles.submitWrap}>
              <AppButton
                title={`Masuk sebagai ${roleDipilih === "dosen" ? "Dosen" : "Admin"}`}
                onPress={handleLoginStaff}
                loading={loading}
                disabled={loading}
                variant="primary"
                icon="log-in-outline"
              />
            </View>

            {/* Tautan kembali ke Login Mahasiswa */}
            <Pressable
              onPress={handleKembaliMahasiswa}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel="Kembali ke Halaman Login Mahasiswa"
              style={({ pressed }) => [
                staffStyles.backStudentLink,
                pressed ? staffStyles.pressed : null,
              ]}
            >
              <Ionicons
                name="arrow-back-outline"
                size={17}
                color={colors.primary}
              />
              <Text style={staffStyles.backStudentText}>
                Kembali ke Login Mahasiswa
              </Text>
            </Pressable>
          </SurfaceCard>

          {/* Tautan Narahubung INFOKOM */}
          <Pressable
            onPress={() => router.push("/(auth)/bantuan")}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Kendala akun? Hubungi INFOKOM"
            style={({ pressed }) => [
              staffStyles.helpFooterButton,
              pressed ? staffStyles.pressed : null,
            ]}
          >
            <Ionicons
              name="help-circle-outline"
              size={18}
              color={colors.textSecondary}
            />
            <Text style={staffStyles.helpPrompt}>Kendala akun? </Text>
            <Text style={staffStyles.helpAction}>Hubungi INFOKOM</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const staffStyles = StyleSheet.create({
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
  iconBadge: {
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
    marginBottom: 4,
  },
  label: {
    ...typography.label,
    color: colors.textPrimary,
    marginTop: 12,
    marginBottom: 6,
  },
  segmentedContainer: {
    flexDirection: "row",
    backgroundColor: colors.neutralBg,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    minHeight: 42,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  segmentText: {
    ...typography.bodyMedium,
    fontSize: 13,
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
  backStudentLink: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    minHeight: 44,
    marginTop: 12,
    gap: 6,
  },
  backStudentText: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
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
