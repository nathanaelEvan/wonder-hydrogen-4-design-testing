status: done
owner: claude
depends: T01
claimed_at: 2026-12-04T19:45:28Z

# T17 Set ikon (Kubai Icons)

Semua ikon app memakai **Kubai Icons gaya linear** (24 grid). Lokasi lokal:
`C:/Users/Nathanael Evan/.claude/skills/kubai-icons` (Claude: skill `kubai-icons`; agent lain: baca
`SKILL.md` lalu `styles/line/SKILL.md` + `GUIDE.md` di folder itu). Jangan memakai set ikon lain.

- Pakai ikon yang sudah ada di `icons-line/` (1438 ikon). Contoh yang tersedia: home, shirt, hanger,
  calendar, camera, shuffle, lock, gift, truck, package, leaf, heart, cloud-sun, map-pin, sparkles,
  chart-bar, user, search, filter, plus, x, check, arrow-left, message-circle, footprints.
- Yang belum ada (mis. daur ulang, sepatu): cari padanan di `CATALOG.md`; kalau tidak ada, gambar baru
  sesuai `GUIDE.md` dan jalankan `check.mjs`-nya.
- Satu lebar garis untuk seluruh app (sesuai bobot teks di DESIGN.md), varian `outline` untuk keadaan
  normal dan `fill` untuk tab aktif.
- Ekspor SVG statis (`styles/line/export.mjs`, warna `currentColor`) ke `design/icons/`, lalu masukkan
  ke Wonder dengan `create_icons`. Daftar nama ikon + dipakai di mana: tulis di `design/ICONS.md`.

## Hasil
- 55 ikon outline + 4 fill (tab aktif) diekspor stroke 1.75, `currentColor`, ke `design/icons/`; semuanya diunggah ke Wonder (`outline/*`, `fill/*` → `Outline*`, `Fill*`).
- `design/ICONS.md`: daftar ikon + dipakai di mana.
- Padanan draft: daur ulang = `repeat`, sepatu = `footprints` (tidak ada gambar baru; Kubai tidak menggambar barang spesifik).
