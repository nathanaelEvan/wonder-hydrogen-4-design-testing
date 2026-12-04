# Ikon — Kubai Icons linear

Satu-satunya set ikon app. 24 grid, **stroke 1.75** (cocok dengan Plus Jakarta Sans 400/700),
warna `currentColor` (warnai lewat token `icon-*` di elemen induk). Varian `outline` untuk keadaan
normal; `fill` hanya untuk tab aktif di navigation bar. Ukuran: 24 (default), 20, 16 (`size/icon-*`).

- File SVG: `design/icons/outline/*.svg`, `design/icons/fill/*.svg`
  (diekspor dengan `styles/line/export.mjs --stroke 1.75 --variant outline|fill --color currentColor`).
- Wonder: nama `outline/<nama>` → komponen `Outline<Nama>` (mis. `import { OutlineLock } from 'wonder-icons'`),
  `fill/<nama>` → `Fill<Nama>`.
- Ikon dengan mask (cloud-sun, images, shuffle, sliders, truck, wifi-off, fill/home, fill/leaf,
  fill/calendar-week) tercatat `multicolor` di Wonder; tetap mengikuti `currentColor` di goresannya.
- Ikon baru: cari dulu di `CATALOG.md` Kubai; kalau tidak ada, gambar sesuai `GUIDE.md` + `check.mjs`,
  ekspor dengan perintah yang sama, tambahkan baris di tabel ini.

| Ikon | Dipakai di |
|---|---|
| home / fill/home | Tab Beranda |
| hanger / fill/hanger | Tab Lemari |
| calendar-week / fill/calendar-week | Tab Planner |
| leaf / fill/leaf | Tab Dampak; dampak kg tekstil |
| shirt | Kategori atasan, kartu baju tanpa foto |
| footprints | Kategori sepatu (padanan "sepatu", Kubai tidak menggambar barang spesifik) |
| glasses | Kategori aksesori |
| shopping-bag | "Tanpa belanja" / hemat belanja |
| camera, image, images, scan-line | Tambah baju: kamera, galeri, panduan bingkai |
| shuffle | Acak ulang padu padan |
| lock, lock-open | Kunci item di slot padu padan |
| sparkles | Saran look otomatis |
| calendar, calendar-check | Planner, jadwal jemput, look terpasang |
| cloud-sun, sun, cloud-rain | Kartu cuaca |
| gift | Donasi |
| repeat | Daur ulang (padanan; Kubai tidak punya simbol recycle) |
| truck | Dijemput |
| package | Disortir / paket |
| map-pin | Titik drop-off, alamat |
| store | Mitra |
| heart, smile, message-circle | Pesan penerima |
| scale | Berat (kg) |
| banknote | Hemat (Rp) |
| chart-bar | Statistik dampak |
| user | Profil |
| search, filter, sliders, sort, arrow-up-down | Cari, filter, urutkan lemari |
| plus, x, check, arrow-left, chevron-right, chevron-down, more-vertical | Aksi umum, navigasi |
| grip-vertical | Pegangan pindah (selalu ada tombol alternatif) |
| bell, clock, bookmark, info, pencil, trash, rotate-cw, wifi-off | Pengingat, waktu, simpan, info, edit, hapus, coba lagi, offline |
