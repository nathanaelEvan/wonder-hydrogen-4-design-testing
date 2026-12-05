import { iconSvg } from '../icons.js';
import {
  escapeHtml,
  renderTopAppBar,
  renderKartuCuaca,
  renderKartuBaju,
} from '../components.js';
import {
  getState,
  getItemById,
  getLookById,
  saveLook,
  assignLookToDay,
} from '../state.js';

const SLOTS = ['Atasan', 'Bawahan', 'Sepatu', 'Aksesori'];

const paduDraft = {
  slots: {
    Atasan: 'item-kemeja-linen',
    Bawahan: 'item-jeans-biru',
    Sepatu: 'item-sneakers-cokelat',
    Aksesori: 'item-kacamata-bulat',
  },
  locked: {
    Atasan: true,
    Bawahan: false,
    Sepatu: false,
    Aksesori: false,
  },
  savedLookId: null,
  assignedDayText: '',
  initializedKey: '',
};

function formatDayShort(dayShort) {
  const s = String(dayShort || '');
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

function onSheetClick(body, handler) {
  // Listeners live on the shared sheet body: drop this one when the sheet closes.
  const ac = new AbortController();
  body.closest('dialog')?.addEventListener('close', () => ac.abort(), { once: true });
  body.addEventListener('click', handler, { signal: ac.signal });
}

function itemsForSlot(slotName) {
  const { items } = getState();
  const matched =
    slotName === 'Atasan'
      ? items.filter((it) => it.category === 'Atasan' || it.category === 'Luaran')
      : items.filter((it) => it.category === slotName);
  return [...matched].sort((a, b) => b.monthsUnused - a.monthsUnused || a.wearCount - b.wearCount);
}

function ensureValidSlots() {
  for (const slot of SLOTS) {
    const current = paduDraft.slots[slot] ? getItemById(paduDraft.slots[slot]) : null;
    if (!current) {
      const pool = itemsForSlot(slot);
      paduDraft.slots[slot] = pool[0]?.id || null;
      if (!pool[0]) paduDraft.locked[slot] = false;
    }
  }
}

export function initPaduFromRoute(route) {
  const key = `${route._seq || 0}|${route.lookId || ''}|${route.lockItemId || ''}`;
  if (paduDraft.initializedKey === key) {
    ensureValidSlots();
    return;
  }
  paduDraft.initializedKey = key;
  paduDraft.savedLookId = null;
  paduDraft.assignedDayText = '';

  if (route.lookId) {
    const lk = getLookById(route.lookId);
    if (lk) {
      paduDraft.slots = { ...lk.slots };
      paduDraft.locked = { Atasan: true, Bawahan: false, Sepatu: false, Aksesori: false };
      ensureValidSlots();
      return;
    }
  }

  if (route.lockItemId) {
    const item = getItemById(route.lockItemId);
    if (item) {
      const targetSlot = item.category === 'Luaran' ? 'Atasan' : item.category;
      paduDraft.locked = { Atasan: false, Bawahan: false, Sepatu: false, Aksesori: false };
      if (SLOTS.includes(targetSlot)) {
        paduDraft.slots[targetSlot] = item.id;
        paduDraft.locked[targetSlot] = true;
      }
      shuffleUnlocked();
      return;
    }
  }

  ensureValidSlots();
}

export function shuffleUnlocked() {
  paduDraft.savedLookId = null;
  paduDraft.assignedDayText = '';
  for (const slot of SLOTS) {
    if (paduDraft.locked[slot]) continue;
    const pool = itemsForSlot(slot);
    if (pool.length === 0) {
      paduDraft.slots[slot] = null;
      continue;
    }
    if (pool.length === 1) {
      paduDraft.slots[slot] = pool[0].id;
      continue;
    }
    const others = pool.filter((it) => it.id !== paduDraft.slots[slot]);
    const pick = others[Math.floor(Math.random() * others.length)] || pool[0];
    paduDraft.slots[slot] = pick.id;
  }
}

export function renderPadu(ctx) {
  initPaduFromRoute(ctx.route);
  const { items } = getState();

  const missingSlots = SLOTS.filter((slot) => itemsForSlot(slot).length === 0);
  const isSparseWardrobe = missingSlots.length >= 2 || items.length < 4;

  const lockedNames = SLOTS.filter((s) => paduDraft.locked[s]);
  const unlockedCount = SLOTS.length - lockedNames.length;

  let statusBannerHtml = '';
  if (paduDraft.assignedDayText) {
    statusBannerHtml = `
      <div class="banner-accent" style="padding: var(--space-3) var(--space-4); justify-content: center;">
        ${iconSvg('outline/calendar-check', 20)}
        <span class="text-body-medium">Dipasang ke planner ${escapeHtml(paduDraft.assignedDayText)}</span>
      </div>
    `;
  } else if (isSparseWardrobe) {
    statusBannerHtml = `
      <div class="banner-warning" style="padding: var(--space-3) var(--space-4); border-radius: var(--radius-l);">
        <span class="text-body-medium">Lemarimu baru punya ${items.length} baju dan belum ada ${escapeHtml(missingSlots.join(' atau ').toLowerCase())}. Tambah dulu biar acakannya lebih seru.</span>
      </div>
    `;
  } else {
    let lockText = 'Semua slot bebas. Ketuk gembok untuk mengunci item favorit.';
    if (lockedNames.length === SLOTS.length) {
      lockText = 'Semua slot dikunci. Buka minimal 1 gembok untuk acak ulang.';
    } else if (lockedNames.length > 0) {
      lockText = `${lockedNames.join(', ')} dikunci. Acak ulang mengganti ${unlockedCount} item lain.`;
    }
    statusBannerHtml = `
      <div class="flex-row" style="justify-content: center; background-color: var(--bg-brand-subtle); color: var(--on-brand-subtle-default); border-radius: var(--radius-full); padding: var(--space-2) var(--space-4);">
        <span class="text-body-medium text-center">${escapeHtml(lockText)}</span>
      </div>
    `;
  }

  const slotCardsHtml = SLOTS.map((slot) => {
    const itemId = paduDraft.slots[slot];
    const item = itemId ? getItemById(itemId) : null;
    const isLocked = Boolean(paduDraft.locked[slot]);

    return `
      <div class="slot-card ${isLocked ? 'slot-card--locked' : ''}">
        <button
          type="button"
          class="slot-card-body"
          data-action="padu-open-slot"
          data-slot="${escapeHtml(slot)}"
          aria-label="${item ? `Ganti ${escapeHtml(slot)}: ${escapeHtml(item.name)}` : `${escapeHtml(slot)}: Pilih dari lemari`}"
        >
          ${
            item
              ? `<img src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.name)}" />`
              : `<div class="slot-empty-hint">
                  ${iconSvg('outline/plus', 24)}
                  <span class="text-label-medium">Pilih dari lemari</span>
                </div>`
          }
        </button>
        <div class="slot-card-footer">
          <div class="flex-col" style="min-inline-size: 0;">
            <span class="text-label-large text-clamp-1">${escapeHtml(slot)}</span>
            ${item ? `<span class="text-label-small text-subtle text-clamp-1">${escapeHtml(item.name)}</span>` : ''}
          </div>
          <button
            type="button"
            class="slot-lock-btn"
            data-action="padu-toggle-lock"
            data-slot="${escapeHtml(slot)}"
            aria-pressed="${isLocked ? 'true' : 'false'}"
            aria-label="${isLocked ? `Buka kunci ${slot}` : `Kunci ${slot}`}"
          >
            ${iconSvg(isLocked ? 'outline/lock' : 'outline/lock-open', 20)}
          </button>
        </div>
      </div>
    `;
  }).join('');

  let bottomBarHtml = '';
  if (isSparseWardrobe && items.length < 3) {
    bottomBarHtml = `
      <button type="button" class="btn btn-tonal flex-1" data-action="padu-shuffle">
        ${iconSvg('outline/shuffle', 20)}
        <span>Acak ulang</span>
      </button>
      <button type="button" class="btn btn-filled flex-1" data-action="padu-go-tambah">
        ${iconSvg('outline/camera', 20)}
        <span>Tambah baju</span>
      </button>
    `;
  } else if (paduDraft.savedLookId) {
    bottomBarHtml = `
      <button type="button" class="btn btn-tonal flex-1" data-action="padu-new-look">
        ${iconSvg('outline/shuffle', 20)}
        <span>Look baru</span>
      </button>
      <button type="button" class="btn btn-filled flex-1" data-action="padu-assign-planner">
        ${iconSvg('outline/calendar', 20)}
        <span>Pasang ke planner</span>
      </button>
    `;
  } else {
    bottomBarHtml = `
      <button type="button" class="btn btn-tonal flex-1" data-action="padu-shuffle">
        ${iconSvg('outline/shuffle', 20)}
        <span>Acak ulang</span>
      </button>
      <button type="button" class="btn btn-filled flex-1" data-action="padu-save-look">
        ${iconSvg('outline/bookmark', 20)}
        <span>Simpan look</span>
      </button>
    `;
  }

  return `
    <div class="screen screen-enter">
      ${renderTopAppBar({ title: 'Padu padan', showBack: true })}

      <div class="screen-scroll" style="padding-top: var(--space-1);">
        <div class="flex-between gap-2">
          <span class="text-body-medium text-muted">Kunci yang kamu suka, acak sisanya</span>
          ${renderKartuCuaca({ icon: 'outline/cloud-sun', temp: '29°', condition: 'Cerah' })}
        </div>

        <div class="padu-grid">
          ${slotCardsHtml}
        </div>

        ${statusBannerHtml}
      </div>

      <div class="pinned-bottom-bar">
        ${bottomBarHtml}
      </div>
    </div>
  `;
}

export function handlePaduAction(action, el, ctx) {
  if (action === 'padu-toggle-lock') {
    const slot = el.dataset.slot;
    paduDraft.locked[slot] = !paduDraft.locked[slot];
    ctx.render();
    return true;
  }
  if (action === 'padu-shuffle') {
    shuffleUnlocked();
    ctx.render();
    return true;
  }
  if (action === 'padu-new-look') {
    paduDraft.locked = { Atasan: false, Bawahan: false, Sepatu: false, Aksesori: false };
    shuffleUnlocked();
    ctx.render();
    return true;
  }
  if (action === 'padu-go-tambah') {
    ctx.navigate({ name: 'tambah', mode: 'camera' });
    return true;
  }
  if (action === 'padu-open-slot') {
    const slot = el.dataset.slot;
    const pool = itemsForSlot(slot);

    ctx.openSheet({
      title: `Ganti ${slot.toLowerCase()}`,
      subtitle:
        pool.length > 0
          ? `${pool.length} ${slot.toLowerCase()} di lemarimu, yang jarang dipakai di depan`
          : `Belum ada ${slot.toLowerCase()} di lemarimu`,
      html:
        pool.length > 0
          ? `<div class="wardrobe-grid">
              ${pool
                .map((it) =>
                  renderKartuBaju(it, {
                    badgeText: it.monthsUnused >= 5 ? 'Jarang' : '',
                    compactMeta: it.wearCount === 0 ? 'Belum dipakai' : `Dipakai ${it.wearCount}×`,
                  })
                )
                .join('')}
            </div>`
          : `<button type="button" class="btn btn-filled btn-full" id="sheet-add-item-btn">Tambah ${escapeHtml(slot.toLowerCase())}</button>`,
      onMount: (body, close) => {
        onSheetClick(body, (e) => {
          const addBtn = e.target.closest('#sheet-add-item-btn');
          if (addBtn) {
            close();
            ctx.navigate({ name: 'tambah', mode: 'camera' });
            return;
          }
          const card = e.target.closest('[data-item-id]');
          if (!card) return;
          // The card carries data-action="open-item"; keep the app from opening Detail too.
          e.stopPropagation();
          paduDraft.slots[slot] = card.dataset.itemId;
          paduDraft.savedLookId = null;
          paduDraft.assignedDayText = '';
          close();
          ctx.render();
        });
      },
    });
    return true;
  }
  if (action === 'padu-save-look') {
    const topItem = paduDraft.slots.Atasan ? getItemById(paduDraft.slots.Atasan) : null;
    const suggestedName = topItem ? `Gaya ${topItem.name.split(' ').slice(0, 2).join(' ')}` : 'Look baru';
    let lookName = suggestedName;

    ctx.openSheet({
      title: 'Beri nama look',
      subtitle: 'Biar gampang dipasang di Planner mingguan',
      html: `
        <div class="text-field-group">
          <label for="save-look-name" class="text-title-small">Nama look</label>
          <input id="save-look-name" type="text" class="text-field-input" value="${escapeHtml(suggestedName)}" />
        </div>
        <button type="button" class="btn btn-filled btn-full" id="confirm-save-look">Simpan look</button>
      `,
      onMount: (body, close) => {
        const input = body.querySelector('#save-look-name');
        input.addEventListener('input', (e) => {
          lookName = e.target.value;
        });
        body.querySelector('#confirm-save-look').addEventListener('click', () => {
          const saved = saveLook({ name: lookName, slots: paduDraft.slots });
          paduDraft.savedLookId = saved.id;
          close();
          ctx.render();
          ctx.showSnackbar(`Look "${saved.name}" tersimpan`, 'Buka Planner', () => {
            ctx.navigate({ name: 'planner' });
          });
        });
      },
    });
    return true;
  }
  if (action === 'padu-assign-planner' && paduDraft.savedLookId) {
    const { planner } = getState();
    ctx.openSheet({
      title: 'Pasang ke hari apa?',
      subtitle: 'Pilih hari di Planner mingguanmu',
      html: `
        <div class="list-card">
          ${planner
            .map(
              (day, idx) => `
                <button type="button" class="list-row" data-assign-day="${idx}">
                  <span class="icon-circle icon-circle--brand-subtle" style="border-radius: var(--radius-m);">
                    <span class="text-label-large">${escapeHtml(formatDayShort(day.dayShort))}</span>
                  </span>
                  <span class="list-row-text">
                    <span class="text-title-medium">Tgl ${escapeHtml(day.dateNum)} Des</span>
                    <span class="text-body-medium list-row-subtitle">${escapeHtml(day.event || 'Kosong')}</span>
                  </span>
                  ${iconSvg('outline/chevron-right', 20)}
                </button>
              `
            )
            .join('')}
        </div>
      `,
      onMount: (body, close) => {
        onSheetClick(body, (e) => {
          const btn = e.target.closest('[data-assign-day]');
          if (!btn) return;
          const idx = Number(btn.dataset.assignDay);
          const day = planner[idx];
          assignLookToDay(idx, paduDraft.savedLookId);
          paduDraft.assignedDayText = `${formatDayShort(day.dayShort)}, ${day.dateNum} Des`;
          close();
          ctx.render();
          ctx.showSnackbar(`Dipasang ke ${paduDraft.assignedDayText}`, 'Buka Planner', () => {
            ctx.navigate({ name: 'planner', focusDay: idx });
          });
        });
      },
    });
    return true;
  }
  return false;
}
