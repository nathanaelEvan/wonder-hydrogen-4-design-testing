# Ringkasan run semalam (claude)

_Draft, diperbarui sepanjang run. PC dijadwalkan force shutdown 05:00 WIB; isi terakhir di sini
adalah kondisi terakhir yang sempat di-push._

## Yang jadi
- **T00 Setup**: file Wonder "Lemari Muter" + halaman `00 Foundation`, `01 Components`.
  Id ada di `design/DESIGN.md`.
- **T01 Arah visual**: arah A "Lemari Pop" dipilih (dari A/B/C). Plus Jakarta Sans 400/700,
  hijau daun `#1E6B45` + aksen lime `#C8F169`, netral hangat, radius 8/12/16/28/full, tombol pill.
  Referensi Mobbin di `design/REFERENCES.md`.
- **T02 Tokens**: `design/tokens.css` (4 tier) + design tokens di Wonder; skala tipe 12 gaya;
  cek kontras `check-tokens.mjs` 124 pass / 0 fail.
- **T17 Ikon**: 55 ikon Kubai linear (stroke 1.75) + 4 varian fill untuk nav aktif;
  daftar di `design/ICONS.md`, SVG di `design/icons/`.
- **T04 Komponen app**: 11 main component di `01 Components` (lihat bagian "Custom" di
  `design/COMPONENTS.md`).

## Keputusan draft (perlu dicek user)
- Nama app tetap "Lemari Muter" (nama kerja PRD).
- Artboard 412×915 tanpa status bar; safe area 16, grid 4, target 48.
- Ikon pengganti: daur ulang → `repeat`, sepatu → `footprints` (Kubai belum punya ikon persis).
- State komponen dimodelkan lewat properti visibility/icon/style, bukan varian struktur
  (batasan Wonder).
- Tombol di EmptyState masih digambar manual; ganti ke instance Button T03 setelah T03 selesai.

## Yang macet / belum
- T03 (komponen dasar) dikerjakan Gemini; layar T05–T14 menunggu T03.
- Status task terakhir: lihat header tiap file di `tasks/`.
