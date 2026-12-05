import { iconSvg } from '../icons.js';
import { CATEGORIES, COLORS } from '../data.js';
import { escapeHtml, renderKartuBaju, renderEmptyState } from '../components.js';
import { getState } from '../state.js';

const uiState = {
  search: '',
  category: 'Semua',
  color: 'Semua',
  sort: 'jarang', // 'jarang' | 'sering' | 'terbaru'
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

export function renderLemari() {
  const { items } = getState();
  const filtered = getFilteredItems();

  const categoryChips = ['Semua', ...CATEGORIES]
    .map((cat) => {
      const active = uiState.category === cat;
      return `
        <button
          type="button"
          class="chip"
          aria-pressed="${active ? 'true' : 'false'}"
          data-action="lemari-cat"
          data-category="${escapeHtml(cat)}"
        >
          ${escapeHtml(cat)}
        </button>
      `;
    })
    .join('');

  const colorLabel = uiState.color === 'Semua' ? 'Warna' : `Warna: ${uiState.color}`;

  let contentHtml = '';
  if (items.length === 0) {
    contentHtml = renderEmptyState({
      icon: 'outline/hanger',
      title: 'Lemari masih kosong',
      body: 'Foto baju yang ada di lemarimu untuk mulai padu padan tanpa belanja.',
      actionLabel: 'Tambah baju pertama',
      actionName: 'lemari-add',
    });
  } else if (filtered.length === 0) {
    contentHtml = renderEmptyState({
      icon: 'outline/search',
      title: 'Tidak ada baju yang cocok',
      body: 'Coba ganti kata kunci atau hapus filter kategori dan warna.',
      actionLabel: 'Reset filter',
      actionName: 'lemari-reset-filter',
    });
  } else {
    contentHtml = `
      <div class="wardrobe-grid">
        ${filtered.map((item) => renderKartuBaju(item)).join('')}
      </div>
    `;
  }

  return `
    <div class="screen screen-enter">
      <div class="screen-scroll screen-scroll--tight screen-scroll--with-fab">
        <header class="flex-between screen-header" style="min-block-size: var(--space-12);">
          <div class="flex-row gap-2" style="align-items: baseline;">
            <h1 class="text-headline-medium">Lemari</h1>
            <span class="text-label-small text-subtle tabular">${items.length} baju</span>
          </div>
          <button
            type="button"
            class="btn btn-text btn-compact"
            data-action="lemari-open-sort"
            aria-label="Urutkan daftar baju: ${SORT_LABELS[uiState.sort]}"
          >
            ${iconSvg('outline/arrow-up-down', 20)}
            <span>${escapeHtml(SORT_LABELS[uiState.sort])}</span>
          </button>
        </header>

        <div class="search-field">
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

        <div class="chip-row" role="group" aria-label="Filter lemari">
          ${categoryChips}
          <button
            type="button"
            class="chip"
            aria-pressed="${uiState.color !== 'Semua' ? 'true' : 'false'}"
            data-action="lemari-open-color"
          >
            ${iconSvg('outline/sliders', 16)}
            <span>${escapeHtml(colorLabel)}</span>
          </button>
        </div>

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
          close();
          ctx.render();
        });
      },
    });
    return true;
  }
  return false;
}
