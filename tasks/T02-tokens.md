status: done
owner: claude
depends: T01
claimed_at: 2026-12-04T19:43:17Z
only: claude

# T02 Design tokens

- Isi palet di `design/tokens.css` (4 tier, nama semantik skill). Jalankan `check-tokens.mjs` skill sampai lulus.
- Buat token yang sama di Wonder (`create_design_tokens`) dengan nama semantik yang sama: warna, tipe (skala M3), spacing, radius.
- Contoh pemakaian token di `00 Foundation` (swatch, skala tipe, spacing).

## Hasil
- `design/tokens.css`: primitif hangat + brand hijau daun + lime, skala tipe Lemari Pop; `check-tokens.mjs` 124 pass, 0 fail.
- Wonder: 124 token (primitif → alias semantik, spasi, radius, ukuran ikon, target, font, weight, ukuran tipe & line-height).
- `00 Foundation`: artboard **Token Foundation Sheet** (swatch, skala tipe, spasi, radius).
- Draft: token aksen lime baru; skala tipe di Wonder pakai pasangan size/lh (lihat Notes di DESIGN.md).
