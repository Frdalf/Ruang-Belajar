// ============================================================
// TABLE OF CONTENTS
// 1.1 IMPORT SECTION
// 1.2 EXPORT FUNCTION registerForPushNotificationsAsync
//     STEP 1 Cek perangkat fisik
//     STEP 2 Channel Android
//     STEP 3 Izin notifikasi
//     STEP 4 Ambil Expo Push Token
// ============================================================

// 1.1 IMPORT SECTION
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";

// 1.2 EXPORT FUNCTION
// Mendaftarkan HP ke layanan push Expo. Hasilnya Expo Push Token
// (contoh: ExponentPushToken[xxxx]) atau null jika gagal.
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  // STEP 1: push notification hanya bisa di HP asli, bukan emulator/simulator
  if (!Device.isDevice) {
    alert("Push notification hanya bisa di perangkat fisik");
    return null;
  }

  // STEP 2: Android wajib punya channel notifikasi.
  // Hanya name dan importance (opsi lain memicu error di Expo Go Android).
  if (Platform.OS === "android") {
    try {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
      });
    } catch (err: any) {
      // gagal membuat channel tidak menghentikan proses pendaftaran
      console.warn("Gagal membuat channel notifikasi:", err);
    }
  }

  // STEP 3: cek izin, jika belum diberikan minta izin ke pengguna
  const { status: statusLama } = await Notifications.getPermissionsAsync();
  let statusAkhir = statusLama;
  if (statusLama !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    statusAkhir = status;
  }
  if (statusAkhir !== "granted") {
    alert("Izin notifikasi ditolak");
    return null;
  }

  // STEP 4: ambil projectId EAS dari app.json, lalu minta Expo Push Token
  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  const token = await Notifications.getExpoPushTokenAsync({ projectId });
  console.log("Expo Push Token:", token.data);
  return token.data;
}
