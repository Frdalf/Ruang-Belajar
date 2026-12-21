import { useEffect, useRef } from "react";
import { ActivityIndicator, Platform, View } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import * as Notifications from "expo-notifications";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { colors } from "../constants/styles";
import { Role } from "../constants/types";

// MODUL 6: cara notifikasi ditampilkan saat aplikasi sedang DIBUKA (foreground).
// Ditulis di tingkat atas file (di luar komponen) agar dijalankan sekali saja.
// Web tidak mendukung expo-notifications, jadi dilewati.
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true, // tampil sebagai banner di atas layar
      shouldShowList: true, // tetap tersimpan di daftar notifikasi
      shouldPlaySound: true, // bunyikan suara
      shouldSetBadge: false, // tidak mengubah angka badge ikon
    }),
  });
}

// RootLayoutNav dipisah dari RootLayout karena useAuth() hanya bisa dipakai
// DI DALAM AuthProvider.
function RootLayoutNav() {
  const { session, isLoading, role } = useAuth();
  const segments = useSegments(); // segmen rute aktif, contoh: ["(auth)", "login"] atau ["admin"]
  const router = useRouter();

  // Ref untuk mencegah routing dobel & menampung respons notifikasi saat cold start (Modul 6)
  const idNotifTerakhir = useRef<string | null>(null);
  const responsTertunda = useRef<Notifications.NotificationResponse | null>(null);
  const roleRef = useRef<Role | null>(role);
  const siapRouteRef = useRef<boolean>(false);

  roleRef.current = role;
  siapRouteRef.current = !isLoading && session !== null && role !== null;

  // MODUL 6: mengarahkan user ke panel miliknya sendiri saat notifikasi diketuk
  const routeDariNotifikasi = (response: Notifications.NotificationResponse) => {
    const roleAktif = roleRef.current;
    if (!roleAktif) {
      // Sesi/role belum siap: simpan dulu agar diproses setelah AuthContext selesai
      responsTertunda.current = response;
      return;
    }

    // Cegah routing dobel jika identifier notifikasi sama dengan yang terakhir diproses
    const identifier = response.notification.request.identifier;
    if (idNotifTerakhir.current === identifier) {
      return;
    }
    idNotifTerakhir.current = identifier;

    const content = response.notification.request.content;
    const data = content.data ?? {};
    const panelSendiri = "/" + roleAktif;

    // Tujuan valid HANYA panel role sendiri; selain itu fallback ke "/" + role
    const tujuan =
      typeof data.screen === "string" && data.screen === panelSendiri
        ? data.screen
        : panelSendiri;

    const pesan = String(data.pesan ?? content.title ?? "Notifikasi");
    router.push({
      pathname: tujuan,
      params: { dariNotif: pesan },
    });
  };

  // GUARD ROOT (Route Protection): dijalankan setiap status login atau rute berubah
  useEffect(() => {
    if (isLoading) return; // tunggu sampai sesi selesai dibaca
    const inAuthGroup = (segments[0] as string) === "(auth)";
    const diHome = !segments[0]; // tidak ada segmen = halaman "/" (index)

    if (!session && !inAuthGroup) {
      // Belum login tapi membuka halaman pribadi → ke login
      router.replace("/login");
    } else if (session && role === null && !diHome) {
      // Sudah login tapi akun tidak punya role → ke Home (berisi pesan + tombol Keluar)
      router.replace("/");
    } else if (session && role !== null && (inAuthGroup || diHome)) {
      // Sudah login tapi masih di login / Home → ke panel sesuai role
      router.replace("/" + role);
    }
  }, [session, isLoading, segments]);

  // MODUL 6: listener foreground, background tap, dan cek cold start
  useEffect(() => {
    if (Platform.OS === "web") return;

    // 1. Foreground: notifikasi masuk saat aplikasi sedang dibuka
    const subMasuk = Notifications.addNotificationReceivedListener((notification) => {
      console.log("Notifikasi masuk (foreground):", notification.request.content.title);
    });

    // 2. Background tap: user mengetuk notifikasi saat aplikasi di latar belakang
    const subKetuk = Notifications.addNotificationResponseReceivedListener((response) => {
      routeDariNotifikasi(response);
    });

    // 3. Cold start: cek notifikasi yang membuka aplikasi dari keadaan tertutup.
    // Tidak langsung route di sini karena guard & AuthContext harus selesai membaca sesi dulu.
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) {
        if (siapRouteRef.current) {
          routeDariNotifikasi(response);
        } else {
          responsTertunda.current = response;
        }
      }
    });

    // Cleanup wajib agar tidak meninggalkan listener zombie
    return () => {
      subMasuk.remove();
      subKetuk.remove();
    };
  }, []);

  // MODUL 6: jalankan routing tertunda dari cold start setelah AuthContext & guard selesai
  useEffect(() => {
    if (!isLoading && session && role !== null && responsTertunda.current !== null) {
      const response = responsTertunda.current;
      responsTertunda.current = null;
      routeDariNotifikasi(response);
    }
  }, [isLoading, session, role]);

  // PERISAI LOADING (anti-flicker): selama sesi dibaca, jangan tampilkan layar apa pun
  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Root layout: semua halaman di folder app/ dikelola oleh Stack Navigator
  return (
    <Stack>
      <Stack.Screen name="(auth)/login" options={{ headerShown: false }} />
      <Stack.Screen name="index" options={{ title: "UMM Class" }} />
      <Stack.Screen name="admin" options={{ title: "Panel Admin" }} />
      <Stack.Screen name="mahasiswa" options={{ title: "Panel Mahasiswa" }} />
      <Stack.Screen name="dosen" options={{ title: "Panel Dosen" }} />
    </Stack>
  );
}

// AuthProvider membungkus seluruh aplikasi agar semua layar bisa memakai useAuth()
export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
