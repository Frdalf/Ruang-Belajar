import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fontFamily, typography } from "../../constants/styles";

export type AppButtonVariant = "primary" | "secondary" | "danger";

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: "left" | "right";
  loading?: boolean;
  disabled?: boolean;
  /** Jika true pada varian "danger", tombol memakai latar marun solid (khusus Sign Out/Logout). */
  solidDanger?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function AppButton({
  title,
  onPress,
  variant = "primary",
  icon,
  iconPosition = "left",
  loading = false,
  disabled = false,
  solidDanger = false,
  fullWidth = true,
  accessibilityLabel,
  style,
  textStyle,
}: AppButtonProps) {
  const isDisabled = disabled || loading;

  const getVariantConfig = () => {
    if (variant === "secondary") {
      return {
        container: buttonStyles.secondaryContainer,
        contentColor: colors.primary,
      };
    }
    if (variant === "danger") {
      if (solidDanger) {
        return {
          container: buttonStyles.primaryContainer,
          contentColor: colors.textOnPrimary,
        };
      }
      return {
        container: buttonStyles.dangerContainer,
        contentColor: colors.dangerText,
      };
    }
    return {
      container: buttonStyles.primaryContainer,
      contentColor: colors.textOnPrimary,
    };
  };

  const { container, contentColor } = getVariantConfig();

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        buttonStyles.base,
        container,
        fullWidth ? buttonStyles.fullWidth : buttonStyles.autoWidth,
        pressed && !isDisabled ? buttonStyles.pressed : null,
        isDisabled ? buttonStyles.disabled : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={contentColor} />
      ) : icon && iconPosition === "left" ? (
        <Ionicons name={icon} size={18} color={contentColor} />
      ) : null}

      <Text style={[buttonStyles.label, { color: contentColor }, textStyle]}>
        {title}
      </Text>

      {!loading && icon && iconPosition === "right" ? (
        <Ionicons name={icon} size={18} color={contentColor} />
      ) : null}
    </Pressable>
  );
}

const buttonStyles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  fullWidth: {
    width: "100%",
  },
  autoWidth: {
    alignSelf: "flex-start",
  },
  primaryContainer: {
    backgroundColor: colors.primary,
  },
  secondaryContainer: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  dangerContainer: {
    backgroundColor: colors.dangerBg,
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.55,
  },
  label: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
  },
});

export default AppButton;
