import { iconSvg } from '../icons.js';
import { CATEGORIES, COLORS, SUITABLE_FOR } from '../data.js';
import {
  escapeHtml,
  renderTopAppBar,
  renderKartuLook,
  renderEmptyState,
} from '../components.js';
import {
  getState,
  getItemById,
  updateWardrobeItem,
  deleteWardrobeItem,
  logSingleItemWear,
} from '../state.js';

function onSheetClick(body, handler) {
  // Listeners live on the shared sheet body: drop this one when the sheet closes.
  const ac = new AbortController();
  body.closest('dialog')?.addEventListener('close', () => ac.abort(), { once: true });
  body.addEventListener('click', handler, { signal: ac.signal });
}

export function renderDetail(ctx) {
  const item = getItemById(ctx.route.itemId);
  if (!item) {
    return `
      <div class="screen screen-enter">
        ${renderTopAppBar({ title: 'Detail baju', showBack: true })}
        <div class="screen-scroll" style="justify-content: center;">
          ${renderEmptyState({
            icon: 'outline/shirt',
            title: 'Baju tidak ditemukan',
            body: 'Mungkin baju ini sudah dilepas atau dihapus dari lemari.',
            actionLabel: 'Kembali ke Lemari',
            actionName: 'detail-go-lemari',
          })}
        </div>
      </div>
    `;
  }

  const state = getState();
  const usedInLooks = state.looks.filter((lk) => Object.values(lk.slots || {}).includes(item.id));
  const tags = [item.category, item.color, ...(item.suitableFor || [])];

  return `
    <div class="screen screen-enter">
      ${renderTopAppBar({
        title: '',
        showBack: true,
        trailingIcon: 'outline/pencil',
        trailingLabel: 'Edit detail baju',
        trailingAction: 'detail-open-edit',
      })}

      <div class="screen-scroll screen-scroll--flush">
        <div class="detail-hero">
          <img
            src="${escapeHtml(item.heroPhoto || item.photo)}"
            alt="${escapeHtml(item.name)}"
          />
          ${
            item.monthsUnused >= 5
              ? `<span class="badge-lime text-label-small">${item.monthsUnused} bln tidak dipakai</span>`
              : ''
          }
        </div>

        <div class="flex-col gap-2">
          <h1 class="text-headline-small">${escapeHtml(item.name)}</h1>
          <div class="chip-row">
            ${tags.map((tag) => `<span class="chip chip--static">${escapeHtml(tag)}</span>`).join('')}
          </div>
        </div>

        <div class="list-card">
          <div class="list-row list-row--compact">
            <span class="text-body-medium text-muted flex-1">Dipakai</span>
            <span class="text-title-medium tabular">${item.wearCount} kali</span>
          </div>
          <div class="list-row list-row--compact">
            <span class="text-body-medium text-muted flex-1">Terakhir dipakai</span>
            <span class="text-title-medium">${escapeHtml(item.lastWorn)}</span>
          </div>
        </div>

        <button type="button" class="btn btn-neutral-tonal btn-full" data-action="detail-wear-now" data-item-id="${escapeHtml(item.id)}">
          ${iconSvg('outline/check', 20)}
          <span>Catat dipakai hari ini</span>
        </button>

        <section class="flex-col gap-2" aria-label="Look yang memakai baju ini">
          <h2 class="text-title-medium">Dipakai di ${usedInLooks.length} look</h2>
          ${
            usedInLooks.length > 0
              ? `<div class="looks-grid">
                  ${usedInLooks.map((lk) => renderKartuLook(lk, { action: 'detail-open-look' })).join('')}
                </div>`
              : `<p class="text-body-medium text-muted">Belum masuk look mana pun. Ketuk Padu padankan untuk mulai meracik.</p>`
          }
        </section>
      </div>

      <div class="pinned-bottom-bar">
        <button type="button" class="btn btn-outlined" data-action="detail-lepas" data-item-id="${escapeHtml(item.id)}">
          <span>Lepas baju</span>
        </button>
        <button type="button" class="btn btn-filled flex-1" data-action="detail-padu" data-item-id="${escapeHtml(item.id)}">
          ${iconSvg('outline/sparkles', 20)}
          <span>Padu padankan</span>
        </button>
      </div>
    </div>
  `;
}

export function handleDetailAction(action, el, ctx) {
  const item = getItemById(ctx.route.itemId);

  if (action === 'detail-go-lemari') {
    ctx.navigate({ name: 'lemari' }, { clearHistory: true });
    return true;
  }
  if (action === 'detail-wear-now' && item) {
    const undo = logSingleItemWear(item.id);
    ctx.showSnackbar(`${item.name} dicatat dipakai hari ini`, 'Urungkan', () => {
      undo();
      ctx.render();
    });
    ctx.render();
    return true;
  }
  if (action === 'detail-lepas' && item) {
    ctx.navigate({ name: 'lepas', step: 1, preselectIds: [item.id] });
    return true;
  }
  if (action === 'detail-padu' && item) {
    ctx.navigate({ name: 'padu', lockItemId: item.id });
    return true;
  }
  if (action === 'detail-open-look') {
    ctx.navigate({ name: 'padu', lookId: el.dataset.lookId });
    return true;
  }
  if (action === 'detail-open-edit' && item) {
    let nextName = item.name;
    let nextCat = item.category;
    let nextColor = item.color;
    let nextSuit = [...(item.suitableFor || [])];

    ctx.openSheet({
      title: 'Edit detail baju',
      html: `
        <div class="text-field-group">
          <label for="edit-item-name" class="text-title-small">Nama baju</label>
          <input id="edit-item-name" type="text" class="text-field-input" value="${escapeHtml(nextName)}" />
        </div>
        <div class="flex-col gap-2">
          <span class="text-title-small" id="edit-cat-label">Kategori</span>
          <div class="chip-row" role="group" aria-labelledby="edit-cat-label" data-edit-group="cat">
            ${CATEGORIES.map(
              (c) => `<button type="button" class="chip" aria-pressed="${nextCat === c ? 'true' : 'false'}" data-val="${escapeHtml(c)}">${escapeHtml(c)}</button>`
            ).join('')}
          </div>
        </div>
        <div class="flex-col gap-2">
          <span class="text-title-small" id="edit-col-label">Warna</span>
          <div class="chip-row" role="group" aria-labelledby="edit-col-label" data-edit-group="col">
            ${COLORS.map(
              (c) => `<button type="button" class="chip" aria-pressed="${nextColor === c ? 'true' : 'false'}" data-val="${escapeHtml(c)}">${escapeHtml(c)}</button>`
            ).join('')}
          </div>
        </div>
        <div class="flex-col gap-2">
          <span class="text-title-small" id="edit-suit-label">Cocok untuk</span>
          <div class="chip-row" role="group" aria-labelledby="edit-suit-label" data-edit-group="suit">
            ${SUITABLE_FOR.map(
              (s) => `<button type="button" class="chip" aria-pressed="${nextSuit.includes(s) ? 'true' : 'false'}" data-val="${escapeHtml(s)}">${escapeHtml(s)}</button>`
            ).join('')}
          </div>
        </div>
        <div class="flex-col gap-2" style="margin-top: var(--space-2);">
          <button type="button" class="btn btn-filled btn-full" id="edit-save-btn">Simpan perubahan</button>
          <button type="button" class="btn btn-danger-outlined btn-full" id="edit-delete-btn">
            ${iconSvg('outline/trash', 20)}
            <span>Hapus dari lemari</span>
          </button>
        </div>
      `,
      onMount: (body, close) => {
        const nameInput = body.querySelector('#edit-item-name');
        nameInput.addEventListener('input', (e) => {
          nextName = e.target.value;
        });

        onSheetClick(body, (e) => {
          const chip = e.target.closest('.chip');
          if (!chip) return;
          const group = chip.closest('[data-edit-group]')?.dataset.editGroup;
          const val = chip.dataset.val;
          if (group === 'cat') {
            nextCat = val;
            chip.parentElement.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', b === chip ? 'true' : 'false'));
          } else if (group === 'col') {
            nextColor = val;
            chip.parentElement.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', b === chip ? 'true' : 'false'));
          } else if (group === 'suit') {
            if (nextSuit.includes(val)) nextSuit = nextSuit.filter((x) => x !== val);
            else nextSuit.push(val);
            chip.setAttribute('aria-pressed', nextSuit.includes(val) ? 'true' : 'false');
          }
        });

        body.querySelector('#edit-save-btn').addEventListener('click', () => {
          updateWardrobeItem(item.id, {
            name: nextName.trim() || item.name,
            category: nextCat,
            color: nextColor,
            suitableFor: nextSuit,
          });
          close();
          ctx.showSnackbar('Detail baju diperbarui');
          ctx.render();
        });

        body.querySelector('#edit-delete-btn').addEventListener('click', () => {
          close();
          ctx.openConfirmDialog({
            title: `Hapus "${item.name}"?`,
            body: 'Baju ini akan dihapus dari lemarimu dan dilepas dari look yang memakainya.',
            confirmLabel: 'Hapus baju',
            cancelLabel: 'Batal',
            onConfirm: () => {
              const undo = deleteWardrobeItem(item.id);
              ctx.goBack();
              ctx.showSnackbar(`${item.name} dihapus`, 'Urungkan', () => {
                undo();
                ctx.render();
              });
            },
          });
        });
      },
    });
    return true;
  }
  return false;
}
