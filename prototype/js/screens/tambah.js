import { iconSvg } from '../icons.js';
import { CATEGORIES, COLORS, SUITABLE_FOR, SAMPLE_CAPTURE_PHOTOS } from '../data.js';
import { escapeHtml, renderTopAppBar } from '../components.js';
import { addWardrobeItem } from '../state.js';

const draft = {
  step: 'camera', // 'camera' | 'processing' | 'detail' | 'failed'
  photo: './assets/images/kemeja-chambray.jpg',
  name: 'Kemeja chambray biru',
  category: 'Atasan',
  color: 'Biru',
  suitableFor: ['Panas', 'Ruang ber-AC'],
  liveStream: null,
  sampleIndex: 0,
};

function stopStream() {
  if (draft.liveStream) {
    for (const track of draft.liveStream.getTracks()) track.stop();
    draft.liveStream = null;
  }
}

export function renderTambah(ctx) {
  if (ctx.route.mode === 'gallery' && draft.step === 'camera') {
    // Allow gallery mode to show sample/upload prompt cleanly
  }

  if (draft.step === 'camera' || draft.step === 'processing') {
    const isProcessing = draft.step === 'processing';
    return `
      <div class="camera-screen screen-enter">
        <div class="camera-stage">
          <img
            id="camera-fallback-img"
            src="./assets/images/camera-preview.jpg"
            alt="Pratinjau kamera baju"
            class="camera-media"
          />
          <video id="camera-video" class="camera-media" autoplay playsinline muted hidden></video>

          <div class="camera-top-bar">
            <button type="button" class="icon-btn icon-btn--surface" data-action="tambah-close" data-back aria-label="Tutup kamera">
              ${iconSvg('outline/x', 24)}
            </button>
            <div class="camera-title-pill">
              <h1 class="text-title-small">Foto baju</h1>
            </div>
            <button
              type="button"
              class="icon-btn icon-btn--surface"
              data-action="tambah-simulate-fail"
              aria-label="Simulasikan foto gagal deteksi"
            >
              ${iconSvg('outline/info', 20)}
            </button>
          </div>

          <div class="camera-guide-area">
            <div class="camera-guide-frame" aria-hidden="true"></div>
            <div class="camera-hint-pill">
              <span class="text-body-medium">Bentangkan baju di permukaan polos, pas di bingkai</span>
            </div>
          </div>

          <div id="camera-flash" class="camera-flash" aria-hidden="true"></div>
          ${
            isProcessing
              ? `<div class="camera-processing-overlay">
                  <div class="spin-slow">${iconSvg('outline/sparkles', 32)}</div>
                  <span class="text-title-medium">Memotong latar otomatis…</span>
                </div>`
              : ''
          }
        </div>

        <div class="camera-controls">
          <button type="button" class="flex-col" style="align-items: center; gap: var(--space-1);" data-action="tambah-open-gallery">
            <span class="icon-btn icon-btn--tonal" aria-hidden="true">${iconSvg('outline/images', 24)}</span>
            <span class="text-label-medium text-muted">Galeri</span>
          </button>
          <input id="gallery-file-input" type="file" accept="image/*" hidden />

          <button type="button" class="shutter-btn" data-action="tambah-shutter" aria-label="Ambil foto baju">
            <span class="shutter-btn-core"></span>
          </button>

          <button type="button" class="flex-col" style="align-items: center; gap: var(--space-1);" data-action="tambah-use-sample">
            <span class="icon-btn icon-btn--tonal" aria-hidden="true">${iconSvg('outline/sparkles', 24)}</span>
            <span class="text-label-medium text-muted">Contoh</span>
          </button>
        </div>
      </div>
    `;
  }

  if (draft.step === 'failed') {
    return `
      <div class="screen screen-enter">
        ${renderTopAppBar({ title: 'Hasil foto', showBack: true, backAction: 'tambah-retake' })}
        <div class="screen-scroll">
          <div style="border-radius: var(--radius-l); overflow: hidden; block-size: 360px; background-color: var(--bg-neutral-subtle);">
            <img
              src="./assets/images/gagal-deteksi.jpg"
              alt="Foto baju terlalu gelap"
              style="inline-size: 100%; block-size: 100%; object-fit: cover; opacity: 0.72;"
            />
          </div>
          <div class="banner-warning" style="padding: var(--space-4); border-radius: var(--radius-l); align-items: flex-start;">
            ${iconSvg('outline/info', 24)}
            <div class="flex-col gap-1 flex-1">
              <h2 class="text-title-medium">Bajunya belum terdeteksi</h2>
              <p class="text-body-medium" style="color: var(--on-surface-default);">Fotonya terlalu gelap dan bagian bawah baju terpotong. Foto ulang di tempat terang, seluruh baju masuk bingkai.</p>
            </div>
          </div>
        </div>
        <div class="pinned-bottom-bar pinned-bottom-bar--col">
          <button type="button" class="btn btn-filled btn-full" data-action="tambah-retake">
            ${iconSvg('outline/camera', 20)}
            <span>Foto ulang</span>
          </button>
          <button type="button" class="btn btn-text btn-full" data-action="tambah-manual">Isi detail manual</button>
        </div>
      </div>
    `;
  }

  // draft.step === 'detail'
  return `
    <div class="screen screen-enter">
      ${renderTopAppBar({ title: 'Cek detail baju', showBack: true, backAction: 'tambah-retake' })}
      <div class="screen-scroll">
        <div class="cutout-stage">
          <img src="${escapeHtml(draft.photo)}" alt="Pratinjau foto baju hasil potong latar" />
          <div class="cutout-badge">
            ${iconSvg('outline/sparkles', 16)}
            <span class="text-label-medium">Latar dihapus otomatis</span>
          </div>
        </div>

        <div class="text-field-group">
          <label for="tambah-name-input" class="text-title-small text-field-label">Nama baju</label>
          <input
            id="tambah-name-input"
            type="text"
            class="text-field-input"
            value="${escapeHtml(draft.name)}"
            placeholder="Mis. Kemeja linen krem"
          />
          <span class="text-label-small text-field-helper">Biar gampang dicari di lemari</span>
        </div>

        <div class="flex-col gap-2">
          <span class="text-title-small">Kategori</span>
          <div class="chip-row" role="group" aria-label="Pilih kategori baju">
            ${CATEGORIES.map(
              (cat) => `
                <button
                  type="button"
                  class="chip"
                  aria-pressed="${draft.category === cat ? 'true' : 'false'}"
                  data-action="tambah-set-cat"
                  data-value="${escapeHtml(cat)}"
                >${escapeHtml(cat)}</button>
              `
            ).join('')}
          </div>
        </div>

        <div class="flex-col gap-2">
          <span class="text-title-small">Warna</span>
          <div class="chip-row" role="group" aria-label="Pilih warna baju">
            ${[...COLORS, 'Lainnya']
              .map(
                (col) => `
                  <button
                    type="button"
                    class="chip"
                    aria-pressed="${draft.color === col ? 'true' : 'false'}"
                    data-action="tambah-set-color"
                    data-value="${escapeHtml(col)}"
                  >${escapeHtml(col)}</button>
                `
              )
              .join('')}
          </div>
        </div>

        <div class="flex-col gap-2">
          <span class="text-title-small">Cocok untuk</span>
          <div class="chip-row" role="group" aria-label="Cocok untuk cuaca atau suasana">
            ${SUITABLE_FOR.map(
              (suit) => `
                <button
                  type="button"
                  class="chip"
                  aria-pressed="${draft.suitableFor.includes(suit) ? 'true' : 'false'}"
                  data-action="tambah-toggle-suit"
                  data-value="${escapeHtml(suit)}"
                >${escapeHtml(suit)}</button>
              `
            ).join('')}
          </div>
        </div>
      </div>

      <div class="pinned-bottom-bar">
        <button type="button" class="btn btn-filled btn-full" data-action="tambah-save">Simpan ke lemari</button>
      </div>
    </div>
  `;
}

export function bindTambahEvents(root, ctx) {
  if (draft.step === 'camera') {
    const fileInput = root.querySelector('#gallery-file-input');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          stopStream();
          draft.photo = String(reader.result);
          draft.name = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') || 'Baju baru';
          draft.step = 'processing';
          ctx.render({ freshScreen: true });
          ctx.announce('Memotong latar otomatis…');
          setTimeout(() => {
            draft.step = 'detail';
            ctx.render({ freshScreen: true });
            ctx.announce('Latar dihapus. Cek detail baju.');
          }, 700);
        };
        reader.readAsDataURL(file);
      });
    }

    const video = root.querySelector('#camera-video');
    const fallbackImg = root.querySelector('#camera-fallback-img');
    if (video && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && !draft.liveStream) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'environment' } })
        .then((stream) => {
          draft.liveStream = stream;
          video.srcObject = stream;
          video.hidden = false;
          if (fallbackImg) fallbackImg.hidden = true;
        })
        .catch(() => {
          // Keep high-res viewfinder preview cleanly when webcam isn't available/allowed
        });
    } else if (video && draft.liveStream) {
      video.srcObject = draft.liveStream;
      video.hidden = false;
      if (fallbackImg) fallbackImg.hidden = true;
    }
  }

  const nameInput = root.querySelector('#tambah-name-input');
  if (nameInput) {
    nameInput.addEventListener('input', (e) => {
      draft.name = e.target.value;
    });
  }
}

// One chip of a single-choice group is pressed; the others are released in place.
function selectOneChip(chip) {
  const group = chip.closest('[role="group"]');
  if (!group) return;
  for (const other of group.querySelectorAll('.chip')) {
    other.setAttribute('aria-pressed', String(other === chip));
  }
}

export function resetTambahDraft() {
  stopStream();
  draft.step = 'camera';
}

export function handleTambahAction(action, el, ctx) {
  if (action === 'tambah-close') {
    stopStream();
    draft.step = 'camera';
    ctx.goBack();
    return true;
  }
  if (action === 'tambah-shutter') {
    const video = document.querySelector('#camera-video');
    const flash = document.querySelector('#camera-flash');
    if (flash) flash.classList.add('flash-animate');

    if (video && !video.hidden && video.videoWidth > 0) {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 600;
      const g = canvas.getContext('2d');
      g.drawImage(video, 0, 0, canvas.width, canvas.height);
      draft.photo = canvas.toDataURL('image/jpeg', 0.85);
      draft.name = 'Baju hasil foto';
    } else {
      const sample = SAMPLE_CAPTURE_PHOTOS[draft.sampleIndex % SAMPLE_CAPTURE_PHOTOS.length];
      draft.photo = sample.photo;
      draft.name = sample.label;
      draft.category = sample.category;
      draft.color = sample.color;
      draft.suitableFor = [...sample.suitableFor];
      draft.sampleIndex += 1;
    }

    stopStream();
    draft.step = 'processing';
    ctx.render({ freshScreen: true });
    ctx.announce('Memotong latar otomatis…');
    setTimeout(() => {
      draft.step = 'detail';
      ctx.render({ freshScreen: true });
      ctx.announce('Latar dihapus. Cek detail baju.');
    }, 750);
    return true;
  }
  if (action === 'tambah-use-sample') {
    const sample = SAMPLE_CAPTURE_PHOTOS[draft.sampleIndex % SAMPLE_CAPTURE_PHOTOS.length];
    draft.sampleIndex += 1;
    draft.photo = sample.photo;
    draft.name = sample.label;
    draft.category = sample.category;
    draft.color = sample.color;
    draft.suitableFor = [...sample.suitableFor];
    stopStream();
    draft.step = 'detail';
    ctx.render({ freshScreen: true });
    return true;
  }
  if (action === 'tambah-open-gallery') {
    document.getElementById('gallery-file-input')?.click();
    return true;
  }
  if (action === 'tambah-simulate-fail') {
    stopStream();
    draft.step = 'failed';
    ctx.render({ freshScreen: true });
    return true;
  }
  if (action === 'tambah-retake') {
    draft.step = 'camera';
    ctx.render({ freshScreen: true });
    return true;
  }
  if (action === 'tambah-manual') {
    draft.photo = './assets/images/kemeja-linen.jpg';
    draft.name = '';
    draft.step = 'detail';
    ctx.render({ freshScreen: true });
    return true;
  }
  if (action === 'tambah-set-cat') {
    draft.category = el.dataset.value;
    selectOneChip(el);
    return true;
  }
  if (action === 'tambah-set-color') {
    draft.color = el.dataset.value;
    selectOneChip(el);
    return true;
  }
  if (action === 'tambah-toggle-suit') {
    const val = el.dataset.value;
    if (draft.suitableFor.includes(val)) {
      draft.suitableFor = draft.suitableFor.filter((x) => x !== val);
    } else {
      draft.suitableFor = [...draft.suitableFor, val];
    }
    el.setAttribute('aria-pressed', String(draft.suitableFor.includes(val)));
    return true;
  }
  if (action === 'tambah-save') {
    const saved = addWardrobeItem({
      name: draft.name || 'Baju baru',
      category: draft.category,
      color: draft.color,
      suitableFor: draft.suitableFor,
      photo: draft.photo,
    });
    draft.step = 'camera';
    // The flow is finished: replace it, so back from Lemari never lands in the form again.
    ctx.navigate({ name: 'lemari' }, { replace: true });
    ctx.showSnackbar(`${saved.name} masuk ke lemari`, 'Lihat', () => {
      ctx.navigate({ name: 'detail', itemId: saved.id });
    });
    return true;
  }
  return false;
}
