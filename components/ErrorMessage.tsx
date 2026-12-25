import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, typography } from "../constants/styles";
import { AppButton, SurfaceCard } from "./ui";

export interface ErrorMessageProps {
  pesan: string;
  onRetry: () => void;
}

export default function ErrorMessage({ pesan, onRetry }: ErrorMessageProps) {
  return (
    <SurfaceCard>
      <View style={errorStyles.wrapper}>
        <View style={errorStyles.iconCircle}>
          <Ionicons name="alert-circle-outline" size={30} color={colors.dangerText} />
        </View>
        <Text style={errorStyles.title}>Tidak Dapat Memuat Data</Text>
        <Text style={errorStyles.text}>{pesan}</Text>
      </View>
      <AppButton
        title="Coba Lagi"
        variant="primary"
        icon="refresh-outline"
        onPress={onRetry}
      />
    </SurfaceCard>
  );
}

const errorStyles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    marginBottom: 14,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.dangerBg,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  title: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  text: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
  },
});
