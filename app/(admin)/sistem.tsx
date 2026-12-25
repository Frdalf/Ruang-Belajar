import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import * as Battery from "expo-battery";
import * as Clipboard from "expo-clipboard";
import { Ionicons } from "@expo/vector-icons";
import { registerForPushNotificationsAsync } from "../../lib/notificationService";
import { colors, fontFamily, typography } from "../../constants/styles";
import {
  AppButton,
  GradientHeader,
  StatusBadge,
  SurfaceCard,
} from "../../components/ui";

export default function AdminSistemScreen() {
  // State Modul 6: Expo Push Token
  const [token, setToken] = useState<string>("");
  const [loadingToken, setLoadingToken] = useState<boolean>(false);

  // State Modul 5: Info Baterai (expo-battery)
  const [levelBaterai, setLevelBaterai] = useState<number | null>(null);

  // State Modul 5: Kamera Perangkat (expo-camera)
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>("back");

  const dapatkanToken = async () => {
    setLoadingToken(true);
    try {
      const hasil = await registerForPushNotificationsAsync();
      if (hasil !== null) {
        setToken(hasil);
      }
    } catch {
      Alert.alert(
        "Token Belum Tersedia",
        "Tidak dapat mengambil token push. Pastikan perangkat terhubung ke internet."
      );
    } finally {
      setLoadingToken(false);
    }
  };

  const salinToken = async () => {
    await Clipboard.setStringAsync(token);
    Alert.alert("Berhasil Disalin", "Expo Push Token telah disalin ke clipboard.");
  };

  const cekBaterai = async () => {
    const hasil = await Battery.getBatteryLevelAsync();
    setLevelBaterai(hasil);
  };

  const toggleCameraFacing = () => {
    setFacing((current) => (current === "back" ? "front" : "back"));
  };

  const teksPersenBaterai =
    levelBaterai === null
      ? null
      : levelBaterai === -1
        ? "Tidak tersedia di perangkat ini"
        : `${Math.round(levelBaterai * 100)}%`;

  return (
    <ScrollView
      style={sistemStyles.screen}
      contentContainerStyle={sistemStyles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <GradientHeader
        variant="maroon"
        title="Sistem & Perangkat"
        subtitle="Kelola token notifikasi, status daya baterai, dan kamera perangkat"
      />

      <View style={sistemStyles.content}>
        {/* 1. Kartu Push Notification Token */}
        <SurfaceCard style={sistemStyles.cardGap}>
          <View style={sistemStyles.cardHeaderRow}>
            <Text style={sistemStyles.cardTitle}>Push Notification Token</Text>
            <StatusBadge
              label={
                Platform.OS === "web"
                  ? "Khusus HP"
                  : token !== ""
                    ? "Terdaftar"
                    : "Belum Diambil"
              }
              tone={token !== "" ? "success" : "neutral"}
            />
          </View>
          <Text style={sistemStyles.cardSubtitle}>
            Daftarkan perangkat fisik untuk menerima notifikasi pengumuman jarak jauh.
          </Text>

          {Platform.OS === "web" ? (
            <View style={sistemStyles.emptyBox}>
              <Ionicons
                name="phone-portrait-outline"
                size={22}
                color={colors.textSecondary}
              />
              <Text style={sistemStyles.emptyText}>
                Pendaftaran token push hanya tersedia pada perangkat HP fisik.
              </Text>
            </View>
          ) : (
            <View>
              <View style={sistemStyles.tokenBox}>
                <Ionicons
                  name="notifications-circle-outline"
                  size={20}
                  color={token !== "" ? colors.primary : colors.textSecondary}
                />
                <Text
                  selectable
                  style={[
                    sistemStyles.tokenText,
                    {
                      color:
                        token !== ""
                          ? colors.textPrimary
                          : colors.textSecondary,
                    },
                  ]}
                >
                  {token !== ""
                    ? token
                    : "Belum ada token push yang diambil pada sesi ini"}
                </Text>
              </View>

              <AppButton
                title="Dapatkan Token Push"
                variant="primary"
                icon="radio-outline"
                loading={loadingToken}
                onPress={dapatkanToken}
              />

              {token !== "" ? (
                <View style={sistemStyles.btnGap}>
                  <AppButton
                    title="Salin Token"
                    variant="secondary"
                    icon="copy-outline"
                    onPress={salinToken}
                  />
                </View>
              ) : null}
            </View>
          )}
        </SurfaceCard>

        {/* 2. Kartu Info Baterai (selalu tampil terpisah dari izin kamera) */}
        <SurfaceCard style={sistemStyles.cardGap}>
          <View style={sistemStyles.cardHeaderRow}>
            <Text style={sistemStyles.cardTitle}>Informasi Daya Baterai</Text>
            <StatusBadge
              label={teksPersenBaterai ? "Terbaca" : "Siap Dicek"}
              tone={teksPersenBaterai ? "gold" : "neutral"}
            />
          </View>
          <Text style={sistemStyles.cardSubtitle}>
            Periksa kapasitas daya baterai perangkat saat ini.
          </Text>

          {teksPersenBaterai !== null ? (
            <View style={sistemStyles.batteryResultBox}>
              <Ionicons
                name="battery-charging-outline"
                size={24}
                color={colors.primary}
              />
              <Text style={sistemStyles.batteryValue}>{teksPersenBaterai}</Text>
            </View>
          ) : (
            <View style={sistemStyles.emptyBox}>
              <Ionicons
                name="battery-half-outline"
                size={22}
                color={colors.textSecondary}
              />
              <Text style={sistemStyles.emptyText}>
                Tekan tombol di bawah untuk membaca persentase baterai.
              </Text>
            </View>
          )}

          <AppButton
            title="Cek Baterai"
            variant="secondary"
            icon="flash-outline"
            onPress={cekBaterai}
          />
        </SurfaceCard>

        {/* 3. Kartu Kamera Admin (expo-camera) */}
        <SurfaceCard style={sistemStyles.cardGap}>
          <View style={sistemStyles.cardHeaderRow}>
            <Text style={sistemStyles.cardTitle}>Kamera Perangkat</Text>
            <StatusBadge
              label={
                !permission
                  ? "Memuat"
                  : permission.granted
                    ? facing === "back"
                      ? "Belakang"
                      : "Depan"
                    : "Perlu Izin"
              }
              tone={permission?.granted ? "success" : "warning"}
            />
          </View>
          <Text style={sistemStyles.cardSubtitle}>
            Pratinjau kamera perangkat untuk pemindaian dan dokumentasi akademik.
          </Text>

          {!permission ? (
            <View style={sistemStyles.emptyBox}>
              <Text style={sistemStyles.emptyText}>
                Memeriksa status izin kamera perangkat...
              </Text>
            </View>
          ) : !permission.granted ? (
            <View>
              <View style={sistemStyles.emptyBox}>
                <Ionicons
                  name="camera-outline"
                  size={24}
                  color={colors.textSecondary}
                />
                <Text style={sistemStyles.emptyText}>
                  Aplikasi membutuhkan izin akses kamera untuk menampilkan pratinjau.
                </Text>
              </View>
              <AppButton
                title="Beri Izin Kamera"
                variant="primary"
                icon="camera-outline"
                onPress={requestPermission}
              />
            </View>
          ) : (
            <View>
              {/* Tinggi tetap 300 dp wajib di dalam ScrollView */}
              <View style={sistemStyles.cameraFrame}>
                <CameraView style={sistemStyles.cameraView} facing={facing} />
              </View>

              <AppButton
                title="Balik Kamera"
                variant="secondary"
                icon="camera-reverse-outline"
                onPress={toggleCameraFacing}
              />
            </View>
          )}
        </SurfaceCard>
      </View>
    </ScrollView>
  );
}

const sistemStyles = StyleSheet.create({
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
  cardGap: {
    marginBottom: 14,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  cardTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  cardSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  tokenBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.neutralBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  tokenText: {
    ...typography.caption,
    fontFamily: fontFamily.medium,
    flex: 1,
  },
  btnGap: {
    marginTop: 10,
  },
  emptyBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.neutralBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  emptyText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  batteryResultBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.accentGoldLight,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  batteryValue: {
    ...typography.h1,
    color: colors.primary,
    fontVariant: ["tabular-nums"],
  },
  cameraFrame: {
    height: 300,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#111827",
    marginBottom: 12,
  },
  cameraView: {
    flex: 1,
  },
});
