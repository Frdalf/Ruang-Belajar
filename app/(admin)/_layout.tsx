import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../context/AuthContext";
import { colors, typography } from "../../constants/styles";

export default function AdminTabLayout() {
  const { role } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // GUARD ROLE (Modul 4): hanya admin yang boleh mengakses grup tab ini
  useEffect(() => {
    if (role !== null && role !== "admin") {
      router.replace(role === "dosen" ? "/(dosen)" : "/(mahasiswa)");
    }
  }, [role]);

  if (role !== "admin") {
    return (
      <View style={layoutStyles.deniedContainer}>
        <Text style={layoutStyles.deniedText}>
          Akses ditolak: halaman khusus admin
        </Text>
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.textOnPrimary,
        tabBarInactiveTintColor: "rgba(255, 255, 255, 0.65)",
        tabBarLabelStyle: typography.tabLabel,
        tabBarStyle: {
          backgroundColor: colors.primary,
          borderTopWidth: 0,
          height: 60 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "grid" : "grid-outline"}
              size={22}
              color={typeof color === "string" ? color : colors.textOnPrimary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="pengguna"
        options={{
          title: "Pengguna",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "people" : "people-outline"}
              size={22}
              color={typeof color === "string" ? color : colors.textOnPrimary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="sistem"
        options={{
          title: "Sistem",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "hardware-chip" : "hardware-chip-outline"}
              size={22}
              color={typeof color === "string" ? color : colors.textOnPrimary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="akun"
        options={{
          title: "Akun",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "person" : "person-outline"}
              size={22}
              color={typeof color === "string" ? color : colors.textOnPrimary}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const layoutStyles = StyleSheet.create({
  deniedContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  deniedText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
  },
});
