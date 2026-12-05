# Lemari Muter: desain & prototype

Sampel lomba UI/UX (SDG 12). Desain dibuat di Wonder oleh agent, dan prototype web siap pakai di-deploy di Cloudflare Workers.

- **Prototype live:** https://lemari-muter.nathanaelyehudaevan.workers.dev
- `prototype/`: prototype web interaktif (HTML/CSS/ES Modules + `device-shell` + animasi Kubai Icons)
- `docs/PRD.md`: ide & halaman inti
- `AGENTS.md`: aturan agent & protokol task
- `tasks/`: daftar task
- `design/`: keputusan desain, inventaris komponen, referensi

## Cek & rilis

- **Cek desain lokal:** `bash scripts/check-design.sh` (cepat) atau `bash scripts/check-design.sh --full`
  (semua viewport, teks 200%, mode gelap, frame desktop). Butuh Node 22+ dan Chrome. Checker-nya
  `scripts/check.mjs` dari skill [mobile-app-design-fundamental](https://github.com/nathanaelEvan/mobile-app-design-fundamental).
- **Uji perilaku:** `node scripts/behavior.mjs` (Chrome headless): skeleton saat load, FAB tidak loncat, timing pill/ikon
  nav, tap tab aktif tanpa refresh, pull-to-refresh, pager kalender, sudut sheet di frame desktop.
- **Deep link layar** (untuk demo dan checker): `?screen=beranda|lemari|tambah|detail|padu|planner|lepas|lacak|dampak|onboarding`,
  plus `&item=<id>`, `&look=<id>`, `&step=<n>`, `&empty` (lemari kosong), `&loading` (tahan skeleton).
- **CI/CD** (`.github/workflows/ci.yml`): setiap push dan PR menjalankan cek sintaks, manifest, dan checker desain
  matriks penuh. **Rilis hanya dari branch `release`**: `git push origin main:release` (fast-forward ke commit `main`
  yang sudah lolos cek) → CI cek ulang lalu deploy ke Cloudflare Workers (`wrangler.jsonc`, worker `lemari-muter`).
  Push ke `main` saja tidak men-deploy.
  Perlu secret repo `CLOUDFLARE_API_TOKEN` (template "Edit Cloudflare Workers") dan `CLOUDFLARE_ACCOUNT_ID`;
  tanpa itu cek tetap jalan dan deploy dilewati.
- **Rollback:** `npx wrangler rollback` (versi sebelumnya), atau `npx wrangler deployments list` lalu
  `npx wrangler rollback <version-id>`.
