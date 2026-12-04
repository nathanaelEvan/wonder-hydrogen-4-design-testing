# AGENTS.md

Repo ini untuk **mendesain** app di `docs/PRD.md` di **Wonder** (canvas), plus dokumen
pendukungnya. **Jangan menulis kode app.** Dua agent (Claude dan Gemini) bisa jalan bersamaan:
ikuti protokol task di bawah supaya tidak bentrok.

User sedang tidak ada (jalan semalaman). Jangan berhenti untuk bertanya: ambil default yang
masuk akal, catat sebagai **draft** di `design/DESIGN.md`, lalu lanjut.

## 1. Bacaan wajib sebelum kerja
1. `docs/PRD.md`: apa yang dibuat.
2. Skill **mobile-app-design-fundamental**
   (https://github.com/nathanaelEvan/mobile-app-design-fundamental).
   - Claude Code: pakai skill-nya (`/mobile-app-design-fundamental`).
   - Agent lain (Gemini): baca `C:/Users/Nathanael Evan/.claude/skills/mobile-app-design-fundamental/SKILL.md`
     dan ikuti router-nya (file lain relatif ke folder itu). Kalau folder itu tidak ada, clone repo di
     atas ke `.skills/mafd` (sudah di-gitignore) dan baca `skills/mobile-app-design-fundamental/SKILL.md`.
   - Wajib juga baca `references/canvas.md` dari skill itu: aturan artboard di Wonder.
3. `design/DESIGN.md`, `design/COMPONENTS.md`, `design/REFERENCES.md` (kalau sudah ada).
4. File task yang kamu ambil di `tasks/`.

## 2. Aturan konsistensi desain (tidak bisa ditawar)
- **Satu file Wonder** untuk semua kerja; id-nya ada di `design/DESIGN.md` (baris "Wonder file").
  Jangan membuat file Wonder baru kecuali di T00.
- **Komponen dulu.** Layar tidak boleh dikerjakan sebelum T02–T04 selesai (lihat `depends`).
- Layar **hanya** memakai: design tokens Wonder + **instance** dari main component di halaman
  `01 Components`. Tidak ada warna hex lepas, ukuran font di luar skala, atau komponen "sekali pakai".
- Butuh komponen yang belum ada? Cek `design/COMPONENTS.md` dulu. Kalau memang belum ada, buat
  sebagai main component di halaman `01 Components`, tambahkan satu baris di `COMPONENTS.md`
  (dengan alasan satu kalimat) dalam commit terpisah. **Jangan mengubah main component milik task
  lain** untuk kebutuhan layarmu; buat varian baru.
- Aturan skill berlaku: ukuran device/artboard, grid 4px, safe area, target sentuh, margin dan
  padding mengikuti skill; maksimal 4 gaya teks + 1 hero per layar, satu aksi utama per layar,
  konten nyata dalam bahasa Indonesia (sapaan "kamu"), mode terang di canvas.
- **Font dan text styles** ditentukan di T01 (bebas, bukan wajib Material 3) dan tercatat di
  `DESIGN.md`. Setelah itu hanya text style itu yang dipakai.
- **Ikon hanya Kubai Icons gaya linear** (lihat `tasks/T17-ikon.md`), satu lebar garis. Ikon yang
  belum ada di `design/ICONS.md` ditambahkan dengan cara yang sama, bukan dari set lain.
- **Referensi dulu (Mobbin)** untuk tiap layar baru: cari 3–6 referensi, catat 3–5 baris di
  `design/REFERENCES.md` (bagian task-mu), buat 2–3 varian kasar, pilih satu, lalu rapikan.
  Variant yang tidak dipilih: screenshot ke `design/variants/`, baru hapus dari canvas.
- Setiap layar: artboard untuk state utama + state yang diminta task (kosong, loading, error,
  konten panjang). State kecil boleh berupa catatan di canvas.
- Nama mitra/penerima **fiktif**. Jangan pakai logo atau nama brand nyata.

## 3. Wonder
- Panggilan pertama tiap sesi: `get_design_context`; muat skill Wonder dengan `get_skills`
  sebelum mendesain.
- **Satu halaman Wonder per task** (nama = id task + judul, mis. `T07 Lemari`). Kerja hanya di
  halaman task-mu; kirim `pageId` di setiap panggilan. Halaman `00 Foundation` dan
  `01 Components` hanya diubah oleh task foundation (T00–T04) atau sesuai aturan komponen di atas.
- Batas Wonder: 16 panggilan paralel per akun untuk **semua** agent. Maksimal **6 panggilan
  paralel per agent**.
- Setelah layar selesai: `take_screenshot`, cek terhadap gate `canvas.md`, lalu `finish_artboard`.
- Jangan pernah menghapus atau memindahkan artboard di halaman milik task lain.

## 4. Protokol task (anti-bentrok)
Setiap agent jalan di **clone repo sendiri** (bukan folder yang sama) dan berkoordinasi lewat
`origin/main`. Identitasmu: `claude` atau `gemini`.

Tiap file `tasks/Txx-*.md` diawali header:
```
status: todo | claimed | done | blocked
owner: -
depends: T02, T03
claimed_at: -
only: claude        # opsional: task ini hanya untuk agent itu
```

**Ambil task:**
1. `git pull --rebase origin main`.
2. Pilih task `todo` dengan id terkecil yang semua `depends`-nya `done`, dan (kalau ada baris
   `only:`) memang untukmu. **T00–T02 hanya untuk `claude`**: Claude yang menentukan arah awal;
   Gemini menunggu.
3. Ubah header: `status: claimed`, `owner: <kamu>`, `claimed_at: <waktu ISO>`. Commit **hanya file
   itu**: `claim: Txx (<kamu>)`, lalu `git push origin main`.
4. Push ditolak? `git pull --rebase`. Kalau task itu ternyata sudah diklaim agent lain, batalkan
   perubahanmu dan kembali ke langkah 2. Task baru milikmu kalau push klaimmu **berhasil**.

**Selesai task:** update `REFERENCES.md`/`COMPONENTS.md` bila perlu, isi bagian "Hasil" di file
task (nama halaman Wonder, artboard yang dibuat, keputusan draft), set `status: done`, commit
`done: Txx (<kamu>)`, pull --rebase, push. Lalu ambil task berikutnya.

**Tidak ada task yang bisa diambil** (semua menunggu dependency atau `only` agent lain): jangan
berhenti. Tunggu 5 menit (`sleep 300` di shell), pull, cek lagi; ulangi. Berhenti hanya kalau semua
task `done`.

**Macet:** `status: blocked` + alasan di file task, push, lanjut task lain. Klaim yang
`claimed_at`-nya lebih dari 3 jam tanpa commit dari owner boleh diambil alih; tulis catatannya di
file task.

**Git:** commit kecil dan sering, selalu `pull --rebase` sebelum push. Jangan force push, jangan
rewrite history, jangan commit file di luar task-mu kecuali `REFERENCES.md`/`COMPONENTS.md`
(bagianmu saja).
