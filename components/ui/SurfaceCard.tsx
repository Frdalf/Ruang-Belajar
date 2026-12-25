import React, { ReactNode } from "react";
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { cardShadow, colors } from "../../constants/styles";

export type SurfaceCardVariant = "default" | "outlined" | "tintedGold" | "tintedPrimary";

export interface SurfaceCardProps {
  children: ReactNode;
  onPress?: () => void;
  variant?: SurfaceCardVariant;
  padding?: number;
  radius?: number;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function SurfaceCard({
  children,
  onPress,
  variant = "default",
  padding = 16,
  radius = 18,
  accessibilityLabel,
  style,
}: SurfaceCardProps) {
  const variantStyle =
    variant === "tintedGold"
      ? cardStyles.tintedGold
      : variant === "tintedPrimary"
        ? cardStyles.tintedPrimary
        : variant === "outlined"
          ? cardStyles.outlined
          : cardStyles.defaultSurface;

  const baseStyle: StyleProp<ViewStyle> = [
    cardStyles.base,
    variantStyle,
    { padding, borderRadius: radius },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [baseStyle, pressed ? cardStyles.pressed : null]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={baseStyle}>{children}</View>;
}

const cardStyles = StyleSheet.create({
  base: {
    borderWidth: 1,
  },
  defaultSurface: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    ...cardShadow,
  },
  outlined: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  tintedGold: {
    backgroundColor: colors.accentGoldLight,
    borderColor: colors.accentGold,
  },
  tintedPrimary: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.92,
  },
});

export default SurfaceCard;
