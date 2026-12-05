# Component inventory

Check here before using or making any component: this inventory → the UI library → only then a new
component, registered here in the same change. One style of each thing.

Format per entry: File · Use for · Not for · Variants · Sizes · States · Colour tokens · Added (date, reason)

## Actions

### Button
- Wonder: `Button` · Use for: aksi utama (filled) dan sekunder (tonal, outlined, text) × brand/neutral/danger
- Props: label, icon, hasIcon (visibility) · Variants (emphasis): Filled, Tonal, Outlined, Text, NeutralTonal, DangerFilled, DangerOutlined, DangerText
- Sizes: min-h 48 (`--target`), radius full (`--radius-full`), padding 12×24 (text: 12×16)
- Colour: bg-brand-default / bg-brand-subtle / bg-neutral-subtle / bg-error-default, on-brand-default / on-brand-subtle-default / on-surface-default / on-error-default / on-surface-error
- Added: 2026-12-05 (T03), reason: komponen tombol dasar standar Material dengan token Lemari Pop

### IconButton
- Wonder: `IconButton` · Use for: tombol ikon ringkas di app bar, kartu, atau kontrol
- Props: icon · Sizes: 48×48 (`--target`), radius full
- Colour: bg-neutral-subtle, icon-surface-default · Added: 2026-12-05 (T03), reason: target sentuh 48×48 konsisten untuk ikon aksi

### SegmentedButton
- Wonder: `SegmentedButton` · Use for: pemilih 2 opsi setara (mis. Donasi / Daur ulang)
- Sizes: h 48 (`--target`), radius full, padding 4 (`--space-1`)
- Colour: bg-neutral-subtle, outline-neutral, bg-accent-default + on-accent-default (aktif) · Added: 2026-12-05 (T03), reason: kontrol segmen Material

## Inputs

### Chip
- Wonder: `Chip` · Use for: filter kategori/warna dan input tag
- Props: label, icon, hasIcon (visibility) · Variants (state2): Unselected, Selected
- Sizes: visual h 32 (area sentuh 48 dianotasi), radius 8 (`--radius-s`)
- Colour: bg-neutral-subtle + outline-control (unselected), bg-accent-default + on-accent-default (selected) · Added: 2026-12-05 (T03), reason: chip filter/input dengan sorotan lime saat aktif

### TextField
- Wonder: `TextField` · Use for: input teks satu baris dengan label dan teks bantu/error
- Props: label, value, helper · Sizes: min-h 56, radius 12 (`--radius-m`)
- Colour: bg-surface-01, outline-control, on-surface-default / -muted / -subtle · Added: 2026-12-05 (T03), reason: field form standar

### SearchField
- Wonder: `SearchField` · Use for: pencarian item lemari
- Props: placeholder · Sizes: min-h 48 (`--target`), radius full
- Colour: bg-surface-02, on-surface-subtle, icon-surface-muted · Added: 2026-12-05 (T03), reason: bilah cari lemari

### Switch
- Wonder: `Switch` · Use for: sakelar on/off di pengaturan atau filter
- Sizes: track 52×32 dalam area sentuh 48 tinggi, thumb 24, radius full
- Colour: bg-brand-default, on-brand-default · Added: 2026-12-05 (T03), reason: kontrol toggle standar

### Checkbox
- Wonder: `Checkbox` · Use for: pilih banyak item (mis. lepas baju)
- Sizes: box 20×20 dalam area sentuh 48×48, radius 8 (`--radius-s`)
- Colour: bg-brand-default, on-brand-default · Added: 2026-12-05 (T03), reason: kontrol multi-pilih standar
- Variants: `tercentang` default (centang) | `tidak` (kotak garis outline-control di bg-surface-01) · Added: 2026-12-05 (T16, claude), reason: layar pilih baju butuh state belum dipilih

## Containers

### BottomSheet
- Wonder: `BottomSheet` · Use for: pilih item per slot, filter lanjutan, konfirmasi cepat
- Props: title, bodyText · Sizes: lebar 412, min-h 240, radius-t 28 (`--radius-sheet`)
- Ada tombol tutup 48×48 di header sebagai alternatif gesture geser · Colour: bg-surface-01, outline-neutral · Added: 2026-12-05 (T03), reason: sheet modal standar Material

## Lists

### ListRow
- Wonder: `ListRow` · Use for: baris daftar 1–2 baris dengan ikon depan dan chevron kanan
- Props: title, subtitle, icon · Sizes: min-h 72, radius 16 (`--radius-l`)
- Colour: bg-surface-01, bg-brand-subtle, icon-action-on-surface, on-surface-default / -muted · Added: 2026-12-05 (T03), reason: baris daftar umum

## Navigation

### TopAppBar
- Wonder: `TopAppBar` · Use for: bilah atas layar dorong (kembali + judul + aksi opsional)
- Props: title, showBack, showTrailing, trailingIcon · Sizes: 412×64 (`--space-16`), tombol 48×48
- Colour: bg-canvas, on-surface-default, icon-surface-default · Added: 2026-12-05 (T03), reason: app bar konsisten di semua layar

### NavigationBar
- Wonder: `NavigationBar` · Use for: navigasi 4 tab utama (Beranda, Lemari, Planner, Dampak)
- Sizes: 412×80 (`--space-20`), target tab ≥ 48, pil aktif 64×32
- Colour: bg-surface-01, outline-surface-01, bg-accent-default + on-accent-default (ikon fill aktif) · Added: 2026-12-05 (T03), reason: bilah navigasi utama 4 tab
- Variants: `aktif` default (Beranda) | `lemari` | `planner` | `dampak` · Added: 2026-12-05 (T16, claude), reason: tiap tab harus menyorot tab-nya sendiri; ikon tab non-Beranda tetap outline (varian hanya gaya)

## Feedback

### Snackbar
- Wonder: `Snackbar` · Use for: umpan balik singkat + aksi "Urungkan"
- Props: message, actionLabel, hasAction · Sizes: 380×48, radius 12 (`--radius-m`)
- Colour: on-surface-default (latar gelap), bg-surface-01 (teks), bg-accent-default (aksi) · Added: 2026-12-05 (T03), reason: umpan balik non-blokir dengan undo

### Dialog
- Wonder: `Dialog` · Use for: konfirmasi destruktif (judul menyebut objek + tombol danger filled + Batal text)
- Props: title, body, cancelLabel, confirmLabel · Sizes: 328 lebar, padding 24, radius 16 (`--radius-l`)
- Colour: bg-surface-01, on-surface-default / -muted, bg-error-default + on-error-default · Added: 2026-12-05 (T03), reason: dialog konfirmasi standar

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

### TombolShutter
- Wonder: `01 Components` (main `fan`, x=1400 y=0)
- Use for: ambil foto di layar kamera Tambah baju (T08)
- Sizes: 72x72 (target), inti 56; tanpa properti
- Colour tokens: --bg-brand-default (cincin + inti), --bg-surface-01 (celah)
- Added: 2026-12-05 (claude, T08), reason: Button pil tidak cocok untuk shutter kamera bulat 72px.

### PopSticker (prototype)
- Use for: label stiker di Beranda/Planner ("Look hari ini", cuaca, "Hari ini", "5/7 siap"); varian lime / plain / brand, `--sm`
- Colour tokens: --bg-accent-default + --on-accent-default, --bg-surface-01, --bg-brand-default
- Added: 2026-12-06 (claude), reason: stiker Lemari dipakai ulang di layar lain, jadi dibuat kelas bersama (`styles/pop.css`).

### PlannerCard (prototype)
- Use for: satu hari di Planner: header (tanggal, look, acara, cuaca) + ⋮, lalu 4 foto item utuh atau slot kosong
- Colour tokens: --bg-surface-01 / --bg-brand-subtle (hari ini), --bg-accent-default (tanggal hari ini)
- Added: 2026-12-06 (claude), reason: baris planner lama terlalu padat; foto item harus terlihat utuh. Mengganti `planner-day-card`.
