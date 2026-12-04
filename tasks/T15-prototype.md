status: done
owner: claude
depends: T05, T06, T07, T08, T09, T10, T11, T12, T13, T14
claimed_at: 2026-12-04T20:12:27Z

# T15 Prototype alur utama

Prototype Wonder: onboarding → beranda → tambah baju → padu padan → simpan ke planner; dan detail baju → lepas baju → lacak donasi (pesan diterima).

## Hasil
Halaman Wonder: **T15 Prototype**. Semua frame sumber diduplikat dari halaman task masing-masing (asli tidak diubah):
baris atas = alur 1 (Onboarding 1, Izin Kamera, Beranda, Kamera Baju, Cek Detail, Padu Padan, Look Tersimpan, Planner),
baris bawah = alur 2 (Detail Baju, Lepas 1–4, Lacak Berjalan, Lacak Selesai).

Prototype (node prototype Wonder, bisa diklik di canvas):
- **Alur 1a Tambah baju**: izin kamera → kamera (shutter + flash + "Memotong latar…") → cek detail (nama bisa diedit,
  chip kategori/warna/cocok bisa dipilih) → "Simpan ke lemari" (loading) → kembali ke kamera + snackbar. "Nanti saja,
  pakai galeri" dan tombol Galeri langsung ke cek detail. Esc = kembali.
- **Alur 1b Padu padan**: kunci/buka kunci per slot, "Acak ulang" membalik slot yang tidak dikunci (tombol R), teks status
  ikut jumlah kunci, "Simpan look" → state Look Tersimpan + snackbar → "Pasang ke planner" → status "Dipasang ke planner
  Sabtu, 6 Des". "Look baru" mengulang.
- **Alur 2a Lepas baju**: langkah 1–3 dengan progress bar animasi; pilih baju (checkbox, tombol ikut jumlah, nonaktif
  kalau 0), segmented Donasi/Daur ulang dengan daftar mitra masing-masing (radio), jadwal (cara/hari/jam, alamat bisa
  diedit; jam + alamat hilang kalau "Antar ke drop-off").
- **Alur 2b Lacak donasi**: ringkasan → "Jadwalkan jemput" (loading) → lacak berjalan, timeline maju sendiri tiap ~2 dtk
  → lacak selesai dengan pesan penerima (pesan diterima). Back/Esc kembali ke ringkasan.

Keputusan draft:
- **Dipecah jadi 4 prototype**, bukan 1: batas Wonder 131 KB kode frame per prototype, 15 frame = 362 KB.
  Onboarding 1 (les), Beranda (got), Detail Baju (why) dan Planner (kob, 59 KB sendiri) tetap frame statis di halaman
  ini, tidak dimasukkan ke prototype. Sambungan antar prototype dijelaskan lewat urutan nama (1a → 1b, 2a → 2b).
- Mitra daur ulang fiktif baru di 2a (Serat Ulang Bandung, Bank Tekstil Kiaracondong), karena frame hanya punya daftar
  donasi.
- Status lacak berjalan memakai progress 4 langkah yang maju otomatis (frame hanya menggambar langkah 2).
- Untuk T16: Checkbox tanpa state unchecked di komponen; di prototype unchecked digambar sebagai kotak garis.
