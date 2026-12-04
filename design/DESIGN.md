# Design decisions — Lemari Muter

Every run of mobile-app-design-fundamental reads this file.
- **final**: settled. Do not ask about it again; change it only when the user explicitly asks.
- **draft**: the default is in use (user asleep during the overnight run). It may be asked about once more.
- **OPEN**: not decided yet. Ask before building on it.

Wonder file: **Lemari Muter** · fileId `01a24292-a5a4-7cd3-9197-86b106c784e7`
- Page `00 Foundation`: pageId `01a24292-a5a8-7a7c-ba4d-831df42d1243`
- Page `01 Components`: pageId `0a2247a2-bd83-5204-9b5b-99b7b8875a45`
- URL: https://app.wonder.so/nathanaelevan/files/01a24292-a5a4-7cd3-9197-86b106c784e7

Repo ini hanya desain (tidak ada kode app). Canvas = tempat desain; repo = sumber kebenaran keputusan.

| Decision | Value | Status |
|---|---|---|
| Type scale | Skala sendiri "Lemari Pop" (lihat tabel Type scale di bawah) | final |
| Font | Plus Jakarta Sans (Google Fonts), weight 400 dan 700 saja | final |
| Chrome style | Material | draft |
| Screen safe area | 16px | final |
| Grid | 4px | final |
| Touch target | ≥ 48px, hit area dianotasi di canvas bila visual < 48px | final |
| Brand seed | hijau daun `#1E6B45`; aksen lime `#C8F169` (hanya isi terpilih/sorotan, tidak pernah teks) | draft |
| Brand tone | playful (dalam batas skill), untuk Gen Z & mahasiswa 18–27 | draft |
| Shape | rounded: 8 (chip) / 12 (field) / 16 (kartu, FAB) / 28 (sheet) / full (tombol, avatar) | draft |
| Modes | light dan dark (system); canvas hanya light | draft |
| Desktop frame device / artboard | 412×915 (Android, Material); tanpa status bar, pita kosong 40px di atas bila perlu | final |
| Language and locale | Indonesian, id-ID (Rp 12.400, 1,5 kg) | draft |
| Copy register | casual, "kamu" | draft |
| Text selection | off everywhere; fields only | draft |
| Icons | Kubai Icons linear, 24 grid, stroke 1.75; `outline` normal, `fill` untuk tab aktif (lihat ICONS.md) | draft |
| Stack | belum ada kode (desain saja); target nanti PWA web | draft |
| Browser target | evergreen, Baseline newly available; Limited availability keeps its fallback | draft |

## Type scale (final, T01)

Satu skala, Plus Jakarta Sans, 2 weight (400 Regular, 700 Bold). Semua line-height kelipatan 4px;
body ≥ 14px. Maks. 4 gaya konten + 1 hero per layar.

| Style | Size / line-height | Weight | Tracking | Pakai untuk |
|---|---|---|---|---|
| display | 40 / 48 | 700 | -0.02em | hero angka dampak, judul onboarding (maks. 1 per layar) |
| headline-large | 32 / 40 | 700 | -0.01em | judul layar besar (app bar besar) |
| headline-medium | 28 / 36 | 700 | -0.01em | judul layar |
| headline-small | 24 / 32 | 700 | 0 | judul seksi besar, judul sheet |
| title-large | 20 / 28 | 700 | 0 | judul app bar kecil |
| title-medium | 16 / 24 | 700 | 0 | judul kartu, judul seksi |
| title-small | 14 / 20 | 700 | 0 | judul kecil di kartu padat |
| body-large | 16 / 24 | 400 | 0 | isi utama, judul baris |
| body-medium | 14 / 20 | 400 | 0 | teks sekunder |
| label-large | 14 / 20 | 700 | 0.01em | tombol, chip |
| label-medium | 12 / 16 | 700 | 0.02em | label navigasi, badge |
| label-small | 12 / 16 | 400 | 0.02em | meta (waktu, hitungan) — bukan teks isi |

Arah visual (draft, T01): **A · Lemari Pop** dipilih dari tiga moodboard di `00 Foundation`
(A Lemari Pop, B Editorial Tenang, C Thrift Grafis). A paling pas untuk Gen Z yang mau tampil beda
tapi tetap sadar lingkungan: hijau daun memberi rasa "hijau" tanpa jadi kaku, lime memberi energi
playful, dan Plus Jakarta Sans (dirancang di Indonesia) kuat untuk angka dan teks Indonesia. B terlalu
tenang/mewah untuk mahasiswa; C terlalu ramai untuk layar padat seperti lemari dan planner.
Ciri khas: chip & sorotan lime, sudut bulat 16, tombol penuh (pill) untuk aksi utama.

## Tokens

- File: `design/tokens.css` (4 tier). Token Wonder memakai nama semantik yang sama (T02).
- Type role map:

  | Element | Style |
  |---|---|
  | App bar title | title-large |
  | Screen title | headline-medium |
  | Card title | title-medium |
  | Row title, body | body-large |
  | Secondary text | body-medium |
  | Meta | label-small |
  | Buttons, chips | label-large |
  | Navigation labels | label-medium |
- A change to these lines is a decision: update the table above in the same change.

## Notes

- 2026-12-05 (T00): file Wonder dibuat, default skill dipakai; baris draft menunggu T01/T02.
- 2026-12-05 (T01): arah A Lemari Pop, Plus Jakarta Sans, skala tipe sendiri (final), stroke ikon 1.75 (draft).
- 2026-12-05 (T02): palet diisi (`design/tokens.css`, check-tokens lulus 124/124). Token Wonder = nama
  semantik yang sama, ditulis `group/name` → cssVar `--group-name` (mis. `bg/surface-01` → `var(--bg-surface-01)`).
  Primitif `p/*` dan `brand/*` hanya untuk alias, tidak dipakai di layar. Tipe di Wonder:
  `type/<style>-size` + `type/<style>-lh`, `weight/regular|bold`, `font/body`. Canvas mode terang saja.
  Cara menulis teks di canvas: `text-[length:var(--type-body-large-size)] leading-[var(--type-body-large-lh)] font-[number:var(--weight-regular)]`.
  Token baru (draft): `bg-accent-default|subtle`, `on-accent-default`, `on-accent-subtle-default` (lime).
