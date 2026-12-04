# Component inventory

Check here before using or making any component: this inventory → the UI library → only then a new
component, registered here in the same change. One style of each thing.

Format per entry: File · Use for · Not for · Variants · Sizes · States · Colour tokens · Added (date, reason)

## Actions

## Inputs

## Containers

## Lists

## Navigation

## Feedback

## Data display

## Custom

Main component di Wonder `01 Components` (T04, 2026-12-05). Semua warna dari token semantik; teks dari skala DESIGN.md; ikon Kubai linear.
Setiap baris: alasan dibuat = pola khusus app, tidak ada padanan di UI library.

### KartuBaju
- Wonder: `KartuBaju` · Use for: satu baju di grid Lemari (3 kolom, 124 lebar, gap 4) · Not for: baju di slot padu padan → SlotPaduPadan
- Props: nama, meta, foto, badge (visibility), teksBadge · Sizes: foto 124×152, radius 16 · States: default; loading → SkeletonKartuBaju
- Colour: bg-surface-02 (latar foto), bg-accent-default + on-accent-default (badge "jarang dipakai"), on-surface-subtle (meta)
- Added: 2026-12-05, reason: kartu objek inti lemari; nama panjang dipotong satu baris

### KartuLook
- Wonder: `KartuLook` · Use for: look tersimpan (grid 2 kolom, 184 lebar) · Not for: look hari ini di Beranda (pakai versi besar di layar)
- Props: nama, meta, fotoAtasan/Bawahan/Sepatu/Aksesori · Sizes: kolase 184×200, radius 16
- Colour: bg-surface-02, on-surface-subtle · Added: 2026-12-05, reason: kombinasi 3–4 item tampil sebagai satu objek

### SlotPaduPadan
- Wonder: `SlotPaduPadan` · Use for: satu kategori di kanvas padu padan (2×2, 182×200)
- Props: label, foto, tampilFoto, kosong (placeholder "Pilih dari lemari"), ikonKunci (OutlineLockOpen ↔ OutlineLock), garisSlot (border)
- States: kosong (tampilFoto=false, kosong=true) · terisi (default) · terkunci (ikonKunci=OutlineLock, garisSlot=outline-focus/brand)
- Tombol kunci 48×48 · Added: 2026-12-05, reason: slot dengan kunci tidak ada di library

### KartuCuaca
- Wonder: `KartuCuaca` · Use for: cuaca ringkas di Beranda & Planner · Props: ikon (cloud-sun/sun/cloud-rain), suhu, kondisi · 40 tinggi, pil
- Added: 2026-12-05, reason: info, bukan tombol (tidak bisa ditekan)

### SelHariPlanner
- Wonder: `SelHariPlanner` · Use for: satu hari di Planner mingguan (380 lebar, min 88)
- Props: hari, tanggal, fotoLook, tampilFoto, namaLook, acara, tampilAcara, ikonCuaca, suhu, kartu (fill: bg-surface-01 / bg-selected untuk hari ini)
- Tombol "⋮" 48×48 = alternatif drag untuk pindah hari · Added: 2026-12-05, reason: baris planner khusus

### LangkahTimeline
- Wonder: `LangkahTimeline` · Use for: satu langkah Lacak donasi (dijemput → disortir → sampai → dipakai)
- Props: judul, keterangan, waktu, tampilGaris (false di langkah terakhir), ikon, tampilIkon, warnaTitik, warnaGaris
- States: selesai (titik bg-brand-default + check, garis bg-brand-default) · aktif (titik bg-accent-default, ikon truck/package, garis outline-neutral) · menunggu (titik bg-surface-03 tanpa ikon, garis outline-neutral, judul on-surface-muted)
- Added: 2026-12-05, reason: timeline status tidak ada di library

### KartuPesanPenerima
- Wonder: `KartuPesanPenerima` · Use for: pesan personal di ujung Lacak donasi · Props: foto, kutipan, pengirim
- Nama penerima & mitra fiktif · Added: 2026-12-05, reason: momen emosional inti PRD

### StatTileDampak
- Wonder: `StatTileDampak` · Use for: angka dampak sekunder (grid 2 kolom) · Not for: hero kg (pakai display di layar)
- Props: ikon, angka, label · Colour: bg-surface-01, bg-accent-subtle (lingkar ikon) · Added: 2026-12-05

### KartuMitra
- Wonder: `KartuMitra` · Use for: pilih mitra donasi/daur ulang (pilihan tunggal) · Props: ikon, nama, deskripsi, jarak, garisKartu, latarKartu, radio
- Terpilih: garisKartu=outline-focus, latarKartu=bg-brand-subtle, radio diisi brand · Target sentuh = seluruh kartu · Added: 2026-12-05

### EmptyState
- Wonder: `EmptyState` · Use for: lemari/planner/riwayat kosong · Props: ikon, judul, isi, aksi, tampilAksi
- Aksi: sementara digambar sebagai tombol filled pill; ganti dengan instance Button (T03) saat tersedia · Added: 2026-12-05

### SkeletonKartuBaju
- Wonder: `SkeletonKartuBaju` · Use for: loading grid Lemari, bentuk sama KartuBaju · Colour: bg-surface-02 · Added: 2026-12-05

