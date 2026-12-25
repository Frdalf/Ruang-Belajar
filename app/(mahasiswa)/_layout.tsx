import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../context/AuthContext";
import { colors, typography } from "../../constants/styles";

export default function MahasiswaTabLayout() {
  const { role } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // GUARD ROLE (Modul 4): hanya mahasiswa yang boleh mengakses grup tab ini
  useEffect(() => {
    if (role !== null && role !== "mahasiswa") {
      router.replace(role === "admin" ? "/(admin)" : "/(dosen)");
    }
  }, [role]);

  if (role !== "mahasiswa") {
    return (
      <View style={layoutStyles.deniedContainer}>
        <Text style={layoutStyles.deniedText}>
          Akses ditolak: halaman khusus mahasiswa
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
          title: "Kelas",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "book" : "book-outline"}
              size={22}
              color={typeof color === "string" ? color : colors.textOnPrimary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="tugas"
        options={{
          title: "Tugas",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "clipboard" : "clipboard-outline"}
              size={22}
              color={typeof color === "string" ? color : colors.textOnPrimary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="pengingat"
        options={{
          title: "Pengingat",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "notifications" : "notifications-outline"}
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
