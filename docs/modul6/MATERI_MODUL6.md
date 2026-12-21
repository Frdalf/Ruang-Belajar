# MATERI MODUL 6 – Push Notification (ringkasan)

## 1. Notifikasi lokal vs remote
| | Lokal | Remote (push) |
|---|---|---|
| Dibuat oleh | aplikasi itu sendiri di HP | server (atau tool expo.dev/notifications) |
| Butuh internet/token | tidak | ya, butuh **Expo Push Token** |
| API | `scheduleNotificationAsync` | `getExpoPushTokenAsync` + layanan push Expo (FCM di Android) |

Package: `expo-notifications` (notifikasi) dan `expo-device` (cek perangkat fisik).

## 2. `setNotificationHandler`
Menentukan apa yang terjadi jika notifikasi masuk saat aplikasi **sedang dibuka** (foreground).
Ditulis sekali di tingkat atas file (biasanya `app/_layout.tsx`), di luar komponen.
```ts
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
```
`shouldShowAlert` sudah deprecated, diganti `shouldShowBanner` + `shouldShowList`.

## 3. Notifikasi lokal: `scheduleNotificationAsync`
```ts
const id = await Notifications.scheduleNotificationAsync({
  content: { title: "Judul", body: "Isi pesan", data: { layar: "admin" } },
  trigger: null, // langsung tampil
});
```
Jenis `trigger`:
- `null` → langsung tampil.
- `TIME_INTERVAL` → setelah sekian detik:
  ```ts
  trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 }
  ```
- `DAILY` → setiap hari pada jam tertentu:
  ```ts
  trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 7, minute: 0 }
  ```

Membatalkan: `await Notifications.cancelScheduledNotificationAsync(id);`
(`id` adalah string hasil `scheduleNotificationAsync`.)

## 4. Push token: 4 langkah
1. **Cek perangkat**: `Device.isDevice`; emulator tidak bisa menerima push.
2. **Channel Android**: `setNotificationChannelAsync("default", { name, importance: AndroidImportance.MAX })`.
3. **Izin**: `getPermissionsAsync()` → jika belum `granted`, `requestPermissionsAsync()` → jika tetap ditolak, berhenti.
4. **Token**: ambil `projectId` dari `Constants.expoConfig?.extra?.eas?.projectId`, lalu
   `getExpoPushTokenAsync({ projectId })` → `token.data` = `ExponentPushToken[...]`.

## 5. Mengirim push untuk tes: expo.dev/notifications
Buka https://expo.dev/notifications → tempel Expo Push Token → isi title & body → Send.
Notifikasi muncul di HP walaupun aplikasi ditutup.

## 6. Lifecycle notifikasi: 3 status aplikasi
| Status | Arti | Perilaku |
|---|---|---|
| Foreground | aplikasi sedang dibuka | diatur `setNotificationHandler` |
| Background | aplikasi di belakang (belum ditutup) | tampil di tray, ketuk → aplikasi dibuka |
| Killed/terminated | aplikasi ditutup penuh | tampil di tray, ketuk → aplikasi dijalankan |

## 7. Tiga API listener
- `Notifications.addNotificationReceivedListener((notification) => {...})`: notifikasi **masuk** saat foreground.
- `Notifications.addNotificationResponseReceivedListener((response) => {...})`: pengguna **mengetuk** notifikasi.
- `Notifications.getLastNotificationResponseAsync()`: notifikasi yang diketuk untuk **membuka aplikasi dari keadaan killed**.

## 8. Cleanup listener
Listener dipasang di `useEffect` dan wajib dilepas dengan `.remove()` di fungsi cleanup
supaya tidak terdaftar dobel:
```tsx
useEffect(() => {
  const sub = Notifications.addNotificationReceivedListener((n) => {
    console.log(n.request.content.title);
  });
  return () => {
    sub.remove();
  };
}, []);
```
