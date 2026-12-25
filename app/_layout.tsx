import { useEffect, useRef } from "react";
import { ActivityIndicator, Platform, View } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import * as Notifications from "expo-notifications";
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { ClassDataProvider } from "../context/ClassDataContext";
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

function getRoleHomePath(role: Role): "/(mahasiswa)" | "/(dosen)" | "/(admin)" {
  switch (role) {
    case "admin":
      return "/(admin)";
    case "dosen":
      return "/(dosen)";
    case "mahasiswa":
    default:
      return "/(mahasiswa)";
  }
}

// RootLayoutNav dipisah dari RootLayout karena useAuth() hanya bisa dipakai
// DI DALAM AuthProvider.
function RootLayoutNav() {
  const { session, isLoading, role } = useAuth();
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  const fontsReady = fontsLoaded || fontError !== null;
  const sedangMemuat = isLoading || !fontsReady;

  const segments = useSegments(); // segmen rute aktif, contoh: ["(auth)", "login"] atau ["(mahasiswa)"]
  const router = useRouter();

  // Ref untuk mencegah routing dobel & menampung respons notifikasi saat cold start (Modul 6)
  const idNotifTerakhir = useRef<string | null>(null);
  const responsTertunda = useRef<Notifications.NotificationResponse | null>(null);
  const roleRef = useRef<Role | null>(role);
  const siapRouteRef = useRef<boolean>(false);

  roleRef.current = role;
  siapRouteRef.current = !sedangMemuat && session !== null && role !== null;

  // MODUL 6: mengarahkan user ke tab default role miliknya sendiri saat notifikasi diketuk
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
    const groupSendiri = getRoleHomePath(roleAktif);
    const aliasLama = "/" + roleAktif;

    // Mendukung baik path baru "/(role)" maupun alias payload lama "/role".
    // Jika payload mengarah ke role lain, otomatis fallback ke tab default role sendiri.
    const cocokPanelSendiri =
      typeof data.screen === "string" &&
      (data.screen === groupSendiri || data.screen === aliasLama);
    const tujuan = cocokPanelSendiri ? groupSendiri : groupSendiri;

    const pesan = String(data.pesan ?? content.title ?? "Notifikasi");
    router.push({
      pathname: tujuan,
      params: { dariNotif: pesan },
    });
  };

  // GUARD ROOT (Route Protection): dijalankan setiap status login atau rute berubah
  useEffect(() => {
    if (sedangMemuat) return; // tunggu sampai sesi & font selesai dimuat
    const firstSegment = segments[0] as string | undefined;
    const inAuthGroup = firstSegment === "(auth)";
    const diHome = !firstSegment || firstSegment === "index";

    if (!session && !inAuthGroup) {
      // Belum login tapi membuka halaman pribadi → ke login
      router.replace("/login");
    } else if (session && role === null && !diHome) {
      // Sudah login tapi akun tidak punya role → ke Home (berisi pesan + tombol Keluar)
      router.replace("/");
    } else if (session && role !== null && (inAuthGroup || diHome)) {
      // Sudah login tapi masih di login / Home → ke tab default sesuai role
      router.replace(getRoleHomePath(role));
    }
  }, [session, role, sedangMemuat, segments]);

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

  // MODUL 6: jalankan routing tertunda dari cold start setelah AuthContext, font & guard selesai
  useEffect(() => {
    if (!sedangMemuat && session && role !== null && responsTertunda.current !== null) {
      const response = responsTertunda.current;
      responsTertunda.current = null;
      routeDariNotifikasi(response);
    }
  }, [sedangMemuat, session, role]);

  // PERISAI LOADING (anti-flicker): selama sesi & font Plus Jakarta Sans dimuat, jangan tampilkan layar apa pun
  if (sedangMemuat) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Root layout: semua halaman dan grup tab di folder app/ dikelola oleh Stack Navigator
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)/login" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)/login-staff" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)/bantuan" options={{ headerShown: false }} />
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(mahasiswa)" options={{ headerShown: false }} />
      <Stack.Screen name="(dosen)" options={{ headerShown: false }} />
      <Stack.Screen name="(admin)" options={{ headerShown: false }} />
      <Stack.Screen
        name="kelas/[id]"
        options={{
          headerShown: false,
          title: "Detail Kelas",
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.textOnPrimary,
        }}
      />
      <Stack.Screen
        name="tugas/[id]"
        options={{
          headerShown: false,
          title: "Detail Tugas",
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.textOnPrimary,
        }}
      />
      <Stack.Screen
        name="demo"
        options={{
          headerShown: false,
          title: "Panel Pengujian & Demo",
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.textOnPrimary,
        }}
      />
    </Stack>
  );
}

// AuthProvider & ClassDataProvider membungkus seluruh aplikasi
export default function RootLayout() {
  return (
    <AuthProvider>
      <ClassDataProvider>
        <RootLayoutNav />
      </ClassDataProvider>
    </AuthProvider>
  );
}
