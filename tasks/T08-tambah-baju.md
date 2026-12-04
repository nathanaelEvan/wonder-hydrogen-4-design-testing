status: done
owner: claude
depends: T03, T04, T17
claimed_at: 2026-12-04T20:01:58Z

# T08 Tambah baju

Kamera dengan panduan bingkai + opsi galeri → hasil potong latar → koreksi kategori/warna/musim → simpan. States: gagal deteksi, izin kamera ditolak. Arketipe: scanner + form.

## Hasil
- Halaman Wonder: `T08 Tambah baju` (`6841db0e-79b6-5b84-ac75-f8a4d5a528f4`).
- Artboard (412x915, semua di-finish): `Kamera Baju` (pratinjau penuh, bingkai panduan potret bergaris lime + scrim, instruksi di pil permukaan, Galeri + Tombol Shutter), `Cek Detail Baju` (hasil potong + badge "Latar dihapus otomatis", Text Field nama, chip Kategori/Warna/Cocok untuk, bar bawah "Simpan ke lemari"), `Gagal Deteksi` (foto + pesan warning, "Foto ulang" + "Isi detail manual"), `Izin Kamera Ditolak` (Empty State "Buka pengaturan" + outlined "Pilih dari galeri").
- Komponen baru: `TombolShutter` di `01 Components` (x=1400 y=0), tercatat di COMPONENTS.md (commit terpisah).
- Draft: "musim" diterjemahkan jadi "Cocok untuk" (Panas / Hujan / Ruang ber-AC) karena Indonesia tidak punya 4 musim; warna dipilih lewat chip nama warna (tanpa swatch) karena belum ada token warna baju; tombol senter tidak dibuat (ikon belum ada di Kubai set kita); chip yang wrap diberi jarak vertikal 16 agar target 48 tidak bertumpuk.
