// HALAMAN INFORMASI NARAHUBUNG INFOKOM — UMM Class
import React from "react";
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { colors, fontFamily, typography } from "../../constants/styles";
import {
  AppButton,
  GradientHeader,
  StatusBadge,
  SurfaceCard,
} from "../../components/ui";

export default function BantuanInfokomScreen() {
  const router = useRouter();

  const handleKembali = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(auth)/login");
    }
  };

  const bukaTautan = async (url: string, fallbackInfo: string) => {
    try {
      const didukung = await Linking.canOpenURL(url);
      if (didukung) {
        await Linking.openURL(url);
      } else {
        await Linking.openURL(url);
      }
    } catch {
      Alert.alert("Tidak Dapat Membuka Tautan", fallbackInfo);
    }
  };

  const salinKontak = async (teks: string, label: string) => {
    await Clipboard.setStringAsync(teks);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Disalin", `${label} (${teks}) berhasil disalin ke clipboard.`);
  };

  return (
    <ScrollView
      style={bantuanStyles.screen}
      contentContainerStyle={bantuanStyles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <GradientHeader
        variant="maroon"
        eyebrow="Pusat Layanan Akademik"
        title="Bantuan & Narahubung"
        subtitle="Informasi akun dan kredensial sivitas akademika UMM"
        onBack={handleKembali}
      />

      <View style={bantuanStyles.content}>
        {/* Kartu Instruksi Kebijakan Akun Universitas */}
        <SurfaceCard variant="tintedGold" style={bantuanStyles.cardGap}>
          <View style={bantuanStyles.noticeHeader}>
            <View style={bantuanStyles.noticeIconBox}>
              <Ionicons
                name="shield-checkmark-outline"
                size={22}
                color={colors.accentGoldDark}
              />
            </View>
            <Text style={bantuanStyles.noticeTitle}>
              Pengelolaan Akun Terpusat
            </Text>
          </View>
          <Text style={bantuanStyles.noticeBody}>
            Aplikasi UMM Class menggunakan akun resmi lingkup Universitas Muhammadiyah Malang. Pembuatan akun baru, aktivasi sivitas, serta penanganan kendala kredensial (NIM, PIC, ID Pegawai, maupun Password) ditangani langsung oleh pihak administrasi kampus.
          </Text>
        </SurfaceCard>

        {/* Kartu Informasi Biro Informasi dan Komunikasi (INFOKOM) */}
        <SurfaceCard style={bantuanStyles.cardGap}>
          <View style={bantuanStyles.cardTopRow}>
            <Text style={bantuanStyles.orgTitle}>
              Biro Informasi dan Komunikasi (INFOKOM)
            </Text>
            <StatusBadge label="Resmi UMM" tone="primary" />
          </View>
          <Text style={bantuanStyles.orgSubtitle}>
            Silakan hubungi kanal layanan resmi di bawah ini pada jam operasional kerja:
          </Text>

          {/* 1. Call Center: Call, SMS, WA (chat only) */}
          <View style={bantuanStyles.contactBlock}>
            <View style={bantuanStyles.contactRow}>
              <View style={bantuanStyles.iconCircle}>
                <Ionicons name="call-outline" size={20} color={colors.primary} />
              </View>
              <View style={bantuanStyles.contactTextCol}>
                <Text style={bantuanStyles.contactLabel}>Call Center</Text>
                <Text selectable style={bantuanStyles.contactValue}>
                  085138027582
                </Text>
                <Text style={bantuanStyles.contactNote}>
                  Call, SMS, WA (chat only)
                </Text>
              </View>
            </View>

            <View style={bantuanStyles.quickActionsRow}>
              <Pressable
                onPress={() =>
                  bukaTautan(
                    "tel:085138027582",
                    "Hubungi nomor 085138027582 melalui aplikasi Telepon perangkat Anda."
                  )
                }
                accessibilityRole="link"
                accessibilityLabel="Telepon Call Center INFOKOM 085138027582"
                style={({ pressed }) => [
                  bantuanStyles.actionChipPrimary,
                  pressed ? bantuanStyles.pressed : null,
                ]}
              >
                <Ionicons
                  name="call-outline"
                  size={15}
                  color={colors.textOnPrimary}
                />
                <Text style={bantuanStyles.actionChipPrimaryText}>Telepon</Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  bukaTautan(
                    "https://wa.me/6285138027582",
                    "Kirim pesan WhatsApp (chat only) ke nomor 085138027582."
                  )
                }
                accessibilityRole="link"
                accessibilityLabel="Chat WhatsApp INFOKOM 085138027582"
                style={({ pressed }) => [
                  bantuanStyles.actionChipWa,
                  pressed ? bantuanStyles.pressed : null,
                ]}
              >
                <Ionicons
                  name="logo-whatsapp"
                  size={15}
                  color={colors.successText}
                />
                <Text style={bantuanStyles.actionChipWaText}>
                  WA (Chat Only)
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  bukaTautan(
                    "sms:085138027582",
                    "Kirim SMS ke nomor 085138027582."
                  )
                }
                accessibilityRole="link"
                accessibilityLabel="Kirim SMS ke INFOKOM 085138027582"
                style={({ pressed }) => [
                  bantuanStyles.actionChipNeutral,
                  pressed ? bantuanStyles.pressed : null,
                ]}
              >
                <Ionicons
                  name="chatbox-ellipses-outline"
                  size={15}
                  color={colors.textPrimary}
                />
                <Text style={bantuanStyles.actionChipNeutralText}>SMS</Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  salinKontak("085138027582", "Nomor Call Center INFOKOM")
                }
                accessibilityRole="button"
                accessibilityLabel="Salin nomor INFOKOM 085138027582"
                style={({ pressed }) => [
                  bantuanStyles.actionChipNeutral,
                  pressed ? bantuanStyles.pressed : null,
                ]}
              >
                <Ionicons
                  name="copy-outline"
                  size={15}
                  color={colors.primary}
                />
                <Text style={bantuanStyles.actionChipNeutralText}>Salin</Text>
              </Pressable>
            </View>
          </View>

          {/* 2. Email */}
          <Pressable
            onPress={() =>
              bukaTautan(
                "mailto:infokom@umm.ac.id",
                "Kirim email ke alamat infokom@umm.ac.id."
              )
            }
            accessibilityRole="link"
            accessibilityLabel="Kirim email ke infokom@umm.ac.id"
            style={({ pressed }) => [
              bantuanStyles.clickableRow,
              pressed ? bantuanStyles.pressed : null,
            ]}
          >
            <View style={bantuanStyles.iconCircle}>
              <Ionicons name="mail-outline" size={20} color={colors.primary} />
            </View>
            <View style={bantuanStyles.contactTextCol}>
              <Text style={bantuanStyles.contactLabel}>Email Resmi</Text>
              <Text style={bantuanStyles.linkValue}>infokom@umm.ac.id</Text>
            </View>
            <Pressable
              onPress={() =>
                salinKontak("infokom@umm.ac.id", "Email INFOKOM")
              }
              hitSlop={8}
              style={{ marginRight: 6 }}
            >
              <Ionicons name="copy-outline" size={18} color={colors.primary} />
            </Pressable>
            <Ionicons
              name="open-outline"
              size={18}
              color={colors.primary}
            />
          </Pressable>

          {/* 3. Website */}
          <Pressable
            onPress={() =>
              bukaTautan(
                "https://infokom.umm.ac.id",
                "Buka laman https://infokom.umm.ac.id pada peramban Anda."
              )
            }
            accessibilityRole="link"
            accessibilityLabel="Buka website infokom.umm.ac.id"
            style={({ pressed }) => [
              bantuanStyles.clickableRow,
              pressed ? bantuanStyles.pressed : null,
            ]}
          >
            <View style={bantuanStyles.iconCircle}>
              <Ionicons name="globe-outline" size={20} color={colors.primary} />
            </View>
            <View style={bantuanStyles.contactTextCol}>
              <Text style={bantuanStyles.contactLabel}>Website</Text>
              <Text style={bantuanStyles.linkValue}>infokom.umm.ac.id</Text>
            </View>
            <Ionicons
              name="open-outline"
              size={18}
              color={colors.primary}
            />
          </Pressable>

          {/* 4. Jam Layanan */}
          <View style={bantuanStyles.hoursBox}>
            <View style={bantuanStyles.hoursHeader}>
              <Ionicons
                name="time-outline"
                size={18}
                color={colors.primary}
              />
              <Text style={bantuanStyles.hoursTitle}>Jam Layanan</Text>
            </View>

            <View style={bantuanStyles.hoursRow}>
              <Text style={bantuanStyles.hoursDay}>Senin – Jumat</Text>
              <Text style={bantuanStyles.hoursTime}>08:00 – 16:00 WIB</Text>
            </View>

            <View style={bantuanStyles.hoursRow}>
              <Text style={bantuanStyles.hoursDay}>Sabtu</Text>
              <Text style={bantuanStyles.hoursTime}>08:00 – 12:00 WIB</Text>
            </View>
          </View>
        </SurfaceCard>

        <AppButton
          title="Kembali ke Halaman Masuk"
          variant="secondary"
          icon="arrow-back-outline"
          onPress={handleKembali}
        />
      </View>
    </ScrollView>
  );
}

const bantuanStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  content: {
    padding: 16,
  },
  cardGap: {
    marginBottom: 14,
  },
  noticeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  noticeIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(200, 162, 54, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  noticeTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    flex: 1,
  },
  noticeBody: {
    ...typography.body,
    color: colors.textPrimary,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 4,
  },
  orgTitle: {
    ...typography.h1,
    color: colors.textPrimary,
    flex: 1,
  },
  orgSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: 14,
  },
  contactBlock: {
    backgroundColor: colors.background,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 10,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  contactTextCol: {
    flex: 1,
  },
  contactLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  contactValue: {
    ...typography.h2,
    color: colors.textPrimary,
    fontVariant: ["tabular-nums"],
    marginTop: 1,
  },
  contactNote: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  quickActionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  actionChipPrimary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  actionChipPrimaryText: {
    ...typography.label,
    color: colors.textOnPrimary,
  },
  actionChipWa: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.successBg,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  actionChipWaText: {
    ...typography.label,
    color: colors.successText,
  },
  actionChipNeutral: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  actionChipNeutralText: {
    ...typography.label,
    color: colors.textPrimary,
  },
  clickableRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.background,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 10,
  },
  linkValue: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
    marginTop: 2,
  },
  hoursBox: {
    marginTop: 4,
    backgroundColor: colors.primaryLight,
    borderRadius: 14,
    padding: 14,
  },
  hoursHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  hoursTitle: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
  },
  hoursRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  hoursDay: {
    ...typography.body,
    color: colors.textPrimary,
  },
  hoursTime: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
    fontVariant: ["tabular-nums"],
  },
  pressed: {
    opacity: 0.78,
  },
});
