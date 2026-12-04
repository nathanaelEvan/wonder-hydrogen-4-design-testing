status: done
owner: claude
depends: T02
claimed_at: 2026-12-04T19:45:00Z

# T04 Common components: khusus app

Main component di `01 Components`: kartu baju (foto potong, tag, jumlah pakai), kartu look (komposisi 3–4 item), slot padu padan (kosong/terisi/terkunci), sel hari planner, kartu cuaca kecil, langkah timeline (selesai/aktif/menunggu), kartu pesan penerima (foto + kutipan), stat tile dampak, kartu mitra, empty state (ilustrasi + teks + aksi), skeleton loading. Catat di COMPONENTS.md.
Kalau T03 belum selesai, kerjakan yang tidak butuh komponen T03 dulu; tombol dan chip pakai instance dari T03 setelah tersedia.

## Hasil
- `01 Components` (y 0–1000): 11 main component: KartuBaju, KartuLook, SlotPaduPadan, KartuCuaca, SelHariPlanner, LangkahTimeline, KartuPesanPenerima, StatTileDampak, KartuMitra, EmptyState, SkeletonKartuBaju. Properti teks/gambar/ikon/visibility/style tercatat di COMPONENTS.md (bagian Custom).
- State (kosong/terisi/terkunci, selesai/aktif/menunggu, terpilih) lewat properti, bukan varian terpisah (Wonder menolak varian yang beda struktur).
- Draft: mitra fiktif "Rumah Pakai Lagi"; tombol di EmptyState masih gambar sendiri, ganti ke instance Button T03 setelah T03 selesai.
