import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { colors, typography } from "../constants/styles";
import { SurfaceCard } from "./ui";

export default function Loading() {
  return (
    <SurfaceCard>
      <View style={loadingStyles.wrapper}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={loadingStyles.text}>Memuat data...</Text>
      </View>
    </SurfaceCard>
  );
}

const loadingStyles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  text: {
    ...typography.body,
    marginTop: 10,
    color: colors.textSecondary,
  },
});
