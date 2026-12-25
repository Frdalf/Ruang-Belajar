// CLASS DATA CONTEXT — Sinkronisasi Persisten Admin <-> Dosen <-> Mahasiswa
// Mencakup: Daftar Kelas & Kode Gabung, Keanggotaan Kelas, Pengumuman (Kelas & Akademik),
// Tugas, Pengumpulan (Teks, Dokumen, Foto Kamera), dan Penilaian Dosen.
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { supabase } from "../lib/supabase";
import {
  kelasList as initialKelasList,
  tugasList as initialTugasList,
  users as initialUsers,
} from "../constants/data";
import { Kelas, StatusTugas, Tugas, User } from "../constants/types";

const KEY_KELAS = "umm_class_daftar_kelas_v1";
const KEY_KEANGGOTAAN = "umm_class_keanggotaan_v1";
const KEY_PENGUMUMAN = "umm_class_pengumuman_v1";
const KEY_PENGUMUMAN_EDITS = "umm_class_pengumuman_edits_v1";
const KEY_TUGAS = "umm_class_tugas_v1";
const KEY_PENGUMPULAN = "umm_class_pengumpulan_v1";
const KEY_MAHASISWA_EXTRA = "umm_class_mhs_extra_v1";

const NAMA_BULAN_PENDEK = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function formatTanggalIndonesia(date: Date = new Date()): string {
  const tanggal = date.getDate();
  const bulan = NAMA_BULAN_PENDEK[date.getMonth()];
  const tahun = date.getFullYear();
  return `${tanggal} ${bulan} ${tahun}`;
}

function duaDigitWaktu(n: number): string {
  return n < 10 ? "0" + n : String(n);
}

export function formatWaktuEditWib(date: Date = new Date()): string {
  const tanggalStr = formatTanggalIndonesia(date);
  const jam = duaDigitWaktu(date.getHours());
  const menit = duaDigitWaktu(date.getMinutes());
  return `${tanggalStr}, ${jam}:${menit} WIB`;
}

export function generateKodeGabungUnik(daftarKelasAda: Kelas[]): string {
  const karakter = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let percobaan = 0; percobaan < 30; percobaan++) {
    let hasil = "";
    for (let i = 0; i < 6; i++) {
      const idx = Math.floor(Math.random() * karakter.length);
      hasil = hasil + karakter.charAt(idx);
    }
    let dipakai = false;
    for (let j = 0; j < daftarKelasAda.length; j++) {
      if ((daftarKelasAda[j].kodeGabung ?? "").toUpperCase() === hasil) {
        dipakai = true;
        break;
      }
    }
    if (!dipakai) return hasil;
  }
  return `CLS${String(Date.now()).slice(-3)}`;
}

export interface PengumumanLokal {
  readonly id: string;
  kelasId: string;
  judul: string;
  isi: string;
  penulis: string;
  tanggalUnggah: string;
  updatedAt?: string;
  lokasi?: string;
  lampiranNama?: string;
  lampiranUkuran?: number;
  lampiranMime?: string;
  lampiranUri?: string;
}

export interface PengumpulanTugas {
  readonly id: string;
  tugasId: string;
  mahasiswaKey: string;
  mahasiswaNama: string;
  mahasiswaNim: string;
  mahasiswaEmail: string;
  catatan: string;
  namaBerkas?: string;
  ukuranBerkas?: number;
  tipeBerkas?: string;
  uriBerkas?: string;
  fotoUri?: string;
  tanggalKumpul: string;
  status: "dikumpulkan" | "dinilai";
  nilai?: number;
}

export interface InputKelasBaru {
  kode: string;
  nama: string;
  dosen: string;
  kodeGabung: string;
}

export interface InputUpdateKelas {
  kode: string;
  nama: string;
  dosen: string;
  kodeGabung: string;
}

export interface HasilGabungKelas {
  ok: boolean;
  alasan?: "kosong" | "tidak_ditemukan" | "sudah_tergabung";
  pesan: string;
  kelas?: Kelas;
}

export interface InputPengumumanBaru {
  kelasId: string;
  judul: string;
  isi: string;
  penulis: string;
  lokasi?: string;
  lampiranNama?: string;
  lampiranUkuran?: number;
  lampiranMime?: string;
  lampiranUri?: string;
}

export interface InputTugasBaru {
  kelasId: string;
  judul: string;
  deskripsi: string;
  deadline: string;
}

export interface InputUpdateTugas {
  judul: string;
  deskripsi: string;
  deadline: string;
}

export interface InputKumpulTugas {
  tugasId: string;
  mahasiswaEmail: string;
  mahasiswaNama: string;
  mahasiswaNim?: string;
  catatan: string;
  namaBerkas?: string;
  ukuranBerkas?: number;
  tipeBerkas?: string;
  uriBerkas?: string;
  fotoUri?: string;
}

interface ClassDataContextType {
  isHydrated: boolean;
  daftarKelas: Kelas[];
  keanggotaanKelas: Record<string, string[]>;
  pengumumanLokal: PengumumanLokal[];
  pengumumanAkademik: PengumumanLokal[];
  daftarTugas: Tugas[];
  daftarPengumpulan: PengumpulanTugas[];
  daftarMahasiswaKelas: User[];
  tambahKelas: (input: InputKelasBaru) => Promise<Kelas>;
  perbaruiKelas: (kelasId: string, input: InputUpdateKelas) => Promise<void>;
  gabungKelasDenganKode: (
    kode: string,
    mahasiswa: { email: string; nama: string; nim?: string }
  ) => Promise<HasilGabungKelas>;
  ambilKelasMahasiswa: (mahasiswaEmail?: string | null) => Kelas[];
  ambilAnggotaKelas: (kelasId: string) => User[];
  tambahPengumuman: (input: InputPengumumanBaru) => Promise<void>;
  tambahPengumumanAkademik: (input: {
    judul: string;
    isi: string;
    penulis: string;
  }) => Promise<void>;
  perbaruiPengumuman: (
    id: string,
    input: { judul: string; isi: string }
  ) => Promise<void>;
  sinkronkanPengumuman: () => Promise<void>;
  tambahTugas: (input: InputTugasBaru) => Promise<Tugas>;
  perbaruiTugas: (tugasId: string, input: InputUpdateTugas) => Promise<void>;
  kumpulkanTugas: (input: InputKumpulTugas) => Promise<void>;
  batalkanPengumpulanTugas: (
    tugasId: string,
    mahasiswaEmail: string
  ) => Promise<void>;
  simpanNilaiMahasiswa: (
    tugasId: string,
    mahasiswaKey: string,
    nilai: number
  ) => Promise<void>;
  ambilPengumpulanMahasiswa: (
    tugasId: string,
    mahasiswaEmail?: string | null
  ) => PengumpulanTugas | null;
  ambilRingkasanTugasMahasiswa: (
    tugas: Tugas,
    mahasiswaEmail?: string | null
  ) => { status: StatusTugas; nilai?: number };
}

const DEFAULT_KEANGGOTAAN: Record<string, string[]> = {
  k1: [
    "andi.pratama@example.com",
    "bunga.lestari@example.com",
    "candra.wijaya@example.com",
    "dewi.anggraini@example.com",
  ],
  k2: [
    "andi.pratama@example.com",
    "bunga.lestari@example.com",
    "candra.wijaya@example.com",
    "dewi.anggraini@example.com",
  ],
  k3: [
    "andi.pratama@example.com",
    "bunga.lestari@example.com",
    "candra.wijaya@example.com",
    "dewi.anggraini@example.com",
  ],
};

const DEFAULT_PENGUMUMAN: PengumumanLokal[] = [
  {
    id: "pa-1",
    kelasId: "akademik",
    judul: "Batas Akhir Penilaian & Evaluasi Semester",
    isi: "Diberitahukan kepada seluruh dosen pengampu agar menyelesaikan pemeriksaan tugas dan input nilai mahasiswa sebelum jadwal penutupan portal akademik.",
    penulis: "Admin Akademik UMM",
    tanggalUnggah: "24 Des 2026",
  },
  {
    id: "pa-2",
    kelasId: "akademik",
    judul: "Standarisasi Pengumpulan Penugasan Terpadu",
    isi: "Seluruh instruksi penugasan dan perubahan tenggat waktu harap diperbarui melalui menu Tugas Kelas agar tercatat otomatis pada akun mahasiswa.",
    penulis: "Admin Akademik UMM",
    tanggalUnggah: "21 Des 2026",
  },
  {
    id: "pl-1",
    kelasId: "k1",
    judul: "Kontrak Kuliah & Repositori Praktikum",
    isi: "Silakan unduh modul minggu pertama dan siapkan struktur folder proyek HTML5 sebelum sesi praktikum dimulai.",
    penulis: "Dosen Contoh Satu",
    tanggalUnggah: "20 Des 2026",
  },
  {
    id: "pl-2",
    kelasId: "k2",
    judul: "Persiapan Perangkat Pengujian Mobile",
    isi: "Pastikan aplikasi UMM Class telah terpasang di ponsel Android masing-masing untuk kelancaran evaluasi komponen.",
    penulis: "Dosen Contoh Dua",
    tanggalUnggah: "22 Des 2026",
  },
  {
    id: "pl-3",
    kelasId: "k3",
    judul: "Materi Pengantar Ruang Keadaan & Heuristik",
    isi: "Pelajari studi kasus pencarian graf terarah sebagai bahan diskusi kelompok pada pertemuan pekan ini.",
    penulis: "Dosen Contoh Tiga",
    tanggalUnggah: "23 Des 2026",
  },
];

const DEFAULT_PENGUMPULAN: PengumpulanTugas[] = [
  {
    id: "sub-1",
    tugasId: "t1",
    mahasiswaKey: "andi.pratama@example.com",
    mahasiswaNama: "Andi Pratama",
    mahasiswaNim: "209900000000001",
    mahasiswaEmail: "andi.pratama@example.com",
    catatan:
      "Sudah menyelesaikan struktur halaman profil lengkap dengan elemen semantik HTML5.",
    namaBerkas: "209900000000001_AndiPratama_HTML.zip",
    ukuranBerkas: 48200,
    tipeBerkas: "application/zip",
    tanggalKumpul: "09 Okt 2026",
    status: "dinilai",
    nilai: 85,
  },
  {
    id: "sub-2",
    tugasId: "t1",
    mahasiswaKey: "bunga.lestari@example.com",
    mahasiswaNama: "Bunga Lestari",
    mahasiswaNim: "209900000000002",
    mahasiswaEmail: "bunga.lestari@example.com",
    catatan: "Mohon izin mengumpulkan tugas praktikum HTML Dasar, Pak.",
    namaBerkas: "Tugas1_BungaLestari.pdf",
    ukuranBerkas: 124500,
    tipeBerkas: "application/pdf",
    tanggalKumpul: "10 Okt 2026",
    status: "dikumpulkan",
  },
  {
    id: "sub-3",
    tugasId: "t2",
    mahasiswaKey: "andi.pratama@example.com",
    mahasiswaNama: "Andi Pratama",
    mahasiswaNim: "209900000000001",
    mahasiswaEmail: "andi.pratama@example.com",
    catatan:
      "Implementasi kartu kelas responsif dengan komponen dasar React Native.",
    namaBerkas: "RN_UI_AndiPratama.pdf",
    ukuranBerkas: 215040,
    tipeBerkas: "application/pdf",
    tanggalKumpul: "14 Okt 2026",
    status: "dikumpulkan",
  },
];

async function bacaStorage(key: string): Promise<string | null> {
  try {
    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        return window.localStorage.getItem(key);
      }
      return null;
    }
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function tulisStorage(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(key, value);
      }
      return;
    }
    await SecureStore.setItemAsync(key, value);
  } catch (err) {
    console.warn("Gagal menyimpan data kelas:", err);
  }
}

function ekstrakNimDariEmail(email: string, nimInput?: string): string {
  if (nimInput && nimInput.trim() !== "") {
    return nimInput.trim();
  }
  const bagianDepan = email.split("@")[0] ?? "";
  if (bagianDepan.length >= 6 && !isNaN(Number(bagianDepan))) {
    return bagianDepan;
  }
  return "-";
}

function ambilMahasiswaAwal(): User[] {
  const hasil: User[] = [];
  for (let i = 0; i < initialUsers.length; i++) {
    if (initialUsers[i].role === "mahasiswa") {
      hasil.push(initialUsers[i]);
    }
  }
  return hasil;
}

const ClassDataContext = createContext<ClassDataContextType | undefined>(
  undefined
);

export function ClassDataProvider({ children }: { children: ReactNode }) {
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [daftarKelas, setDaftarKelas] = useState<Kelas[]>(initialKelasList);
  const [keanggotaanKelas, setKeanggotaanKelas] =
    useState<Record<string, string[]>>(DEFAULT_KEANGGOTAAN);
  const [pengumumanLokal, setPengumumanLokal] =
    useState<PengumumanLokal[]>(DEFAULT_PENGUMUMAN);
  const [daftarTugas, setDaftarTugas] = useState<Tugas[]>(initialTugasList);
  const [daftarPengumpulan, setDaftarPengumpulan] =
    useState<PengumpulanTugas[]>(DEFAULT_PENGUMPULAN);
  const [mahasiswaTambahan, setMahasiswaTambahan] = useState<User[]>([]);

  const gabungDenganDefaultPengumuman = (
    utama: PengumumanLokal[]
  ): PengumumanLokal[] => {
    const hasil: PengumumanLokal[] = [...utama];
    for (let i = 0; i < DEFAULT_PENGUMUMAN.length; i++) {
      const def = DEFAULT_PENGUMUMAN[i];
      let sudahAda = false;
      for (let j = 0; j < hasil.length; j++) {
        if (hasil[j].id === def.id) {
          sudahAda = true;
          break;
        }
      }
      if (!sudahAda) {
        hasil.push(def);
      }
    }
    return hasil;
  };

  const terapkanCatatanEditLokal = async (
    daftar: PengumumanLokal[]
  ): Promise<PengumumanLokal[]> => {
    const rawEdits = await bacaStorage(KEY_PENGUMUMAN_EDITS);
    if (!rawEdits) return daftar;
    try {
      const petaEdit: Record<
        string,
        { judul: string; isi: string; updatedAt: string }
      > = JSON.parse(rawEdits);
      const hasil: PengumumanLokal[] = [];
      for (let i = 0; i < daftar.length; i++) {
        const item = daftar[i];
        const editan = petaEdit[item.id];
        if (editan) {
          hasil.push({
            ...item,
            judul: editan.judul,
            isi: editan.isi,
            updatedAt: item.updatedAt ?? editan.updatedAt,
          });
        } else {
          hasil.push(item);
        }
      }
      return hasil;
    } catch {
      return daftar;
    }
  };

  const sinkronkanPengumuman = async () => {
    try {
      let remoteRows: any[] | null = null;
      const percobaanPertama = await supabase
        .from("pengumuman")
        .select(
          "id, kelas_id, judul, isi, penulis, tanggal_unggah, updated_at_label"
        )
        .order("created_at", { ascending: false });

      if (!percobaanPertama.error && percobaanPertama.data) {
        remoteRows = percobaanPertama.data;
      } else {
        const percobaanKedua = await supabase
          .from("pengumuman")
          .select("id, kelas_id, judul, isi, penulis, tanggal_unggah")
          .order("created_at", { ascending: false });
        if (!percobaanKedua.error && percobaanKedua.data) {
          remoteRows = percobaanKedua.data;
        }
      }

      if (remoteRows) {
        const terpetakan: PengumumanLokal[] = remoteRows.map((row) => ({
          id: String(row.id),
          kelasId: String(row.kelas_id),
          judul: String(row.judul),
          isi: String(row.isi),
          penulis: String(row.penulis),
          tanggalUnggah: String(row.tanggal_unggah),
          updatedAt: row.updated_at_label
            ? String(row.updated_at_label)
            : undefined,
        }));
        const gabungan = await terapkanCatatanEditLokal(
          gabungDenganDefaultPengumuman(terpetakan)
        );
        setPengumumanLokal(gabungan);
        await tulisStorage(KEY_PENGUMUMAN, JSON.stringify(gabungan));
      }
    } catch (err) {
      console.warn("Gagal sinkronisasi pengumuman dari Supabase:", err);
    }
  };

  useEffect(() => {
    const muatDataTersimpan = async () => {
      const [
        rawKelas,
        rawAnggota,
        rawPengumuman,
        rawTugas,
        rawPengumpulan,
        rawMhsExtra,
      ] = await Promise.all([
        bacaStorage(KEY_KELAS),
        bacaStorage(KEY_KEANGGOTAAN),
        bacaStorage(KEY_PENGUMUMAN),
        bacaStorage(KEY_TUGAS),
        bacaStorage(KEY_PENGUMPULAN),
        bacaStorage(KEY_MAHASISWA_EXTRA),
      ]);

      if (rawKelas) {
        try {
          const parsed: Kelas[] = JSON.parse(rawKelas);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setDaftarKelas(parsed);
          }
        } catch {}
      }
      if (rawAnggota) {
        try {
          setKeanggotaanKelas(JSON.parse(rawAnggota));
        } catch {}
      }
      if (rawPengumuman) {
        try {
          const parsed: PengumumanLokal[] = JSON.parse(rawPengumuman);
          const denganEdit = await terapkanCatatanEditLokal(
            gabungDenganDefaultPengumuman(parsed)
          );
          setPengumumanLokal(denganEdit);
        } catch {}
      }

      await sinkronkanPengumuman();

      if (rawTugas) {
        try {
          setDaftarTugas(JSON.parse(rawTugas));
        } catch {}
      }
      if (rawPengumpulan) {
        try {
          setDaftarPengumpulan(JSON.parse(rawPengumpulan));
        } catch {}
      }
      if (rawMhsExtra) {
        try {
          setMahasiswaTambahan(JSON.parse(rawMhsExtra));
        } catch {}
      }
      setIsHydrated(true);
    };

    muatDataTersimpan();
  }, []);

  const pastikanMahasiswaTerdaftar = async (
    email: string,
    nama: string,
    nim?: string
  ) => {
    const key = email.trim().toLowerCase();
    const mhsAwal = ambilMahasiswaAwal();
    for (let i = 0; i < mhsAwal.length; i++) {
      if (mhsAwal[i].email.toLowerCase() === key) {
        return;
      }
    }
    for (let i = 0; i < mahasiswaTambahan.length; i++) {
      if (mahasiswaTambahan[i].email.toLowerCase() === key) {
        return;
      }
    }

    const userBaru: User = {
      id: `mhs-${Date.now()}`,
      nama: nama.trim() || key.split("@")[0],
      nim: ekstrakNimDariEmail(key, nim),
      email: key,
      role: "mahasiswa",
    };
    const terbaru = [userBaru, ...mahasiswaTambahan];
    setMahasiswaTambahan(terbaru);
    await tulisStorage(KEY_MAHASISWA_EXTRA, JSON.stringify(terbaru));
  };

  // ===== ADMIN: TAMBAH KELAS BARU DENGAN KODE GABUNG =====
  const tambahKelas = async (input: InputKelasBaru): Promise<Kelas> => {
    const kodeGabungClean = input.kodeGabung.trim().toUpperCase();
    const kelasBaru: Kelas = {
      id: `k-${Date.now()}`,
      kode: input.kode.trim().toUpperCase(),
      kodeGabung: kodeGabungClean,
      nama: input.nama.trim(),
      dosen: input.dosen.trim(),
      jumlahMahasiswa: 0,
      sampul: `https://picsum.photos/seed/${kodeGabungClean}/400/200`,
    };

    const daftarTerbaru = [kelasBaru, ...daftarKelas];
    setDaftarKelas(daftarTerbaru);
    await tulisStorage(KEY_KELAS, JSON.stringify(daftarTerbaru));

    const anggotaTerbaru = {
      ...keanggotaanKelas,
      [kelasBaru.id]: [],
    };
    setKeanggotaanKelas(anggotaTerbaru);
    await tulisStorage(KEY_KEANGGOTAAN, JSON.stringify(anggotaTerbaru));

    return kelasBaru;
  };

  // ===== ADMIN: EDIT KELAS & ALIHKAN DOSEN PENGAMPU =====
  const perbaruiKelas = async (
    kelasId: string,
    input: InputUpdateKelas
  ): Promise<void> => {
    const daftarTerbaru: Kelas[] = [];
    for (let i = 0; i < daftarKelas.length; i++) {
      const k = daftarKelas[i];
      if (k.id === kelasId) {
        daftarTerbaru.push({
          ...k,
          kode: input.kode.trim().toUpperCase(),
          nama: input.nama.trim(),
          dosen: input.dosen.trim(),
          kodeGabung: input.kodeGabung.trim().toUpperCase(),
        });
      } else {
        daftarTerbaru.push(k);
      }
    }
    setDaftarKelas(daftarTerbaru);
    await tulisStorage(KEY_KELAS, JSON.stringify(daftarTerbaru));
  };

  // ===== MAHASISWA: GABUNG KELAS DENGAN KODE =====
  const gabungKelasDenganKode = async (
    kode: string,
    mahasiswa: { email: string; nama: string; nim?: string }
  ): Promise<HasilGabungKelas> => {
    const kodeBersih = kode.trim().toUpperCase();
    if (!kodeBersih) {
      return {
        ok: false,
        alasan: "kosong",
        pesan: "Silakan masukkan kode kelas yang diberikan oleh dosen.",
      };
    }

    let targetKelas: Kelas | null = null;
    for (let i = 0; i < daftarKelas.length; i++) {
      const k = daftarKelas[i];
      if ((k.kodeGabung ?? "").toUpperCase() === kodeBersih) {
        targetKelas = k;
        break;
      }
    }

    if (!targetKelas) {
      return {
        ok: false,
        alasan: "tidak_ditemukan",
        pesan: `Kode kelas "${kodeBersih}" tidak ditemukan. Periksa kembali kode dari dosen Anda.`,
      };
    }

    const emailKey = mahasiswa.email.trim().toLowerCase();
    const anggotaSaatIni = keanggotaanKelas[targetKelas.id] ?? [];

    for (let i = 0; i < anggotaSaatIni.length; i++) {
      if (anggotaSaatIni[i].toLowerCase() === emailKey) {
        return {
          ok: false,
          alasan: "sudah_tergabung",
          pesan: `Anda sudah tergabung di kelas ${targetKelas.nama} (${targetKelas.kode}).`,
          kelas: targetKelas,
        };
      }
    }

    await pastikanMahasiswaTerdaftar(emailKey, mahasiswa.nama, mahasiswa.nim);

    const anggotaBaru = [emailKey, ...anggotaSaatIni];
    const petaAnggotaBaru = {
      ...keanggotaanKelas,
      [targetKelas.id]: anggotaBaru,
    };
    setKeanggotaanKelas(petaAnggotaBaru);
    await tulisStorage(KEY_KEANGGOTAAN, JSON.stringify(petaAnggotaBaru));

    const kelasDiperbarui: Kelas[] = [];
    for (let i = 0; i < daftarKelas.length; i++) {
      const item = daftarKelas[i];
      if (item.id === targetKelas.id) {
        kelasDiperbarui.push({
          ...item,
          jumlahMahasiswa: item.jumlahMahasiswa + 1,
        });
      } else {
        kelasDiperbarui.push(item);
      }
    }
    setDaftarKelas(kelasDiperbarui);
    await tulisStorage(KEY_KELAS, JSON.stringify(kelasDiperbarui));

    return {
      ok: true,
      pesan: `Berhasil bergabung ke kelas ${targetKelas.nama} (${targetKelas.kode}).`,
      kelas: targetKelas,
    };
  };

  // Mengambil daftar kelas yang diikuti seorang mahasiswa (3 kelas awal selalu tampil + kelas baru yang digabung)
  const ambilKelasMahasiswa = (mahasiswaEmail?: string | null): Kelas[] => {
    if (!mahasiswaEmail) return daftarKelas;
    const key = mahasiswaEmail.trim().toLowerCase();
    const hasil: Kelas[] = [];
    for (let i = 0; i < daftarKelas.length; i++) {
      const k = daftarKelas[i];
      const adalahKelasAwal = k.id === "k1" || k.id === "k2" || k.id === "k3";
      const anggota = keanggotaanKelas[k.id] ?? [];
      let tergabung = false;
      for (let j = 0; j < anggota.length; j++) {
        if (anggota[j].toLowerCase() === key) {
          tergabung = true;
          break;
        }
      }
      if (adalahKelasAwal || tergabung) {
        hasil.push(k);
      }
    }
    return hasil;
  };

  const daftarMahasiswaKelas: User[] = [
    ...mahasiswaTambahan,
    ...ambilMahasiswaAwal(),
  ];

  const ambilAnggotaKelas = (kelasId: string): User[] => {
    const anggotaKeys = keanggotaanKelas[kelasId];
    if (!anggotaKeys) {
      return [];
    }
    const hasil: User[] = [];
    for (let i = 0; i < anggotaKeys.length; i++) {
      const key = anggotaKeys[i].toLowerCase();
      let ketemu: User | null = null;
      for (let j = 0; j < daftarMahasiswaKelas.length; j++) {
        if (daftarMahasiswaKelas[j].email.toLowerCase() === key) {
          ketemu = daftarMahasiswaKelas[j];
          break;
        }
      }
      if (ketemu) {
        hasil.push(ketemu);
      } else {
        hasil.push({
          id: `ext-${i}-${key}`,
          nama: key.split("@")[0],
          nim: ekstrakNimDariEmail(key),
          email: key,
          role: "mahasiswa",
        });
      }
    }
    return hasil;
  };

  const tambahPengumuman = async (input: InputPengumumanBaru) => {
    const judulBersih = input.judul.trim();
    const isiBersih = input.isi.trim();
    const tanggalUnggah = formatTanggalIndonesia(new Date());

    let idBaru = `pl-${Date.now()}`;

    try {
      const { data: inserted, error } = await supabase
        .from("pengumuman")
        .insert({
          kelas_id: input.kelasId,
          judul: judulBersih,
          isi: isiBersih,
          penulis: input.penulis,
          tanggal_unggah: tanggalUnggah,
        })
        .select("id")
        .single();

      if (!error && inserted?.id) {
        idBaru = String(inserted.id);
      } else if (error) {
        console.warn("Gagal menyimpan pengumuman ke Supabase:", error.message);
      }
    } catch (err) {
      console.warn("Koneksi Supabase bermasalah saat menyimpan pengumuman:", err);
    }

    const itemBaru: PengumumanLokal = {
      id: idBaru,
      kelasId: input.kelasId,
      judul: judulBersih,
      isi: isiBersih,
      penulis: input.penulis,
      tanggalUnggah,
      lokasi: input.lokasi,
      lampiranNama: input.lampiranNama,
      lampiranUkuran: input.lampiranUkuran,
      lampiranMime: input.lampiranMime,
      lampiranUri: input.lampiranUri,
    };

    const terbaru = [itemBaru, ...pengumumanLokal];
    setPengumumanLokal(terbaru);
    await tulisStorage(KEY_PENGUMUMAN, JSON.stringify(terbaru));
  };

  const tambahPengumumanAkademik = async (input: {
    judul: string;
    isi: string;
    penulis: string;
  }) => {
    await tambahPengumuman({
      kelasId: "akademik",
      judul: input.judul,
      isi: input.isi,
      penulis: input.penulis,
    });
  };

  const perbaruiPengumuman = async (
    id: string,
    input: { judul: string; isi: string }
  ) => {
    const judulBersih = input.judul.trim();
    const isiBersih = input.isi.trim();
    const waktuEdit = formatWaktuEditWib(new Date());

    try {
      const rawEdits = await bacaStorage(KEY_PENGUMUMAN_EDITS);
      const petaEdit: Record<
        string,
        { judul: string; isi: string; updatedAt: string }
      > = rawEdits ? JSON.parse(rawEdits) : {};
      petaEdit[id] = {
        judul: judulBersih,
        isi: isiBersih,
        updatedAt: waktuEdit,
      };
      await tulisStorage(KEY_PENGUMUMAN_EDITS, JSON.stringify(petaEdit));
    } catch {}

    const adalahIdLokal = id.startsWith("pa-") || id.startsWith("pl-");
    if (!adalahIdLokal) {
      try {
        const resDenganLabel = await supabase
          .from("pengumuman")
          .update({
            judul: judulBersih,
            isi: isiBersih,
            updated_at_label: waktuEdit,
          })
          .eq("id", id);

        if (resDenganLabel.error) {
          await supabase
            .from("pengumuman")
            .update({
              judul: judulBersih,
              isi: isiBersih,
            })
            .eq("id", id);
        }
      } catch {}
    }

    const terbaru: PengumumanLokal[] = [];
    for (let i = 0; i < pengumumanLokal.length; i++) {
      const item = pengumumanLokal[i];
      if (item.id === id) {
        terbaru.push({
          ...item,
          judul: judulBersih,
          isi: isiBersih,
          updatedAt: waktuEdit,
        });
      } else {
        terbaru.push(item);
      }
    }
    setPengumumanLokal(terbaru);
    await tulisStorage(KEY_PENGUMUMAN, JSON.stringify(terbaru));
  };

  const tambahTugas = async (input: InputTugasBaru): Promise<Tugas> => {
    const tugasBaru: Tugas = {
      id: `t-${Date.now()}`,
      kelasId: input.kelasId,
      judul: input.judul.trim(),
      deskripsi: input.deskripsi.trim(),
      deadline: input.deadline.trim(),
      status: "belum",
    };

    const terbaru = [tugasBaru, ...daftarTugas];
    setDaftarTugas(terbaru);
    await tulisStorage(KEY_TUGAS, JSON.stringify(terbaru));
    return tugasBaru;
  };

  const perbaruiTugas = async (
    tugasId: string,
    input: InputUpdateTugas
  ): Promise<void> => {
    const terbaru: Tugas[] = [];
    for (let i = 0; i < daftarTugas.length; i++) {
      const item = daftarTugas[i];
      if (item.id === tugasId) {
        terbaru.push({
          ...item,
          judul: input.judul.trim(),
          deskripsi: input.deskripsi.trim(),
          deadline: input.deadline.trim(),
        });
      } else {
        terbaru.push(item);
      }
    }
    setDaftarTugas(terbaru);
    await tulisStorage(KEY_TUGAS, JSON.stringify(terbaru));
  };

  const kumpulkanTugas = async (input: InputKumpulTugas) => {
    const key = input.mahasiswaEmail.trim().toLowerCase();
    const nimTerbaca = ekstrakNimDariEmail(key, input.mahasiswaNim);

    await pastikanMahasiswaTerdaftar(key, input.mahasiswaNama, nimTerbaca);

    let sudahAda = false;
    const terbaru: PengumpulanTugas[] = [];

    for (let i = 0; i < daftarPengumpulan.length; i++) {
      const item = daftarPengumpulan[i];
      if (item.tugasId === input.tugasId && item.mahasiswaKey === key) {
        sudahAda = true;
        terbaru.push({
          ...item,
          mahasiswaNama: input.mahasiswaNama,
          mahasiswaNim: nimTerbaca,
          catatan: input.catatan.trim(),
          namaBerkas: input.namaBerkas,
          ukuranBerkas: input.ukuranBerkas,
          tipeBerkas: input.tipeBerkas,
          uriBerkas: input.uriBerkas,
          fotoUri: input.fotoUri,
          tanggalKumpul: formatTanggalIndonesia(new Date()),
          status: item.status === "dinilai" ? "dinilai" : "dikumpulkan",
        });
      } else {
        terbaru.push(item);
      }
    }

    if (!sudahAda) {
      terbaru.unshift({
        id: `sub-${Date.now()}`,
        tugasId: input.tugasId,
        mahasiswaKey: key,
        mahasiswaNama: input.mahasiswaNama,
        mahasiswaNim: nimTerbaca,
        mahasiswaEmail: key,
        catatan: input.catatan.trim(),
        namaBerkas: input.namaBerkas,
        ukuranBerkas: input.ukuranBerkas,
        tipeBerkas: input.tipeBerkas,
        uriBerkas: input.uriBerkas,
        fotoUri: input.fotoUri,
        tanggalKumpul: formatTanggalIndonesia(new Date()),
        status: "dikumpulkan",
      });
    }

    setDaftarPengumpulan(terbaru);
    await tulisStorage(KEY_PENGUMPULAN, JSON.stringify(terbaru));
  };

  const batalkanPengumpulanTugas = async (
    tugasId: string,
    mahasiswaEmail: string
  ) => {
    const key = mahasiswaEmail.trim().toLowerCase();
    const terbaru: PengumpulanTugas[] = [];
    for (let i = 0; i < daftarPengumpulan.length; i++) {
      const item = daftarPengumpulan[i];
      if (!(item.tugasId === tugasId && item.mahasiswaKey === key)) {
        terbaru.push(item);
      }
    }
    setDaftarPengumpulan(terbaru);
    await tulisStorage(KEY_PENGUMPULAN, JSON.stringify(terbaru));
  };

  const simpanNilaiMahasiswa = async (
    tugasId: string,
    mahasiswaKey: string,
    nilai: number
  ) => {
    const key = mahasiswaKey.trim().toLowerCase();
    const terbaru: PengumpulanTugas[] = [];

    for (let i = 0; i < daftarPengumpulan.length; i++) {
      const item = daftarPengumpulan[i];
      if (item.tugasId === tugasId && item.mahasiswaKey === key) {
        terbaru.push({
          ...item,
          status: "dinilai",
          nilai,
        });
      } else {
        terbaru.push(item);
      }
    }

    setDaftarPengumpulan(terbaru);
    await tulisStorage(KEY_PENGUMPULAN, JSON.stringify(terbaru));
  };

  const ambilPengumpulanMahasiswa = (
    tugasId: string,
    mahasiswaEmail?: string | null
  ): PengumpulanTugas | null => {
    if (!mahasiswaEmail) return null;
    const key = mahasiswaEmail.trim().toLowerCase();
    for (let i = 0; i < daftarPengumpulan.length; i++) {
      if (
        daftarPengumpulan[i].tugasId === tugasId &&
        daftarPengumpulan[i].mahasiswaKey === key
      ) {
        return daftarPengumpulan[i];
      }
    }
    return null;
  };

  const ambilRingkasanTugasMahasiswa = (
    tugas: Tugas,
    mahasiswaEmail?: string | null
  ): { status: StatusTugas; nilai?: number } => {
    const sub = ambilPengumpulanMahasiswa(tugas.id, mahasiswaEmail);
    if (sub) {
      return { status: sub.status, nilai: sub.nilai };
    }
    return { status: "belum" };
  };

  const pengumumanAkademik: PengumumanLokal[] = [];
  for (let i = 0; i < pengumumanLokal.length; i++) {
    if (pengumumanLokal[i].kelasId === "akademik") {
      pengumumanAkademik.push(pengumumanLokal[i]);
    }
  }

  return (
    <ClassDataContext.Provider
      value={{
        isHydrated,
        daftarKelas,
        keanggotaanKelas,
        pengumumanLokal,
        pengumumanAkademik,
        daftarTugas,
        daftarPengumpulan,
        daftarMahasiswaKelas,
        tambahKelas,
        perbaruiKelas,
        gabungKelasDenganKode,
        ambilKelasMahasiswa,
        ambilAnggotaKelas,
        tambahPengumuman,
        tambahPengumumanAkademik,
        perbaruiPengumuman,
        sinkronkanPengumuman,
        tambahTugas,
        perbaruiTugas,
        kumpulkanTugas,
        batalkanPengumpulanTugas,
        simpanNilaiMahasiswa,
        ambilPengumpulanMahasiswa,
        ambilRingkasanTugasMahasiswa,
      }}
    >
      {children}
    </ClassDataContext.Provider>
  );
}

export function useClassData() {
  const ctx = useContext(ClassDataContext);
  if (!ctx) {
    throw new Error("useClassData harus digunakan di dalam ClassDataProvider!");
  }
  return ctx;
}
