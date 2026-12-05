import { iconSvg } from '../icons.js';
import { CATEGORIES, COLORS } from '../data.js';
import { escapeHtml, renderEmptyState } from '../components.js';
import { getState } from '../state.js';

const uiState = {
  search: '',
  category: 'Semua',
  color: 'Semua',
  sort: 'jarang', // 'jarang' | 'sering' | 'terbaru'
  motion: '', // one-shot: 'cat' | 'color' | 'sort' | 'reset', animates the next render's selection
};

const SORT_LABELS = {
  jarang: 'Jarang dipakai',
  sering: 'Sering dipakai',
  terbaru: 'Terbaru',
};

function getFilteredItems() {
  const { items } = getState();
  const q = uiState.search.trim().toLowerCase();

  let filtered = items.filter((item) => {
    if (uiState.category !== 'Semua' && item.category !== uiState.category) return false;
    if (uiState.color !== 'Semua' && item.color !== uiState.color) return false;
    if (q) {
      const hay = `${item.name} ${item.color} ${item.material || ''} ${item.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  filtered = [...filtered];
  if (uiState.sort === 'jarang') {
    filtered.sort((a, b) => b.monthsUnused - a.monthsUnused || a.wearCount - b.wearCount);
  } else if (uiState.sort === 'sering') {
    filtered.sort((a, b) => b.wearCount - a.wearCount);
  }
  return filtered;
}

function onSheetClick(body, handler) {
  // Listeners live on the shared sheet body: drop this one when the sheet closes.
  const ac = new AbortController();
  body.closest('dialog')?.addEventListener('close', () => ac.abort(), { once: true });
  body.addEventListener('click', handler, { signal: ac.signal });
}

// Months unused before an item counts as "kangen dipakai" (the rediscover strip and its sticker).
const LAMA_BULAN = 5;
// Worn this often: an "andalan" (go-to) item gets its own sticker.
const ANDALAN_KALI = 10;

function filtersAreDefault() {
  return !uiState.search.trim() && uiState.category === 'Semua' && uiState.color === 'Semua';
}

// One-shot motion flag: set by an action, read by the next render only, so typing in the search
// field (which also re-renders) never replays the selection motion.
function takeMotion() {
  const m = uiState.motion;
  uiState.motion = '';
  return m || '';
}

function renderRakKategori(items, motion) {
  const thumbFor = (cat) => items.find((it) => it.category === cat && it.photo);
  const cats = ['Semua', ...CATEGORIES].map((cat) => {
    const active = uiState.category === cat;
    const thumb = cat === 'Semua' ? null : thumbFor(cat);
    const count = cat === 'Semua' ? items.length : items.filter((it) => it.category === cat).length;
    const media = thumb
      ? `<img src="${escapeHtml(thumb.photo)}" alt="" loading="lazy" />`
      : iconSvg(cat === 'Semua' ? 'outline/hanger' : 'outline/shirt', 24);
    return `
      <button
        type="button"
        class="lemari-rak-item${active && motion === 'cat' ? ' is-new' : ''}"
        aria-pressed="${active ? 'true' : 'false'}"
        aria-label="${escapeHtml(cat)}, ${count} baju"
        data-action="lemari-cat"
        data-category="${escapeHtml(cat)}"
      >
        <span class="lemari-rak-media${cat === 'Semua' ? ' lemari-rak-media--semua' : ''}">${media}</span>
        <span class="text-label-medium lemari-rak-label">${escapeHtml(cat)}</span>
      </button>
    `;
  });

  const colorActive = uiState.color !== 'Semua';
  cats.push(`
    <button
      type="button"
      class="lemari-rak-item${colorActive && motion === 'color' ? ' is-new' : ''}"
      aria-pressed="${colorActive ? 'true' : 'false'}"
      aria-label="${colorActive ? `Filter warna: ${escapeHtml(uiState.color)}` : 'Filter warna'}"
      data-action="lemari-open-color"
    >
      <span class="lemari-rak-media lemari-rak-media--warna">${iconSvg('outline/sliders', 24)}</span>
      <span class="text-label-medium lemari-rak-label">${escapeHtml(colorActive ? uiState.color : 'Warna')}</span>
    </button>
  `);

  return `<div class="lemari-rak" role="group" aria-label="Filter kategori dan warna">${cats.join('')}</div>`;
}

function renderKangenStrip(items) {
  const lama = items
    .filter((it) => it.monthsUnused >= LAMA_BULAN)
    .sort((a, b) => b.monthsUnused - a.monthsUnused)
    .slice(0, 6);
  if (lama.length < 2) return '';
  return `
    <section class="lemari-kangen" aria-labelledby="lemari-kangen-title">
      <div class="lemari-section-head">
        <h2 id="lemari-kangen-title" class="text-title-medium">Kangen dipakai</h2>
        <span class="text-label-small text-subtle">${lama.length} baju nganggur ${LAMA_BULAN}+ bulan. Ajak keluar?</span>
      </div>
      <div class="lemari-kangen-row">
        ${lama
          .map(
            (it) => `
              <button type="button" class="lemari-polaroid" data-action="open-item" data-item-id="${escapeHtml(it.id)}">
                <span class="lemari-polaroid-media">
                  <img src="${escapeHtml(it.photo)}" alt="" loading="lazy" />
                  <span class="lemari-sticker lemari-sticker--lime text-label-medium tabular">${it.monthsUnused} bln</span>
                </span>
                <span class="text-title-small lemari-polaroid-name">${escapeHtml(it.name)}</span>
              </button>
            `
          )
          .join('')}
      </div>
    </section>
  `;
}

function renderKartuLemari(item, tall) {
  let sticker = '';
  if (item.monthsUnused >= LAMA_BULAN) {
    sticker = `<span class="lemari-sticker lemari-sticker--lime text-label-medium tabular">${item.monthsUnused} bln nganggur</span>`;
  } else if (item.wearCount >= ANDALAN_KALI) {
    sticker = `<span class="lemari-sticker lemari-sticker--brand text-label-medium">Andalan</span>`;
  }
  return `
    <button
      type="button"
      class="lemari-kartu${tall ? ' lemari-kartu--tall' : ''}"
      data-action="open-item"
      data-item-id="${escapeHtml(item.id)}"
    >
      <span class="lemari-kartu-media">
        <img src="${escapeHtml(item.photo)}" alt="" loading="lazy" />
        ${sticker}
      </span>
      <span class="text-title-small lemari-kartu-name">${escapeHtml(item.name)}</span>
      <span class="text-label-small lemari-kartu-meta tabular">Dipakai ${item.wearCount}× · ${escapeHtml(item.lastWornShort || item.lastWorn)}</span>
    </button>
  `;
}

// Two staggered columns: left starts tall, right starts short, so the grid reads like a mood
// board instead of a spreadsheet. Items are dealt left, right, left… so the sort order holds row by row.
function renderGrid(filtered, motion) {
  const cols = [[], []];
  filtered.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const tall = (row + col) % 2 === 0;
    cols[col].push(renderKartuLemari(item, tall));
  });
  return `
    <div class="lemari-grid${motion ? ' is-swapped' : ''}">
      <div class="lemari-grid-col">${cols[0].join('')}</div>
      <div class="lemari-grid-col">${cols[1].join('')}</div>
    </div>
  `;
}

export function renderLemari() {
  const { items } = getState();
  const filtered = getFilteredItems();
  const motion = takeMotion();

  let contentHtml = '';
  if (items.length === 0) {
    contentHtml = renderEmptyState({
      icon: 'outline/hanger',
      title: 'Lemari masih kosong',
      body: 'Foto baju yang ada di lemarimu untuk mulai padu padan tanpa belanja.',
      actionLabel: 'Tambah baju pertama',
      actionName: 'lemari-add',
    });
  } else {
    const gridTitle = uiState.category === 'Semua' ? 'Semua baju' : uiState.category;
    const results =
      filtered.length === 0
        ? renderEmptyState({
            icon: 'outline/search',
            title: 'Tidak ada baju yang cocok',
            body: 'Coba ganti kata kunci atau hapus filter kategori dan warna.',
            actionLabel: 'Reset filter',
            actionName: 'lemari-reset-filter',
          })
        : `
          <section class="lemari-koleksi" aria-labelledby="lemari-koleksi-title">
            <div class="lemari-section-head lemari-section-head--row">
              <h2 id="lemari-koleksi-title" class="text-title-medium">${escapeHtml(gridTitle)}</h2>
              <span class="text-label-small text-subtle tabular">${filtered.length} baju · ${escapeHtml(SORT_LABELS[uiState.sort].toLowerCase())}</span>
            </div>
            ${renderGrid(filtered, motion)}
          </section>
        `;

    contentHtml = `
      <div class="search-field lemari-search">
        ${iconSvg('outline/search', 20)}
        <input
          id="lemari-search-input"
          type="search"
          value="${escapeHtml(uiState.search)}"
          placeholder="Cari baju, warna, atau bahan…"
          aria-label="Cari baju di lemari"
        />
        ${
          uiState.search
            ? `<button type="button" class="icon-btn" data-action="lemari-clear-search" aria-label="Hapus pencarian">
                ${iconSvg('outline/x', 20)}
              </button>`
            : ''
        }
      </div>
      ${renderRakKategori(items, motion)}
      ${filtersAreDefault() ? renderKangenStrip(items) : ''}
      ${results}
    `;
  }

  return `
    <div class="screen screen-enter lemari-screen">
      <div class="screen-scroll screen-scroll--tight screen-scroll--with-fab">
        <header class="flex-between screen-header lemari-header">
          <div class="lemari-title">
            <h1 class="text-headline-medium">Lemari</h1>
            ${
              items.length
                ? `<span class="lemari-sticker lemari-sticker--lime lemari-count text-label-medium tabular">${items.length} baju</span>`
                : ''
            }
          </div>
          ${
            items.length
              ? `<button
                  type="button"
                  class="btn btn-text btn-compact"
                  data-action="lemari-open-sort"
                  aria-label="Urutkan daftar baju: ${SORT_LABELS[uiState.sort]}"
                >
                  ${iconSvg('outline/arrow-up-down', 20)}
                  <span>${escapeHtml(SORT_LABELS[uiState.sort])}</span>
                </button>`
              : ''
          }
        </header>

        ${contentHtml}
      </div>

      ${
        items.length > 0
          ? `<button type="button" class="fab" data-action="lemari-add" aria-label="Tambah baju baru">
              ${iconSvg('outline/plus', 24)}
            </button>`
          : ''
      }
    </div>
  `;
}

export function bindLemariEvents(root, ctx) {
  const input = root.querySelector('#lemari-search-input');
  if (input) {
    input.addEventListener('input', (e) => {
      uiState.search = e.target.value;
      const selStart = e.target.selectionStart;
      ctx.render();
      const nextInput = document.querySelector('#lemari-search-input');
      if (nextInput) {
        nextInput.focus();
        try {
          nextInput.setSelectionRange(selStart, selStart);
        } catch {}
      }
    });
  }
}

export function handleLemariAction(action, el, ctx) {
  if (action === 'lemari-cat') {
    uiState.category = el.dataset.category || 'Semua';
    uiState.motion = 'cat';
    ctx.render();
    return true;
  }
  if (action === 'lemari-clear-search') {
    uiState.search = '';
    ctx.render();
    return true;
  }
  if (action === 'lemari-reset-filter') {
    uiState.search = '';
    uiState.category = 'Semua';
    uiState.color = 'Semua';
    uiState.motion = 'reset';
    ctx.render();
    return true;
  }
  if (action === 'lemari-add') {
    ctx.navigate({ name: 'tambah', mode: 'camera' });
    return true;
  }
  if (action === 'lemari-open-color') {
    const colorOptions = ['Semua', ...COLORS];
    ctx.openSheet({
      title: 'Filter warna',
      subtitle: 'Tampilkan baju berdasarkan warna dominan',
      html: `
        <div class="chip-row" role="group" aria-label="Warna">
          ${colorOptions
            .map(
              (c) => `
                <button
                  type="button"
                  class="chip"
                  aria-pressed="${uiState.color === c ? 'true' : 'false'}"
                  data-sheet-color="${escapeHtml(c)}"
                >
                  ${escapeHtml(c)}
                </button>
              `
            )
            .join('')}
        </div>
      `,
      onMount: (body, close) => {
        onSheetClick(body, (e) => {
          const btn = e.target.closest('[data-sheet-color]');
          if (!btn) return;
          uiState.color = btn.dataset.sheetColor;
          uiState.motion = 'color';
          close();
          ctx.render();
        });
      },
    });
    return true;
  }
  if (action === 'lemari-open-sort') {
    ctx.openSheet({
      title: 'Urutkan lemari',
      html: `
        <div class="list-card">
          ${Object.entries(SORT_LABELS)
            .map(
              ([key, label]) => `
                <button type="button" class="list-row" data-sheet-sort="${key}" aria-pressed="${uiState.sort === key ? 'true' : 'false'}">
                  <span class="list-row-text">
                    <span class="text-body-large">${escapeHtml(label)}</span>
                  </span>
                  ${uiState.sort === key ? iconSvg('outline/check', 20) : ''}
                </button>
              `
            )
            .join('')}
        </div>
      `,
      onMount: (body, close) => {
        onSheetClick(body, (e) => {
          const btn = e.target.closest('[data-sheet-sort]');
          if (!btn) return;
          uiState.sort = btn.dataset.sheetSort;
          uiState.motion = 'sort';
          close();
          ctx.render();
        });
      },
    });
    return true;
  }
  return false;
}
