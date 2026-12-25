import React from "react";
import { StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, typography } from "../../constants/styles";
import { Role, StatusTugas } from "../../constants/types";

export type BadgeTone =
  | "success"
  | "warning"
  | "danger"
  | "neutral"
  | "primary"
  | "gold"
  | "info";

export interface StatusBadgeProps {
  label?: string;
  tone?: BadgeTone;
  status?: StatusTugas;
  role?: Role;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

function resolveFromStatus(status: StatusTugas): { tone: BadgeTone; defaultLabel: string } {
  switch (status) {
    case "dinilai":
      return { tone: "success", defaultLabel: "Dinilai" };
    case "dikumpulkan":
      return { tone: "warning", defaultLabel: "Dikumpulkan" };
    case "belum":
      return { tone: "danger", defaultLabel: "Belum" };
  }
}

function resolveFromRole(role: Role): { tone: BadgeTone; defaultLabel: string } {
  switch (role) {
    case "mahasiswa":
      return { tone: "info", defaultLabel: "Mahasiswa" };
    case "dosen":
      return { tone: "success", defaultLabel: "Dosen" };
    case "admin":
      return { tone: "primary", defaultLabel: "Admin" };
  }
}

function getTonePalette(tone: BadgeTone): { bg: string; fg: string } {
  switch (tone) {
    case "success":
      return { bg: colors.successBg, fg: colors.successText };
    case "warning":
      return { bg: colors.warningBg, fg: colors.warningText };
    case "danger":
      return { bg: colors.dangerBg, fg: colors.dangerText };
    case "primary":
      return { bg: colors.primaryLight, fg: colors.primary };
    case "gold":
      return { bg: colors.accentGoldLight, fg: colors.accentGoldDark };
    case "info":
      return { bg: colors.infoBg, fg: colors.infoText };
    case "neutral":
    default:
      return { bg: colors.neutralBg, fg: colors.neutralText };
  }
}

export function StatusBadge({
  label,
  tone,
  status,
  role,
  icon,
  style,
  textStyle,
}: StatusBadgeProps) {
  let resolvedTone: BadgeTone = tone ?? "neutral";
  let resolvedLabel = label ?? "";

  if (status) {
    const statusInfo = resolveFromStatus(status);
    if (!tone) resolvedTone = statusInfo.tone;
    if (!label) resolvedLabel = statusInfo.defaultLabel;
  } else if (role) {
    const roleInfo = resolveFromRole(role);
    if (!tone) resolvedTone = roleInfo.tone;
    if (!label) resolvedLabel = roleInfo.defaultLabel;
  }

  const { bg, fg } = getTonePalette(resolvedTone);

  return (
    <View style={[badgeStyles.pill, { backgroundColor: bg }, style]}>
      {icon ? <Ionicons name={icon} size={13} color={fg} /> : null}
      <Text style={[badgeStyles.text, { color: fg }, textStyle]}>{resolvedLabel}</Text>
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  text: {
    ...typography.label,
  },
});

export default StatusBadge;
