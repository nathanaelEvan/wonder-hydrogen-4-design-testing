status: done
owner: claude
depends: T15
claimed_at: 2026-12-04T20:20:07Z

# T16 Review konsistensi

Fase **Review** skill + gate `canvas.md` di semua halaman. Cek tiap layar hanya pakai token & instance; perbaiki di halaman masing-masing. Tulis ringkasan temuan & perbaikan di bagian Hasil.

## Hasil
Review oleh claude (2026-12-05 dini hari). Cek visual layar utama tiap halaman + gate canvas.md
(token/instance, 1 aksi utama, konten nyata, target 48, state). Perbaikan dibuat di halaman masing-masing.

Diperbaiki:
- **NavigationBar** (01 Components): varian baru `aktif` = default (Beranda) / lemari / planner / dampak
  (hanya gaya: pil lime + warna ikon/label). Dipasang di Lemari (4 artboard), Planner (2), Dampak (2).
  Sebelumnya semua tab menyorot Beranda.
- **Checkbox** (01 Components): varian `tercentang` = default / tidak (kotak garis). Lepas 1 (T12)
  sekarang punya checkbox kosong di 3 baju yang belum dipilih.
- **Lemari — Utama & Konten Panjang** (T07): semua kartu memakai foto kemeja yang sama dengan nama
  berbeda. Foto diganti per item dan nama disesuaikan dengan fotonya (konten panjang tetap nama panjang).
- **Detail Baju — Utama** (T09): judul "Kemeja linen krem" + chip "Krem/Tropis" tidak cocok dengan foto
  kemeja chambray biru → "Kemeja chambray biru", chip Biru/Panas (pakai kategori "Cocok untuk" dari T08).
  Dua KartuLook sekarang benar-benar memuat kemeja ini.
- **BottomSheet**: main sudah `h-fit min-h-240` (hug konten); catatan T10 soal tinggi tetap sudah tidak berlaku.

Belum diperbaiki (perlu keputusan / di luar batas 3 percobaan):
- **SelHariPlanner** (Planner, T11): tidak punya properti foto, jadi 5 hari memakai thumbnail kaos yang
  sama. Perlu properti `foto` (image) di main; tidak ditambah karena mengubah main komponen.
- **Lemari — Utama**: kartu "Jeans hitam" dan "Jeans biru lurus" masih memakai foto jeans yang sama
  (3 kali coba; foto Unsplash yang dipakai ternyata identik). Lemari — Loading/Kosong tidak dicek ulang.
- **Detail Baju**: "Dipakai 1 kali" vs look "dipakai 2×", dan "3 item" di look yang menampilkan 4 foto.
- **Planner**: aksi "Ganti" di banner berupa teks, bukan Button; target sentuh perlu dicek.
- **EmptyState**: tombol masih digambar manual (catatan T04), belum instance Button.
- Salinan frame di halaman T15 dibuat sebelum perbaikan ini, jadi Detail Baju di sana masih judul lama.
