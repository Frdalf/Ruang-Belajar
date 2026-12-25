import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Location from "expo-location";
import * as Clipboard from "expo-clipboard";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { Kelas, Tugas } from "../../constants/types";
import { colors, fontFamily, typography } from "../../constants/styles";
import { getPostsApi } from "../../services/dosenService";
import { ApiPost } from "../../types/api";
import { delay } from "../../utils/delay";
import { useAuth } from "../../context/AuthContext";
import {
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

type TabInternalKelas = "forum" | "tugas" | "anggota";

interface OpsiTabKelas {
  readonly nilai: TabInternalKelas;
  readonly label: string;
}

const TAB_KELAS: OpsiTabKelas[] = [
  { nilai: "forum", label: "Forum" },
  { nilai: "tugas", label: "Tugas" },
  { nilai: "anggota", label: "Anggota" },
];

const TANGGAL_ARSIP_API = ["18 Des 2026", "14 Des 2026"];

function cariKelasDariDaftar(daftar: Kelas[], idKelas?: string): Kelas | null {
  if (!idKelas) return null;
  for (let i = 0; i < daftar.length; i++) {
    if (daftar[i].id === idKelas) {
      return daftar[i];
    }
  }
  return null;
}

export default function DetailKelasScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user, role, nama } = useAuth();
  const {
    daftarKelas,
    pengumumanLokal,
    daftarTugas,
    daftarPengumpulan,
    ambilAnggotaKelas,
    tambahPengumuman,
    tambahTugas,
    ambilRingkasanTugasMahasiswa,
  } = useClassData();

  const [tabAktif, setTabAktif] = useState<TabInternalKelas>("forum");

  // State form Buat Pengumuman (khusus Dosen)
  const [bukaFormPengumuman, setBukaFormPengumuman] = useState<boolean>(false);
  const [judulPengumuman, setJudulPengumuman] = useState<string>("");
  const [isiPengumuman, setIsiPengumuman] = useState<string>("");
  const [lokasiTersemat, setLokasiTersemat] = useState<string>("");
  const [lampiranMateri, setLampiranMateri] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [loadingLokasiForum, setLoadingLokasiForum] = useState<boolean>(false);
  const [menyimpanPengumuman, setMenyimpanPengumuman] =
    useState<boolean>(false);

  // State form + Tambah Tugas (khusus Dosen)
  const [bukaFormTugas, setBukaFormTugas] = useState<boolean>(false);
  const [judulTugasBaru, setJudulTugasBaru] = useState<string>("");
  const [deskripsiTugasBaru, setDeskripsiTugasBaru] = useState<string>("");
  const [deadlineTugasBaru, setDeadlineTugasBaru] = useState<string>("");
  const [menyimpanTugas, setMenyimpanTugas] = useState<boolean>(false);

  // State pengumuman tambahan dari API eksternal
  const [pengumumanApi, setPengumumanApi] = useState<ApiPost[]>([]);
  const [loadingForum, setLoadingForum] = useState<boolean>(true);
  const [errorForum, setErrorForum] = useState<string>("");

  const kelas = cariKelasDariDaftar(daftarKelas, id);
  const adalahDosen = role === "dosen";
  const daftarAnggotaKelas = kelas ? ambilAnggotaKelas(kelas.id) : [];

  const handleKembali = () => {
    if (router.canGoBack()) {
      router.back();
    } else if (role === "dosen") {
      router.replace("/(dosen)");
    } else if (role === "admin") {
      router.replace("/(admin)");
    } else {
      router.replace("/(mahasiswa)");
    }
  };

  const muatForumEksternal = async () => {
    setLoadingForum(true);
    setErrorForum("");
    try {
      await delay(300);
      const hasil = await getPostsApi();
      const ringkas: ApiPost[] = [];
      for (let i = 0; i < hasil.posts.length && i < 2; i++) {
        ringkas.push(hasil.posts[i]);
      }
      setPengumumanApi(ringkas);
    } catch {
      setErrorForum(
        "Sebagian arsip pengumuman belum dapat dimuat dari jaringan."
      );
    } finally {
      setLoadingForum(false);
    }
  };

  useEffect(() => {
    muatForumEksternal();
  }, []);

  if (!kelas) {
    return (
      <View style={detailStyles.screen}>
        <GradientHeader
          variant="maroon"
          title="Kelas Tidak Ditemukan"
          subtitle="Data ruang kelas tidak tersedia"
          onBack={handleKembali}
        />
        <View style={detailStyles.content}>
          <SurfaceCard style={detailStyles.emptyCard}>
            <Ionicons
              name="alert-circle-outline"
              size={40}
              color={colors.textSecondary}
            />
            <Text style={detailStyles.emptyTitle}>Ruang Kelas Tidak Ada</Text>
            <Text style={detailStyles.emptyBody}>
              Kelas yang Anda cari tidak ditemukan atau ID kelas tidak valid.
            </Text>
            <View style={detailStyles.fullWidthBtn}>
              <AppButton
                title="Kembali"
                variant="primary"
                icon="arrow-back-outline"
                onPress={handleKembali}
              />
            </View>
          </SurfaceCard>
        </View>
      </View>
    );
  }

  // Saring pengumuman lokal khusus kelas ini
  const pengumumanKelasIni: PengumumanLokal[] = [];
  for (let i = 0; i < pengumumanLokal.length; i++) {
    if (pengumumanLokal[i].kelasId === kelas.id) {
      pengumumanKelasIni.push(pengumumanLokal[i]);
    }
  }

  // Saring tugas khusus kelas ini
  const daftarTugasKelas: Tugas[] = [];
  for (let i = 0; i < daftarTugas.length; i++) {
    if (daftarTugas[i].kelasId === kelas.id) {
      daftarTugasKelas.push(daftarTugas[i]);
    }
  }

  const sampulUrl = kelas.sampul
    ? kelas.sampul
    : "https://picsum.photos/400/200";

  const handleSalinKodeGabung = async () => {
    if (!kelas) return;
    const kodeGabung = kelas.kodeGabung ?? kelas.kode;
    await Clipboard.setStringAsync(kodeGabung);
    if (Platform.OS !== "web") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    Alert.alert(
      "Kode Kelas Disalin",
      `Kode gabung ${kodeGabung} berhasil disalin ke clipboard.`
    );
  };

  const handleSalinLokasi = async (teksLokasi: string) => {
    await Clipboard.setStringAsync(teksLokasi);
    if (Platform.OS !== "web") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    Alert.alert("Lokasi Disalin", "Koordinat lokasi berhasil disalin ke clipboard.");
  };

  const handlePilihMateri = async () => {
    const result = await DocumentPicker.getDocumentAsync();
    if (!result.canceled) {
      setLampiranMateri(result.assets[0]);
      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }
  };

  const handleSematkanLokasi = async () => {
    setLoadingLokasiForum(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Izin Lokasi Diperlukan",
          "Aktifkan izin lokasi agar koordinat ruang kelas dapat disematkan."
        );
        return;
      }
      const posisi = await Location.getCurrentPositionAsync({});
      const teksKoordinat = `${posisi.coords.latitude}, ${posisi.coords.longitude}`;
      await Clipboard.setStringAsync(teksKoordinat);
      setLokasiTersemat(teksKoordinat);
      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      Alert.alert(
        "Lokasi Disematkan",
        "Koordinat GPS ruang kelas siap ditampilkan di pengumuman dan telah disalin ke clipboard."
      );
    } catch {
      Alert.alert(
        "Gagal Membaca Lokasi",
        "Pastikan GPS perangkat aktif lalu coba kembali."
      );
    } finally {
      setLoadingLokasiForum(false);
    }
  };

  const handleSimpanPengumuman = async () => {
    const cleanJudul = judulPengumuman.trim();
    const cleanIsi = isiPengumuman.trim();
    if (!cleanJudul || !cleanIsi) {
      Alert.alert(
        "Data Belum Lengkap",
        "Silakan isi judul dan isi pengumuman terlebih dahulu."
      );
      return;
    }

    setMenyimpanPengumuman(true);
    try {
      await tambahPengumuman({
        kelasId: kelas.id,
        judul: cleanJudul,
        isi: cleanIsi,
        penulis: nama || kelas.dosen,
        lokasi: lokasiTersemat !== "" ? lokasiTersemat : undefined,
        lampiranNama: lampiranMateri?.name,
        lampiranUkuran: lampiranMateri?.size,
        lampiranMime: lampiranMateri?.mimeType,
        lampiranUri: lampiranMateri?.uri,
      });
      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setJudulPengumuman("");
      setIsiPengumuman("");
      setLokasiTersemat("");
      setLampiranMateri(null);
      setBukaFormPengumuman(false);
      Alert.alert(
        "Pengumuman Diterbitkan",
        "Pengumuman berhasil diunggah ke Forum kelas dan dapat dilihat oleh mahasiswa."
      );
    } finally {
      setMenyimpanPengumuman(false);
    }
  };

  const handleSimpanTugasBaru = async () => {
    const cleanJudul = judulTugasBaru.trim();
    const cleanDeskripsi = deskripsiTugasBaru.trim();
    const cleanDeadline = deadlineTugasBaru.trim();

    if (!cleanJudul || !cleanDeadline) {
      Alert.alert(
        "Data Belum Lengkap",
        "Silakan isi judul tugas dan batas waktu (deadline) pengumpulan."
      );
      return;
    }

    setMenyimpanTugas(true);
    try {
      await tambahTugas({
        kelasId: kelas.id,
        judul: cleanJudul,
        deskripsi:
          cleanDeskripsi ||
          "Kerjakan tugas sesuai instruksi perkuliahan dan unggah berkas jawaban tepat waktu.",
        deadline: cleanDeadline,
      });
      setJudulTugasBaru("");
      setDeskripsiTugasBaru("");
      setDeadlineTugasBaru("");
      setBukaFormTugas(false);
      Alert.alert(
        "Tugas Ditambahkan",
        "Tugas baru berhasil dipublikasikan ke ruang kelas ini."
      );
    } finally {
      setMenyimpanTugas(false);
    }
  };

  const hitungProgresPengumpulan = (tugasId: string) => {
    let terkumpul = 0;
    let dinilai = 0;
    for (let i = 0; i < daftarPengumpulan.length; i++) {
      if (daftarPengumpulan[i].tugasId === tugasId) {
        terkumpul = terkumpul + 1;
        if (daftarPengumpulan[i].status === "dinilai") {
          dinilai = dinilai + 1;
        }
      }
    }
    return { terkumpul, dinilai };
  };

  return (
    <KeyboardAvoidingView
      style={detailStyles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={detailStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <GradientHeader
          variant="maroon"
          eyebrow={kelas.kode}
          title={kelas.nama}
          subtitle={adalahDosen ? "Ruang Kelas Dosen" : `Dosen: ${kelas.dosen}`}
          onBack={handleKembali}
        >
          <View style={detailStyles.headerGlassBar}>
            <View style={detailStyles.headerMetaItem}>
              <Ionicons
                name="people-outline"
                size={16}
                color={colors.accentGoldLight}
              />
              <Text style={detailStyles.headerMetaText}>
                {kelas.jumlahMahasiswa} Mahasiswa
              </Text>
            </View>
            <View style={detailStyles.headerDivider} />
            <View style={detailStyles.headerMetaItem}>
              <Ionicons
                name="clipboard-outline"
                size={16}
                color={colors.accentGoldLight}
              />
              <Text style={detailStyles.headerMetaText}>
                {daftarTugasKelas.length} Tugas
              </Text>
            </View>
          </View>
        </GradientHeader>

        <View style={detailStyles.content}>
          {/* Segmented Control Internal 3 Kolom: Forum, Tugas, Anggota */}
          <View style={detailStyles.segmentedWrap} accessibilityRole="tablist">
            {TAB_KELAS.map((tab) => {
              const aktif = tabAktif === tab.nilai;
              return (
                <Pressable
                  key={tab.nilai}
                  onPress={() => setTabAktif(tab.nilai)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: aktif }}
                  style={[
                    detailStyles.segmentItem,
                    {
                      backgroundColor: aktif ? colors.primary : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[
                      detailStyles.segmentText,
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
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* ==================== TAB 1: FORUM ==================== */}
          {tabAktif === "forum" ? (
            <View>
              <SurfaceCard padding={0} style={detailStyles.bannerCard}>
                <Image
                  source={{ uri: sampulUrl }}
                  style={detailStyles.coverImage}
                />
                <View style={detailStyles.bannerBody}>
                  <View style={detailStyles.rowBetween}>
                    <StatusBadge label={`Kode ${kelas.kode}`} tone="gold" />
                    <StatusBadge label="Semester Aktif" tone="success" />
                  </View>
                  <Text style={detailStyles.bannerTitle}>{kelas.nama}</Text>
                  <Text style={detailStyles.bannerDesc}>
                    Forum informasi perkuliahan, pengumuman materi, serta diskusi kelas.
                  </Text>

                  {adalahDosen ? (
                    <View style={detailStyles.dosenQuickRow}>
                      <View style={detailStyles.flexOne}>
                        <AppButton
                          title={
                            bukaFormPengumuman
                              ? "Tutup Form"
                              : "Buat Pengumuman"
                          }
                          variant={bukaFormPengumuman ? "secondary" : "primary"}
                          icon={
                            bukaFormPengumuman
                              ? "close-outline"
                              : "megaphone-outline"
                          }
                          onPress={() =>
                            setBukaFormPengumuman((prev) => !prev)
                          }
                        />
                      </View>
                    </View>
                  ) : null}
                </View>
              </SurfaceCard>

              {/* Form Buat Pengumuman Khusus Dosen */}
              {adalahDosen && bukaFormPengumuman ? (
                <SurfaceCard
                  variant="tintedPrimary"
                  style={detailStyles.formCard}
                >
                  <Text style={detailStyles.formTitle}>
                    Buat Pengumuman Kelas
                  </Text>
                  <Text style={detailStyles.formSubtitle}>
                    Pengumuman akan otomatis tampil di Forum kelas {kelas.nama} untuk seluruh mahasiswa.
                  </Text>

                  <Text style={detailStyles.inputLabel}>Judul Pengumuman</Text>
                  <TextInput
                    style={detailStyles.input}
                    placeholder="Contoh: Perubahan Jadwal Praktikum Pekan Ini"
                    placeholderTextColor={colors.textSecondary}
                    value={judulPengumuman}
                    onChangeText={setJudulPengumuman}
                    editable={!menyimpanPengumuman}
                  />

                  <Text style={detailStyles.inputLabel}>Isi Pengumuman</Text>
                  <TextInput
                    style={[detailStyles.input, detailStyles.multilineInput]}
                    placeholder="Tulis rincian pengumuman atau instruksi untuk mahasiswa..."
                    placeholderTextColor={colors.textSecondary}
                    value={isiPengumuman}
                    onChangeText={setIsiPengumuman}
                    multiline
                    textAlignVertical="top"
                    editable={!menyimpanPengumuman}
                  />

                  <View style={{ marginBottom: 10 }}>
                    <AppButton
                      title={
                        lokasiTersemat !== ""
                          ? `Lokasi: ${lokasiTersemat}`
                          : "Sematkan Lokasi Ruang Kelas"
                      }
                      variant="secondary"
                      icon="location-outline"
                      loading={loadingLokasiForum}
                      disabled={menyimpanPengumuman}
                      onPress={handleSematkanLokasi}
                    />
                  </View>

                  <View style={{ marginBottom: 12 }}>
                    <AppButton
                      title={
                        lampiranMateri
                          ? `Materi: ${lampiranMateri.name}`
                          : "Lampirkan File Materi"
                      }
                      variant="secondary"
                      icon="attach-outline"
                      disabled={menyimpanPengumuman}
                      onPress={handlePilihMateri}
                    />
                  </View>

                  <AppButton
                    title={
                      menyimpanPengumuman
                        ? "Menerbitkan..."
                        : "Terbitkan Pengumuman"
                    }
                    variant="primary"
                    icon="send-outline"
                    loading={menyimpanPengumuman}
                    onPress={handleSimpanPengumuman}
                  />
                </SurfaceCard>
              ) : null}

              <Text style={detailStyles.sectionHeading}>Pengumuman Kelas</Text>

              {/* Daftar Pengumuman Lokal (termasuk yang baru dibuat Dosen) */}
              {pengumumanKelasIni.map((item) => (
                <SurfaceCard key={item.id} style={detailStyles.cardGap}>
                  <View style={detailStyles.postHeaderRow}>
                    <View style={detailStyles.postAuthorRow}>
                      <View style={detailStyles.smallAvatar}>
                        <Ionicons
                          name="megaphone-outline"
                          size={15}
                          color={colors.primary}
                        />
                      </View>
                      <View style={detailStyles.flexOne}>
                        <Text style={detailStyles.postAuthor}>
                          {item.penulis}
                        </Text>
                        <Text style={detailStyles.postDateText}>
                          Diunggah {item.tanggalUnggah}
                        </Text>
                      </View>
                    </View>
                    <StatusBadge label="Pengumuman" tone="primary" />
                  </View>
                  <Text style={detailStyles.postTitle}>{item.judul}</Text>
                  <Text style={detailStyles.postBody}>{item.isi}</Text>

                  {item.lokasi ? (
                    <View style={detailStyles.lokasiChipBar}>
                      <Ionicons
                        name="location-outline"
                        size={15}
                        color={colors.primary}
                      />
                      <Text style={detailStyles.lokasiChipText} numberOfLines={1}>
                        Lokasi: {item.lokasi}
                      </Text>
                      <Pressable
                        onPress={() => handleSalinLokasi(item.lokasi!)}
                        style={detailStyles.salinLokasiBtn}
                      >
                        <Text style={detailStyles.salinLokasiText}>
                          Salin Lokasi
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}

                  {item.lampiranNama ? (
                    <View style={detailStyles.lampiranRow}>
                      <Ionicons
                        name="document-attach-outline"
                        size={15}
                        color={colors.accentGoldDark}
                      />
                      <Text style={detailStyles.lampiranText} numberOfLines={1}>
                        Materi: {item.lampiranNama}
                      </Text>
                    </View>
                  ) : null}
                </SurfaceCard>
              ))}

              {/* Pengumuman Tambahan dari Feed Akademik */}
              {loadingForum ? (
                <Loading />
              ) : errorForum !== "" && pengumumanKelasIni.length === 0 ? (
                <ErrorMessage
                  pesan={errorForum}
                  onRetry={muatForumEksternal}
                />
              ) : (
                pengumumanApi.map((post, idx) => (
                  <SurfaceCard
                    key={`api-${post.id}`}
                    style={detailStyles.cardGap}
                  >
                    <View style={detailStyles.postHeaderRow}>
                      <View style={detailStyles.postAuthorRow}>
                        <View style={detailStyles.smallAvatar}>
                          <Ionicons
                            name="newspaper-outline"
                            size={15}
                            color={colors.primary}
                          />
                        </View>
                        <View style={detailStyles.flexOne}>
                          <Text style={detailStyles.postAuthor}>
                            {kelas.dosen}
                          </Text>
                          <Text style={detailStyles.postDateText}>
                            Diunggah {TANGGAL_ARSIP_API[idx] ?? "12 Des 2026"}
                          </Text>
                        </View>
                      </View>
                      <StatusBadge label="Arsip Kelas" tone="gold" />
                    </View>
                    <Text style={detailStyles.postTitle}>{post.title}</Text>
                    <Text style={detailStyles.postBody}>{post.body}</Text>
                  </SurfaceCard>
                ))
              )}
            </View>
          ) : null}

          {/* ==================== TAB 2: TUGAS ==================== */}
          {tabAktif === "tugas" ? (
            <View>
              <View style={detailStyles.tugasHeaderRow}>
                <Text style={detailStyles.sectionHeadingNoMargin}>
                  Daftar Tugas ({daftarTugasKelas.length})
                </Text>

                {adalahDosen ? (
                  <Pressable
                    onPress={() => setBukaFormTugas((prev) => !prev)}
                    accessibilityRole="button"
                    accessibilityLabel="Tambah Tugas Baru"
                    style={({ pressed }) => [
                      detailStyles.addTugasChip,
                      pressed ? detailStyles.pressed : null,
                    ]}
                  >
                    <Ionicons
                      name={bukaFormTugas ? "close" : "add"}
                      size={16}
                      color={colors.textOnPrimary}
                    />
                    <Text style={detailStyles.addTugasChipText}>
                      {bukaFormTugas ? "Tutup" : "+ Tambah Tugas"}
                    </Text>
                  </Pressable>
                ) : null}
              </View>

              {/* Form + Tambah Tugas Khusus Dosen */}
              {adalahDosen && bukaFormTugas ? (
                <SurfaceCard
                  variant="tintedPrimary"
                  style={detailStyles.formCard}
                >
                  <Text style={detailStyles.formTitle}>Tambah Tugas Baru</Text>
                  <Text style={detailStyles.formSubtitle}>
                    Tugas akan langsung muncul pada akun seluruh mahasiswa di kelas {kelas.nama}.
                  </Text>

                  <Text style={detailStyles.inputLabel}>Judul Tugas</Text>
                  <TextInput
                    style={detailStyles.input}
                    placeholder="Contoh: Tugas 2: State & Navigasi"
                    placeholderTextColor={colors.textSecondary}
                    value={judulTugasBaru}
                    onChangeText={setJudulTugasBaru}
                    editable={!menyimpanTugas}
                  />

                  <Text style={detailStyles.inputLabel}>Deskripsi Tugas</Text>
                  <TextInput
                    style={[detailStyles.input, detailStyles.multilineInput]}
                    placeholder="Jelaskan instruksi pengerjaan dan format berkas..."
                    placeholderTextColor={colors.textSecondary}
                    value={deskripsiTugasBaru}
                    onChangeText={setDeskripsiTugasBaru}
                    multiline
                    textAlignVertical="top"
                    editable={!menyimpanTugas}
                  />

                  <Text style={detailStyles.inputLabel}>
                    Batas Waktu (Deadline)
                  </Text>
                  <TextInput
                    style={detailStyles.input}
                    placeholder="Contoh: 2026-12-31 atau 31 Des 2026"
                    placeholderTextColor={colors.textSecondary}
                    value={deadlineTugasBaru}
                    onChangeText={setDeadlineTugasBaru}
                    editable={!menyimpanTugas}
                  />

                  <AppButton
                    title={menyimpanTugas ? "Menyimpan..." : "Simpan Tugas"}
                    variant="primary"
                    icon="checkmark-circle-outline"
                    loading={menyimpanTugas}
                    onPress={handleSimpanTugasBaru}
                  />
                </SurfaceCard>
              ) : null}

              {daftarTugasKelas.length === 0 ? (
                <SurfaceCard style={detailStyles.emptyCard}>
                  <Ionicons
                    name="document-outline"
                    size={36}
                    color={colors.textSecondary}
                  />
                  <Text style={detailStyles.emptyTitle}>Belum Ada Tugas</Text>
                  <Text style={detailStyles.emptyBody}>
                    Saat ini belum ada tugas aktif pada kelas {kelas.nama}.
                  </Text>
                </SurfaceCard>
              ) : (
                daftarTugasKelas.map((tugas) => {
                  if (adalahDosen) {
                    const progres = hitungProgresPengumpulan(tugas.id);
                    const totalMhs = daftarAnggotaKelas.length;
                    return (
                      <SurfaceCard
                        key={tugas.id}
                        onPress={() => router.push(`/tugas/${tugas.id}`)}
                        accessibilityLabel={`Periksa pengumpulan tugas ${tugas.judul}`}
                        style={detailStyles.cardGap}
                      >
                        <View style={detailStyles.rowBetween}>
                          <StatusBadge
                            label={`${progres.terkumpul}/${totalMhs} Mengumpulkan`}
                            tone={progres.terkumpul > 0 ? "warning" : "neutral"}
                          />
                          <StatusBadge
                            label={`${progres.dinilai} Dinilai`}
                            tone={progres.dinilai > 0 ? "success" : "neutral"}
                          />
                        </View>

                        <Text style={detailStyles.tugasTitle}>
                          {tugas.judul}
                        </Text>

                        {tugas.deskripsi ? (
                          <Text
                            style={detailStyles.tugasDesc}
                            numberOfLines={2}
                          >
                            {tugas.deskripsi}
                          </Text>
                        ) : null}

                        <View style={detailStyles.tugasFooter}>
                          <View style={detailStyles.deadlineRow}>
                            <Ionicons
                              name="calendar-outline"
                              size={15}
                              color={colors.textSecondary}
                            />
                            <Text style={detailStyles.deadlineText}>
                              Tenggat: {tugas.deadline}
                            </Text>
                          </View>

                          <Pressable
                            onPress={() => router.push(`/tugas/${tugas.id}`)}
                            accessibilityRole="button"
                            accessibilityLabel={`Edit atau nilai tugas ${tugas.judul}`}
                            hitSlop={6}
                            style={detailStyles.editDeadlineChip}
                          >
                            <Ionicons
                              name="create-outline"
                              size={14}
                              color={colors.primary}
                            />
                            <Text style={detailStyles.editDeadlineChipText}>
                              Edit/Nilai
                            </Text>
                            <Ionicons
                              name="chevron-forward"
                              size={14}
                              color={colors.primary}
                            />
                          </Pressable>
                        </View>
                      </SurfaceCard>
                    );
                  }

                  // Tampilan Kartu Tugas untuk Mahasiswa
                  const ringkasan = ambilRingkasanTugasMahasiswa(
                    tugas,
                    user?.email
                  );
                  return (
                    <SurfaceCard
                      key={tugas.id}
                      onPress={() => router.push(`/tugas/${tugas.id}`)}
                      accessibilityLabel={`Buka detail tugas ${tugas.judul}`}
                      style={detailStyles.cardGap}
                    >
                      <View style={detailStyles.rowBetween}>
                        <StatusBadge status={ringkasan.status} />
                        <Text style={detailStyles.nilaiSmall}>
                          Nilai:{" "}
                          {ringkasan.nilai !== undefined
                            ? ringkasan.nilai
                            : "-"}
                        </Text>
                      </View>

                      <Text style={detailStyles.tugasTitle}>{tugas.judul}</Text>

                      {tugas.deskripsi ? (
                        <Text style={detailStyles.tugasDesc} numberOfLines={2}>
                          {tugas.deskripsi}
                        </Text>
                      ) : null}

                      <View style={detailStyles.tugasFooter}>
                        <View style={detailStyles.deadlineRow}>
                          <Ionicons
                            name="calendar-outline"
                            size={15}
                            color={colors.textSecondary}
                          />
                          <Text style={detailStyles.deadlineText}>
                            Tenggat: {tugas.deadline}
                          </Text>
                        </View>

                        <View style={detailStyles.openLinkRow}>
                          <Text style={detailStyles.openLinkText}>
                            Detail & Kumpul
                          </Text>
                          <Ionicons
                            name="chevron-forward"
                            size={15}
                            color={colors.primary}
                          />
                        </View>
                      </View>
                    </SurfaceCard>
                  );
                })
              )}
            </View>
          ) : null}

          {/* ==================== TAB 3: ANGGOTA (HANYA MAHASISWA) ==================== */}
          {tabAktif === "anggota" ? (
            <View>
              {adalahDosen ? (
                <SurfaceCard
                  variant="tintedPrimary"
                  style={detailStyles.cardGap}
                >
                  <View style={detailStyles.rowBetween}>
                    <View style={detailStyles.flexOne}>
                      <Text style={detailStyles.postAuthor}>
                        Kode Gabung Kelas
                      </Text>
                      <Text style={detailStyles.kodeGabungBig}>
                        {kelas.kodeGabung ?? kelas.kode}
                      </Text>
                    </View>
                    <AppButton
                      title="Salin Kode"
                      variant="primary"
                      icon="copy-outline"
                      fullWidth={false}
                      onPress={handleSalinKodeGabung}
                    />
                  </View>
                </SurfaceCard>
              ) : null}

              <View style={detailStyles.anggotaHeaderRow}>
                <Text style={detailStyles.sectionHeadingNoMargin}>
                  Mahasiswa Terdaftar
                </Text>
                <StatusBadge
                  label={`${daftarAnggotaKelas.length} Mahasiswa`}
                  tone="info"
                />
              </View>

              {daftarAnggotaKelas.length === 0 ? (
                <SurfaceCard style={detailStyles.emptyCard}>
                  <Text style={detailStyles.emptyBody}>
                    Belum ada mahasiswa yang bergabung di ruang kelas ini.
                  </Text>
                </SurfaceCard>
              ) : (
                daftarAnggotaKelas.map((m) => (
                  <SurfaceCard key={m.id} style={detailStyles.cardGap}>
                    <View style={detailStyles.memberRow}>
                      <View style={detailStyles.mhsAvatar}>
                        <Text style={detailStyles.mhsInitial}>
                          {m.nama.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View style={detailStyles.memberInfo}>
                        <Text style={detailStyles.memberName}>{m.nama}</Text>
                        <Text style={detailStyles.memberNim}>
                          NIM: {m.nim ?? "-"}
                        </Text>
                        <Text style={detailStyles.memberSub}>{m.email}</Text>
                      </View>
                      <StatusBadge role="mahasiswa" />
                    </View>
                  </SurfaceCard>
                ))
              )}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const detailStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  headerGlassBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceGlass,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 12,
  },
  headerMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  headerDivider: {
    width: 1,
    height: 16,
    backgroundColor: "rgba(255, 255, 255, 0.35)",
  },
  headerMetaText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.textOnPrimary,
    fontVariant: ["tabular-nums"],
  },
  content: {
    padding: 16,
  },
  segmentedWrap: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    minHeight: 42,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  segmentText: {
    ...typography.bodyMedium,
    fontSize: 13,
  },
  bannerCard: {
    overflow: "hidden",
    marginBottom: 16,
  },
  coverImage: {
    width: "100%",
    height: 128,
    backgroundColor: colors.neutralBg,
  },
  bannerBody: {
    padding: 16,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  bannerTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginTop: 10,
    marginBottom: 4,
  },
  bannerDesc: {
    ...typography.body,
    color: colors.textSecondary,
  },
  dosenQuickRow: {
    flexDirection: "row",
    marginTop: 14,
  },
  flexOne: {
    flex: 1,
  },
  formCard: {
    marginBottom: 18,
  },
  formTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  formSubtitle: {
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
  sectionHeading: {
    ...typography.h1,
    color: colors.textPrimary,
    marginBottom: 12,
    marginTop: 4,
  },
  sectionHeadingNoMargin: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  tugasHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  anggotaHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  addTugasChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  addTugasChipText: {
    ...typography.label,
    color: colors.textOnPrimary,
  },
  pressed: {
    opacity: 0.8,
  },
  cardGap: {
    marginBottom: 12,
  },
  postHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 10,
  },
  postAuthorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  smallAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  postAuthor: {
    ...typography.label,
    color: colors.textPrimary,
  },
  postDateText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 1,
    fontVariant: ["tabular-nums"],
  },
  postTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  postBody: {
    ...typography.body,
    color: colors.textSecondary,
  },
  lokasiChipBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    backgroundColor: colors.primaryLight,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  lokasiChipText: {
    ...typography.caption,
    color: colors.textPrimary,
    flex: 1,
    fontVariant: ["tabular-nums"],
  },
  salinLokasiBtn: {
    backgroundColor: colors.surface,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  salinLokasiText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
  },
  lampiranRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    backgroundColor: colors.accentGoldLight,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  lampiranText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.accentGoldDark,
    flex: 1,
  },
  kodeGabungBig: {
    ...typography.display,
    color: colors.primary,
    letterSpacing: 2,
    fontVariant: ["tabular-nums"],
    marginTop: 2,
  },
  nilaiSmall: {
    ...typography.label,
    color: colors.primary,
    fontVariant: ["tabular-nums"],
  },
  tugasTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginTop: 8,
    marginBottom: 4,
  },
  tugasDesc: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  tugasFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  deadlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  deadlineText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  openLinkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  dosenFooterActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  editDeadlineChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.primaryLight,
  },
  editDeadlineChipText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
  },
  openLinkText: {
    ...typography.label,
    color: colors.primary,
  },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  mhsAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.infoBg,
    justifyContent: "center",
    alignItems: "center",
  },
  mhsInitial: {
    ...typography.h2,
    color: colors.infoText,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.textPrimary,
  },
  memberNim: {
    ...typography.caption,
    color: colors.textSecondary,
    fontVariant: ["tabular-nums"],
    marginTop: 1,
  },
  memberSub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 1,
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: 26,
    marginBottom: 12,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginTop: 10,
  },
  emptyBody: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 4,
  },
  fullWidthBtn: {
    width: "100%",
    marginTop: 16,
  },
});
