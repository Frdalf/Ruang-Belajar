import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { kelasList } from "../../constants/data";
import { StatusTugas, Tugas } from "../../constants/types";
import { colors, fontFamily, typography } from "../../constants/styles";
import { getTugasLokal } from "../../services/mahasiswaService";
import { useAuth } from "../../context/AuthContext";
import { useClassData } from "../../context/ClassDataContext";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import {
  GradientHeader,
  StatusBadge,
  SurfaceCard,
} from "../../components/ui";

type FilterTugas = "semua" | StatusTugas;

interface OpsiFilter {
  readonly nilai: FilterTugas;
  readonly label: string;
}

const DAFTAR_FILTER: OpsiFilter[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "belum", label: "Belum" },
  { nilai: "dikumpulkan", label: "Dikumpulkan" },
  { nilai: "dinilai", label: "Dinilai" },
];

function cariNamaKelas(kelasId: string): string {
  for (let i = 0; i < kelasList.length; i++) {
    if (kelasList[i].id === kelasId) {
      return `${kelasList[i].kode} · ${kelasList[i].nama}`;
    }
  }
  return "Mata Kuliah Umum";
}

function ramahPesanError(pesan: string): string {
  const lower = pesan.toLowerCase();
  if (lower.includes("koneksi") || lower.includes("network")) {
    return "Koneksi internet sedang terputus. Periksa jaringan Anda lalu coba lagi.";
  }
  if (lower.includes("down") || lower.includes("gagal")) {
    return "Layanan akademik sedang sibuk. Silakan muat ulang beberapa saat lagi.";
  }
  return pesan;
}

export default function MahasiswaTugasScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { daftarTugas: tugasSinkron, ambilRingkasanTugasMahasiswa } =
    useClassData();

  const [filterAktif, setFilterAktif] = useState<FilterTugas>("semua");

  // State Modul 3: Promise pemuatan awal data lokal
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  function muatTugas(gagal: boolean) {
    setLoading(true);
    setError("");
    getTugasLokal(gagal)
      .then(() => {
        setLoading(false);
      })
      .catch((pesan) => {
        setError(ramahPesanError(String(pesan)));
        setLoading(false);
      });
  }

  useEffect(() => {
    muatTugas(false);
  }, []);

  // Petakan setiap tugas dengan status & nilai spesifik mahasiswa yang sedang login
  const daftarTugasMahasiswa: Tugas[] = [];
  for (let i = 0; i < tugasSinkron.length; i++) {
    const t = tugasSinkron[i];
    const ringkas = ambilRingkasanTugasMahasiswa(t, user?.email);
    daftarTugasMahasiswa.push({
      ...t,
      status: ringkas.status,
      nilai: ringkas.nilai,
    });
  }

  // Loop for: menghitung tugas belum dikumpulkan
  let jumlahBelum = 0;
  for (let i = 0; i < daftarTugasMahasiswa.length; i++) {
    if (daftarTugasMahasiswa[i].status === "belum") {
      jumlahBelum = jumlahBelum + 1;
    }
  }

  // Loop for: memfilter tugas berdasarkan status yang dipilih
  const tugasTersaring: Tugas[] = [];
  for (let i = 0; i < daftarTugasMahasiswa.length; i++) {
    if (
      filterAktif === "semua" ||
      daftarTugasMahasiswa[i].status === filterAktif
    ) {
      tugasTersaring.push(daftarTugasMahasiswa[i]);
    }
  }

  const renderChipFilter = (opsi: OpsiFilter) => {
    const dipilih = filterAktif === opsi.nilai;
    return (
      <Pressable
        key={opsi.nilai}
        onPress={() => setFilterAktif(opsi.nilai)}
        accessibilityRole="button"
        accessibilityState={{ selected: dipilih }}
        style={[
          tugasStyles.chip,
          {
            backgroundColor: dipilih ? colors.primary : colors.surface,
            borderColor: dipilih ? colors.primary : colors.border,
          },
        ]}
      >
        <Text
          style={[
            tugasStyles.chipText,
            {
              color: dipilih ? colors.textOnPrimary : colors.textSecondary,
              fontFamily: dipilih ? fontFamily.semiBold : fontFamily.medium,
            },
          ]}
        >
          {opsi.label}
        </Text>
      </Pressable>
    );
  };

  const renderTugasCard = (tugas: Tugas) => (
    <SurfaceCard
      key={tugas.id}
      onPress={() => router.push(`/tugas/${tugas.id}`)}
      accessibilityLabel={`Buka detail tugas ${tugas.judul}`}
      style={tugasStyles.cardGap}
    >
      <View style={tugasStyles.cardTopRow}>
        <Text style={tugasStyles.mataKuliahLabel}>
          {cariNamaKelas(tugas.kelasId)}
        </Text>
        <StatusBadge status={tugas.status} />
      </View>

      <Text style={tugasStyles.judulTugas}>{tugas.judul}</Text>

      <View style={tugasStyles.metaRow}>
        <View style={tugasStyles.deadlineItem}>
          <Ionicons
            name="calendar-outline"
            size={15}
            color={colors.textSecondary}
          />
          <Text style={tugasStyles.deadlineText}>
            Tenggat: {tugas.deadline}
          </Text>
        </View>

        <View style={tugasStyles.nilaiBox}>
          <Text style={tugasStyles.nilaiLabel}>Nilai: </Text>
          <Text style={tugasStyles.nilaiAngka}>
            {tugas.nilai !== undefined ? tugas.nilai : "-"}
          </Text>
          <Ionicons
            name="chevron-forward"
            size={16}
            color={colors.primary}
            style={{ marginLeft: 6 }}
          />
        </View>
      </View>
    </SurfaceCard>
  );

  return (
    <ScrollView
      style={tugasStyles.screen}
      contentContainerStyle={tugasStyles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <GradientHeader
        variant="maroon"
        title="Tugas Kuliah"
        subtitle={
          loading
            ? "Memuat daftar tugas perkuliahan..."
            : `Terdapat ${jumlahBelum} tugas yang belum dikumpulkan`
        }
      />

      <View style={tugasStyles.content}>
        {/* Chip Filter Status Tugas */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={tugasStyles.chipBar}
        >
          {DAFTAR_FILTER.map((opsi) => renderChipFilter(opsi))}
        </ScrollView>

        {/* Daftar Tugas Perkuliahan Tersinkron */}
        {loading ? (
          <Loading />
        ) : error !== "" ? (
          <ErrorMessage pesan={error} onRetry={() => muatTugas(false)} />
        ) : tugasTersaring.length === 0 ? (
          <SurfaceCard style={tugasStyles.emptyCard}>
            <Ionicons
              name="checkmark-done-circle-outline"
              size={36}
              color={colors.textSecondary}
            />
            <Text style={tugasStyles.emptyTitle}>Tidak Ada Tugas</Text>
            <Text style={tugasStyles.emptySubtitle}>
              Belum ada tugas dengan status yang Anda pilih saat ini.
            </Text>
          </SurfaceCard>
        ) : (
          tugasTersaring.map((tugas) => renderTugasCard(tugas))
        )}
      </View>
    </ScrollView>
  );
}

const tugasStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  content: {
    padding: 16,
  },
  chipBar: {
    flexDirection: "row",
    gap: 8,
    paddingBottom: 14,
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
  mataKuliahLabel: {
    ...typography.caption,
    fontFamily: fontFamily.semiBold,
    color: colors.primary,
    flex: 1,
  },
  judulTugas: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  deadlineItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  deadlineText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  nilaiBox: {
    flexDirection: "row",
    alignItems: "center",
  },
  nilaiLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  nilaiAngka: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.bold,
    color: colors.primary,
    fontVariant: ["tabular-nums"],
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: 24,
    marginBottom: 12,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginTop: 8,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 4,
  },
});
