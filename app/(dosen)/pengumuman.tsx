import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getPostsApi } from "../../services/dosenService";
import { ApiPost } from "../../types/api";
import { delay } from "../../utils/delay";
import { colors, fontFamily, typography } from "../../constants/styles";
import { useResponsive } from "../../hooks/useResponsive";
import {
  PengumumanLokal,
  useClassData,
} from "../../context/ClassDataContext";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import {
  AppButton,
  GradientHeader,
  StatusBadge,
  SurfaceCard,
} from "../../components/ui";

const TANGGAL_SIARAN_API = [
  "19 Des 2026",
  "16 Des 2026",
  "12 Des 2026",
  "08 Des 2026",
  "04 Des 2026",
];

function ramahErrorPengumuman(pesan: string): string {
  const lower = pesan.toLowerCase();
  if (lower.includes("koneksi") || lower.includes("network")) {
    return "Koneksi internet sedang terputus. Periksa jaringan Anda lalu tekan Coba Lagi.";
  }
  return "Gagal memuat buletin akademik tambahan. Silakan muat ulang sebentar lagi.";
}

export default function DosenPengumumanAkademikScreen() {
  const { pengumumanAkademik, sinkronkanPengumuman } = useClassData();
  const { isCompact, contentMaxWidth, horizontalPadding } = useResponsive();

  const [postApi, setPostApi] = useState<ApiPost[]>([]);
  const [loadingApi, setLoadingApi] = useState<boolean>(true);
  const [errorApi, setErrorApi] = useState<string>("");

  const muatPengumumanAkademik = async () => {
    setLoadingApi(true);
    setErrorApi("");
    try {
      await Promise.all([sinkronkanPengumuman(), delay(400)]);
      const hasil = await getPostsApi();
      setPostApi(hasil.posts);
    } catch (pesan) {
      setErrorApi(ramahErrorPengumuman(String(pesan)));
    } finally {
      setLoadingApi(false);
    }
  };

  useEffect(() => {
    muatPengumumanAkademik();
  }, []);

  // Kartu Pengumuman Akademik Resmi yang ditambahkan oleh Admin
  const renderPengumumanAdminCard = (item: PengumumanLokal) => (
    <SurfaceCard key={item.id} style={pengumumanStyles.cardGap}>
      <View style={pengumumanStyles.cardTopRow}>
        <View style={pengumumanStyles.authorRow}>
          <View style={pengumumanStyles.iconBadgeAdmin}>
            <Ionicons
              name="shield-checkmark-outline"
              size={18}
              color={colors.primary}
            />
          </View>
          <View style={pengumumanStyles.authorCol}>
            <Text style={pengumumanStyles.authorName}>{item.penulis}</Text>
            <Text style={pengumumanStyles.dateCaption}>
              Diunggah {item.tanggalUnggah} · Seluruh Kelas
            </Text>
          </View>
        </View>
        <StatusBadge label="Resmi Admin" tone="primary" />
      </View>

      <Text style={pengumumanStyles.postTitle}>{item.judul}</Text>
      <Text style={pengumumanStyles.postBody}>{item.isi}</Text>
      {item.updatedAt ? (
        <Text style={pengumumanStyles.editedCaption}>
          Diedit · {item.updatedAt}
        </Text>
      ) : null}
    </SurfaceCard>
  );

  // Custom function Modul 1 & 3: kartu buletin akademik eksternal dari ApiPost
  const renderBuletinApiCard = (item: ApiPost, idx: number) => (
    <SurfaceCard key={`api-${item.id}`} style={pengumumanStyles.cardGap}>
      <View style={pengumumanStyles.cardTopRow}>
        <View style={pengumumanStyles.authorRow}>
          <View style={pengumumanStyles.iconBadgeGold}>
            <Ionicons
              name="megaphone-outline"
              size={18}
              color={colors.accentGoldDark}
            />
          </View>
          <View style={pengumumanStyles.authorCol}>
            <Text style={pengumumanStyles.authorName}>
              Biro Akademik Universitas
            </Text>
            <Text style={pengumumanStyles.dateCaption}>
              Diunggah {TANGGAL_SIARAN_API[idx] ?? "01 Des 2026"} · Lintas Kelas
            </Text>
          </View>
        </View>
        <StatusBadge label={`Siaran #${item.id}`} tone="gold" />
      </View>

      <Text style={pengumumanStyles.postTitle}>{item.title}</Text>
      <Text style={pengumumanStyles.postBody}>{item.body}</Text>
    </SurfaceCard>
  );

  return (
    <ScrollView
      style={pengumumanStyles.screen}
      contentContainerStyle={pengumumanStyles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <GradientHeader
        variant="maroon"
        eyebrow="Informasi Terpusat Universitas"
        title="Pengumuman Akademik"
        subtitle="Informasi penting dari Admin yang berlaku bagi seluruh kelas"
      />

      <View
        style={[
          pengumumanStyles.content,
          {
            paddingHorizontal: horizontalPadding,
            maxWidth: contentMaxWidth,
            width: "100%",
            alignSelf: "center",
          },
        ]}
      >
        {/* Info Pembeda Pengumuman Akademik vs Pengumuman Kelas */}
        <SurfaceCard variant="tintedGold" style={pengumumanStyles.infoBanner}>
          <View style={pengumumanStyles.infoBannerRow}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={colors.accentGoldDark}
            />
            <Text style={pengumumanStyles.infoBannerText}>
              Pengumuman Akademik diterbitkan oleh Admin untuk seluruh dosen dan kelas. Untuk membuat pengumuman khusus kelas tertentu, buka detail kelas lalu pilih tab Forum.
            </Text>
          </View>
        </SurfaceCard>

        <View style={pengumumanStyles.feedHeader}>
          <Text
            style={pengumumanStyles.feedHeading}
            numberOfLines={2}
          >
            Pengumuman Resmi Admin
          </Text>
          <Pressable
            onPress={muatPengumumanAkademik}
            accessibilityRole="button"
            accessibilityLabel="Segarkan pengumuman"
            style={({ pressed }) => [
              pengumumanStyles.refreshChip,
              pressed ? { opacity: 0.78 } : null,
            ]}
          >
            <Ionicons name="refresh-outline" size={16} color={colors.primary} />
            {!isCompact ? (
              <Text style={pengumumanStyles.refreshChipText}>Segarkan</Text>
            ) : null}
          </Pressable>
        </View>

        {/* Daftar Pengumuman Akademik dari Admin (sama untuk setiap akun Dosen) */}
        {pengumumanAkademik.map((item) => renderPengumumanAdminCard(item))}

        {/* Buletin Akademik Eksternal (Modul 3 GET /posts) */}
        <Text style={pengumumanStyles.subSectionHeading}>
          Buletin Akademik Kampus
        </Text>

        {loadingApi ? (
          <Loading />
        ) : errorApi !== "" ? (
          <ErrorMessage pesan={errorApi} onRetry={muatPengumumanAkademik} />
        ) : (
          postApi.map((item, idx) => renderBuletinApiCard(item, idx))
        )}
      </View>
    </ScrollView>
  );
}

const pengumumanStyles = StyleSheet.create({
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
  infoBanner: {
    marginBottom: 16,
  },
  infoBannerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  infoBannerText: {
    ...typography.caption,
    color: colors.textPrimary,
    flex: 1,
  },
  feedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    gap: 10,
  },
  feedHeading: {
    ...typography.h1,
    color: colors.textPrimary,
    flex: 1,
    flexShrink: 1,
  },
  refreshChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 36,
    flexShrink: 0,
  },
  refreshChipText: {
    ...typography.label,
    color: colors.primary,
  },
  subSectionHeading: {
    ...typography.h1,
    color: colors.textPrimary,
    marginTop: 8,
    marginBottom: 12,
  },
  cardGap: {
    marginBottom: 12,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 10,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  authorCol: {
    flex: 1,
  },
  authorName: {
    ...typography.label,
    color: colors.textPrimary,
  },
  dateCaption: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 1,
    fontVariant: ["tabular-nums"],
  },
  iconBadgeAdmin: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  iconBadgeGold: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.accentGoldLight,
    justifyContent: "center",
    alignItems: "center",
  },
  postTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  postBody: {
    ...typography.body,
    color: colors.textSecondary,
  },
  editedCaption: {
    ...typography.caption,
    color: colors.textSecondary,
    fontStyle: "italic",
    marginTop: 8,
    fontVariant: ["tabular-nums"],
  },
});
