status: done
owner: claude
depends: T03, T04, T17
claimed_at: 2026-12-04T20:07:55Z

# T12 Lepas baju

Alur: pilih baju (saran: lama tidak dipakai) → pilih donasi atau daur ulang → pilih mitra fiktif → jemput/antar + jadwal → konfirmasi. Arketipe: form (maks. 3–4 langkah).

## Hasil
- Halaman Wonder: `T12 Lepas baju` (`efd93e55-2175-5158-92e4-0f300e889968`).
- Artboard (412x915, semua di-finish): `Lepas 1 Pilih Baju` (grid Kartu Baju yang lama tidak dipakai, 3 dicentang, "Lanjut dengan 3 baju"), `Lepas 2 Tujuan Mitra` (Segmented Button Donasi/Daur ulang + 3 Kartu Mitra fiktif: Lemari Berbagi, Rumah Kain Nusantara, Pojok Pakai Lagi), `Lepas 3 Jadwal` (chip cara/hari/jam + Text Field alamat), `Lepas 4 Konfirmasi` (ringkasan List Row + perkiraan dampak 1,4 kg + "Jadwalkan jemput").
- Tidak ada komponen baru. Progres langkah = rel 4px token (bg-neutral-subtle + bg-brand-default), bukan komponen.
- Draft: 3 langkah + layar ringkasan; label tombol menyebut objek ("Pilih Lemari Berbagi"); main Checkbox (T03) hanya punya keadaan tercentang, jadi kartu yang belum dipilih tidak menampilkan kotak kosong (catatan untuk T16: tambah varian unchecked); radio Kartu Mitra terpilih hanya ditandai garis + latar kartu.
