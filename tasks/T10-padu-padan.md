status: done
owner: claude
depends: T03, T04, T17
claimed_at: 2026-12-04T20:05:13Z

# T10 Padu padan

Kanvas look (atasan, bawahan, sepatu, aksesori), acak ulang, kunci item, ganti per slot lewat sheet, simpan look, pasang ke planner. States: lemari kurang item, look tersimpan. Arketipe: detail + sheet.

## Hasil
- Halaman Wonder: `T10 Padu padan` (`9c73af67-2b64-57ff-a83a-c376f2c8ad08`).
- Artboard (412x915, semua di-finish): `Padu Padan` (utama: kanvas 2x2 Slot Padu Padan, atasan terkunci, status kunci, Kartu Cuaca, bar "Acak ulang" tonal + "Simpan look" filled), `Ganti Slot Sheet` (Bottom Sheet "Ganti bawahan" + 3 Kartu Baju, badge "Jarang"), `Look Tersimpan` (Snackbar "Look tersimpan / Lihat", aksi utama berganti jadi "Pasang ke planner"), `Lemari Kurang Item` (slot sepatu/aksesori kosong, pesan warning, aksi utama "Tambah baju").
- Tidak ada komponen baru.
- Draft: setelah simpan, aksi utama berpindah ke "Pasang ke planner" (pasang look = langkah berikutnya, bukan tombol ketiga); sheet ganti slot mengurutkan baju jarang dipakai di depan (mendukung tujuan PRD).
- Catatan untuk T16: main `BottomSheet` (T03) tingginya tetap 240 sehingga header sheet menyisakan ruang kosong sebelum grid; sebaiknya main dibuat hug konten.
