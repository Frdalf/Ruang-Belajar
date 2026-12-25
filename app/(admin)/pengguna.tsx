import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../context/AuthContext";
import { Role, User } from "../../constants/types";
import { colors, fontFamily, typography } from "../../constants/styles";
import { getUsersApi, getUsersLokal } from "../../services/adminService";
import { ApiUser } from "../../types/api";
import { delay } from "../../utils/delay";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import {
  AppButton,
  GradientHeader,
  StatusBadge,
  SurfaceCard,
} from "../../components/ui";

type FilterSumberPengguna = "semua" | "supabase" | "lokal" | "server";

interface OpsiSumber {
  readonly nilai: FilterSumberPengguna;
  readonly label: string;
}

const DAFTAR_FILTER_SUMBER: OpsiSumber[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "supabase", label: "Supabase" },
  { nilai: "lokal", label: "Lokal" },
  { nilai: "server", label: "Server" },
];

const DAFTAR_ROLE_BARU: { readonly nilai: Role; readonly label: string }[] = [
  { nilai: "mahasiswa", label: "Mahasiswa" },
  { nilai: "dosen", label: "Dosen" },
];

const KEY_ADMIN_CREATED_USERS = "umm_class_admin_users_v1";

async function bacaUserPersistenAdmin(): Promise<User[]> {
  try {
    let raw: string | null = null;
    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        raw = window.localStorage.getItem(KEY_ADMIN_CREATED_USERS);
      }
    } else {
      raw = await SecureStore.getItemAsync(KEY_ADMIN_CREATED_USERS);
    }
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function simpanUserPersistenAdmin(daftar: User[]): Promise<void> {
  try {
    const serialized = JSON.stringify(daftar);
    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(KEY_ADMIN_CREATED_USERS, serialized);
      }
      return;
    }
    await SecureStore.setItemAsync(KEY_ADMIN_CREATED_USERS, serialized);
  } catch (err) {
    console.warn("Gagal menyimpan daftar user tambahan admin:", err);
  }
}

function ramahErrorUser(pesan: string): string {
  const lower = pesan.toLowerCase();
  if (lower.includes("koneksi") || lower.includes("network")) {
    return "Koneksi internet sedang terputus. Periksa jaringan Anda lalu tekan Coba Lagi.";
  }
  return "Data pengguna belum dapat dimuat saat ini. Silakan coba kembali.";
}

function formatIdentitasKeEmailDanNim(
  identitasMentah: string,
  roleTarget: Role
): { email: string; nim?: string } {
  const bersih = identitasMentah.trim().toLowerCase();
  if (bersih.includes("@")) {
    const prefix = bersih.split("@")[0] ?? "";
    const nimOtomatis =
      prefix.length >= 5 && !isNaN(Number(prefix)) ? prefix : undefined;
    return { email: bersih, nim: nimOtomatis };
  }
  if (roleTarget === "mahasiswa") {
    return {
      email: `${bersih}@student.umm.ac.id`,
      nim: bersih,
    };
  }
  return {
    email: `${bersih}@umm.ac.id`,
    nim: bersih,
  };
}

function validasiRole(nilai: any): Role {
  if (nilai === "admin" || nilai === "dosen" || nilai === "mahasiswa") {
    return nilai;
  }
  return "mahasiswa";
}

export default function AdminPenggunaScreen() {
  const { user: activeUser, nama: activeNama, role: activeRole } = useAuth();

  const [sumberAktif, setSumberAktif] =
    useState<FilterSumberPengguna>("semua");

  // 1. State Pengguna Supabase (tabel public.profiles + fallback lokal & sesi aktif)
  const [userSupabase, setUserSupabase] = useState<User[]>([]);
  const [loadingSupabase, setLoadingSupabase] = useState<boolean>(true);
  const [tabelProfilesTersedia, setTabelProfilesTersedia] =
    useState<boolean>(false);
  const [keteranganSumberSupabase, setKeteranganSumberSupabase] =
    useState<string>("");

  // 2. State Pengguna Lokal (Modul 3 Promise dari adminService.ts)
  const [daftarUserLokal, setDaftarUserLokal] = useState<User[]>([]);
  const [loadingLokal, setLoadingLokal] = useState<boolean>(true);
  const [errorLokal, setErrorLokal] = useState<string>("");

  // 3. State Pengguna Server Eksternal (Modul 3 fetch DummyJSON dari adminService.ts)
  const [userApi, setUserApi] = useState<ApiUser[]>([]);
  const [loadingApi, setLoadingApi] = useState<boolean>(true);
  const [errorApi, setErrorApi] = useState<string>("");

  // State Modal + Tambah User
  const [bukaModalTambah, setBukaModalTambah] = useState<boolean>(false);
  const [namaBaru, setNamaBaru] = useState<string>("");
  const [roleBaru, setRoleBaru] = useState<Role>("mahasiswa");
  const [identitasBaru, setIdentitasBaru] = useState<string>("");
  const [passwordBaru, setPasswordBaru] = useState<string>("");
  const [tampilPassword, setTampilPassword] = useState<boolean>(false);
  const [menyimpanUser, setMenyimpanUser] = useState<boolean>(false);

  // State Checklist / Multi-select & Modal Hapus 2 Tahap (khusus Supabase)
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [tahapHapus, setTahapHapus] = useState<0 | 1 | 2>(0); // 0=tutup, 1=ringkasan, 2=ketik HAPUS
  const [teksKonfirmasiHapus, setTeksKonfirmasiHapus] = useState<string>("");
  const [menghapusUser, setMenghapusUser] = useState<boolean>(false);

  // State Modal Edit Pengguna Supabase
  const [userDiedit, setUserDiedit] = useState<User | null>(null);
  const [editNamaUser, setEditNamaUser] = useState<string>("");
  const [editNimUser, setEditNimUser] = useState<string>("");
  const [editRoleUser, setEditRoleUser] = useState<Role>("mahasiswa");
  const [menyimpanEditUser, setMenyimpanEditUser] = useState<boolean>(false);

  const bukaModalEditUser = (item: User) => {
    setUserDiedit(item);
    setEditNamaUser(item.nama);
    setEditNimUser(item.nim ?? "");
    setEditRoleUser(item.role);
  };

  const handleSimpanEditUser = async () => {
    if (!userDiedit) return;
    const cleanNama = editNamaUser.trim();
    const cleanNim = editNimUser.trim();
    if (!cleanNama) {
      Alert.alert("Nama Kosong", "Nama lengkap pengguna tidak boleh kosong.");
      return;
    }

    const adalahAdminLogin = adalahAkunAdminAktif(userDiedit);
    const roleFinal: Role = adalahAdminLogin ? "admin" : editRoleUser;

    setMenyimpanEditUser(true);
    try {
      const adalahIdCloud = !userDiedit.id.startsWith("usr-");
      if (adalahIdCloud) {
        const { error } = await supabase
          .from("profiles")
          .update({
            nama: cleanNama,
            nim: cleanNim !== "" ? cleanNim : null,
            role: roleFinal,
          })
          .eq("id", userDiedit.id);

        if (error) {
          if (Platform.OS !== "web") {
            await Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Error
            );
          }
          Alert.alert(
            "Gagal Menyimpan",
            `Perubahan tidak dapat disimpan ke Supabase (${error.message}).`
          );
          return;
        }
      }

      const objekDiperbarui: User = {
        ...userDiedit,
        nama: cleanNama,
        nim: cleanNim !== "" ? cleanNim : undefined,
        role: roleFinal,
      };

      // Sinkronkan cache lokal & state
      const persistenLama = await bacaUserPersistenAdmin();
      const adaDiPersisten = persistenLama.some(
        (u) =>
          u.id === userDiedit.id ||
          u.email.toLowerCase() === userDiedit.email.toLowerCase()
      );
      const persistenBaru = adaDiPersisten
        ? persistenLama.map((u) =>
            u.id === userDiedit.id ||
            u.email.toLowerCase() === userDiedit.email.toLowerCase()
              ? objekDiperbarui
              : u
          )
        : persistenLama;
      await simpanUserPersistenAdmin(persistenBaru);

      setUserSupabase((prev) =>
        prev.map((u) => (u.id === userDiedit.id ? objekDiperbarui : u))
      );

      setUserDiedit(null);
      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      }
      Alert.alert(
        "Pengguna Diperbarui",
        `Data ${cleanNama} berhasil diperbarui dan disinkronkan.`
      );
    } finally {
      setMenyimpanEditUser(false);
    }
  };

  const adalahAkunAdminAktif = (item: User): boolean => {
    if (activeUser?.id && item.id === activeUser.id) return true;
    if (
      activeUser?.email &&
      item.email.toLowerCase() === activeUser.email.toLowerCase()
    ) {
      return true;
    }
    return false;
  };

  const togglePilihUser = (item: User) => {
    if (adalahAkunAdminAktif(item)) return;
    setSelectedIds((prev) => {
      if (prev.includes(item.id)) {
        return prev.filter((id) => id !== item.id);
      }
      return [...prev, item.id];
    });
  };

  const daftarBisaDipilih: User[] = userSupabase.filter(
    (u) => !adalahAkunAdminAktif(u)
  );
  const semuaTerpilih =
    daftarBisaDipilih.length > 0 &&
    daftarBisaDipilih.every((u) => selectedIds.includes(u.id));

  const togglePilihSemua = () => {
    if (semuaTerpilih) {
      setSelectedIds([]);
    } else {
      setSelectedIds(daftarBisaDipilih.map((u) => u.id));
    }
  };

  const daftarAkanDihapus: User[] = userSupabase.filter((u) =>
    selectedIds.includes(u.id)
  );

  const bukaModalHapus = () => {
    if (selectedIds.length === 0) return;
    setTeksKonfirmasiHapus("");
    setTahapHapus(1);
  };

  const tutupModalHapus = () => {
    if (menghapusUser) return;
    setTahapHapus(0);
    setTeksKonfirmasiHapus("");
  };

  const jalankanHapusUser = async () => {
    if (teksKonfirmasiHapus.trim() !== "HAPUS" || selectedIds.length === 0) {
      return;
    }
    setMenghapusUser(true);
    try {
      const idCloud = selectedIds.filter((id) => !id.startsWith("usr-"));
      let errorCloud: string | null = null;

      if (idCloud.length > 0) {
        const { error } = await supabase
          .from("profiles")
          .delete()
          .in("id", idCloud);
        if (error) {
          errorCloud = error.message;
        }
      }

      if (errorCloud) {
        if (Platform.OS !== "web") {
          await Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Error
          );
        }
        Alert.alert(
          "Penghapusan Ditolak Server",
          `Supabase menolak menghapus data (${errorCloud}). Pastikan RLS policy DELETE pada tabel profiles sudah aktif.`
        );
        return;
      }

      // Sinkronkan cache lokal & state
      const persistenLama = await bacaUserPersistenAdmin();
      const emailTerhapus = daftarAkanDihapus.map((u) => u.email.toLowerCase());
      const persistenBaru = persistenLama.filter(
        (u) =>
          !selectedIds.includes(u.id) &&
          !emailTerhapus.includes(u.email.toLowerCase())
      );
      await simpanUserPersistenAdmin(persistenBaru);

      setUserSupabase((prev) =>
        prev.filter((u) => !selectedIds.includes(u.id))
      );
      const jumlahDihapus = selectedIds.length;
      setSelectedIds([]);
      setTahapHapus(0);
      setTeksKonfirmasiHapus("");

      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      }
      Alert.alert(
        "Pengguna Dihapus",
        `${jumlahDihapus} akun pengguna berhasil dihapus dari daftar Supabase.`
      );
    } catch {
      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      Alert.alert(
        "Koneksi Bermasalah",
        "Gagal menghubungi server saat menghapus pengguna. Silakan coba lagi."
      );
    } finally {
      setMenghapusUser(false);
    }
  };

  // Menggabungkan daftar user berdasarkan email unik agar tidak duplikat
  const gabungUnikBerdasarkanEmail = (utama: User[], tambahan: User[]): User[] => {
    const hasil: User[] = [...utama];
    for (let i = 0; i < tambahan.length; i++) {
      const kandidat = tambahan[i];
      let sudahAda = false;
      for (let j = 0; j < hasil.length; j++) {
        if (hasil[j].email.toLowerCase() === kandidat.email.toLowerCase()) {
          sudahAda = true;
          break;
        }
      }
      if (!sudahAda) {
        hasil.push(kandidat);
      }
    }
    return hasil;
  };

  const muatUserSupabase = async () => {
    setLoadingSupabase(true);
    const tersimpanLokal = await bacaUserPersistenAdmin();
    const akunLoginSaatIni: User[] = activeUser?.email
      ? [
          {
            id: activeUser.id,
            nama: activeNama || activeUser.email.split("@")[0],
            nim: activeUser.user_metadata?.nim,
            email: activeUser.email,
            role: activeRole ?? "admin",
          },
        ]
      : [];

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, nama, nim, email, role")
        .order("created_at", { ascending: false });

      if (!error && data) {
        const dariProfiles: User[] = data.map((row: any) => ({
          id: String(row.id),
          nama: String(row.nama ?? "Pengguna"),
          nim: row.nim ? String(row.nim) : undefined,
          email: String(row.email ?? "-"),
          role: validasiRole(row.role),
        }));
        const gabungan = gabungUnikBerdasarkanEmail(
          dariProfiles,
          gabungUnikBerdasarkanEmail(tersimpanLokal, akunLoginSaatIni)
        );
        setUserSupabase(gabungan);
        setTabelProfilesTersedia(true);
        setKeteranganSumberSupabase(
          "Sumber: Tabel public.profiles Supabase (tersinkron dengan akun aktif)."
        );
      } else {
        // Fallback halus bila tabel public.profiles belum dibuat di Supabase
        const fallback = gabungUnikBerdasarkanEmail(
          tersimpanLokal,
          akunLoginSaatIni
        );
        setUserSupabase(fallback);
        setTabelProfilesTersedia(false);
        setKeteranganSumberSupabase(
          "Tabel public.profiles belum tersedia di Supabase. Menampilkan sesi aktif & penyimpanan persisten perangkat."
        );
      }
    } catch {
      const fallback = gabungUnikBerdasarkanEmail(
        tersimpanLokal,
        akunLoginSaatIni
      );
      setUserSupabase(fallback);
      setTabelProfilesTersedia(false);
      setKeteranganSumberSupabase(
        "Mode offline: menampilkan pengguna dari penyimpanan persisten perangkat."
      );
    } finally {
      setLoadingSupabase(false);
    }
  };

  function muatUserLokal(gagal: boolean) {
    setLoadingLokal(true);
    setErrorLokal("");
    getUsersLokal(gagal)
      .then((hasil) => {
        setDaftarUserLokal(hasil.data);
        setLoadingLokal(false);
      })
      .catch((pesan) => {
        setErrorLokal(ramahErrorUser(String(pesan)));
        setLoadingLokal(false);
      });
  }

  const muatUserServer = async () => {
    setLoadingApi(true);
    setErrorApi("");
    try {
      await delay(500);
      const hasil = await getUsersApi();
      setUserApi(hasil.users);
    } catch (pesan) {
      setErrorApi(ramahErrorUser(String(pesan)));
    } finally {
      setLoadingApi(false);
    }
  };

  useEffect(() => {
    muatUserSupabase();
    muatUserLokal(false);
    muatUserServer();
  }, []);

  useEffect(() => {
    console.log("Filter sumber pengguna aktif:", sumberAktif);
  }, [sumberAktif]);

  const handleTambahUserBaru = async () => {
    const cleanNama = namaBaru.trim();
    const cleanIdentitas = identitasBaru.trim();
    const cleanPassword = passwordBaru.trim();

    if (!cleanNama || !cleanIdentitas || !cleanPassword) {
      Alert.alert(
        "Data Belum Lengkap",
        "Silakan lengkapi Nama Lengkap, NIM/NIP/Email, serta PIC/Password sementara."
      );
      return;
    }

    if (cleanPassword.length < 6) {
      Alert.alert(
        "Password Terlalu Pendek",
        "PIC atau Password sementara minimal terdiri dari 6 karakter."
      );
      return;
    }

    const { email, nim } = formatIdentitasKeEmailDanNim(
      cleanIdentitas,
      roleBaru
    );

    // Cek duplikasi email pada daftar Supabase/persisten
    for (let i = 0; i < userSupabase.length; i++) {
      if (userSupabase[i].email.toLowerCase() === email.toLowerCase()) {
        Alert.alert(
          "Pengguna Sudah Terdaftar",
          `Akun dengan alamat ${email} sudah ada di dalam daftar.`
        );
        return;
      }
    }

    setMenyimpanUser(true);
    try {
      let userIdBaru = `usr-${Date.now()}`;
      let terdaftarAuthCloud = false;

      // Daftarkan akun ke Supabase Auth memakai client sementara TANPA persistSession
      // sehingga sesi login Admin yang sedang aktif TIDAK terganti (tanpa service_role key).
      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
      const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "";

      if (supabaseUrl && supabaseAnonKey) {
        try {
          const isolatedAuthClient = createClient(
            supabaseUrl,
            supabaseAnonKey,
            {
              auth: {
                persistSession: false,
                autoRefreshToken: false,
                detectSessionInUrl: false,
              },
            }
          );

          const { data: signUpData, error: signUpError } =
            await isolatedAuthClient.auth.signUp({
              email,
              password: cleanPassword,
              options: {
                data: {
                  nama: cleanNama,
                  role: roleBaru,
                  nim: nim ?? null,
                },
              },
            });

          if (!signUpError && signUpData.user?.id) {
            userIdBaru = signUpData.user.id;
            terdaftarAuthCloud = true;
          }
        } catch {}
      }

      // Simpan juga ke tabel public.profiles bila tabel tersedia
      try {
        const { error: profileErr } = await supabase.from("profiles").upsert(
          {
            id: userIdBaru.startsWith("usr-") ? undefined : userIdBaru,
            nama: cleanNama,
            nim: nim ?? null,
            email,
            role: roleBaru,
          },
          { onConflict: "email" }
        );
        if (!profileErr) {
          setTabelProfilesTersedia(true);
        }
      } catch {}

      const objekUserBaru: User = {
        id: userIdBaru,
        nama: cleanNama,
        nim,
        email,
        role: roleBaru,
      };

      const persistenLama = await bacaUserPersistenAdmin();
      const persistenBaru = [
        objekUserBaru,
        ...persistenLama.filter(
          (u) => u.email.toLowerCase() !== email.toLowerCase()
        ),
      ];
      await simpanUserPersistenAdmin(persistenBaru);

      setUserSupabase((prev) => [objekUserBaru, ...prev]);

      // Reset form & tutup modal
      setNamaBaru("");
      setIdentitasBaru("");
      setPasswordBaru("");
      setRoleBaru("mahasiswa");
      setBukaModalTambah(false);

      Alert.alert(
        "Pengguna Ditambahkan",
        terdaftarAuthCloud
          ? `Akun ${cleanNama} (${email}) berhasil didaftarkan ke Supabase tanpa mengubah sesi login Admin Anda.`
          : `Data ${cleanNama} (${email}) berhasil disimpan ke direktori pengguna.`
      );
    } finally {
      setMenyimpanUser(false);
    }
  };

  const renderUserCard = (
    item: User,
    labelSumber: "Supabase" | "Lokal",
    keyPrefix: string
  ) => {
    const inisial = item.nama.trim().charAt(0).toUpperCase() || "U";
    const adalahSupabase = labelSumber === "Supabase";
    const adalahAdminLogin = adalahSupabase && adalahAkunAdminAktif(item);
    const terpilih = adalahSupabase && selectedIds.includes(item.id);
    return (
      <SurfaceCard
        key={`${keyPrefix}-${item.id}-${item.email}`}
        variant={terpilih ? "tintedPrimary" : "default"}
        onPress={
          adalahSupabase && !adalahAdminLogin
            ? () => togglePilihUser(item)
            : undefined
        }
        style={penggunaStyles.cardGap}
      >
        <View style={penggunaStyles.userRow}>
          {adalahSupabase ? (
            <Pressable
              onPress={() => togglePilihUser(item)}
              disabled={adalahAdminLogin}
              accessibilityRole="checkbox"
              accessibilityState={{
                checked: terpilih,
                disabled: adalahAdminLogin,
              }}
              hitSlop={6}
              style={[
                penggunaStyles.checkboxBox,
                terpilih ? penggunaStyles.checkboxChecked : null,
                adalahAdminLogin ? penggunaStyles.checkboxDisabled : null,
              ]}
            >
              {adalahAdminLogin ? (
                <Ionicons
                  name="lock-closed"
                  size={13}
                  color={colors.textSecondary}
                />
              ) : terpilih ? (
                <Ionicons
                  name="checkmark"
                  size={15}
                  color={colors.textOnPrimary}
                />
              ) : null}
            </Pressable>
          ) : null}

          <View
            style={
              adalahSupabase
                ? penggunaStyles.avatarSupabase
                : penggunaStyles.avatarCircle
            }
          >
            <Text
              style={
                adalahSupabase
                  ? penggunaStyles.avatarSupabaseLetter
                  : penggunaStyles.avatarLetter
              }
            >
              {inisial}
            </Text>
          </View>

          <View style={penggunaStyles.userInfoCol}>
            <View style={penggunaStyles.nameBadgeRow}>
              <Text style={penggunaStyles.userName}>{item.nama}</Text>
              <StatusBadge role={item.role} />
            </View>
            <Text style={penggunaStyles.userMeta}>
              {item.role === "mahasiswa" ? "NIM" : "ID/NIP"}:{" "}
              {item.nim ? item.nim : "-"}
            </Text>
            <View style={penggunaStyles.emailSourceRow}>
              <Text style={penggunaStyles.userEmail} numberOfLines={1}>
                {item.email}
              </Text>
              <View style={penggunaStyles.cardRightActions}>
                <StatusBadge
                  label={adalahAdminLogin ? "Anda (Aktif)" : labelSumber}
                  tone={adalahSupabase ? "success" : "neutral"}
                />
                {adalahSupabase && selectedIds.length === 0 ? (
                  <Pressable
                    onPress={() => bukaModalEditUser(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Edit pengguna ${item.nama}`}
                    hitSlop={6}
                    style={({ pressed }) => [
                      penggunaStyles.editUserBtn,
                      pressed ? penggunaStyles.pressed : null,
                    ]}
                  >
                    <Ionicons
                      name="pencil-outline"
                      size={14}
                      color={colors.primary}
                    />
                  </Pressable>
                ) : null}
              </View>
            </View>
          </View>
        </View>
      </SurfaceCard>
    );
  };

  const renderUserApiCard = (item: ApiUser) => {
    const namaLengkap = `${item.firstName} ${item.lastName}`;
    const inisial = namaLengkap.trim().charAt(0).toUpperCase();
    return (
      <SurfaceCard key={`srv-${item.id}`} style={penggunaStyles.cardGap}>
        <View style={penggunaStyles.userRow}>
          <View style={penggunaStyles.avatarServer}>
            <Text style={penggunaStyles.avatarServerLetter}>{inisial}</Text>
          </View>

          <View style={penggunaStyles.userInfoCol}>
            <View style={penggunaStyles.nameBadgeRow}>
              <Text style={penggunaStyles.userName}>{namaLengkap}</Text>
              <StatusBadge label="Server" tone="gold" />
            </View>
            <Text style={penggunaStyles.userEmail}>{item.email}</Text>
          </View>
        </View>
      </SurfaceCard>
    );
  };

  const totalSemua =
    userSupabase.length + daftarUserLokal.length + userApi.length;

  const hitungJumlahFilter = (f: FilterSumberPengguna): number => {
    if (f === "supabase") return userSupabase.length;
    if (f === "lokal") return daftarUserLokal.length;
    if (f === "server") return userApi.length;
    return totalSemua;
  };

  return (
    <View style={penggunaStyles.screen}>
      <ScrollView
        contentContainerStyle={penggunaStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <GradientHeader
          variant="maroon"
          title="Direktori Pengguna"
          subtitle="Kelola akun Supabase, data sivitas lokal, dan direktori server"
          rightAction={
            <Pressable
              onPress={() => setBukaModalTambah(true)}
              accessibilityRole="button"
              accessibilityLabel="Tambah Pengguna Baru"
              style={({ pressed }) => [
                penggunaStyles.headerAddBtn,
                pressed ? penggunaStyles.pressed : null,
              ]}
            >
              <Ionicons name="person-add-outline" size={20} color={colors.textOnPrimary} />
            </Pressable>
          }
        />

        <View style={penggunaStyles.content}>
          {/* Tombol Utama + Tambah User */}
          <View style={penggunaStyles.topActionWrap}>
            <AppButton
              title="+ Tambah User"
              variant="primary"
              icon="person-add-outline"
              onPress={() => setBukaModalTambah(true)}
            />
          </View>

          {/* Segmented Filter 4 Kolom: Semua / Supabase / Lokal / Server */}
          <View
            style={penggunaStyles.segmentedWrap}
            accessibilityRole="tablist"
          >
            {DAFTAR_FILTER_SUMBER.map((opsi) => {
              const dipilih = sumberAktif === opsi.nilai;
              return (
                <Pressable
                  key={opsi.nilai}
                  onPress={() => setSumberAktif(opsi.nilai)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: dipilih }}
                  style={[
                    penggunaStyles.segmentItem,
                    {
                      backgroundColor: dipilih ? colors.primary : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[
                      penggunaStyles.segmentLabelText,
                      {
                        color: dipilih
                          ? colors.textOnPrimary
                          : colors.textPrimary,
                        fontFamily: dipilih
                          ? fontFamily.semiBold
                          : fontFamily.medium,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {opsi.label}
                  </Text>
                  <Text
                    style={[
                      penggunaStyles.segmentCountText,
                      {
                        color: dipilih
                          ? "rgba(255, 255, 255, 0.9)"
                          : colors.textSecondary,
                      },
                    ]}
                  >
                    ({hitungJumlahFilter(opsi.nilai)})
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Keterangan Sumber Data Supabase */}
          {sumberAktif === "supabase" || sumberAktif === "semua" ? (
            <SurfaceCard
              variant={tabelProfilesTersedia ? "default" : "tintedGold"}
              style={penggunaStyles.sourceBanner}
            >
              <View style={penggunaStyles.sourceBannerRow}>
                <Ionicons
                  name={
                    tabelProfilesTersedia
                      ? "cloud-done-outline"
                      : "information-circle-outline"
                  }
                  size={18}
                  color={
                    tabelProfilesTersedia
                      ? colors.successText
                      : colors.accentGoldDark
                  }
                />
                <Text style={penggunaStyles.sourceBannerText}>
                  {keteranganSumberSupabase ||
                    "Memeriksa ketersediaan tabel public.profiles di Supabase..."}
                </Text>
              </View>
            </SurfaceCard>
          ) : null}

          {/* 1. BAGIAN SUPABASE */}
          {sumberAktif === "supabase" || sumberAktif === "semua" ? (
            <View>
              <View style={penggunaStyles.selectToolbar}>
                {sumberAktif === "semua" ? (
                  <Text style={penggunaStyles.groupHeading}>
                    Pengguna Supabase ({userSupabase.length})
                  </Text>
                ) : (
                  <Text style={penggunaStyles.selectHintText}>
                    Centang kartu untuk menghapus
                  </Text>
                )}

                {daftarBisaDipilih.length > 0 ? (
                  <Pressable
                    onPress={togglePilihSemua}
                    accessibilityRole="button"
                    style={penggunaStyles.selectAllChip}
                  >
                    <Ionicons
                      name={
                        semuaTerpilih
                          ? "close-circle-outline"
                          : "checkmark-done-outline"
                      }
                      size={15}
                      color={colors.primary}
                    />
                    <Text style={penggunaStyles.selectAllText}>
                      {semuaTerpilih ? "Batal Pilih" : "Pilih Semua"}
                    </Text>
                  </Pressable>
                ) : null}
              </View>

              {selectedIds.length > 0 ? (
                <View style={penggunaStyles.selectionActionBar}>
                  <Text style={penggunaStyles.selectionCountText}>
                    {selectedIds.length} pengguna dipilih
                  </Text>
                  <Pressable
                    onPress={bukaModalHapus}
                    accessibilityRole="button"
                    style={penggunaStyles.deleteSelectedBtn}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={16}
                      color={colors.textOnPrimary}
                    />
                    <Text style={penggunaStyles.deleteSelectedBtnText}>
                      Hapus Terpilih
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              {loadingSupabase ? (
                <Loading />
              ) : userSupabase.length === 0 ? (
                <SurfaceCard style={penggunaStyles.emptyCard}>
                  <Ionicons
                    name="cloud-outline"
                    size={34}
                    color={colors.textSecondary}
                  />
                  <Text style={penggunaStyles.emptyText}>
                    Belum ada pengguna tersimpan. Gunakan tombol + Tambah User di atas.
                  </Text>
                </SurfaceCard>
              ) : (
                userSupabase.map((u) => renderUserCard(u, "Supabase", "sb"))
              )}
            </View>
          ) : null}

          {/* 2. BAGIAN LOKAL (Modul 3 Promise getUsersLokal) */}
          {sumberAktif === "lokal" || sumberAktif === "semua" ? (
            <View>
              {sumberAktif === "semua" ? (
                <Text style={penggunaStyles.groupHeading}>
                  Pengguna Lokal ({daftarUserLokal.length})
                </Text>
              ) : null}

              {loadingLokal ? (
                <Loading />
              ) : errorLokal !== "" ? (
                <ErrorMessage
                  pesan={errorLokal}
                  onRetry={() => muatUserLokal(false)}
                />
              ) : (
                daftarUserLokal.map((u) => renderUserCard(u, "Lokal", "loc"))
              )}
            </View>
          ) : null}

          {/* 3. BAGIAN SERVER EKSTERNAL (Modul 3 DummyJSON getUsersApi) */}
          {sumberAktif === "server" || sumberAktif === "semua" ? (
            <View>
              {sumberAktif === "semua" ? (
                <Text style={penggunaStyles.groupHeading}>
                  Direktori Server ({userApi.length})
                </Text>
              ) : null}

              {loadingApi ? (
                <Loading />
              ) : errorApi !== "" ? (
                <ErrorMessage pesan={errorApi} onRetry={muatUserServer} />
              ) : userApi.length === 0 ? (
                <SurfaceCard style={penggunaStyles.emptyCard}>
                  <Ionicons
                    name="people-outline"
                    size={36}
                    color={colors.textSecondary}
                  />
                  <Text style={penggunaStyles.emptyText}>
                    Belum ada data pengguna dari server eksternal.
                  </Text>
                </SurfaceCard>
              ) : (
                userApi.map((item) => renderUserApiCard(item))
              )}
            </View>
          ) : null}

          <View style={penggunaStyles.manageBtnWrap}>
            <AppButton
              title="Segarkan Semua Sumber Data"
              variant="secondary"
              icon="refresh-outline"
              onPress={() => {
                muatUserSupabase();
                muatUserLokal(false);
                muatUserServer();
              }}
            />
          </View>
        </View>
      </ScrollView>

      {/* Modal Edit Akun Pengguna Supabase */}
      <Modal
        visible={userDiedit !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!menyimpanEditUser) setUserDiedit(null);
        }}
      >
        <KeyboardAvoidingView
          style={penggunaStyles.modalBackdrop}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={penggunaStyles.modalCard}>
            <View style={penggunaStyles.modalHeader}>
              <Text style={penggunaStyles.modalTitle}>Edit Pengguna</Text>
              <Pressable
                onPress={() => setUserDiedit(null)}
                disabled={menyimpanEditUser}
                hitSlop={8}
              >
                <Ionicons
                  name="close"
                  size={22}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>
            <Text style={penggunaStyles.modalSubtitle}>
              {userDiedit?.email}
            </Text>

            <Text style={penggunaStyles.inputLabel}>Nama Lengkap</Text>
            <TextInput
              style={penggunaStyles.input}
              placeholder="Nama lengkap pengguna"
              placeholderTextColor={colors.textSecondary}
              value={editNamaUser}
              onChangeText={setEditNamaUser}
              editable={!menyimpanEditUser}
            />

            <Text style={penggunaStyles.inputLabel}>NIM / ID / NIP</Text>
            <TextInput
              style={penggunaStyles.input}
              placeholder="Opsional (NIM atau NIP)"
              placeholderTextColor={colors.textSecondary}
              value={editNimUser}
              onChangeText={setEditNimUser}
              editable={!menyimpanEditUser}
            />

            <Text style={penggunaStyles.inputLabel}>Peran (Role)</Text>
            {userDiedit && adalahAkunAdminAktif(userDiedit) ? (
              <View style={penggunaStyles.lockedRoleBox}>
                <Ionicons
                  name="lock-closed-outline"
                  size={16}
                  color={colors.textSecondary}
                />
                <Text style={penggunaStyles.lockedRoleText}>
                  Admin (terkunci untuk akun yang sedang aktif)
                </Text>
              </View>
            ) : (
              <View
                style={penggunaStyles.roleSegmentWrap}
                accessibilityRole="radiogroup"
              >
                {DAFTAR_ROLE_BARU.map((r) => {
                  const aktif = editRoleUser === r.nilai;
                  return (
                    <Pressable
                      key={`edit-role-${r.nilai}`}
                      onPress={() => setEditRoleUser(r.nilai)}
                      disabled={menyimpanEditUser}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: aktif }}
                      style={[
                        penggunaStyles.roleSegmentItem,
                        {
                          backgroundColor: aktif
                            ? colors.primary
                            : "transparent",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          penggunaStyles.roleSegmentText,
                          {
                            color: aktif
                              ? colors.textOnPrimary
                              : colors.textSecondary,
                            fontFamily: aktif
                              ? fontFamily.semiBold
                              : fontFamily.medium,
                          },
                        ]}
                      >
                        {r.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            <View style={penggunaStyles.modalActions}>
              <View style={penggunaStyles.halfBtn}>
                <AppButton
                  title="Batal"
                  variant="secondary"
                  disabled={menyimpanEditUser}
                  onPress={() => setUserDiedit(null)}
                />
              </View>
              <View style={penggunaStyles.halfBtn}>
                <AppButton
                  title={menyimpanEditUser ? "Menyimpan..." : "Simpan"}
                  variant="primary"
                  icon="checkmark-outline"
                  loading={menyimpanEditUser}
                  onPress={handleSimpanEditUser}
                />
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal Hapus Pengguna dengan Verifikasi 2 Tahap */}
      <Modal
        visible={tahapHapus !== 0}
        transparent
        animationType="fade"
        onRequestClose={tutupModalHapus}
      >
        <KeyboardAvoidingView
          style={penggunaStyles.modalBackdrop}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={penggunaStyles.modalCard}>
            {tahapHapus === 1 ? (
              <View>
                <View style={penggunaStyles.modalHeader}>
                  <Text style={penggunaStyles.modalTitle}>
                    Konfirmasi Hapus (1/2)
                  </Text>
                  <Pressable onPress={tutupModalHapus} hitSlop={8}>
                    <Ionicons
                      name="close"
                      size={22}
                      color={colors.textSecondary}
                    />
                  </Pressable>
                </View>
                <Text style={penggunaStyles.warningBody}>
                  Tindakan ini akan menghapus {daftarAkanDihapus.length} pengguna berikut dari tabel profiles Supabase secara permanen:
                </Text>

                <ScrollView style={penggunaStyles.deleteSummaryList}>
                  {daftarAkanDihapus.map((u) => (
                    <View key={u.id} style={penggunaStyles.deleteSummaryItem}>
                      <Text style={penggunaStyles.deleteSummaryName}>
                        {u.nama} ({u.role})
                      </Text>
                      <Text style={penggunaStyles.deleteSummaryMeta}>
                        {u.nim ? `NIM/ID: ${u.nim} · ` : ""}
                        {u.email}
                      </Text>
                    </View>
                  ))}
                </ScrollView>

                <View style={penggunaStyles.modalActions}>
                  <View style={penggunaStyles.halfBtn}>
                    <AppButton
                      title="Batal"
                      variant="secondary"
                      onPress={tutupModalHapus}
                    />
                  </View>
                  <View style={penggunaStyles.halfBtn}>
                    <AppButton
                      title="Lanjut"
                      variant="danger"
                      solidDanger
                      icon="arrow-forward-outline"
                      onPress={() => setTahapHapus(2)}
                    />
                  </View>
                </View>
              </View>
            ) : (
              <View>
                <View style={penggunaStyles.modalHeader}>
                  <Text style={penggunaStyles.modalTitle}>
                    Verifikasi Akhir (2/2)
                  </Text>
                  <Pressable
                    onPress={tutupModalHapus}
                    disabled={menghapusUser}
                    hitSlop={8}
                  >
                    <Ionicons
                      name="close"
                      size={22}
                      color={colors.textSecondary}
                    />
                  </Pressable>
                </View>
                <Text style={penggunaStyles.warningBody}>
                  Untuk memastikan Anda sadar, ketik kata{" "}
                  <Text style={{ fontFamily: fontFamily.bold, color: colors.dangerText }}>
                    HAPUS
                  </Text>{" "}
                  (huruf kapital) di bawah ini untuk menghapus {daftarAkanDihapus.length} pengguna.
                </Text>

                <TextInput
                  style={penggunaStyles.confirmInput}
                  placeholder="Ketik HAPUS di sini"
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  value={teksKonfirmasiHapus}
                  onChangeText={setTeksKonfirmasiHapus}
                  editable={!menghapusUser}
                />

                <View style={penggunaStyles.modalActions}>
                  <View style={penggunaStyles.halfBtn}>
                    <AppButton
                      title="Batal"
                      variant="secondary"
                      disabled={menghapusUser}
                      onPress={tutupModalHapus}
                    />
                  </View>
                  <View style={penggunaStyles.halfBtn}>
                    <AppButton
                      title={menghapusUser ? "Menghapus..." : "Hapus Permanen"}
                      variant="danger"
                      solidDanger
                      icon="trash-outline"
                      loading={menghapusUser}
                      disabled={
                        menghapusUser || teksKonfirmasiHapus.trim() !== "HAPUS"
                      }
                      onPress={jalankanHapusUser}
                    />
                  </View>
                </View>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal Form + Tambah User */}
      <Modal
        visible={bukaModalTambah}
        transparent
        animationType="fade"
        onRequestClose={() => setBukaModalTambah(false)}
      >
        <KeyboardAvoidingView
          style={penggunaStyles.modalBackdrop}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={penggunaStyles.modalScroll}
            keyboardShouldPersistTaps="handled"
          >
            <View style={penggunaStyles.modalCard}>
              <View style={penggunaStyles.modalHeader}>
                <Text style={penggunaStyles.modalTitle}>Tambah Pengguna Baru</Text>
                <Pressable
                  onPress={() => setBukaModalTambah(false)}
                  disabled={menyimpanUser}
                  accessibilityRole="button"
                  accessibilityLabel="Tutup form tambah user"
                  hitSlop={8}
                >
                  <Ionicons
                    name="close"
                    size={22}
                    color={colors.textSecondary}
                  />
                </Pressable>
              </View>
              <Text style={penggunaStyles.modalSubtitle}>
                Sesi login Admin Anda tetap aktif selama proses penambahan akun berlangsung.
              </Text>

              {/* Segmented Control Role 3 Kolom */}
              <Text style={penggunaStyles.inputLabel}>Peran (Role)</Text>
              <View
                style={penggunaStyles.roleSegmentWrap}
                accessibilityRole="radiogroup"
              >
                {DAFTAR_ROLE_BARU.map((r) => {
                  const aktif = roleBaru === r.nilai;
                  return (
                    <Pressable
                      key={r.nilai}
                      onPress={() => setRoleBaru(r.nilai)}
                      disabled={menyimpanUser}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: aktif }}
                      style={[
                        penggunaStyles.roleSegmentItem,
                        {
                          backgroundColor: aktif
                            ? colors.primary
                            : "transparent",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          penggunaStyles.roleSegmentText,
                          {
                            color: aktif
                              ? colors.textOnPrimary
                              : colors.textSecondary,
                            fontFamily: aktif
                              ? fontFamily.semiBold
                              : fontFamily.medium,
                          },
                        ]}
                      >
                        {r.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={penggunaStyles.inputLabel}>Nama Lengkap</Text>
              <TextInput
                style={penggunaStyles.input}
                placeholder="Contoh: Rizky Maulana"
                placeholderTextColor={colors.textSecondary}
                value={namaBaru}
                onChangeText={setNamaBaru}
                editable={!menyimpanUser}
              />

              <Text style={penggunaStyles.inputLabel}>
                {roleBaru === "mahasiswa"
                  ? "NIM atau Email Mahasiswa"
                  : "NIP / ID Pegawai atau Email"}
              </Text>
              <TextInput
                style={penggunaStyles.input}
                placeholder={
                  roleBaru === "mahasiswa"
                    ? "Contoh: 202410370311088"
                    : "Contoh: dosen.baru@umm.ac.id"
                }
                placeholderTextColor={colors.textSecondary}
                value={identitasBaru}
                onChangeText={setIdentitasBaru}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!menyimpanUser}
              />

              <Text style={penggunaStyles.inputLabel}>
                PIC / Password Sementara
              </Text>
              <View style={penggunaStyles.passwordRow}>
                <TextInput
                  style={penggunaStyles.passwordField}
                  placeholder="Minimal 6 karakter"
                  placeholderTextColor={colors.textSecondary}
                  value={passwordBaru}
                  onChangeText={setPasswordBaru}
                  secureTextEntry={!tampilPassword}
                  autoCapitalize="none"
                  editable={!menyimpanUser}
                />
                <Pressable
                  onPress={() => setTampilPassword((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel="Tampilkan atau sembunyikan password"
                  hitSlop={8}
                  style={penggunaStyles.eyeBtn}
                >
                  <Ionicons
                    name={tampilPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={colors.textSecondary}
                  />
                </Pressable>
              </View>

              <View style={penggunaStyles.modalActions}>
                <View style={penggunaStyles.halfBtn}>
                  <AppButton
                    title="Batal"
                    variant="secondary"
                    disabled={menyimpanUser}
                    onPress={() => setBukaModalTambah(false)}
                  />
                </View>
                <View style={penggunaStyles.halfBtn}>
                  <AppButton
                    title={menyimpanUser ? "Menyimpan..." : "Simpan User"}
                    variant="primary"
                    icon="checkmark-circle-outline"
                    loading={menyimpanUser}
                    onPress={handleTambahUserBaru}
                  />
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const penggunaStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  headerAddBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.surfaceGlass,
    justifyContent: "center",
    alignItems: "center",
  },
  pressed: {
    opacity: 0.78,
  },
  content: {
    padding: 16,
  },
  topActionWrap: {
    marginBottom: 14,
  },
  segmentedWrap: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
    gap: 3,
  },
  segmentItem: {
    flex: 1,
    minHeight: 50,
    borderRadius: 10,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  segmentLabelText: {
    ...typography.caption,
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
  },
  segmentCountText: {
    ...typography.caption,
    fontSize: 10.5,
    lineHeight: 14,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
    marginTop: 1,
  },
  cardRightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  editUserBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  lockedRoleBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.neutralBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  lockedRoleText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  sourceBanner: {
    marginBottom: 14,
    padding: 12,
  },
  sourceBannerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sourceBannerText: {
    ...typography.caption,
    color: colors.textPrimary,
    flex: 1,
  },
  groupHeading: {
    ...typography.h2,
    color: colors.textPrimary,
    marginTop: 4,
    marginBottom: 10,
  },
  cardGap: {
    marginBottom: 12,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarLetter: {
    ...typography.h2,
    color: colors.primary,
  },
  avatarSupabase: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.successBg,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarSupabaseLetter: {
    ...typography.h2,
    color: colors.successText,
  },
  avatarServer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accentGoldLight,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarServerLetter: {
    ...typography.h2,
    color: colors.accentGoldDark,
  },
  userInfoCol: {
    flex: 1,
  },
  nameBadgeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 3,
  },
  userName: {
    ...typography.h2,
    color: colors.textPrimary,
    flex: 1,
  },
  userMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  emailSourceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  userEmail: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  manageBtnWrap: {
    marginTop: 6,
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: 24,
    marginBottom: 12,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 8,
    textAlign: "center",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(17, 24, 39, 0.52)",
    justifyContent: "center",
  },
  modalScroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 18,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  modalSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 8,
  },
  inputLabel: {
    ...typography.label,
    color: colors.textPrimary,
    marginTop: 10,
    marginBottom: 6,
  },
  roleSegmentWrap: {
    flexDirection: "row",
    backgroundColor: colors.neutralBg,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  roleSegmentItem: {
    flex: 1,
    minHeight: 40,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },
  roleSegmentText: {
    ...typography.bodyMedium,
    fontSize: 13,
  },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 14,
  },
  passwordField: {
    ...typography.body,
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: 10,
  },
  eyeBtn: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },
  halfBtn: {
    flex: 1,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxDisabled: {
    backgroundColor: colors.neutralBg,
    borderColor: colors.border,
  },
  selectToolbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    gap: 8,
  },
  selectHintText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  selectAllChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  selectAllText: {
    ...typography.label,
    color: colors.primary,
  },
  selectionActionBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.dangerBg,
    borderWidth: 1,
    borderColor: colors.dangerText,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  selectionCountText: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.dangerText,
  },
  deleteSelectedBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#B91C1C",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  deleteSelectedBtnText: {
    ...typography.label,
    color: colors.textOnPrimary,
  },
  warningBody: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 6,
    marginBottom: 12,
  },
  deleteSummaryList: {
    maxHeight: 180,
    borderRadius: 12,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  deleteSummaryItem: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  deleteSummaryName: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.textPrimary,
  },
  deleteSummaryMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 1,
  },
  confirmInput: {
    ...typography.h2,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.dangerText,
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 14,
    textAlign: "center",
    letterSpacing: 2,
  },
});
