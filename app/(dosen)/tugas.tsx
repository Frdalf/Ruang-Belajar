import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Kelas, Tugas } from "../../constants/types";
import { colors, fontFamily, typography } from "../../constants/styles";
import { useClassData } from "../../context/ClassDataContext";
import { useResponsive } from "../../hooks/useResponsive";
import {
  AppButton,
  GradientHeader,
  StatusBadge,
  SurfaceCard,
} from "../../components/ui";

type FilterTugasDosen = "semua" | "perlu_dinilai" | "selesai";

interface OpsiFilterDosen {
  readonly nilai: FilterTugasDosen;
  readonly label: string;
}

const FILTER_DOSEN: OpsiFilterDosen[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "perlu_dinilai", label: "Perlu Dinilai" },
  { nilai: "selesai", label: "Selesai" },
];

function cariInfoKelas(daftarKelas: Kelas[], kelasId: string): string {
  for (let i = 0; i < daftarKelas.length; i++) {
    if (daftarKelas[i].id === kelasId) {
      return `${daftarKelas[i].kode} · ${daftarKelas[i].nama}`;
    }
  }
  return "Kelas Perkuliahan";
}

export default function DosenTugasScreen() {
  const router = useRouter();
  const { contentMaxWidth, horizontalPadding } = useResponsive();
  const {
    daftarKelas,
    daftarTugas,
    daftarPengumpulan,
    daftarMahasiswaKelas,
    tambahTugas,
  } = useClassData();

  const [filterAktif, setFilterAktif] = useState<FilterTugasDosen>("semua");

  // State form + Tambah Tugas — tersinkron langsung ke daftarKelas terbaru di ClassDataContext
  const [bukaForm, setBukaForm] = useState<boolean>(false);
  const [kelasIdBaru, setKelasIdBaru] = useState<string>(
    daftarKelas[0]?.id ?? ""
  );
  const [judulBaru, setJudulBaru] = useState<string>("");
  const [deskripsiBaru, setDeskripsiBaru] = useState<string>("");
  const [deadlineBaru, setDeadlineBaru] = useState<string>("");
  const [menyimpan, setMenyimpan] = useState<boolean>(false);

  // Pastikan pilihan kelas selalu sinkron bila Admin menambah/mengubah kelas
  useEffect(() => {
    if (daftarKelas.length === 0) {
      setKelasIdBaru("");
      return;
    }
    const masihAda = daftarKelas.some((k) => k.id === kelasIdBaru);
    if (!masihAda) {
      setKelasIdBaru(daftarKelas[0].id);
    }
  }, [daftarKelas, kelasIdBaru]);

  const hitungStatistikTugas = (tugasId: string) => {
    let terkumpul = 0;
    let sudahDinilai = 0;
    for (let i = 0; i < daftarPengumpulan.length; i++) {
      if (daftarPengumpulan[i].tugasId === tugasId) {
        terkumpul = terkumpul + 1;
        if (daftarPengumpulan[i].status === "dinilai") {
          sudahDinilai = sudahDinilai + 1;
        }
      }
    }
    const menungguNilai = terkumpul - sudahDinilai;
    const selesaiSemua = terkumpul > 0 && menungguNilai === 0;
    return { terkumpul, sudahDinilai, menungguNilai, selesaiSemua };
  };

  let totalTugasPerluDinilai = 0;
  for (let i = 0; i < daftarTugas.length; i++) {
    const stat = hitungStatistikTugas(daftarTugas[i].id);
    if (!stat.selesaiSemua) {
      totalTugasPerluDinilai = totalTugasPerluDinilai + 1;
    }
  }

  const tugasTersaring: Tugas[] = [];
  for (let i = 0; i < daftarTugas.length; i++) {
    const item = daftarTugas[i];
    const stat = hitungStatistikTugas(item.id);
    if (filterAktif === "semua") {
      tugasTersaring.push(item);
    } else if (filterAktif === "perlu_dinilai" && !stat.selesaiSemua) {
      tugasTersaring.push(item);
    } else if (filterAktif === "selesai" && stat.selesaiSemua) {
      tugasTersaring.push(item);
    }
  }

  const handleSimpanTugas = async () => {
    const cleanJudul = judulBaru.trim();
    const cleanDeskripsi = deskripsiBaru.trim();
    const cleanDeadline = deadlineBaru.trim();

    if (!cleanJudul || !cleanDeadline) {
      Alert.alert(
        "Data Belum Lengkap",
        "Silakan pilih kelas serta isi judul tugas dan batas waktu pengumpulan."
      );
      return;
    }

    setMenyimpan(true);
    try {
      await tambahTugas({
        kelasId: kelasIdBaru,
        judul: cleanJudul,
        deskripsi:
          cleanDeskripsi ||
          "Kerjakan tugas sesuai instruksi perkuliahan dan unggah berkas jawaban sebelum tenggat waktu.",
        deadline: cleanDeadline,
      });
      setJudulBaru("");
      setDeskripsiBaru("");
      setDeadlineBaru("");
      setBukaForm(false);
      Alert.alert(
        "Tugas Dipublikasikan",
        "Tugas baru berhasil ditambahkan dan langsung tampil pada akun mahasiswa."
      );
    } finally {
      setMenyimpan(false);
    }
  };

  const totalMahasiswa = daftarMahasiswaKelas.length;

  return (
    <KeyboardAvoidingView
      style={dosenTugasStyles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={dosenTugasStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <GradientHeader
          variant="maroon"
          title="Rekap Tugas Kelas"
          subtitle={`${totalTugasPerluDinilai} tugas memerlukan pemeriksaan atau penilaian`}
          rightAction={
            <Pressable
              onPress={() => setBukaForm((prev) => !prev)}
              accessibilityRole="button"
              accessibilityLabel="Tambah Tugas Baru"
              style={({ pressed }) => [
                dosenTugasStyles.headerAddBtn,
                pressed ? dosenTugasStyles.pressed : null,
              ]}
            >
              <Ionicons
                name={bukaForm ? "close" : "add"}
                size={24}
                color={colors.textOnPrimary}
              />
            </Pressable>
          }
        />

        <View
          style={[
            dosenTugasStyles.content,
            {
              paddingHorizontal: horizontalPadding,
              maxWidth: contentMaxWidth,
              width: "100%",
              alignSelf: "center",
            },
          ]}
        >
          {/* Baris Filter & Tombol + Tambah Tugas */}
          <View style={dosenTugasStyles.topBarRow}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={dosenTugasStyles.chipRow}
            >
              {FILTER_DOSEN.map((opsi) => {
                const dipilih = filterAktif === opsi.nilai;
                return (
                  <Pressable
                    key={opsi.nilai}
                    onPress={() => setFilterAktif(opsi.nilai)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: dipilih }}
                    style={[
                      dosenTugasStyles.chip,
                      {
                        backgroundColor: dipilih
                          ? colors.primary
                          : colors.surface,
                        borderColor: dipilih ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        dosenTugasStyles.chipText,
                        {
                          color: dipilih
                            ? colors.textOnPrimary
                            : colors.textSecondary,
                          fontFamily: dipilih
                            ? fontFamily.semiBold
                            : fontFamily.medium,
                        },
                      ]}
                    >
                      {opsi.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={dosenTugasStyles.addBtnWrap}>
            <AppButton
              title={bukaForm ? "Tutup Form Tugas Baru" : "+ Tambah Tugas"}
              variant={bukaForm ? "secondary" : "primary"}
              icon={bukaForm ? "close-outline" : "add-circle-outline"}
              onPress={() => setBukaForm((prev) => !prev)}
            />
          </View>

          {/* Form + Tambah Tugas */}
          {bukaForm ? (
            <SurfaceCard
              variant="tintedPrimary"
              style={dosenTugasStyles.formCard}
            >
              <Text style={dosenTugasStyles.formTitle}>Buat Tugas Baru</Text>
              <Text style={dosenTugasStyles.formSub}>
                Pilih kelas tujuan dan lengkapi rincian tugas untuk mahasiswa.
              </Text>

              <Text style={dosenTugasStyles.inputLabel}>Pilih Kelas</Text>
              <View style={dosenTugasStyles.classSelectorWrap}>
                {daftarKelas.map((k) => {
                  const aktif = kelasIdBaru === k.id;
                  return (
                    <Pressable
                      key={k.id}
                      onPress={() => setKelasIdBaru(k.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: aktif }}
                      style={[
                        dosenTugasStyles.classPill,
                        {
                          backgroundColor: aktif
                            ? colors.primary
                            : colors.surface,
                          borderColor: aktif ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          dosenTugasStyles.classPillText,
                          {
                            color: aktif
                              ? colors.textOnPrimary
                              : colors.textPrimary,
                          },
                        ]}
                      >
                        {k.kode} · {k.nama}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={dosenTugasStyles.inputLabel}>Judul Tugas</Text>
              <TextInput
                style={dosenTugasStyles.input}
                placeholder="Contoh: Tugas 2: Asynchronous & REST API"
                placeholderTextColor={colors.textSecondary}
                value={judulBaru}
                onChangeText={setJudulBaru}
                editable={!menyimpan}
              />

              <Text style={dosenTugasStyles.inputLabel}>Deskripsi Tugas</Text>
              <TextInput
                style={[
                  dosenTugasStyles.input,
                  dosenTugasStyles.multilineInput,
                ]}
                placeholder="Tulis petunjuk pengerjaan tugas..."
                placeholderTextColor={colors.textSecondary}
                value={deskripsiBaru}
                onChangeText={setDeskripsiBaru}
                multiline
                textAlignVertical="top"
                editable={!menyimpan}
              />

              <Text style={dosenTugasStyles.inputLabel}>
                Batas Waktu (Deadline)
              </Text>
              <TextInput
                style={dosenTugasStyles.input}
                placeholder="Contoh: 2026-12-31 atau 31 Des 2026"
                placeholderTextColor={colors.textSecondary}
                value={deadlineBaru}
                onChangeText={setDeadlineBaru}
                editable={!menyimpan}
              />

              <AppButton
                title={menyimpan ? "Menyimpan..." : "Publikasikan Tugas"}
                variant="primary"
                icon="checkmark-circle-outline"
                loading={menyimpan}
                onPress={handleSimpanTugas}
              />
            </SurfaceCard>
          ) : null}

          {/* Daftar Kartu Tugas Lintas Kelas */}
          {tugasTersaring.length === 0 ? (
            <SurfaceCard style={dosenTugasStyles.emptyCard}>
              <Ionicons
                name="clipboard-outline"
                size={38}
                color={colors.textSecondary}
              />
              <Text style={dosenTugasStyles.emptyTitle}>
                Tidak Ada Tugas pada Filter Ini
              </Text>
              <Text style={dosenTugasStyles.emptySub}>
                Ubah filter di atas atau tekan tombol + Tambah Tugas untuk membuat tugas baru.
              </Text>
            </SurfaceCard>
          ) : (
            tugasTersaring.map((tugas) => {
              const stat = hitungStatistikTugas(tugas.id);
              return (
                <SurfaceCard
                  key={tugas.id}
                  onPress={() => router.push(`/tugas/${tugas.id}`)}
                  accessibilityLabel={`Periksa pengumpulan tugas ${tugas.judul}`}
                  style={dosenTugasStyles.cardGap}
                >
                  <View style={dosenTugasStyles.cardTopRow}>
                    <Text style={dosenTugasStyles.kelasBadgeText}>
                      {cariInfoKelas(daftarKelas, tugas.kelasId)}
                    </Text>
                    <StatusBadge
                      label={
                        stat.selesaiSemua
                          ? "Selesai Dinilai"
                          : stat.menungguNilai > 0
                            ? `${stat.menungguNilai} Perlu Dinilai`
                            : "Belum Ada Kumpul"
                      }
                      tone={
                        stat.selesaiSemua
                          ? "success"
                          : stat.menungguNilai > 0
                            ? "warning"
                            : "neutral"
                      }
                    />
                  </View>

                  <Text style={dosenTugasStyles.judulTugas}>{tugas.judul}</Text>

                  {tugas.deskripsi ? (
                    <Text
                      style={dosenTugasStyles.deskripsiTugas}
                      numberOfLines={2}
                    >
                      {tugas.deskripsi}
                    </Text>
                  ) : null}

                  <View style={dosenTugasStyles.progressRow}>
                    <Text style={dosenTugasStyles.progressItem}>
                      Terkumpul: {stat.terkumpul}/{totalMahasiswa}
                    </Text>
                    <Text style={dosenTugasStyles.progressItem}>
                      Dinilai: {stat.sudahDinilai}/{stat.terkumpul}
                    </Text>
                  </View>

                  <View style={dosenTugasStyles.cardFooterRow}>
                    <View style={dosenTugasStyles.deadlineRow}>
                      <Ionicons
                        name="calendar-outline"
                        size={15}
                        color={colors.textSecondary}
                      />
                      <Text style={dosenTugasStyles.deadlineText}>
                        Tenggat: {tugas.deadline}
                      </Text>
                    </View>

                    <Pressable
                      onPress={() => router.push(`/tugas/${tugas.id}`)}
                      accessibilityRole="button"
                      accessibilityLabel={`Edit atau nilai tugas ${tugas.judul}`}
                      hitSlop={6}
                      style={dosenTugasStyles.editChip}
                    >
                      <Ionicons
                        name="create-outline"
                        size={14}
                        color={colors.primary}
                      />
                      <Text style={dosenTugasStyles.editChipText}>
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
            })
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const dosenTugasStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 32,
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
    opacity: 0.8,
  },
  content: {
    padding: 16,
  },
  topBarRow: {
    marginBottom: 12,
  },
  chipRow: {
    flexDirection: "row",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    ...typography.bodyMedium,
    fontSize: 13,
  },
  addBtnWrap: {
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
  classSelectorWrap: {
    gap: 6,
    marginBottom: 4,
  },
  classPill: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  classPillText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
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
    minHeight: 84,
    marginBottom: 4,
  },
  cardGap: {
    marginBottom: 12,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  kelasBadgeText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
    flex: 1,
  },
  judulTugas: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  deskripsiTugas: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  progressRow: {
    flexDirection: "row",
    gap: 16,
    backgroundColor: colors.neutralBg,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
  },
  progressItem: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.textPrimary,
    fontVariant: ["tabular-nums"],
  },
  cardFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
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
  inspectAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  footerActionsGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  editChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.primaryLight,
  },
  editChipText: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
  },
  inspectText: {
    ...typography.label,
    color: colors.primary,
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: 28,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginTop: 10,
  },
  emptySub: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 4,
  },
});
