# Ringkasan run semalam

_Ditulis claude di akhir run, 2026-12-05 dini hari. Semua task (T00–T17) berstatus `done`._
_Pembagian: claude T00–T02, T04, T06, T08, T10, T12, T14–T17; gemini T03, T05, T07, T09, T11, T13._

## Yang jadi
- **Wonder file "Lemari Muter"** (id di `design/DESIGN.md`): `00 Foundation`, `01 Components`, lalu satu
  halaman per task (`T05 Onboarding` … `T15 Prototype`).
- **Fondasi**: arah visual A "Lemari Pop" (Plus Jakarta Sans 400/700, hijau daun + aksen lime, netral
  hangat, tombol pill), token 4 tier (`design/tokens.css` + Wonder), skala tipe 12 gaya, kontras 124/0.
- **Ikon**: 55 ikon Kubai linear (stroke 1.75) + 4 fill untuk nav aktif (`design/ICONS.md`).
- **Komponen**: dasar (T03) + 11 komponen app (T04) + TombolShutter (T08). Inventaris di `design/COMPONENTS.md`.
- **Layar** (artboard 412×915, tiap layar dengan state-nya): Onboarding, Beranda, Lemari, Tambah baju
  (kamera, cek detail, gagal deteksi, izin ditolak), Detail baju, Padu padan, Planner, Lepas baju (4 langkah),
  Lacak donasi (berjalan, selesai + pesan penerima), Dampak.
- **Prototype (T15)**: 4 prototype klik di halaman `T15 Prototype`: 1a Tambah baju, 1b Padu padan,
  2a Lepas baju, 2b Lacak donasi.
- **Review (T16)**: NavigationBar dapat varian tab aktif, Checkbox dapat state kosong, foto/nama yang tidak
  cocok di Lemari dan Detail baju diperbaiki.
- Referensi Mobbin per task di `design/REFERENCES.md`; varian yang tidak dipilih di `design/variants/`.

## Keputusan draft (perlu dicek)
- Nama app tetap "Lemari Muter" (nama kerja PRD). Artboard tanpa status bar; safe area 16, grid 4, target 48.
- "Cocok untuk" (Panas / Hujan / Ruang ber-AC) menggantikan musim, karena iklim tropis.
- Ikon pengganti: daur ulang → `repeat`, sepatu → `footprints`.
- Mitra dan penerima fiktif: Lemari Berbagi, Rumah Kain Nusantara, Pojok Pakai Lagi, Mitra Lingkar Sandang,
  Serat Ulang Bandung, Bank Tekstil Kiaracondong; penerima "Rani".
- Prototype dipecah jadi 4 karena batas Wonder 131 KB kode per prototype (15 frame = 362 KB).
  Onboarding 1, Beranda, Detail baju dan Planner tetap frame statis.
- Varian NavigationBar hanya mengubah gaya; ikon tab non-Beranda tetap outline saat aktif.

## Yang belum / perlu keputusan
- **SelHariPlanner** belum punya properti foto, jadi thumbnail Planner semua sama. Perlu properti di main.
- Lemari: dua kartu jeans masih memakai foto yang sama. Detail baju: hitungan pakai dan jumlah item
  di look belum konsisten.
- Tombol di EmptyState masih digambar manual; belum instance Button.
- Aksi "Ganti" di banner Planner masih teks, belum Button.
- Rincian lengkap di bagian Hasil `tasks/T16-review.md`.
