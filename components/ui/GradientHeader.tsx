import React, { ReactNode } from "react";
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors, typography } from "../../constants/styles";

export type GradientHeaderVariant = "maroon" | "hero" | "gold";

export interface GradientHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  variant?: GradientHeaderVariant;
  icon?: keyof typeof Ionicons.glyphMap;
  onBack?: () => void;
  rightAction?: ReactNode;
  children?: ReactNode;
  curved?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function GradientHeader({
  title,
  subtitle,
  eyebrow,
  variant = "maroon",
  icon,
  onBack,
  rightAction,
  children,
  curved = true,
  style,
}: GradientHeaderProps) {
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top, 16) + 12;

  const gradientColors =
    variant === "hero"
      ? colors.heroGradient
      : variant === "gold"
        ? colors.goldGradient
        : colors.maroonGradient;

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        headerStyles.container,
        { paddingTop: topPadding },
        curved ? headerStyles.curved : null,
        style,
      ]}
    >
      <View style={headerStyles.topRow}>
        <View style={headerStyles.titleGroup}>
          {onBack ? (
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
              style={({ pressed }) => [
                headerStyles.backButton,
                pressed ? headerStyles.pressed : null,
              ]}
            >
              <Ionicons name="arrow-back" size={20} color={colors.textOnPrimary} />
            </Pressable>
          ) : icon ? (
            <View style={headerStyles.iconBadge}>
              <Ionicons name={icon} size={24} color={colors.textOnPrimary} />
            </View>
          ) : null}

          <View style={headerStyles.textColumn}>
            {eyebrow ? <Text style={headerStyles.eyebrow}>{eyebrow}</Text> : null}
            <Text style={headerStyles.title}>{title}</Text>
            {subtitle ? <Text style={headerStyles.subtitle}>{subtitle}</Text> : null}
          </View>
        </View>

        {rightAction ? <View style={headerStyles.rightSlot}>{rightAction}</View> : null}
      </View>

      {children ? <View style={headerStyles.childrenSlot}>{children}</View> : null}
    </LinearGradient>
  );
}

const headerStyles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  curved: {
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  titleGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surfaceGlass,
    justifyContent: "center",
    alignItems: "center",
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.surfaceGlass,
    justifyContent: "center",
    alignItems: "center",
  },
  pressed: {
    opacity: 0.8,
  },
  textColumn: {
    flex: 1,
  },
  eyebrow: {
    ...typography.label,
    color: colors.accentGoldLight,
    marginBottom: 2,
  },
  title: {
    ...typography.display,
    color: colors.textOnPrimary,
  },
  subtitle: {
    ...typography.body,
    color: "rgba(255, 255, 255, 0.88)",
    marginTop: 2,
  },
  rightSlot: {
    alignItems: "flex-end",
    justifyContent: "center",
  },
  childrenSlot: {
    marginTop: 16,
  },
});

export default GradientHeader;
