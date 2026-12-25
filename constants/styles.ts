// DESIGN SYSTEM & EXTERNAL STYLE — UMM Class (Tema Visual myUMM)
import { Platform, StyleSheet, ViewStyle } from "react-native";

export const colors = {
  // Brand UMM
  primary: "#A30D24",
  primaryDark: "#7D091B",
  primaryLight: "#FDE8EC",
  accentGold: "#C8A236",
  accentGoldDark: "#A88420",
  accentGoldLight: "#FDF6DC",

  // Gradient Stops
  heroGradient: ["#A30D24", "#C95D3A", "#C9A23C"] as const,
  goldGradient: ["#D9B64E", "#B89028"] as const,
  maroonGradient: ["#A30D24", "#7D091B"] as const,

  // Surface & Glass
  background: "#F5F6F8",
  surface: "#FFFFFF",
  surfaceGlass: "rgba(255, 255, 255, 0.24)",
  surfaceGlassStrong: "rgba(255, 255, 255, 0.80)",
  border: "#E5E7EB",

  // Text
  textPrimary: "#1F2937",
  textSecondary: "#6B7280",
  textOnPrimary: "#FFFFFF",

  // Semantic (Pastel Badge)
  successBg: "#DCFCE7",
  successText: "#166534",
  warningBg: "#FEF3C7",
  warningText: "#B45309",
  dangerBg: "#FEE2E2",
  dangerText: "#B91C1C",
  neutralBg: "#F3F4F6",
  neutralText: "#6B7280",
  infoBg: "#DBEAFE",
  infoText: "#1D4ED8",

  // Alias kompatibilitas komponen Modul 1–6 selama transisi bertahap
  accent: "#C8A236",
  card: "#FFFFFF",
  text: "#1F2937",
  textMuted: "#6B7280",
  white: "#FFFFFF",
  mahasiswa: "#2563EB",
  dosen: "#16A34A",
  admin: "#A30D24",
};

export const fontFamily = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semiBold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
} as const;

export const typography = {
  display: { fontFamily: fontFamily.bold, fontSize: 22, lineHeight: 28 },
  h1: { fontFamily: fontFamily.bold, fontSize: 18, lineHeight: 24 },
  h2: { fontFamily: fontFamily.semiBold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  bodyMedium: { fontFamily: fontFamily.medium, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fontFamily.semiBold, fontSize: 12, lineHeight: 16 },
  caption: { fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  tabLabel: { fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 14 },
} as const;

// Bayangan halus lintas platform untuk permukaan kartu
export const cardShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: "#111827",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  android: {
    elevation: 2,
    shadowColor: "#111827",
  },
  default: {
    shadowColor: "#111827",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
}) as ViewStyle;

export const styles = StyleSheet.create({
  // Pembungkus utama satu halaman/section
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  // Kotak putih berisi informasi (kartu)
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow,
  },
  // Judul besar tiap section
  sectionTitle: {
    ...typography.h1,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  // Teks kecil di bawah judul
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  // Tombol standar (kompatibilitas komponen lama; layar baru memakai AppButton)
  button: {
    backgroundColor: colors.accentGoldLight,
    borderWidth: 1,
    borderColor: colors.accentGold,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  buttonText: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
  },
  // Label kecil (kompatibilitas komponen lama; layar baru memakai StatusBadge)
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    minWidth: 84,
    alignItems: "center",
    backgroundColor: colors.primary,
  },
  badgeText: {
    ...typography.label,
    color: colors.textOnPrimary,
  },
  // Input teks standar
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
});
