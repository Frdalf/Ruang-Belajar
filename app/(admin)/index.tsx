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
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../lib/supabase";
import { users as initialUsers } from "../../constants/data";
import { Role, User } from "../../constants/types";
import { colors, fontFamily, typography } from "../../constants/styles";
import { getUsersLokal } from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";
import {
  generateKodeGabungUnik,
  PengumumanLokal,
  useClassData,
} from "../../context/ClassDataContext";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import {
  AppButton,
  GradientHeader,
  StatusBadge,
  SurfaceCard,
} from "../../components/ui";

interface Statistik {
  readonly id: string;
  readonly label: string;
  readonly jumlah: number;
  readonly icon: keyof typeof Ionicons.glyphMap;
  readonly warnaTeks: string;
  readonly warnaBg: string;
}

// Custom function Modul 1: menghitung jumlah user per role memakai loop for
function hitungUserPerRole(daftar: User[], role: Role): number {
  let jumlah = 0;
  for (let i = 0; i < daftar.length; i++) {
    if (daftar[i].role === role) {
      jumlah = jumlah + 1;
    }
  }
  return jumlah;
}

export default function AdminDashboardScreen() {
  const { user, nama } = useAuth();
  const {
    daftarKelas,
    daftarTugas,
    pengumumanAkademik,
    tambahKelas,
    perbaruiKelas,
    tambahPengumumanAkademik,
    perbaruiPengumuman,
  } = useClassData();
  const router = useRouter();
  const { dariNotif } = useLocalSearchParams<{ dariNotif?: string }>();

  const [daftarUser, setDaftarUser] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  // State form + Tambah Pengumuman Akademik
  const [bukaFormAkademik, setBukaFormAkademik] = useState<boolean>(false);
  const [judulAkademik, setJudulAkademik] = useState<string>("");
  const [isiAkademik, setIsiAkademik] = useState<string>("");
  const [menyimpanAkademik, setMenyimpanAkademik] = useState<boolean>(false);

  // State Modal Edit Pengumuman Akademik
  const [itemDiedit, setItemDiedit] = useState<PengumumanLokal | null>(null);
  const [editJudul, setEditJudul] = useState<string>("");
  const [editIsi, setEditIsi] = useState<string>("");
  const [menyimpanEdit, setMenyimpanEdit] = useState<boolean>(false);

  // State daftar Dosen Pengampu langsung dari public.profiles Supabase (role === 'dosen')
  const [daftarDosenSupabase, setDaftarDosenSupabase] = useState<string[]>([]);

  const muatDosenSupabase = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, nama, email, role")
        .eq("role", "dosen")
        .order("nama", { ascending: true });

      if (!error && data) {
        const namaUnik: string[] = [];
        for (let i = 0; i < data.length; i++) {
          const row = data[i];
          const labelDosen = row.nama
            ? String(row.nama).trim()
            : String(row.email ?? "").split("@")[0];
          if (
            labelDosen &&
            !namaUnik.some((n) => n.toLowerCase() === labelDosen.toLowerCase())
          ) {
            namaUnik.push(labelDosen);
          }
        }
        setDaftarDosenSupabase(namaUnik);
        // Pastikan pilihan saat ini masih valid bila dosen lama baru saja dihapus
        setDosenPilihan((prev) => {
          if (namaUnik.length === 0) return "";
          if (namaUnik.some((n) => n.toLowerCase() === prev.toLowerCase())) {
            return prev;
          }
          return namaUnik[0];
        });
        return;
      }
    } catch {}

    // Fallback lokal HANYA bila Supabase error / tabel belum tersedia
    const fallback: string[] = [];
    for (let i = 0; i < initialUsers.length; i++) {
      if (initialUsers[i].role === "dosen") {
        fallback.push(initialUsers[i].nama);
      }
    }
    setDaftarDosenSupabase(fallback);
  }, []);

  useEffect(() => {
    muatDosenSupabase();
  }, [muatDosenSupabase]);

  // Refetch setiap kali tab Dashboard difokuskan (langsung sinkron saat user dihapus/diedit di tab Pengguna)
  useFocusEffect(
    useCallback(() => {
      muatDosenSupabase();
    }, [muatDosenSupabase])
  );

  const daftarDosenTersedia: string[] = daftarDosenSupabase;

  const [bukaFormKelas, setBukaFormKelas] = useState<boolean>(false);
  const [namaKelasBaru, setNamaKelasBaru] = useState<string>("");
  const [kodeMatkulBaru, setKodeMatkulBaru] = useState<string>("");
  const [dosenPilihan, setDosenPilihan] = useState<string>("");
  const [kodeGabungBaru, setKodeGabungBaru] = useState<string>(() =>
    generateKodeGabungUnik(daftarKelas)
  );
  const [menyimpanKelas, setMenyimpanKelas] = useState<boolean>(false);

  // State Modal Edit Kelas (mengubah nama, kode matkul, dosen pengampu, kode gabung)
  const [kelasDiedit, setKelasDiedit] = useState<
    (typeof daftarKelas)[number] | null
  >(null);
  const [editNamaKelas, setEditNamaKelas] = useState<string>("");
  const [editKodeMatkul, setEditKodeMatkul] = useState<string>("");
  const [editDosenKelas, setEditDosenKelas] = useState<string>("");
  const [editKodeGabung, setEditKodeGabung] = useState<string>("");
  const [menyimpanEditKelas, setMenyimpanEditKelas] = useState<boolean>(false);

  const bukaModalEditKelas = (k: (typeof daftarKelas)[number]) => {
    muatDosenSupabase();
    setKelasDiedit(k);
    setEditNamaKelas(k.nama);
    setEditKodeMatkul(k.kode);
    setEditDosenKelas(k.dosen);
    setEditKodeGabung(k.kodeGabung ?? k.kode);
  };

  const handleSimpanEditKelas = async () => {
    if (!kelasDiedit) return;
    const cleanNama = editNamaKelas.trim();
    const cleanKode = editKodeMatkul.trim().toUpperCase();
    const cleanGabung = editKodeGabung.trim().toUpperCase();
    if (!cleanNama || !cleanKode || !cleanGabung) {
      Alert.alert(
        "Data Belum Lengkap",
        "Nama kelas, kode mata kuliah, dan kode gabung kelas tidak boleh kosong."
      );
      return;
    }
    setMenyimpanEditKelas(true);
    try {
      await perbaruiKelas(kelasDiedit.id, {
        nama: cleanNama,
        kode: cleanKode,
        dosen: editDosenKelas,
        kodeGabung: cleanGabung,
      });
      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setKelasDiedit(null);
      Alert.alert(
        "Kelas Diperbarui",
        `Perubahan kelas ${cleanNama} (${cleanKode}) dengan dosen ${editDosenKelas} telah disimpan.`
      );
    } finally {
      setMenyimpanEditKelas(false);
    }
  };

  const handleSalinKodeKelas = async (kode: string) => {
    await Clipboard.setStringAsync(kode);
    if (Platform.OS !== "web") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    Alert.alert("Kode Disalin", `Kode gabung kelas ${kode} berhasil disalin.`);
  };

  const handleTambahKelasBaru = async () => {
    const cleanNama = namaKelasBaru.trim();
    const cleanKodeMatkul = kodeMatkulBaru.trim().toUpperCase();
    const cleanKodeGabung = kodeGabungBaru.trim().toUpperCase();

    if (!cleanNama || !cleanKodeMatkul || !cleanKodeGabung) {
      Alert.alert(
        "Data Belum Lengkap",
        "Silakan isi Nama Kelas, Kode Mata Kuliah, dan Kode Gabung Kelas."
      );
      return;
    }

    setMenyimpanKelas(true);
    try {
      const kelasHasil = await tambahKelas({
        nama: cleanNama,
        kode: cleanKodeMatkul,
        dosen: dosenPilihan,
        kodeGabung: cleanKodeGabung,
      });
      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setNamaKelasBaru("");
      setKodeMatkulBaru("");
      setKodeGabungBaru(generateKodeGabungUnik([kelasHasil, ...daftarKelas]));
      setBukaFormKelas(false);
      Alert.alert(
        "Kelas Ditambahkan",
        `Kelas ${kelasHasil.nama} (${kelasHasil.kode}) telah terdaftar untuk ${kelasHasil.dosen} dengan kode gabung ${kelasHasil.kodeGabung}.`
      );
    } finally {
      setMenyimpanKelas(false);
    }
  };

  const jabatanSekarang: string =
    user?.user_metadata?.jabatan ?? "Administrator";

  function muatUserLokal(gagal: boolean) {
    setLoading(true);
    setError("");
    getUsersLokal(gagal)
      .then((hasil) => {
        setDaftarUser(hasil.data);
        setLoading(false);
      })
      .catch((pesan) => {
        const teks = String(pesan);
        setError(
          teks.toLowerCase().includes("down")
            ? "Layanan data pengguna sedang tidak merespons. Silakan coba lagi."
            : teks
        );
        setLoading(false);
      });
  }

  useEffect(() => {
    muatUserLokal(false);
  }, []);

  const handleTerbitkanAkademik = async () => {
    const cleanJudul = judulAkademik.trim();
    const cleanIsi = isiAkademik.trim();
    if (!cleanJudul || !cleanIsi) {
      Alert.alert(
        "Data Belum Lengkap",
        "Silakan isi judul dan isi Pengumuman Akademik terlebih dahulu."
      );
      return;
    }

    setMenyimpanAkademik(true);
    try {
      await tambahPengumumanAkademik({
        judul: cleanJudul,
        isi: cleanIsi,
        penulis: nama ? `${nama} (Admin)` : "Admin Akademik UMM",
      });
      setJudulAkademik("");
      setIsiAkademik("");
      setBukaFormAkademik(false);
      Alert.alert(
        "Pengumuman Akademik Diterbitkan",
        "Informasi berhasil disiarkan ke menu Pengumuman Akademik seluruh dosen."
      );
    } finally {
      setMenyimpanAkademik(false);
    }
  };

  const bukaModalEdit = (item: PengumumanLokal) => {
    setItemDiedit(item);
    setEditJudul(item.judul);
    setEditIsi(item.isi);
  };

  const handleSimpanEditPengumuman = async () => {
    if (!itemDiedit) return;
    const cleanJudul = editJudul.trim();
    const cleanIsi = editIsi.trim();
    if (!cleanJudul || !cleanIsi) {
      Alert.alert(
        "Data Belum Lengkap",
        "Judul dan isi pengumuman tidak boleh kosong."
      );
      return;
    }

    setMenyimpanEdit(true);
    try {
      await perbaruiPengumuman(itemDiedit.id, {
        judul: cleanJudul,
        isi: cleanIsi,
      });
      setItemDiedit(null);
      Alert.alert(
        "Pengumuman Diperbarui",
        "Perubahan Pengumuman Akademik beserta waktu edit telah disimpan."
      );
    } finally {
      setMenyimpanEdit(false);
    }
  };

  const statistikList: Statistik[] = [
    {
      id: "total",
      label: "Total User",
      jumlah: daftarUser.length,
      icon: "people",
      warnaTeks: colors.primary,
      warnaBg: colors.primaryLight,
    },
    {
      id: "mahasiswa",
      label: "Mahasiswa",
      jumlah: hitungUserPerRole(daftarUser, "mahasiswa"),
      icon: "school",
      warnaTeks: colors.infoText,
      warnaBg: colors.infoBg,
    },
    {
      id: "dosen",
      label: "Dosen",
      jumlah: hitungUserPerRole(daftarUser, "dosen"),
      icon: "easel",
      warnaTeks: colors.successText,
      warnaBg: colors.successBg,
    },
    {
      id: "admin",
      label: "Admin",
      jumlah: hitungUserPerRole(daftarUser, "admin"),
      icon: "shield-checkmark",
      warnaTeks: colors.accentGoldDark,
      warnaBg: colors.accentGoldLight,
    },
  ];

  // Custom function Modul 1: me-return satu kartu dalam grid statistik 2×2
  const renderStatCard = (stat: Statistik) => (
    <View key={stat.id} style={dashStyles.gridCell}>
      <SurfaceCard padding={16} radius={18}>
        <View
          style={[
            dashStyles.statIconBox,
            { backgroundColor: stat.warnaBg },
          ]}
        >
          <Ionicons name={stat.icon} size={20} color={stat.warnaTeks} />
        </View>
        <Text style={[dashStyles.statNumber, { color: stat.warnaTeks }]}>
          {stat.jumlah}
        </Text>
        <Text style={dashStyles.statLabel}>{stat.label}</Text>
      </SurfaceCard>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={dashStyles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={dashStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <GradientHeader
          variant="hero"
          eyebrow="Pusat Kendali Akademik"
          title={`Halo, ${nama}`}
          subtitle="Kelola statistik sivitas dan siaran Pengumuman Akademik"
        >
          <View style={dashStyles.headerMetaRow}>
            <StatusBadge label={jabatanSekarang} tone="gold" />
            <Text style={dashStyles.headerMetaEmail}>{user?.email ?? "-"}</Text>
          </View>
        </GradientHeader>

        <View style={dashStyles.content}>
          {dariNotif ? (
            <SurfaceCard variant="tintedGold" style={dashStyles.notifCard}>
              <View style={dashStyles.notifRow}>
                <Ionicons
                  name="notifications"
                  size={20}
                  color={colors.accentGoldDark}
                />
                <View style={dashStyles.notifTextCol}>
                  <Text style={dashStyles.notifTitle}>Notifikasi Diterima</Text>
                  <Text style={dashStyles.notifBody}>{dariNotif}</Text>
                </View>
              </View>
            </SurfaceCard>
          ) : null}

          {loading ? (
            <Loading />
          ) : error !== "" ? (
            <ErrorMessage pesan={error} onRetry={() => muatUserLokal(false)} />
          ) : (
            <View>
              <Text style={dashStyles.sectionHeading}>Statistik Pengguna</Text>

              {/* Grid Statistik 2×2 */}
              <View style={dashStyles.gridContainer}>
                {statistikList.map((stat) => renderStatCard(stat))}
              </View>

              {/* Ringkasan Cepat Akademik */}
              <Text style={dashStyles.sectionHeading}>Ringkasan Akademik</Text>
              <SurfaceCard style={dashStyles.summaryCard}>
                <View style={dashStyles.summaryRow}>
                  <View style={dashStyles.summaryItem}>
                    <Text style={dashStyles.summaryValue}>
                      {daftarKelas.length}
                    </Text>
                    <Text style={dashStyles.summaryLabel}>
                      Ruang Kelas Aktif
                    </Text>
                  </View>
                  <View style={dashStyles.summaryDivider} />
                  <View style={dashStyles.summaryItem}>
                    <Text style={dashStyles.summaryValue}>
                      {daftarTugas.length}
                    </Text>
                    <Text style={dashStyles.summaryLabel}>Tugas Terdaftar</Text>
                  </View>
                </View>

                <View style={dashStyles.quickActions}>
                  <View style={dashStyles.halfBtn}>
                    <AppButton
                      title="Direktori User"
                      variant="primary"
                      icon="people-outline"
                      onPress={() => router.push("/(admin)/pengguna")}
                    />
                  </View>
                  <View style={dashStyles.halfBtn}>
                    <AppButton
                      title="Cek Sistem"
                      variant="secondary"
                      icon="hardware-chip-outline"
                      onPress={() => router.push("/(admin)/sistem")}
                    />
                  </View>
                </View>
              </SurfaceCard>

              {/* Kelola & Tambah Kelas (Alur Admin -> Dosen -> Mahasiswa) */}
              <View style={dashStyles.akademikHeaderRow}>
                <Text style={dashStyles.sectionHeadingNoMargin}>
                  Kelola Kelas
                </Text>
                <StatusBadge
                  label={`${daftarKelas.length} Kelas`}
                  tone="gold"
                />
              </View>

              <View style={dashStyles.addAkademikBtnWrap}>
                <AppButton
                  title={
                    bukaFormKelas
                      ? "Tutup Form Tambah Kelas"
                      : "+ Tambah Kelas"
                  }
                  variant={bukaFormKelas ? "secondary" : "primary"}
                  icon={bukaFormKelas ? "close-outline" : "add-circle-outline"}
                  onPress={() => {
                    if (!bukaFormKelas) {
                      muatDosenSupabase();
                      setKodeGabungBaru(generateKodeGabungUnik(daftarKelas));
                    }
                    setBukaFormKelas((prev) => !prev);
                  }}
                />
              </View>

              {bukaFormKelas ? (
                <SurfaceCard
                  variant="tintedPrimary"
                  style={dashStyles.formCard}
                >
                  <Text style={dashStyles.formTitle}>
                    Daftarkan Kelas Baru ke Dosen
                  </Text>
                  <Text style={dashStyles.formSub}>
                    Kelas yang dibuat otomatis muncul di tab Kelas Dosen dan dapat diikuti mahasiswa memakai Kode Gabung.
                  </Text>

                  <Text style={dashStyles.inputLabel}>
                    Nama Mata Kuliah & Kelas Spesifik
                  </Text>
                  <TextInput
                    style={dashStyles.input}
                    placeholder="Contoh: Pemrograman Web A"
                    placeholderTextColor={colors.textSecondary}
                    value={namaKelasBaru}
                    onChangeText={setNamaKelasBaru}
                    editable={!menyimpanKelas}
                  />

                  <Text style={dashStyles.inputLabel}>Kode Mata Kuliah</Text>
                  <TextInput
                    style={dashStyles.input}
                    placeholder="Contoh: TIF201"
                    placeholderTextColor={colors.textSecondary}
                    autoCapitalize="characters"
                    value={kodeMatkulBaru}
                    onChangeText={setKodeMatkulBaru}
                    editable={!menyimpanKelas}
                  />

                  <Text style={dashStyles.inputLabel}>
                    Pilih Dosen Pengampu
                  </Text>
                  <View style={{ gap: 6, marginBottom: 4 }}>
                    {daftarDosenTersedia.map((dNama) => {
                      const aktif = dosenPilihan === dNama;
                      return (
                        <Pressable
                          key={dNama}
                          onPress={() => setDosenPilihan(dNama)}
                          style={{
                            backgroundColor: aktif
                              ? colors.primary
                              : colors.surface,
                            borderWidth: 1,
                            borderColor: aktif
                              ? colors.primary
                              : colors.border,
                            borderRadius: 10,
                            paddingHorizontal: 12,
                            paddingVertical: 10,
                          }}
                        >
                          <Text
                            style={{
                              ...typography.caption,
                              fontFamily: fontFamily.semiBold,
                              color: aktif
                                ? colors.textOnPrimary
                                : colors.textPrimary,
                            }}
                          >
                            {dNama}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <Text style={dashStyles.inputLabel}>
                    Kode Gabung Kelas (6 karakter)
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 14,
                    }}
                  >
                    <TextInput
                      style={[dashStyles.input, { flex: 1 }]}
                      placeholder="Contoh: WEB24A"
                      placeholderTextColor={colors.textSecondary}
                      autoCapitalize="characters"
                      maxLength={8}
                      value={kodeGabungBaru}
                      onChangeText={(t) => setKodeGabungBaru(t.toUpperCase())}
                      editable={!menyimpanKelas}
                    />
                    <Pressable
                      onPress={() =>
                        setKodeGabungBaru(generateKodeGabungUnik(daftarKelas))
                      }
                      style={{
                        minHeight: 46,
                        paddingHorizontal: 12,
                        borderRadius: 12,
                        backgroundColor: colors.accentGoldLight,
                        borderWidth: 1,
                        borderColor: colors.accentGold,
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={{
                          ...typography.label,
                          color: colors.accentGoldDark,
                        }}
                      >
                        Acak
                      </Text>
                    </Pressable>
                  </View>

                  <AppButton
                    title={menyimpanKelas ? "Menyimpan..." : "Simpan Kelas Baru"}
                    variant="primary"
                    icon="checkmark-circle-outline"
                    loading={menyimpanKelas}
                    onPress={handleTambahKelasBaru}
                  />
                </SurfaceCard>
              ) : null}

              {daftarKelas.map((k) => (
                <SurfaceCard key={k.id} style={dashStyles.akademikCard}>
                  <View style={dashStyles.akademikTopRow}>
                    <StatusBadge label={k.kode} tone="gold" />
                    <View style={dashStyles.akademikTopActions}>
                      <Pressable
                        onPress={() =>
                          handleSalinKodeKelas(k.kodeGabung ?? k.kode)
                        }
                        style={dashStyles.editBtn}
                      >
                        <Ionicons
                          name="copy-outline"
                          size={14}
                          color={colors.primary}
                        />
                        <Text style={dashStyles.editBtnText}>
                          {k.kodeGabung ?? k.kode}
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => bukaModalEditKelas(k)}
                        accessibilityRole="button"
                        accessibilityLabel={`Edit kelas ${k.nama}`}
                        style={dashStyles.editBtn}
                      >
                        <Ionicons
                          name="pencil-outline"
                          size={14}
                          color={colors.primary}
                        />
                        <Text style={dashStyles.editBtnText}>Edit</Text>
                      </Pressable>
                    </View>
                  </View>
                  <Text style={dashStyles.akademikTitle}>{k.nama}</Text>
                  <Text style={dashStyles.akademikBody}>
                    Dosen: {k.dosen} · {k.jumlahMahasiswa} Mahasiswa
                  </Text>
                </SurfaceCard>
              ))}

              {/* Kelola Pengumuman Akademik (berlaku lintas seluruh kelas) */}
              <View style={dashStyles.akademikHeaderRow}>
                <Text style={dashStyles.sectionHeadingNoMargin}>
                  Pengumuman Akademik
                </Text>
                <StatusBadge
                  label={`${pengumumanAkademik.length} Aktif`}
                  tone="primary"
                />
              </View>

              <View style={dashStyles.addAkademikBtnWrap}>
                <AppButton
                  title={
                    bukaFormAkademik
                      ? "Tutup Form Pengumuman"
                      : "+ Tambah Pengumuman Akademik"
                  }
                  variant={bukaFormAkademik ? "secondary" : "primary"}
                  icon={
                    bukaFormAkademik ? "close-outline" : "megaphone-outline"
                  }
                  onPress={() => setBukaFormAkademik((prev) => !prev)}
                />
              </View>

              {bukaFormAkademik ? (
                <SurfaceCard
                  variant="tintedPrimary"
                  style={dashStyles.formCard}
                >
                  <Text style={dashStyles.formTitle}>
                    Siarkan Pengumuman Akademik
                  </Text>
                  <Text style={dashStyles.formSub}>
                    Informasi ini mencakup keseluruhan kelas dan akan tampil sama di menu Pengumuman Akademik setiap dosen.
                  </Text>

                  <Text style={dashStyles.inputLabel}>Judul Pengumuman</Text>
                  <TextInput
                    style={dashStyles.input}
                    placeholder="Contoh: Perpanjangan Masa Evaluasi Akhir Semester"
                    placeholderTextColor={colors.textSecondary}
                    value={judulAkademik}
                    onChangeText={setJudulAkademik}
                    editable={!menyimpanAkademik}
                  />

                  <Text style={dashStyles.inputLabel}>Isi Pengumuman</Text>
                  <TextInput
                    style={[dashStyles.input, dashStyles.multilineInput]}
                    placeholder="Tulis informasi resmi akademik kampus..."
                    placeholderTextColor={colors.textSecondary}
                    value={isiAkademik}
                    onChangeText={setIsiAkademik}
                    multiline
                    textAlignVertical="top"
                    editable={!menyimpanAkademik}
                  />

                  <AppButton
                    title={
                      menyimpanAkademik
                        ? "Menyiarkan..."
                        : "Terbitkan ke Seluruh Kelas"
                    }
                    variant="primary"
                    icon="send-outline"
                    loading={menyimpanAkademik}
                    onPress={handleTerbitkanAkademik}
                  />
                </SurfaceCard>
              ) : null}

              {pengumumanAkademik.map((item) => (
                <SurfaceCard key={item.id} style={dashStyles.akademikCard}>
                  <View style={dashStyles.akademikTopRow}>
                    <View style={dashStyles.akademikMetaCol}>
                      <Text style={dashStyles.akademikMeta}>
                        {item.penulis} · {item.tanggalUnggah}
                      </Text>
                    </View>

                    <View style={dashStyles.akademikTopActions}>
                      <StatusBadge label="Seluruh Kelas" tone="gold" />
                      <Pressable
                        onPress={() => bukaModalEdit(item)}
                        accessibilityRole="button"
                        accessibilityLabel={`Edit pengumuman ${item.judul}`}
                        hitSlop={6}
                        style={({ pressed }) => [
                          dashStyles.editBtn,
                          pressed ? dashStyles.pressed : null,
                        ]}
                      >
                        <Ionicons
                          name="pencil-outline"
                          size={14}
                          color={colors.primary}
                        />
                        <Text style={dashStyles.editBtnText}>Edit</Text>
                      </Pressable>
                    </View>
                  </View>

                  <Text style={dashStyles.akademikTitle}>{item.judul}</Text>
                  <Text style={dashStyles.akademikBody}>{item.isi}</Text>

                  {item.updatedAt ? (
                    <Text style={dashStyles.editedLabel}>
                      Diedit · {item.updatedAt}
                    </Text>
                  ) : null}
                </SurfaceCard>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modal Edit Kelas & Alih Dosen Pengampu */}
      <Modal
        visible={kelasDiedit !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setKelasDiedit(null)}
      >
        <KeyboardAvoidingView
          style={dashStyles.modalBackdrop}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
            }}
            keyboardShouldPersistTaps="handled"
          >
            <View style={dashStyles.modalCard}>
              <View style={dashStyles.modalHeader}>
                <Text style={dashStyles.modalTitle}>Edit Data Kelas</Text>
                <Pressable
                  onPress={() => setKelasDiedit(null)}
                  disabled={menyimpanEditKelas}
                  hitSlop={8}
                >
                  <Ionicons
                    name="close"
                    size={22}
                    color={colors.textSecondary}
                  />
                </Pressable>
              </View>

              <Text style={dashStyles.inputLabel}>Nama Kelas Spesifik</Text>
              <TextInput
                style={dashStyles.input}
                placeholder="Contoh: Pemrograman Web A"
                placeholderTextColor={colors.textSecondary}
                value={editNamaKelas}
                onChangeText={setEditNamaKelas}
                editable={!menyimpanEditKelas}
              />

              <Text style={dashStyles.inputLabel}>Kode Mata Kuliah</Text>
              <TextInput
                style={dashStyles.input}
                placeholder="Contoh: TIF101"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="characters"
                value={editKodeMatkul}
                onChangeText={setEditKodeMatkul}
                editable={!menyimpanEditKelas}
              />

              <Text style={dashStyles.inputLabel}>Dosen Pengampu</Text>
              <View style={{ gap: 6, marginBottom: 4 }}>
                {daftarDosenTersedia.map((dNama) => {
                  const aktif = editDosenKelas === dNama;
                  return (
                    <Pressable
                      key={`edit-${dNama}`}
                      onPress={() => setEditDosenKelas(dNama)}
                      style={{
                        backgroundColor: aktif
                          ? colors.primary
                          : colors.surface,
                        borderWidth: 1,
                        borderColor: aktif ? colors.primary : colors.border,
                        borderRadius: 10,
                        paddingHorizontal: 12,
                        paddingVertical: 10,
                      }}
                    >
                      <Text
                        style={{
                          ...typography.caption,
                          fontFamily: fontFamily.semiBold,
                          color: aktif
                            ? colors.textOnPrimary
                            : colors.textPrimary,
                        }}
                      >
                        {dNama}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={dashStyles.inputLabel}>Kode Gabung Kelas</Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 14,
                }}
              >
                <TextInput
                  style={[dashStyles.input, { flex: 1 }]}
                  autoCapitalize="characters"
                  maxLength={8}
                  value={editKodeGabung}
                  onChangeText={(t) => setEditKodeGabung(t.toUpperCase())}
                  editable={!menyimpanEditKelas}
                />
                <Pressable
                  onPress={() =>
                    setEditKodeGabung(generateKodeGabungUnik(daftarKelas))
                  }
                  style={{
                    minHeight: 46,
                    paddingHorizontal: 12,
                    borderRadius: 12,
                    backgroundColor: colors.accentGoldLight,
                    borderWidth: 1,
                    borderColor: colors.accentGold,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      ...typography.label,
                      color: colors.accentGoldDark,
                    }}
                  >
                    Acak
                  </Text>
                </Pressable>
              </View>

              <View style={dashStyles.modalActions}>
                <View style={dashStyles.halfBtn}>
                  <AppButton
                    title="Batal"
                    variant="secondary"
                    disabled={menyimpanEditKelas}
                    onPress={() => setKelasDiedit(null)}
                  />
                </View>
                <View style={dashStyles.halfBtn}>
                  <AppButton
                    title={menyimpanEditKelas ? "Menyimpan..." : "Simpan"}
                    variant="primary"
                    icon="checkmark-outline"
                    loading={menyimpanEditKelas}
                    onPress={handleSimpanEditKelas}
                  />
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal Edit Pengumuman Akademik */}
      <Modal
        visible={itemDiedit !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setItemDiedit(null)}
      >
        <KeyboardAvoidingView
          style={dashStyles.modalBackdrop}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={dashStyles.modalCard}>
            <View style={dashStyles.modalHeader}>
              <Text style={dashStyles.modalTitle}>
                Edit Pengumuman Akademik
              </Text>
              <Pressable
                onPress={() => setItemDiedit(null)}
                disabled={menyimpanEdit}
                accessibilityRole="button"
                accessibilityLabel="Tutup modal edit"
                hitSlop={8}
              >
                <Ionicons
                  name="close"
                  size={22}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>

            <Text style={dashStyles.inputLabel}>Judul Pengumuman</Text>
            <TextInput
              style={dashStyles.input}
              placeholder="Judul Pengumuman Akademik"
              placeholderTextColor={colors.textSecondary}
              value={editJudul}
              onChangeText={setEditJudul}
              editable={!menyimpanEdit}
            />

            <Text style={dashStyles.inputLabel}>Isi Pengumuman</Text>
            <TextInput
              style={[dashStyles.input, dashStyles.multilineInput]}
              placeholder="Isi Pengumuman Akademik..."
              placeholderTextColor={colors.textSecondary}
              value={editIsi}
              onChangeText={setEditIsi}
              multiline
              textAlignVertical="top"
              editable={!menyimpanEdit}
            />

            <View style={dashStyles.modalActions}>
              <View style={dashStyles.halfBtn}>
                <AppButton
                  title="Batal"
                  variant="secondary"
                  disabled={menyimpanEdit}
                  onPress={() => setItemDiedit(null)}
                />
              </View>
              <View style={dashStyles.halfBtn}>
                <AppButton
                  title={menyimpanEdit ? "Menyimpan..." : "Simpan"}
                  variant="primary"
                  icon="checkmark-outline"
                  loading={menyimpanEdit}
                  onPress={handleSimpanEditPengumuman}
                />
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const dashStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  headerMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerMetaEmail: {
    ...typography.caption,
    color: colors.textOnPrimary,
    flex: 1,
  },
  content: {
    padding: 16,
  },
  notifCard: {
    marginBottom: 14,
  },
  notifRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  notifTextCol: {
    flex: 1,
  },
  notifTitle: {
    ...typography.label,
    color: colors.accentGoldDark,
  },
  notifBody: {
    ...typography.body,
    color: colors.textPrimary,
    marginTop: 2,
  },
  sectionHeading: {
    ...typography.h1,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  sectionHeadingNoMargin: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
    marginBottom: 20,
  },
  gridCell: {
    width: "48.2%",
  },
  statIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statNumber: {
    fontFamily: fontFamily.bold,
    fontSize: 28,
    lineHeight: 34,
    fontVariant: ["tabular-nums"],
  },
  statLabel: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginTop: 2,
  },
  summaryCard: {
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 16,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryDivider: {
    width: 1,
    height: 36,
    backgroundColor: colors.border,
  },
  summaryValue: {
    ...typography.display,
    color: colors.primary,
    fontVariant: ["tabular-nums"],
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  quickActions: {
    flexDirection: "row",
    gap: 10,
  },
  halfBtn: {
    flex: 1,
  },
  akademikHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  addAkademikBtnWrap: {
    marginBottom: 14,
  },
  formCard: {
    marginBottom: 16,
  },
  formTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  formSub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: 10,
  },
  inputLabel: {
    ...typography.label,
    color: colors.textPrimary,
    marginTop: 8,
    marginBottom: 6,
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
  multilineInput: {
    minHeight: 88,
    marginBottom: 14,
  },
  akademikCard: {
    marginBottom: 12,
  },
  akademikTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  akademikMetaCol: {
    flex: 1,
  },
  akademikMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  akademikTopActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  editBtnText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.78,
  },
  akademikTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  akademikBody: {
    ...typography.body,
    color: colors.textSecondary,
  },
  editedLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontStyle: "italic",
    marginTop: 8,
    fontVariant: ["tabular-nums"],
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(17, 24, 39, 0.52)",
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
    marginBottom: 6,
  },
  modalTitle: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
});
