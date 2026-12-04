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
| Type scale | (T01) | draft |
| Font | (T01) | draft |
| Chrome style | Material | draft |
| Screen safe area | 16px | final |
| Grid | 4px | final |
| Touch target | ≥ 48px, hit area dianotasi di canvas bila visual < 48px | final |
| Brand seed | (T01) | draft |
| Brand tone | (T01), untuk Gen Z & mahasiswa 18–27 | draft |
| Shape | rounded: 8 / 12 / 16 / 28 / full | draft |
| Modes | light dan dark (system); canvas hanya light | draft |
| Desktop frame device / artboard | 412×915 (Android, Material); tanpa status bar, pita kosong 40px di atas bila perlu | final |
| Language and locale | Indonesian, id-ID (Rp 12.400, 1,5 kg) | draft |
| Copy register | casual, "kamu" | draft |
| Text selection | off everywhere; fields only | draft |
| Icons | Kubai Icons linear (T17), stroke width di T01 | draft |
| Stack | belum ada kode (desain saja); target nanti PWA web | draft |
| Browser target | evergreen, Baseline newly available; Limited availability keeps its fallback | draft |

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
  | Meta | body-small |
  | Buttons, chips | label-large |
  | Navigation labels | label-medium |
- A change to these lines is a decision: update the table above in the same change.

## Notes

- 2026-12-05 (T00): file Wonder dibuat, default skill dipakai; baris draft menunggu T01/T02.
