# PRD — Lemari Muter (nama kerja)

Sampel lomba UI/UX. Repo ini cuma berisi **desain (di Wonder) dan dokumen**, tidak ada kode app.

## Masalah
- Limbah tekstil Indonesia diproyeksikan ±3,5 juta ton/tahun di 2030 (Bappenas); impor pakaian
  bekas naik 17% di 2025.
- Orang beli baju baru karena "bosen" atau lupa kombinasi yang sudah ada, bukan karena butuh.
- Baju yang tidak dipakai berakhir menumpuk atau dibuang; donasi terasa seperti "lempar ke lubang
  hitam", tidak tahu sampai ke siapa.

SDG 12 (konsumsi & produksi bertanggung jawab), target 12.5 (kurangi limbah).

## Ide dasar
Lemari digital yang bikin kamu **dapat look baru tanpa beli baju baru**, dan saat baju sudah tidak
dipakai, **melepasnya dengan jelas ke mana perginya**.

Target pengguna: Gen Z & mahasiswa (18–27), suka eksplor gaya, sadar isu lingkungan tapi tetap mau
tampil beda.

## Fitur inti
1. **Lemari digital.** Foto baju → latar dihapus otomatis, kategori & warna terisi otomatis
   (bisa dikoreksi). Tiap item punya hitungan pakai dan "terakhir dipakai".
2. **Padu padan (mix & match).** Saran kombinasi dari baju yang kamu punya (atasan, bawahan,
   sepatu, aksesori), bisa diacak ulang, dikunci per item, dan disimpan jadi *look*.
3. **Planner mingguan.** Pasang look ke tiap hari (kuliah, nongkrong, kondangan), lihat cuaca,
   hindari pakai look yang sama berulang.
4. **Lepas baju.** App menandai baju yang lama tidak dipakai. Pilih tujuan: **donasi** atau
   **daur ulang** ke mitra, lalu jadwalkan jemput atau antar ke titik drop-off.
5. **Lacak donasi.** Timeline: dijemput → disortir → sampai → dipakai. Di ujungnya ada **pesan
   personal** dari penerima/mitra (foto + ucapan) dan dampak: kg tekstil yang tidak jadi sampah.
6. **Dampak saya.** Ringkasan: look baru yang dibuat tanpa belanja, baju yang dilepas, kg tekstil
   terselamatkan.

Di luar cakupan versi ini: jual-beli, tukar baju antar teman, sosial feed, login sosial.
Nama mitra di desain **fiktif** (jangan pakai nama organisasi nyata).

## Halaman inti
| # | Halaman | Arketipe skill | Isi kunci |
|---|---|---|---|
| 1 | Onboarding (3 layar) | onboarding | Nilai utama, minta izin kamera |
| 2 | Beranda | home | Look hari ini, cuaca, pengingat lepas baju |
| 3 | Lemari | list | Grid baju, filter kategori/warna, urut "jarang dipakai" |
| 4 | Tambah baju | scanner + form | Kamera, hasil potong, koreksi tag |
| 5 | Detail baju | detail | Foto, tag, hitungan pakai, look yang memakainya, aksi Lepas |
| 6 | Padu padan | detail/sheet | Kombinasi, acak, kunci item, simpan look |
| 7 | Planner mingguan | list | 7 hari, slot look, acara |
| 8 | Lepas baju | form | Pilih baju, pilih donasi/daur ulang, mitra, jadwal |
| 9 | Lacak donasi | detail | Timeline status, pesan personal, dampak |
| 10 | Dampak & profil | stats/profile | Angka dampak, riwayat donasi |

Tiap halaman punya state: loading, kosong, error, offline (bila perlu), konten panjang.

## Referensi awal (Mobbin)
- Doji "Create Look": slot atasan/bawahan/sepatu + tombol "Style me".
- Blue Apron "order delivered" dan Bumble "Your report": pola timeline status.
- ZARA look page: penyajian look editorial.

## Sumber data
- Bappenas, Roadmap limbah tekstil (proyeksi 3,5 jt ton/2030).
- Antara, "Addressing the dilemma of thrifting" (impor pakaian bekas +17,33% Jan–Jul 2025).
