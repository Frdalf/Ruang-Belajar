import React, { useEffect, useRef, useState } from "react";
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
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Battery from "expo-battery";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { Kelas, Tugas, User } from "../../constants/types";
import { colors, fontFamily, typography } from "../../constants/styles";
import { useAuth } from "../../context/AuthContext";
import {
  PengumpulanTugas,
  useClassData,
} from "../../context/ClassDataContext";
import MahasiswaBerkas, {
  BerkasLampiranInfo,
  formatUkuranBerkas,
} from "../../components/MahasiswaBerkas";
import {
  AppButton,
  GradientHeader,
  StatusBadge,
  SurfaceCard,
} from "../../components/ui";

function cariKelasDariDaftar(daftar: Kelas[], idKelas: string): Kelas | null {
  for (let i = 0; i < daftar.length; i++) {
    if (daftar[i].id === idKelas) {
      return daftar[i];
    }
  }
  return null;
}

function cariTugasDariDaftar(daftar: Tugas[], idTugas?: string): Tugas | null {
  if (!idTugas) return null;
  for (let i = 0; i < daftar.length; i++) {
    if (daftar[i].id === idTugas) {
      return daftar[i];
    }
  }
  return null;
}

function formatDuaDigitTanggal(n: number): string {
  return n < 10 ? "0" + n : String(n);
}

// Menambah jumlah hari pada tanggal format YYYY-MM-DD (atau dari tanggal hari ini bila format bebas)
function tambahHariDeadline(teksSaatIni: string, tambahanHari: number): string {
  const bersih = teksSaatIni.trim();
  const polaIso = /^(\d{4})-(\d{2})-(\d{2})$/;
  const cocok = bersih.match(polaIso);

  let basis = new Date();
  if (cocok) {
    const thn = Number(cocok[1]);
    const bln = Number(cocok[2]) - 1;
    const tgl = Number(cocok[3]);
    const kandidat = new Date(thn, bln, tgl);
    if (!isNaN(kandidat.getTime())) {
      basis = kandidat;
    }
  }

  basis.setDate(basis.getDate() + tambahanHari);
  const y = basis.getFullYear();
  const m = formatDuaDigitTanggal(basis.getMonth() + 1);
  const d = formatDuaDigitTanggal(basis.getDate());
  return `${y}-${m}-${d}`;
}

interface KartuPemeriksaanProps {
  item: PengumpulanTugas;
  onSimpanNilai: (mahasiswaKey: string, nilai: number) => Promise<void>;
}

function KartuPemeriksaanMahasiswa({
  item,
  onSimpanNilai,
}: KartuPemeriksaanProps) {
  const [inputNilai, setInputNilai] = useState<string>(
    item.nilai !== undefined ? String(item.nilai) : ""
  );
  const [menyimpan, setMenyimpan] = useState<boolean>(false);

  useEffect(() => {
    setInputNilai(item.nilai !== undefined ? String(item.nilai) : "");
  }, [item.nilai]);

  const handleSimpan = async () => {
    const teks = inputNilai.trim();
    if (teks === "" || isNaN(Number(teks))) {
      Alert.alert("Nilai Belum Valid", "Masukkan angka nilai antara 0 sampai 100.");
      return;
    }
    const angka = Math.round(Number(teks));
    if (angka < 0 || angka > 100) {
      Alert.alert("Rentang Nilai", "Nilai harus berada pada rentang 0 sampai 100.");
      return;
    }

    setMenyimpan(true);
    try {
      await onSimpanNilai(item.mahasiswaKey, angka);
      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      }
      Alert.alert(
        "Nilai Tersimpan",
        `Nilai ${angka} untuk ${item.mahasiswaNama} berhasil disimpan.`
      );
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <SurfaceCard style={stylesDetail.cardGap}>
      <View style={stylesDetail.mhsHeaderRow}>
        <View style={stylesDetail.mhsIdentityRow}>
          <View style={stylesDetail.avatarSubmitted}>
            <Text style={stylesDetail.avatarSubmittedText}>
              {item.mahasiswaNama.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={stylesDetail.flexOne}>
            <Text style={stylesDetail.mhsName}>{item.mahasiswaNama}</Text>
            <Text style={stylesDetail.mhsMeta}>
              NIM: {item.mahasiswaNim} · Diunggah {item.tanggalKumpul}
            </Text>
          </View>
        </View>
        <StatusBadge status={item.status} />
      </View>

      {/* Pratinjau Jawaban Teks / Catatan Mahasiswa */}
      <View style={stylesDetail.previewBox}>
        <Text style={stylesDetail.previewLabel}>Jawaban / Catatan Mahasiswa</Text>
        <Text style={stylesDetail.previewText}>
          {item.catatan !== ""
            ? item.catatan
            : "(Mahasiswa tidak menyertakan catatan teks)"}
        </Text>
      </View>

      {/* Pratinjau Nama File yang Diunggah */}
      <View style={stylesDetail.filePreviewRow}>
        <Ionicons
          name={item.namaBerkas ? "document-attach-outline" : "remove-circle-outline"}
          size={20}
          color={item.namaBerkas ? colors.primary : colors.textSecondary}
        />
        <View style={stylesDetail.flexOne}>
          <Text style={stylesDetail.filePreviewName}>
            {item.namaBerkas ?? "Tanpa lampiran berkas"}
          </Text>
          {item.namaBerkas && item.ukuranBerkas !== undefined ? (
            <Text style={stylesDetail.filePreviewSize}>
              {formatUkuranBerkas(item.ukuranBerkas)}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Input Nilai (0-100) & Tombol Simpan Nilai */}
      <View style={stylesDetail.gradingRow}>
        <View style={stylesDetail.gradeInputWrap}>
          <Text style={stylesDetail.gradeInputLabel}>Nilai (0–100)</Text>
          <TextInput
            style={stylesDetail.gradeInput}
            placeholder="0-100"
            placeholderTextColor={colors.textSecondary}
            keyboardType="numeric"
            maxLength={3}
            value={inputNilai}
            onChangeText={setInputNilai}
            editable={!menyimpan}
          />
        </View>
        <View style={stylesDetail.gradeBtnWrap}>
          <AppButton
            title={menyimpan ? "Menyimpan..." : "Simpan Nilai"}
            variant="primary"
            icon="checkmark-circle-outline"
            loading={menyimpan}
            onPress={handleSimpan}
          />
        </View>
      </View>
    </SurfaceCard>
  );
}

export default function DetailTugasScreen() {
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: string }>();
  const router = useRouter();
  const { user, role, nama } = useAuth();
  const {
    daftarKelas,
    daftarTugas,
    daftarPengumpulan,
    daftarMahasiswaKelas,
    perbaruiTugas,
    kumpulkanTugas,
    batalkanPengumpulanTugas,
    simpanNilaiMahasiswa,
    ambilPengumpulanMahasiswa,
    ambilRingkasanTugasMahasiswa,
  } = useClassData();

  const tugas = cariTugasDariDaftar(daftarTugas, id);
  const kelas = tugas ? cariKelasDariDaftar(daftarKelas, tugas.kelasId) : null;
  const adalahDosen = role === "dosen";

  // Deteksi baterai (expo-battery) untuk peringatan Mahasiswa bila < 20%
  const [bateraiRendah, setBateraiRendah] = useState<number | null>(null);
  useEffect(() => {
    const cekDaya = async () => {
      try {
        const lvl = await Battery.getBatteryLevelAsync();
        if (lvl >= 0 && lvl < 0.2) {
          setBateraiRendah(Math.round(lvl * 100));
        } else {
          setBateraiRendah(null);
        }
      } catch {}
    };
    cekDaya();
  }, []);

  // Kamera jawaban (expo-camera) untuk opsi "Ambil Foto Jawaban"
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [bukaKamera, setBukaKamera] = useState<boolean>(false);
  const cameraRef = useRef<CameraView | null>(null);
  const [fotoUri, setFotoUri] = useState<string | null>(null);

  // State Edit Tugas / Perpanjang Tenggat (khusus Dosen)
  const [bukaEditTugas, setBukaEditTugas] = useState<boolean>(mode === "edit");
  const [editJudul, setEditJudul] = useState<string>(tugas?.judul ?? "");
  const [editDeskripsi, setEditDeskripsi] = useState<string>(
    tugas?.deskripsi ?? ""
  );
  const [editDeadline, setEditDeadline] = useState<string>(
    tugas?.deadline ?? ""
  );
  const [menyimpanEdit, setMenyimpanEdit] = useState<boolean>(false);

  useEffect(() => {
    if (tugas) {
      setEditJudul(tugas.judul);
      setEditDeskripsi(tugas.deskripsi ?? "");
      setEditDeadline(tugas.deadline);
    }
  }, [tugas?.id, tugas?.judul, tugas?.deskripsi, tugas?.deadline]);

  useEffect(() => {
    if (mode === "edit") {
      setBukaEditTugas(true);
    }
  }, [mode]);

  const pengumpulanSaya = tugas
    ? ambilPengumpulanMahasiswa(tugas.id, user?.email)
    : null;

  const [catatan, setCatatan] = useState<string>(
    pengumpulanSaya?.catatan ?? ""
  );
  const [berkas, setBerkas] = useState<BerkasLampiranInfo | null>(
    pengumpulanSaya?.namaBerkas
      ? {
          name: pengumpulanSaya.namaBerkas,
          size: pengumpulanSaya.ukuranBerkas,
          mimeType: pengumpulanSaya.tipeBerkas,
          uri: pengumpulanSaya.uriBerkas,
        }
      : null
  );
  const [menyimpanKumpul, setMenyimpanKumpul] = useState<boolean>(false);

  // Sinkronkan kembali form mahasiswa apabila data terhidrasi dari storage
  useEffect(() => {
    if (pengumpulanSaya) {
      setCatatan(pengumpulanSaya.catatan);
      setBerkas(
        pengumpulanSaya.namaBerkas
          ? {
              name: pengumpulanSaya.namaBerkas,
              size: pengumpulanSaya.ukuranBerkas,
              mimeType: pengumpulanSaya.tipeBerkas,
              uri: pengumpulanSaya.uriBerkas,
            }
          : null
      );
    }
  }, [pengumpulanSaya?.id, pengumpulanSaya?.tanggalKumpul]);

  const handleKembali = () => {
    if (router.canGoBack()) {
      router.back();
    } else if (adalahDosen) {
      router.replace("/(dosen)");
    } else {
      router.replace("/(mahasiswa)/tugas");
    }
  };

  if (!tugas) {
    return (
      <View style={stylesDetail.screen}>
        <GradientHeader
          variant="maroon"
          title="Tugas Tidak Ditemukan"
          subtitle="Detail tugas tidak tersedia"
          onBack={handleKembali}
        />
        <View style={stylesDetail.content}>
          <SurfaceCard style={stylesDetail.emptyCard}>
            <Ionicons
              name="document-text-outline"
              size={40}
              color={colors.textSecondary}
            />
            <Text style={stylesDetail.emptyTitle}>Data Tugas Tidak Ada</Text>
            <Text style={stylesDetail.emptyBody}>
              Tugas yang Anda pilih tidak ditemukan di ruang kelas ini.
            </Text>
            <View style={stylesDetail.btnWrap}>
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

  // ==================== TAMPILAN KHUSUS DOSEN (PEMERIKSAAN, PENILAIAN, & EDIT TUGAS) ====================
  if (adalahDosen) {
    const handleSimpanEditTugas = async () => {
      const cleanJudul = editJudul.trim();
      const cleanDeskripsi = editDeskripsi.trim();
      const cleanDeadline = editDeadline.trim();

      if (!cleanJudul || !cleanDeadline) {
        Alert.alert(
          "Data Belum Lengkap",
          "Judul tugas dan tenggat waktu (deadline) tidak boleh kosong."
        );
        return;
      }

      setMenyimpanEdit(true);
      try {
        await perbaruiTugas(tugas.id, {
          judul: cleanJudul,
          deskripsi:
            cleanDeskripsi ||
            "Kerjakan tugas sesuai instruksi perkuliahan dan unggah berkas jawaban sebelum tenggat waktu.",
          deadline: cleanDeadline,
        });
        if (Platform.OS !== "web") {
          await Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Success
          );
        }
        setBukaEditTugas(false);
        Alert.alert(
          "Tugas Diperbarui",
          `Informasi penugasan dan tenggat waktu (${cleanDeadline}) berhasil disimpan.`
        );
      } finally {
        setMenyimpanEdit(false);
      }
    };

    const sudahMengumpulkan: PengumpulanTugas[] = [];
    for (let i = 0; i < daftarPengumpulan.length; i++) {
      if (daftarPengumpulan[i].tugasId === tugas.id) {
        sudahMengumpulkan.push(daftarPengumpulan[i]);
      }
    }

    const belumMengumpulkan: User[] = [];
    for (let i = 0; i < daftarMahasiswaKelas.length; i++) {
      const mhs = daftarMahasiswaKelas[i];
      const emailKey = mhs.email.trim().toLowerCase();
      let sudahAda = false;
      for (let j = 0; j < sudahMengumpulkan.length; j++) {
        if (sudahMengumpulkan[j].mahasiswaKey === emailKey) {
          sudahAda = true;
          break;
        }
      }
      if (!sudahAda) {
        belumMengumpulkan.push(mhs);
      }
    }

    return (
      <KeyboardAvoidingView
        style={stylesDetail.screen}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={stylesDetail.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <GradientHeader
            variant="maroon"
            eyebrow={kelas ? `${kelas.kode} · ${kelas.nama}` : "Pemeriksaan Tugas"}
            title={tugas.judul}
            subtitle={`Tenggat pengumpulan: ${tugas.deadline}`}
            onBack={handleKembali}
          />

          <View style={stylesDetail.content}>
            {/* Ringkasan Tugas, Statistik Pengumpulan, & Tombol Edit / Perpanjang Tenggat */}
            <SurfaceCard style={stylesDetail.cardGap}>
              <View style={stylesDetail.dosenTaskTopRow}>
                <Text style={stylesDetail.sectionTitle}>Informasi Penugasan</Text>
                <StatusBadge
                  label={`Tenggat: ${tugas.deadline}`}
                  tone="gold"
                  icon="calendar-outline"
                />
              </View>

              <Text style={stylesDetail.descBody}>
                {tugas.deskripsi ??
                  "Periksa hasil jawaban maupun berkas lampiran mahasiswa di bawah ini lalu berikan penilaian (0–100)."}
              </Text>

              <View style={stylesDetail.editToggleWrap}>
                <AppButton
                  title={
                    bukaEditTugas
                      ? "Tutup Edit Penugasan"
                      : "Edit Tugas / Perpanjang Tenggat"
                  }
                  variant={bukaEditTugas ? "secondary" : "primary"}
                  icon={bukaEditTugas ? "close-outline" : "create-outline"}
                  onPress={() => setBukaEditTugas((prev) => !prev)}
                />
              </View>

              {bukaEditTugas ? (
                <View style={stylesDetail.editFormBox}>
                  <Text style={stylesDetail.editFormHeading}>
                    Ubah Informasi & Perpanjang Tenggat
                  </Text>

                  <Text style={stylesDetail.fieldLabel}>Judul Tugas</Text>
                  <TextInput
                    style={stylesDetail.editInput}
                    placeholder="Judul tugas"
                    placeholderTextColor={colors.textSecondary}
                    value={editJudul}
                    onChangeText={setEditJudul}
                    editable={!menyimpanEdit}
                  />

                  <Text style={stylesDetail.fieldLabel}>
                    Deskripsi / Instruksi Tugas
                  </Text>
                  <TextInput
                    style={[
                      stylesDetail.editInput,
                      stylesDetail.editMultilineInput,
                    ]}
                    placeholder="Deskripsi penugasan..."
                    placeholderTextColor={colors.textSecondary}
                    value={editDeskripsi}
                    onChangeText={setEditDeskripsi}
                    multiline
                    textAlignVertical="top"
                    editable={!menyimpanEdit}
                  />

                  <Text style={stylesDetail.fieldLabel}>
                    Tenggat Waktu (Deadline)
                  </Text>
                  <TextInput
                    style={stylesDetail.editInput}
                    placeholder="Contoh: 2026-10-25"
                    placeholderTextColor={colors.textSecondary}
                    value={editDeadline}
                    onChangeText={setEditDeadline}
                    editable={!menyimpanEdit}
                  />

                  <View style={stylesDetail.quickExtendRow}>
                    <Text style={stylesDetail.quickExtendCaption}>
                      Perpanjang cepat:
                    </Text>
                    {[1, 3, 7].map((hari) => (
                      <Pressable
                        key={hari}
                        onPress={() =>
                          setEditDeadline((prev) =>
                            tambahHariDeadline(prev, hari)
                          )
                        }
                        accessibilityRole="button"
                        accessibilityLabel={`Perpanjang tenggat ${hari} hari`}
                        style={({ pressed }) => [
                          stylesDetail.quickExtendChip,
                          pressed ? { opacity: 0.78 } : null,
                        ]}
                      >
                        <Text style={stylesDetail.quickExtendChipText}>
                          +{hari} Hari
                        </Text>
                      </Pressable>
                    ))}
                  </View>

                  <AppButton
                    title={
                      menyimpanEdit
                        ? "Menyimpan Perubahan..."
                        : "Simpan Perubahan Tugas"
                    }
                    variant="primary"
                    icon="save-outline"
                    loading={menyimpanEdit}
                    onPress={handleSimpanEditTugas}
                  />
                </View>
              ) : null}

              <View style={stylesDetail.statsSummaryRow}>
                <View style={stylesDetail.statBoxSuccess}>
                  <Text style={stylesDetail.statBigSuccess}>
                    {sudahMengumpulkan.length}
                  </Text>
                  <Text style={stylesDetail.statCaption}>
                    Sudah Mengumpulkan
                  </Text>
                </View>

                <View style={stylesDetail.statBoxDanger}>
                  <Text style={stylesDetail.statBigDanger}>
                    {belumMengumpulkan.length}
                  </Text>
                  <Text style={stylesDetail.statCaption}>
                    Belum Mengumpulkan
                  </Text>
                </View>
              </View>
            </SurfaceCard>

            {/* Daftar 1: Sudah Mengumpulkan */}
            <Text style={stylesDetail.groupHeading}>
              Sudah Mengumpulkan ({sudahMengumpulkan.length})
            </Text>

            {sudahMengumpulkan.length === 0 ? (
              <SurfaceCard style={stylesDetail.emptyCard}>
                <Ionicons
                  name="hourglass-outline"
                  size={34}
                  color={colors.textSecondary}
                />
                <Text style={stylesDetail.emptyTitle}>
                  Belum Ada Pengumpulan
                </Text>
                <Text style={stylesDetail.emptyBody}>
                  Mahasiswa yang telah mengirim jawaban atau berkas tugas akan muncul di bagian ini.
                </Text>
              </SurfaceCard>
            ) : (
              sudahMengumpulkan.map((sub) => (
                <KartuPemeriksaanMahasiswa
                  key={sub.id}
                  item={sub}
                  onSimpanNilai={(mhsKey, nilai) =>
                    simpanNilaiMahasiswa(tugas.id, mhsKey, nilai)
                  }
                />
              ))
            )}

            {/* Daftar 2: Belum Mengumpulkan */}
            <Text style={stylesDetail.groupHeading}>
              Belum Mengumpulkan ({belumMengumpulkan.length})
            </Text>

            {belumMengumpulkan.length === 0 ? (
              <SurfaceCard style={stylesDetail.emptyCard}>
                <Ionicons
                  name="checkmark-done-circle-outline"
                  size={34}
                  color={colors.successText}
                />
                <Text style={stylesDetail.emptyTitle}>
                  Seluruh Mahasiswa Sudah Mengumpulkan
                </Text>
              </SurfaceCard>
            ) : (
              belumMengumpulkan.map((mhs) => (
                <SurfaceCard key={mhs.id} style={stylesDetail.cardGap}>
                  <View style={stylesDetail.mhsHeaderRow}>
                    <View style={stylesDetail.mhsIdentityRow}>
                      <View style={stylesDetail.avatarUnsubmitted}>
                        <Text style={stylesDetail.avatarUnsubmittedText}>
                          {mhs.nama.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View style={stylesDetail.flexOne}>
                        <Text style={stylesDetail.mhsName}>{mhs.nama}</Text>
                        <Text style={stylesDetail.mhsMeta}>
                          NIM: {mhs.nim ?? "-"}
                        </Text>
                      </View>
                    </View>
                    <StatusBadge status="belum" />
                  </View>
                </SurfaceCard>
              ))
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // ==================== TAMPILAN KHUSUS MAHASISWA (PENGUMPULAN TUGAS) ====================
  const ringkasanSaya = ambilRingkasanTugasMahasiswa(tugas, user?.email);

  const handleKumpulkanMahasiswa = async () => {
    const emailSaya = user?.email ?? "mahasiswa@student.umm.ac.id";
    if (catatan.trim() === "" && !berkas && !fotoUri) {
      Alert.alert(
        "Jawaban Masih Kosong",
        "Silakan tulis jawaban, lampirkan berkas, atau ambil foto jawaban sebelum mengumpulkan."
      );
      return;
    }

    setMenyimpanKumpul(true);
    try {
      await kumpulkanTugas({
        tugasId: tugas.id,
        mahasiswaEmail: emailSaya,
        mahasiswaNama: nama || "Mahasiswa",
        mahasiswaNim: user?.user_metadata?.nim,
        catatan,
        namaBerkas: berkas?.name,
        ukuranBerkas: berkas?.size,
        tipeBerkas: berkas?.mimeType,
        uriBerkas: berkas?.uri,
        fotoUri: fotoUri ?? undefined,
      });
      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      }
      Alert.alert(
        "Tugas Dikumpulkan",
        "Jawaban dan lampiran berkas Anda berhasil dikirim ke dosen pengampu."
      );
    } finally {
      setMenyimpanKumpul(false);
    }
  };

  const handleBatalKumpul = async () => {
    if (!user?.email) return;
    await batalkanPengumpulanTugas(tugas.id, user.email);
    setCatatan("");
    setBerkas(null);
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    Alert.alert(
      "Pengumpulan Dibatalkan",
      "Pengumpulan tugas telah ditarik kembali. Anda dapat mengirim ulang sebelum tenggat berakhir."
    );
  };

  return (
    <KeyboardAvoidingView
      style={stylesDetail.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={stylesDetail.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <GradientHeader
          variant="maroon"
          eyebrow={kelas ? `${kelas.kode} · ${kelas.nama}` : "Tugas Kuliah"}
          title={tugas.judul}
          subtitle={kelas ? `Dosen: ${kelas.dosen}` : undefined}
          onBack={handleKembali}
        />

        <View style={stylesDetail.content}>
          {/* Peringatan Baterai Rendah (< 20%) */}
          {bateraiRendah !== null ? (
            <SurfaceCard variant="tintedGold" style={stylesDetail.cardGap}>
              <View style={stylesDetail.batteryWarnRow}>
                <Ionicons
                  name="battery-dead-outline"
                  size={20}
                  color={colors.dangerText}
                />
                <Text style={stylesDetail.batteryWarnText}>
                  Baterai perangkat tersisa {bateraiRendah}%. Segera simpan dan kumpulkan tugas Anda sebelum perangkat mati.
                </Text>
              </View>
            </SurfaceCard>
          ) : null}

          {/* Kartu Ringkasan Informasi Tugas */}
          <SurfaceCard style={stylesDetail.cardGap}>
            <View style={stylesDetail.topRow}>
              <Text style={stylesDetail.sectionTitle}>Status Tugas Anda</Text>
              <StatusBadge status={ringkasanSaya.status} />
            </View>

            <View style={stylesDetail.infoGrid}>
              <View style={stylesDetail.infoRow}>
                <View style={stylesDetail.infoKeyRow}>
                  <Ionicons
                    name="calendar-outline"
                    size={16}
                    color={colors.textSecondary}
                  />
                  <Text style={stylesDetail.infoKey}>Tenggat Waktu</Text>
                </View>
                <Text style={stylesDetail.infoVal}>{tugas.deadline}</Text>
              </View>

              <View style={stylesDetail.infoRow}>
                <View style={stylesDetail.infoKeyRow}>
                  <Ionicons
                    name="book-outline"
                    size={16}
                    color={colors.textSecondary}
                  />
                  <Text style={stylesDetail.infoKey}>Kelas</Text>
                </View>
                <Text style={stylesDetail.infoVal}>
                  {kelas ? kelas.nama : "-"}
                </Text>
              </View>

              <View style={stylesDetail.infoRow}>
                <View style={stylesDetail.infoKeyRow}>
                  <Ionicons
                    name="ribbon-outline"
                    size={16}
                    color={colors.textSecondary}
                  />
                  <Text style={stylesDetail.infoKey}>Nilai Dosen</Text>
                </View>
                <Text
                  style={[
                    stylesDetail.infoVal,
                    {
                      color:
                        ringkasanSaya.nilai !== undefined
                          ? colors.successText
                          : colors.textSecondary,
                    },
                  ]}
                >
                  {ringkasanSaya.nilai !== undefined
                    ? `${ringkasanSaya.nilai} / 100`
                    : "Belum dinilai"}
                </Text>
              </View>
            </View>

            <View style={stylesDetail.instructionBox}>
              <Text style={stylesDetail.instructionTitle}>Instruksi Tugas</Text>
              <Text style={stylesDetail.instructionText}>
                {tugas.deskripsi ??
                  "Unggah berkas hasil pengerjaan atau tulis catatan jawaban Anda sebelum tenggat waktu berakhir."}
              </Text>
            </View>
          </SurfaceCard>

          {/* Kartu Jawaban Teks & Lampiran MahasiswaBerkas */}
          <SurfaceCard style={stylesDetail.cardGap}>
            <Text style={stylesDetail.sectionTitle}>Pekerjaan Anda</Text>
            <Text style={stylesDetail.formSub}>
              Tulis catatan jawaban serta lampirkan berkas tugas untuk diperiksa dosen.
            </Text>

            <Text style={stylesDetail.fieldLabel}>
              Jawaban Teks / Catatan Mahasiswa
            </Text>
            <TextInput
              style={stylesDetail.catatanInput}
              placeholder="Tulis ringkasan jawaban, tautan repositori, atau catatan untuk dosen..."
              placeholderTextColor={colors.textSecondary}
              value={catatan}
              onChangeText={setCatatan}
              multiline
              textAlignVertical="top"
              editable={!menyimpanKumpul}
            />

            <MahasiswaBerkas
              berkas={berkas}
              onPilihBerkas={(b) => setBerkas(b)}
              onHapusBerkas={() => setBerkas(null)}
              disabled={menyimpanKumpul}
            />

            {/* Opsi Ambil Foto Jawaban (expo-camera) */}
            <View style={{ marginTop: 14 }}>
              <Text style={stylesDetail.fieldLabel}>
                Foto Jawaban (Kamera)
              </Text>

              {fotoUri ? (
                <View style={stylesDetail.photoPreviewBox}>
                  <Image
                    source={{ uri: fotoUri }}
                    style={stylesDetail.photoPreviewImg}
                  />
                  <AppButton
                    title="Hapus Foto Jawaban"
                    variant="danger"
                    icon="trash-outline"
                    onPress={() => setFotoUri(null)}
                  />
                </View>
              ) : null}

              {bukaKamera && cameraPermission?.granted ? (
                <View style={stylesDetail.cameraBox}>
                  <View style={stylesDetail.cameraFrame}>
                    <CameraView
                      ref={cameraRef}
                      style={{ flex: 1 }}
                      facing="back"
                    />
                  </View>
                  <View style={stylesDetail.cameraActions}>
                    <View style={stylesDetail.flexOne}>
                      <AppButton
                        title="Tutup"
                        variant="secondary"
                        onPress={() => setBukaKamera(false)}
                      />
                    </View>
                    <View style={stylesDetail.flexOne}>
                      <AppButton
                        title="Jepret Foto"
                        variant="primary"
                        icon="camera-outline"
                        onPress={async () => {
                          if (!cameraRef.current) return;
                          const hasil =
                            await cameraRef.current.takePictureAsync();
                          if (hasil?.uri) {
                            setFotoUri(hasil.uri);
                            setBukaKamera(false);
                            if (Platform.OS !== "web") {
                              await Haptics.notificationAsync(
                                Haptics.NotificationFeedbackType.Success
                              );
                            }
                          }
                        }}
                      />
                    </View>
                  </View>
                </View>
              ) : (
                <AppButton
                  title={
                    fotoUri ? "Ambil Ulang Foto Jawaban" : "Ambil Foto Jawaban"
                  }
                  variant="secondary"
                  icon="camera-outline"
                  disabled={menyimpanKumpul}
                  onPress={async () => {
                    if (!cameraPermission?.granted) {
                      const izin = await requestCameraPermission();
                      if (!izin.granted) {
                        Alert.alert(
                          "Izin Kamera Diperlukan",
                          "Berikan izin kamera untuk mengambil foto jawaban tugas."
                        );
                        return;
                      }
                    }
                    setBukaKamera(true);
                  }}
                />
              )}
            </View>

            <View style={stylesDetail.submitWrap}>
              <AppButton
                title={
                  menyimpanKumpul
                    ? "Mengirim..."
                    : pengumpulanSaya
                      ? "Perbarui Pengumpulan"
                      : "Serahkan Tugas"
                }
                variant="primary"
                icon="checkmark-circle-outline"
                loading={menyimpanKumpul}
                onPress={handleKumpulkanMahasiswa}
              />
            </View>

            {pengumpulanSaya && ringkasanSaya.status !== "dinilai" ? (
              <View style={stylesDetail.cancelWrap}>
                <AppButton
                  title="Batalkan Pengumpulan"
                  variant="danger"
                  icon="close-circle-outline"
                  disabled={menyimpanKumpul}
                  onPress={handleBatalKumpul}
                />
              </View>
            ) : null}
          </SurfaceCard>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const stylesDetail = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  content: {
    padding: 16,
  },
  cardGap: {
    marginBottom: 14,
  },
  flexOne: {
    flex: 1,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  descBody: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 6,
  },
  dosenTaskTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  editToggleWrap: {
    marginTop: 14,
  },
  editFormBox: {
    marginTop: 14,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  editFormHeading: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
    marginBottom: 10,
  },
  editInput: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
    fontVariant: ["tabular-nums"],
  },
  editMultilineInput: {
    minHeight: 82,
  },
  quickExtendRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  quickExtendCaption: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  quickExtendChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  quickExtendChipText: {
    ...typography.label,
    color: colors.primary,
    fontVariant: ["tabular-nums"],
  },
  statsSummaryRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 14,
  },
  statBoxSuccess: {
    flex: 1,
    backgroundColor: colors.successBg,
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
  },
  statBigSuccess: {
    ...typography.display,
    color: colors.successText,
    fontVariant: ["tabular-nums"],
  },
  statBoxDanger: {
    flex: 1,
    backgroundColor: colors.dangerBg,
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
  },
  statBigDanger: {
    ...typography.display,
    color: colors.dangerText,
    fontVariant: ["tabular-nums"],
  },
  statCaption: {
    ...typography.caption,
    color: colors.textPrimary,
    marginTop: 2,
  },
  groupHeading: {
    ...typography.h1,
    color: colors.textPrimary,
    marginTop: 4,
    marginBottom: 12,
  },
  mhsHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  mhsIdentityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  avatarSubmitted: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarSubmittedText: {
    ...typography.h2,
    color: colors.primary,
  },
  avatarUnsubmitted: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.neutralBg,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarUnsubmittedText: {
    ...typography.h2,
    color: colors.textSecondary,
  },
  mhsName: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.textPrimary,
  },
  mhsMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    fontVariant: ["tabular-nums"],
    marginTop: 1,
  },
  previewBox: {
    marginTop: 12,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewLabel: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  previewText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  filePreviewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
    backgroundColor: colors.accentGoldLight,
    borderRadius: 12,
    padding: 12,
  },
  filePreviewName: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.textPrimary,
  },
  filePreviewSize: {
    ...typography.caption,
    color: colors.textSecondary,
    fontVariant: ["tabular-nums"],
    marginTop: 1,
  },
  gradingRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  gradeInputWrap: {
    width: 112,
  },
  gradeInputLabel: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  gradeInput: {
    ...typography.h2,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 12,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  gradeBtnWrap: {
    flex: 1,
  },
  infoGrid: {
    paddingVertical: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  infoKeyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoKey: {
    ...typography.body,
    color: colors.textSecondary,
  },
  infoVal: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.textPrimary,
    fontVariant: ["tabular-nums"],
  },
  instructionBox: {
    marginTop: 8,
    backgroundColor: colors.accentGoldLight,
    borderRadius: 12,
    padding: 12,
  },
  instructionTitle: {
    ...typography.label,
    color: colors.accentGoldDark,
    marginBottom: 4,
  },
  instructionText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  formSub: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 12,
  },
  fieldLabel: {
    ...typography.label,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  catatanInput: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    minHeight: 88,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
  },
  submitWrap: {
    marginTop: 14,
  },
  batteryWarnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  batteryWarnText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.dangerText,
    flex: 1,
  },
  photoPreviewBox: {
    marginBottom: 10,
    gap: 8,
  },
  photoPreviewImg: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    backgroundColor: colors.neutralBg,
  },
  cameraBox: {
    gap: 10,
    marginBottom: 8,
  },
  cameraFrame: {
    height: 260,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#111827",
  },
  cameraActions: {
    flexDirection: "row",
    gap: 10,
  },
  cancelWrap: {
    marginTop: 10,
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: 26,
    marginBottom: 14,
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
  btnWrap: {
    width: "100%",
    marginTop: 16,
  },
});
