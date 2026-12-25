// HOOK RESPONSIVE RINGAN — UMM Class (Handphone, Tablet, & Web/Layar Lebar)
import { useWindowDimensions } from "react-native";

export interface ResponsiveInfo {
  width: number;
  height: number;
  /** Layar HP sempit (< 380 dp) */
  isCompact: boolean;
  /** Layar tablet / lipat (>= 768 dp) */
  isTablet: boolean;
  /** Layar besar / desktop web (>= 1024 dp) */
  isLarge: boolean;
  /** Lebar maksimum konten untuk dashboard / list */
  contentMaxWidth: number;
  /** Lebar maksimum konten untuk form / auth / detail */
  formMaxWidth: number;
  /** Padding horizontal adaptif (16 di HP, 24 di tablet, 32 di layar besar) */
  horizontalPadding: number;
}

export function useResponsive(): ResponsiveInfo {
  const { width, height } = useWindowDimensions();
  const isCompact = width < 380;
  const isTablet = width >= 768;
  const isLarge = width >= 1024;

  const horizontalPadding = isLarge ? 32 : isTablet ? 24 : 16;

  return {
    width,
    height,
    isCompact,
    isTablet,
    isLarge,
    contentMaxWidth: 1000,
    formMaxWidth: 720,
    horizontalPadding,
  };
}
