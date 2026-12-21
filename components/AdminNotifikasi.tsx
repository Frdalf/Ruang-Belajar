// TOKEN PUSH ADMIN (Modul 6: Push Notification)
//
// TABLE OF CONTENTS
// 1.1 IMPORT SECTION
// 1.2 EXPORT DEFAULT FUNCTION
//     2.1 STATE
//     2.2 FUNCTIONS
//     2.3 CONDITIONAL RENDERING (web)
//     2.4 MAIN RENDER
// 1.3 STYLESHEET SECTION

// 1.1 IMPORT SECTION
import { useState } from "react";
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { registerForPushNotificationsAsync } from "../lib/notificationService";
import { colors, styles } from "../constants/styles"; // external style

// 1.2 EXPORT DEFAULT FUNCTION
export default function AdminNotifikasi() {
  // 2.1 STATE
  const [token, setToken] = useState<string>(""); // "" = belum ada token
  const [loading, setLoading] = useState<boolean>(false);

  // 2.2 FUNCTIONS
  // Mendaftarkan HP ke layanan push Expo (4 langkah ada di lib/notificationService)
  const dapatkanToken = async () => {
    setLoading(true);
    try {
      const hasil = await registerForPushNotificationsAsync();
      if (hasil !== null) {
        setToken(hasil);
      }
    } catch (err: any) {
      Alert.alert("Gagal", "Token tidak bisa diambil: " + err.message);
    } finally {
      setLoading(false); // selalu dijalankan, berhasil atau gagal
    }
  };

  // Menyalin token agar bisa ditempel di expo.dev/notifications
  const salinToken = async () => {
    await Clipboard.setStringAsync(token);
    Alert.alert("Berhasil", "Token disalin ke clipboard");
  };

  // 2.3 CONDITIONAL RENDERING
  // expo-notifications tidak mendukung web
  if (Platform.OS === "web") {
    return (
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Token Push</Text>
        <Text style={styles.subtitle}>Fitur ini hanya bisa dipakai di HP.</Text>
      </View>
    );
  }

  // 2.4 MAIN RENDER
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Token Push</Text>

      <Pressable style={styles.button} onPress={dapatkanToken} disabled={loading}>
        {loading && <ActivityIndicator color={colors.primary} />}
        <Text style={styles.buttonText}>Dapatkan Token Push</Text>
      </Pressable>

      <Text selectable style={notifStyles.token}>
        {token !== "" ? token : "Belum ada token"}
      </Text>

      {/* Tombol salin hanya tampil jika token sudah ada */}
      {token !== "" && (
        <Pressable style={styles.button} onPress={salinToken}>
          <Text style={styles.buttonText}>Salin Token</Text>
        </Pressable>
      )}

      <Text style={styles.subtitle}>
        Kirim tes dari expo.dev/notifications dengan Data {'{"screen":"/admin"}'}
      </Text>
    </View>
  );
}

// 1.3 STYLESHEET SECTION (internal style khusus AdminNotifikasi)
const notifStyles = StyleSheet.create({
  token: {
    fontSize: 14,
    color: colors.text,
    marginTop: 8,
    marginBottom: 8,
  },
});
