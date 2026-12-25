import { kelasList } from "../constants/data";
import { Kelas } from "../constants/types";
import { ApiPost, ApiPostsResponse, ApiResponse } from "../types/api";
import { BASE_URL } from "./api";

// Konten Buletin Akademik Universitas berbahasa Indonesia yang dipetakan
// ke setiap respons live fetch DummyJSON (agar tetap memenuhi UAP Modul 3
// sekaligus relevan dengan konteks akademik kampus).
const BULETIN_KAMPUS_ID: { title: string; body: string }[] = [
  {
    title: "Pengumuman Jadwal UTS & UAS Semester Ganjil",
    body: "Ujian Tengah Semester dan Ujian Akhir Semester dilaksanakan sesuai kalender akademik. Pastikan seluruh tugas wajib telah terkumpul sebelum masa ujian dimulai.",
  },
  {
    title: "Informasi Layanan BAAK & Biro INFOKOM",
    body: "Layanan administrasi akademik serta bantuan akun mahasiswa/dosen (NIM, PIC, atau password) dilayani setiap Senin–Jumat pukul 08:00–16:00 WIB dan Sabtu 08:00–12:00 WIB.",
  },
  {
    title: "Panduan Pengumpulan Tugas & Laporan Praktikum",
    body: "Seluruh berkas jawaban praktikum wajib diunggah dalam format PDF/DOCX/ZIP melalui menu Tugas Kelas dengan penamaan file yang mencantumkan NIM dan nama lengkap.",
  },
  {
    title: "Perubahan Jam Layanan Perpustakaan Pusat",
    body: "Menjelang pekan ujian, jam layanan ruang baca dan peminjaman koleksi referensi Perpustakaan Pusat diperpanjang hingga pukul 20:00 WIB pada hari kerja.",
  },
  {
    title: "Informasi Beasiswa & Prestasi Akademik",
    body: "Pendaftaran program beasiswa peningkatan prestasi akademik periode terbaru telah dibuka. Mahasiswa dengan IPK memenuhi syarat dapat mengajukan berkas melalui portal kampus.",
  },
];

// CUSTOM ASYNC FUNCTION: Promise buatan sendiri untuk simulasi request data lokal.
export function getKelasLokal(gagal: boolean): Promise<ApiResponse<Kelas[]>> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (gagal) {
        reject("Server lokal sedang down");
      } else {
        resolve({
          success: true,
          data: kelasList,
          message: "Data kelas berhasil dimuat",
        });
      }
    }, 1500);
  });
}

// PRE-BUILT ASYNC FUNCTION: tetap melakukan live fetch() GET ke DummyJSON,
// lalu memetakan respons JSON ke interface ApiPostsResponse dengan konten akademik kampus.
export function getPostsApi(): Promise<ApiPostsResponse> {
  return new Promise((resolve, reject) => {
    fetch(`${BASE_URL}/posts?limit=5`)
      .then((response) => {
        if (!response.ok) {
          reject("Gagal mengambil pengumuman akademik dari server");
          return null;
        }
        return response.json();
      })
      .then((json: ApiPostsResponse | null) => {
        if (!json || !Array.isArray(json.posts)) {
          return;
        }
        const postsAkademik: ApiPost[] = [];
        for (let i = 0; i < json.posts.length; i++) {
          const raw = json.posts[i];
          const template =
            BULETIN_KAMPUS_ID[(raw.id - 1) % BULETIN_KAMPUS_ID.length] ??
            BULETIN_KAMPUS_ID[i % BULETIN_KAMPUS_ID.length];
          postsAkademik.push({
            id: raw.id,
            title: template.title,
            body: template.body,
          });
        }
        resolve({
          ...json,
          posts: postsAkademik,
        });
      })
      .catch(() => reject("Tidak ada koneksi internet"));
  });
}
