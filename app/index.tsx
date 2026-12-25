import React, { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { colors, typography } from "../constants/styles";
import { useAuth } from "../context/AuthContext";
import { AppButton, GradientHeader, SurfaceCard } from "../components/ui";

export default function Index() {
  const { session, role, signOut } = useAuth();
  const router = useRouter();
  const [loadingKeluar, setLoadingKeluar] = useState<boolean>(false);

  // Redirect otomatis ke tab default role jika sesi & role sudah tersedia
  useEffect(() => {
    if (session && role !== null) {
      if (role === "admin") {
        router.replace("/(admin)");
      } else if (role === "dosen") {
        router.replace("/(dosen)");
      } else {
        router.replace("/(mahasiswa)");
      }
    }
  }, [session, role]);

  const keluar = async () => {
    setLoadingKeluar(true);
    await signOut();
    setLoadingKeluar(false);
  };

  // Kasus khusus: sudah login tetapi akun tidak punya role (akun lama sebelum Modul 4)
  if (session && role === null) {
    return (
      <ScrollView style={homeStyles.screen}>
        <GradientHeader
          variant="hero"
          title="UMM Class"
          subtitle="Ruang kelas online mahasiswa UMM"
          icon="school"
        />

        <View style={homeStyles.content}>
          <SurfaceCard>
            <Text style={homeStyles.noticeTitle}>Peran Akun Belum Terdaftar</Text>
            <Text style={homeStyles.noticeBody}>
              Akun ini belum memiliki peran akademik aktif. Silakan keluar dan hubungi Biro INFOKOM untuk sinkronisasi akun Anda.
            </Text>
            <AppButton
              title={loadingKeluar ? "Keluar..." : "Keluar"}
              variant="danger"
              solidDanger
              icon="log-out-outline"
              loading={loadingKeluar}
              onPress={keluar}
            />
          </SurfaceCard>
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={homeStyles.screen}>
      <GradientHeader
        variant="hero"
        title="UMM Class"
        subtitle="Ruang kelas online mahasiswa UMM"
        icon="school"
      />
      <View style={homeStyles.redirectBody}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={homeStyles.redirectText}>Mengarahkan ke ruang belajar Anda...</Text>
      </View>
    </View>
  );
}

const homeStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
  },
  noticeTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  noticeBody: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  redirectBody: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  redirectText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 12,
    textAlign: "center",
  },
});
