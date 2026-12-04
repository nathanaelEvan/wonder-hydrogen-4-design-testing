status: done
owner: claude
depends: T03, T04, T17
claimed_at: 2026-12-04T19:58:27Z

# T06 Beranda

Look hari ini dari planner, cuaca, pintasan tambah baju, pengingat "5 baju belum dipakai 6 bulan". States: kosong (lemari baru), loading. Arketipe: home.

## Hasil
- Halaman Wonder: `T06 Beranda` (`8a019849-7bde-5f2c-8605-a371e4021f4f`).
- Artboard (412x915, semua di-finish): `Beranda` (utama), `Beranda Kosong` (lemari baru), `Beranda Loading` (skeleton), `Beranda Konten Panjang` (nama panjang, acara panjang, hujan, 12 baju).
- Struktur: tanggal + sapaan, strip 7 hari (hari ini aksen lime, ketuk ke Planner), kartu look hari ini (Kartu Look + acara + Kartu Cuaca) dengan satu aksi utama "Pakai look ini", pintasan tonal "Tambah baju" / "Padu padan", pengingat lime "5 baju belum dipakai 6 bulan" (ke Lepas baju), Navigation Bar.
- Komponen: instance Button, Kartu Look, Kartu Cuaca, Empty State, Navigation Bar. Tidak ada komponen baru. Skeleton loading memakai blok token `bg-neutral-subtle` sesuai bentuk kartu.
- Gaya teks konten: label-medium, title-large, title-medium, body-medium (4).
- Draft: aksi utama = "Pakai look ini" (catat pemakaian, menambah hitungan pakai); state offline/stale cukup snackbar dari T03, tidak dibuat artboard; tombol di Empty State masih digambar manual (lihat T04).
