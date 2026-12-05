import { iconSvg } from '../icons.js';
import { completeOnboarding } from '../state.js';

export function renderOnboarding(ctx) {
  const step = ctx.route.step ?? 0;

  if (step === 0) {
    return `
      <div class="onboarding-screen screen-enter">
        <div class="flex-between">
          <span class="text-title-large" style="color: var(--on-brand-subtle-default);">Lemari Muter</span>
          <button type="button" class="btn btn-text" data-action="onb-skip">Lewati</button>
        </div>

        <div class="onboarding-hero">
          <div class="onboarding-preview-grid">
            <div class="onboarding-mini-card">
              ${iconSvg('outline/shirt', 24)}
              <span class="text-label-large">Kemeja linen</span>
            </div>
            <div class="onboarding-mini-card">
              ${iconSvg('outline/footprints', 24)}
              <span class="text-label-large">Sneakers putih</span>
            </div>
          </div>
          <div class="chip chip--selected" style="border-radius: var(--radius-full); padding-inline: var(--space-4);">
            ${iconSvg('outline/sparkles', 16)}
            <span>12 kombinasi baru dari lemarimu</span>
          </div>
        </div>

        <div class="flex-col gap-4">
          <div class="progress-dots" role="img" aria-label="Langkah 1 dari 3">
            <span class="progress-dot progress-dot--active"></span>
            <span class="progress-dot"></span>
            <span class="progress-dot"></span>
          </div>
          <div class="flex-col gap-2 text-center">
            <h1 class="text-headline-large">Gaya baru tanpa beli baju baru</h1>
            <p class="text-body-large text-muted">Padu padankan koleksi yang sudah kamu punya jadi puluhan look segar.</p>
          </div>
        </div>

        <button type="button" class="btn btn-filled btn-full" data-action="onb-next">Lanjut</button>
      </div>
    `;
  }

  if (step === 1) {
    return `
      <div class="onboarding-screen screen-enter">
        <div class="flex-between">
          <button type="button" class="icon-btn" data-action="onb-prev" data-back aria-label="Kembali">
            ${iconSvg('outline/arrow-left', 24)}
          </button>
          <button type="button" class="btn btn-text" data-action="onb-skip">Lewati</button>
        </div>

        <div class="onboarding-hero" style="align-items: stretch; gap: var(--space-3);">
          <div class="surface-card flex-between gap-3">
            <div class="flex-row gap-3">
              <div class="icon-circle icon-circle--accent" style="border-radius: var(--radius-m);">
                <span class="text-label-large">Sen</span>
              </div>
              <div class="flex-col">
                <span class="text-title-medium">Kuliah santai</span>
                <span class="text-body-medium text-muted">Kemeja linen + Chino</span>
              </div>
            </div>
            <div class="flex-row gap-1 text-muted">
              ${iconSvg('outline/cloud-sun', 20)}
              <span class="text-label-large tabular">29°</span>
            </div>
          </div>
          <div class="surface-card flex-between gap-3">
            <div class="flex-row gap-3">
              <div class="icon-circle" style="background-color: var(--bg-neutral-subtle); border-radius: var(--radius-m);">
                <span class="text-label-large">Sel</span>
              </div>
              <div class="flex-col">
                <span class="text-title-medium">Nongkrong sore</span>
                <span class="text-body-medium text-muted">Kaos olive + Celana denim</span>
              </div>
            </div>
            ${iconSvg('outline/sun', 20)}
          </div>
        </div>

        <div class="flex-col gap-4">
          <div class="progress-dots" role="img" aria-label="Langkah 2 dari 3">
            <span class="progress-dot"></span>
            <span class="progress-dot progress-dot--active"></span>
            <span class="progress-dot"></span>
          </div>
          <div class="flex-col gap-2 text-center">
            <h1 class="text-headline-large">Rencanakan look seminggu</h1>
            <p class="text-body-large text-muted">Pasang look per hari sesuai acara dan cuaca, bebas bingung tiap pagi.</p>
          </div>
        </div>

        <button type="button" class="btn btn-filled btn-full" data-action="onb-next">Lanjut</button>
      </div>
    `;
  }

  if (step === 2) {
    return `
      <div class="onboarding-screen screen-enter">
        <div class="flex-between">
          <button type="button" class="icon-btn" data-action="onb-prev" data-back aria-label="Kembali">
            ${iconSvg('outline/arrow-left', 24)}
          </button>
          <button type="button" class="btn btn-text" data-action="onb-skip">Lewati</button>
        </div>

        <div class="onboarding-hero" style="align-items: stretch; gap: var(--space-3);">
          <div class="surface-card flex-row gap-3">
            <div class="icon-circle" style="background-color: var(--bg-brand-default); color: var(--on-brand-default);">
              ${iconSvg('outline/check', 20)}
            </div>
            <div class="flex-col">
              <span class="text-title-medium">Dijemput dari rumah</span>
              <span class="text-body-medium text-muted">Mitra Lingkar Sandang</span>
            </div>
          </div>
          <div class="surface-card flex-row gap-3">
            <div class="icon-circle icon-circle--accent">
              ${iconSvg('outline/heart', 20)}
            </div>
            <div class="flex-col">
              <span class="text-title-medium">Sampai ke penerima</span>
              <span class="text-body-medium text-muted">Dapat foto &amp; ucapan personal</span>
            </div>
          </div>
        </div>

        <div class="flex-col gap-4">
          <div class="progress-dots" role="img" aria-label="Langkah 3 dari 3">
            <span class="progress-dot"></span>
            <span class="progress-dot"></span>
            <span class="progress-dot progress-dot--active"></span>
          </div>
          <div class="flex-col gap-2 text-center">
            <h1 class="text-headline-large">Lepas baju, lacak sampai tujuan</h1>
            <p class="text-body-large text-muted">Donasi atau daur ulang ke mitra terpercaya dan lihat kabar penerimanya.</p>
          </div>
        </div>

        <button type="button" class="btn btn-filled btn-full" data-action="onb-next">Mulai isi lemari</button>
      </div>
    `;
  }

  if (step === 3) {
    return `
      <div class="onboarding-screen screen-enter">
        <div class="flex-between">
          <button type="button" class="icon-btn" data-action="onb-prev" data-back aria-label="Kembali">
            ${iconSvg('outline/arrow-left', 24)}
          </button>
          <span></span>
        </div>

        <div class="surface-card flex-col gap-4" style="min-block-size: 300px; justify-content: center; align-items: center; background-color: var(--bg-surface-02); border: 1px solid var(--outline-neutral);">
          <div class="icon-circle icon-circle--xl icon-circle--accent">
            ${iconSvg('outline/camera', 28)}
          </div>
          <div class="weather-pill" style="background-color: var(--bg-surface-01);">
            ${iconSvg('outline/scan-line', 20)}
            <span class="text-label-large">Latar terpotong otomatis</span>
          </div>
        </div>

        <div class="flex-col gap-2 text-center">
          <h1 class="text-headline-large">Izinkan kamera untuk foto baju</h1>
          <p class="text-body-large text-muted">Kamera hanya dipakai saat kamu memotret baju. Kamu juga bisa pilih foto dari galeri kapan saja.</p>
        </div>

        <div class="flex-col gap-2">
          <button type="button" class="btn btn-filled btn-full" data-action="onb-allow-camera">Izinkan kamera</button>
          <button type="button" class="btn btn-text btn-full" data-action="onb-skip-gallery">Nanti saja, pakai galeri</button>
        </div>
      </div>
    `;
  }

  // step === 4: Permission denied fallback
  return `
    <div class="onboarding-screen screen-enter">
      <div class="flex-between">
        <button type="button" class="icon-btn" data-action="onb-prev" data-back aria-label="Kembali">
          ${iconSvg('outline/arrow-left', 24)}
        </button>
        <span></span>
      </div>

      <div class="flex-col gap-4 text-center" style="background-color: var(--bg-warning-subtle); padding: var(--space-6); border-radius: var(--radius-l); align-items: center;">
        <div class="icon-circle icon-circle--lg" style="background-color: var(--bg-surface-01); color: var(--on-warning-subtle-default);">
          ${iconSvg('outline/images', 24)}
        </div>
        <h1 class="text-headline-small">Kamera belum diizinkan</h1>
        <p class="text-body-medium text-muted">Nggak masalah. Kamu tetap bisa unggah foto baju dari galeri atau aktifkan kamera nanti di pengaturan perangkat.</p>
      </div>

      <div class="flex-col gap-2">
        <button type="button" class="btn btn-filled btn-full" data-action="onb-open-tambah-galeri">Pilih dari galeri</button>
        <button type="button" class="btn btn-text btn-full" data-action="onb-skip">Lanjut ke Beranda</button>
      </div>
    </div>
  `;
}

export function handleOnboardingAction(action, _el, ctx) {
  const step = ctx.route.step ?? 0;
  if (action === 'onb-next') {
    ctx.navigate({ name: 'onboarding', step: Math.min(3, step + 1) });
    return true;
  }
  if (action === 'onb-prev') {
    ctx.navigate({ name: 'onboarding', step: Math.max(0, step - 1) });
    return true;
  }
  if (action === 'onb-skip') {
    completeOnboarding();
    ctx.navigate({ name: 'beranda' }, { clearHistory: true });
    return true;
  }
  if (action === 'onb-skip-gallery') {
    completeOnboarding();
    ctx.navigate({ name: 'tambah', mode: 'gallery' }, { resetBase: { name: 'beranda' } });
    return true;
  }
  if (action === 'onb-open-tambah-galeri') {
    completeOnboarding();
    ctx.navigate({ name: 'tambah', mode: 'gallery' }, { resetBase: { name: 'beranda' } });
    return true;
  }
  if (action === 'onb-allow-camera') {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'environment' } })
        .then((stream) => {
          for (const track of stream.getTracks()) track.stop();
          completeOnboarding();
          ctx.navigate({ name: 'tambah', mode: 'camera' }, { resetBase: { name: 'beranda' } });
        })
        .catch(() => {
          ctx.navigate({ name: 'onboarding', step: 4 });
        });
    } else {
      completeOnboarding();
      ctx.navigate({ name: 'tambah', mode: 'camera' }, { resetBase: { name: 'beranda' } });
    }
    return true;
  }
  return false;
}
