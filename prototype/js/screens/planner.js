import { iconSvg } from '../icons.js';
import {
  escapeHtml,
  renderLookCollage,
  renderEmptyState,
} from '../components.js';
import {
  getState,
  getLookById,
  getItemById,
  assignLookToDay,
  movePlannerDay,
  removePlannerDay,
  autoFillPlanner,
  clearPlannerWeek,
} from '../state.js';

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

function findRepeatedLooks(planner) {
  const map = new Map();
  planner.forEach((day, idx) => {
    if (!day.lookId) return;
    if (!map.has(day.lookId)) map.set(day.lookId, []);
    map.get(day.lookId).push({ dayShort: day.dayShort, idx });
  });
  for (const [lookId, days] of map.entries()) {
    if (days.length >= 2) {
      return { lookId, look: getLookById(lookId), days };
    }
  }
  return null;
}

const SLOT_ORDER = ['Atasan', 'Bawahan', 'Sepatu', 'Aksesori'];
const SLOT_ICONS = {
  Atasan: 'outline/shirt',
  Bawahan: 'outline/hanger',
  Sepatu: 'outline/footprints',
  Aksesori: 'outline/glasses',
};

// The look's four slots as whole photos in one row; an empty slot keeps its place with an icon.
function renderPieces(look) {
  return `<span class="planner-pieces" aria-hidden="true">${SLOT_ORDER.map((slot) => {
    const item = look.slots?.[slot] ? getItemById(look.slots[slot]) : null;
    return item?.photo
      ? `<span class="planner-piece"><img src="${escapeHtml(item.photo)}" alt="" loading="lazy" /></span>`
      : `<span class="planner-piece planner-piece--empty">${iconSvg(SLOT_ICONS[slot], 20)}</span>`;
  }).join('')}</span>`;
}

// Opened from Beranda's week strip or Padu padan: bring that day into view and mark it briefly.
let lastFocusSeq = null;
export function bindPlannerEvents(root, ctx) {
  const route = ctx.route;
  if (route.focusDay == null || lastFocusSeq === route._seq) return;
  lastFocusSeq = route._seq;
  const card = root.querySelector(`[data-planner-day="${route.focusDay}"]`);
  if (!card) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(() => {
    card.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    card.classList.add('is-focused');
    setTimeout(() => card.classList.remove('is-focused'), 1600);
  });
}

export function renderPlanner() {
  const state = getState();
  const hasAnyLook = state.planner.some((d) => Boolean(d.lookId));
  const repeatInfo = findRepeatedLooks(state.planner);

  let bodyHtml = '';
  if (!hasAnyLook) {
    bodyHtml = `
      <div class="surface-card" style="margin-block: auto;">
        ${renderEmptyState({
          icon: 'outline/calendar-week',
          title: 'Minggu ini belum terencana',
          body: 'Pasang look untuk tiap hari sesuai acara dan cuaca biar nggak bingung tiap pagi.',
          actionLabel: 'Isi otomatis minggu ini',
          actionName: 'planner-auto-fill',
          secondaryLabel: 'Buat look di Padu padan',
          secondaryAction: 'go-padu',
        })}
      </div>
    `;
  } else {
    const bannerHtml = repeatInfo?.look
      ? `
        <div class="planner-repeat" role="status">
          ${iconSvg('outline/repeat', 20)}
          <span class="text-body-medium planner-repeat-text">${escapeHtml(repeatInfo.look.name)} dipakai ${repeatInfo.days.length}× (${repeatInfo.days.map((d) => formatDayShort(d.dayShort)).join(' & ')})</span>
          <button
            type="button"
            class="btn btn-text btn-compact"
            data-action="planner-replace-repeat"
            data-day-index="${repeatInfo.days[1].idx}"
          >Ganti</button>
        </div>
      `
      : '';

    const daysHtml = state.planner
      .map((day, idx) => {
        const isToday = idx === state.todayDayIndex;
        const look = day.lookId ? getLookById(day.lookId) : null;
        const isRepeated = repeatInfo && day.lookId === repeatInfo.lookId && repeatInfo.days.some((d, i) => i > 0 && d.idx === idx);
        const dayLabel = `${formatDayShort(day.dayShort)}, ${day.dateNum} Des`;

        return `
          <article class="planner-card ${isToday ? 'planner-card--today' : ''}" data-planner-day="${idx}">
            <button
              type="button"
              class="planner-card-head"
              data-action="planner-pick-look"
              data-day-index="${idx}"
              aria-label="${escapeHtml(dayLabel)}${isToday ? ', hari ini' : ''}: ${escapeHtml(look ? look.name : 'belum ada look')}. ${look ? 'Ganti look' : 'Pasang look'}"
            >
              <span class="planner-date">
                <span class="text-label-small">${escapeHtml(formatDayShort(day.dayShort))}</span>
                <span class="text-title-medium tabular">${escapeHtml(day.dateNum)}</span>
              </span>
              <span class="planner-card-text">
                <span class="text-title-medium">${look ? escapeHtml(look.name) : 'Belum ada look'}</span>
                <span class="text-body-medium text-muted">${escapeHtml(day.event || 'Belum ada acara')}</span>
                <span class="planner-card-meta">
                  <span class="flex-row gap-1">${iconSvg(day.weatherIcon, 16)}<span class="text-label-small tabular">${escapeHtml(day.temp)} ${escapeHtml(day.weatherLabel || '')}</span></span>
                  ${isToday ? '<span class="pop-sticker pop-sticker--lime pop-sticker--sm text-label-small">Hari ini</span>' : ''}
                  ${isRepeated ? '<span class="pop-sticker pop-sticker--plain pop-sticker--sm text-label-small">Berulang</span>' : ''}
                </span>
              </span>
            </button>
            <button
              type="button"
              class="icon-btn planner-card-menu"
              data-action="planner-day-menu"
              data-day-index="${idx}"
              aria-label="Opsi untuk ${escapeHtml(dayLabel)}"
            >
              ${iconSvg('outline/more-vertical', 20)}
            </button>
            <button
              type="button"
              class="planner-card-body"
              data-action="planner-pick-look"
              data-day-index="${idx}"
              tabindex="-1"
              aria-hidden="true"
            >
              ${
                look
                  ? renderPieces(look)
                  : `<span class="planner-empty-slot">${iconSvg('outline/plus', 20)}<span class="text-body-medium">Pasang look</span></span>`
              }
            </button>
          </article>
        `;
      })
      .join('');

    bodyHtml = `
      ${bannerHtml}
      <div class="planner-list">
        ${daysHtml}
      </div>
    `;
  }

  const plannedCount = state.planner.filter((d) => d.lookId).length;

  return `
    <div class="screen screen-enter planner-screen">
      <div class="screen-scroll">
        <header class="flex-between gap-2 screen-header">
          <div class="flex-col">
            <h1 class="text-headline-medium">Planner</h1>
            <span class="planner-title">
              <span class="text-body-medium text-muted">7 – 13 Des</span>
              ${hasAnyLook ? `<span class="pop-sticker pop-sticker--lime pop-sticker--sm text-label-small tabular">${plannedCount}/7 siap</span>` : ''}
            </span>
          </div>
          <button type="button" class="btn btn-tonal btn-compact" data-action="planner-auto-fill">
            ${iconSvg('outline/sparkles', 20)}
            <span>Isi otomatis</span>
          </button>
        </header>

        ${bodyHtml}

        ${
          hasAnyLook
            ? `<button type="button" class="btn btn-danger-outlined" style="align-self: center;" data-action="planner-clear-week">Kosongkan minggu ini</button>`
            : ''
        }
      </div>
    </div>
  `;
}

function openLookPickerSheet(dayIndex, ctx) {
  const { planner, looks } = getState();
  const day = planner[dayIndex];

  ctx.openSheet({
    title: `Pilih look untuk ${formatDayShort(day.dayShort)}, ${day.dateNum} Des`,
    subtitle: day.event || 'Atur kombinasi harianmu',
    html:
      looks.length > 0
        ? `<div class="list-card">
            ${looks
              .map(
                (lk) => `
                  <button type="button" class="list-row" data-pick-look-id="${escapeHtml(lk.id)}">
                    ${renderLookCollage(lk.slots, { compact: true })}
                    <span class="list-row-text">
                      <span class="text-title-medium">${escapeHtml(lk.name)}</span>
                      <span class="text-body-medium list-row-subtitle">Dipakai ${lk.wearCount || 0}×</span>
                    </span>
                    ${day.lookId === lk.id ? iconSvg('outline/check', 20) : iconSvg('outline/chevron-right', 20)}
                  </button>
                `
              )
              .join('')}
          </div>
          <button type="button" class="btn btn-tonal btn-full" id="picker-go-padu">Racik look baru di Padu padan</button>`
        : `<button type="button" class="btn btn-filled btn-full" id="picker-go-padu">Buat look pertama di Padu padan</button>`,
    onMount: (body, close) => {
      onSheetClick(body, (e) => {
        if (e.target.closest('#picker-go-padu')) {
          close();
          ctx.navigate({ name: 'padu' });
          return;
        }
        const row = e.target.closest('[data-pick-look-id]');
        if (!row) return;
        assignLookToDay(dayIndex, row.dataset.pickLookId);
        close();
        ctx.render();
        ctx.showSnackbar(`Look dipasang untuk ${formatDayShort(day.dayShort)}, ${day.dateNum} Des`);
      });
    },
  });
}

export function handlePlannerAction(action, el, ctx) {
  if (action === 'planner-auto-fill') {
    const ok = autoFillPlanner();
    if (!ok) {
      ctx.showSnackbar('Buat minimal 1 look di Padu padan dulu', 'Buka Padu padan', () => {
        ctx.navigate({ name: 'padu' });
      });
      return true;
    }
    ctx.render();
    ctx.showSnackbar('Slot kosong minggu ini diisi otomatis');
    return true;
  }
  if (action === 'planner-clear-week') {
    const plannedCount = getState().planner.filter((d) => d.lookId).length;
    ctx.openConfirmDialog({
      title: 'Kosongkan planner minggu ini?',
      body: `${plannedCount} look dilepas dari jadwal 7–13 Des. Look-nya tetap tersimpan di Padu padan.`,
      confirmLabel: 'Kosongkan minggu ini',
      cancelLabel: 'Batal',
      onConfirm: () => {
        const undo = clearPlannerWeek();
        ctx.render();
        ctx.showSnackbar('Planner minggu ini dikosongkan', 'Urungkan', () => {
          undo();
          ctx.render();
        });
      },
    });
    return true;
  }
  if (action === 'planner-pick-look' || action === 'planner-replace-repeat') {
    openLookPickerSheet(Number(el.dataset.dayIndex || 0), ctx);
    return true;
  }
  if (action === 'planner-day-menu') {
    const dayIndex = Number(el.dataset.dayIndex || 0);
    const { planner } = getState();
    const day = planner[dayIndex];

    ctx.openSheet({
      title: `${formatDayShort(day.dayShort)}, ${day.dateNum} Des`,
      subtitle: day.event || 'Belum ada acara',
      html: `
        <div class="list-card">
          <button type="button" class="list-row" data-day-opt="pick">
            ${iconSvg('outline/sparkles', 20)}
            <span class="list-row-text"><span class="text-title-medium">Ganti look</span></span>
            ${iconSvg('outline/chevron-right', 20)}
          </button>
          <button type="button" class="list-row" data-day-opt="event">
            ${iconSvg('outline/pencil', 20)}
            <span class="list-row-text"><span class="text-title-medium">Edit catatan acara</span></span>
            ${iconSvg('outline/chevron-right', 20)}
          </button>
          <button type="button" class="list-row" data-day-opt="move">
            ${iconSvg('outline/arrow-up-down', 20)}
            <span class="list-row-text"><span class="text-title-medium">Pindah ke hari lain</span></span>
            ${iconSvg('outline/chevron-right', 20)}
          </button>
          ${
            day.lookId
              ? `<button type="button" class="list-row" data-day-opt="remove">
                  ${iconSvg('outline/trash', 20)}
                  <span class="list-row-text"><span class="text-title-medium" style="color: var(--on-surface-error);">Hapus look dari ${escapeHtml(formatDayShort(day.dayShort))}</span></span>
                </button>`
              : ''
          }
        </div>
      `,
      onMount: (body, close) => {
        onSheetClick(body, (e) => {
          const opt = e.target.closest('[data-day-opt]')?.dataset.dayOpt;
          if (!opt) return;
          // Follow-up sheets replace this one in place: closing first would let the
          // queued close event wipe the next sheet's body.
          if (opt === 'pick') {
            openLookPickerSheet(dayIndex, ctx);
          } else if (opt === 'event') {
            let nextEvent = day.event || '';
            ctx.openSheet({
              title: `Acara ${formatDayShort(day.dayShort)}, ${day.dateNum} Des`,
              html: `
                <div class="text-field-group">
                  <label for="planner-event-input" class="text-title-small">Nama acara</label>
                  <input id="planner-event-input" type="text" class="text-field-input" value="${escapeHtml(nextEvent)}" placeholder="Mis. Presentasi studio" />
                </div>
                <button type="button" class="btn btn-filled btn-full" id="save-event-btn">Simpan acara</button>
              `,
              onMount: (b2, c2) => {
                b2.querySelector('#planner-event-input').addEventListener('input', (ev) => {
                  nextEvent = ev.target.value;
                });
                b2.querySelector('#save-event-btn').addEventListener('click', () => {
                  assignLookToDay(dayIndex, day.lookId, nextEvent.trim());
                  c2();
                  ctx.render();
                });
              },
            });
          } else if (opt === 'move') {
            ctx.openSheet({
              title: `Tukar ${formatDayShort(day.dayShort)} dengan hari apa?`,
              html: `
                <div class="list-card">
                  ${planner
                    .map((target, tIdx) =>
                      tIdx === dayIndex
                        ? ''
                        : `<button type="button" class="list-row" data-move-to="${tIdx}">
                            <span class="list-row-text">
                              <span class="text-title-medium">${escapeHtml(formatDayShort(target.dayShort))}, ${escapeHtml(target.dateNum)} Des</span>
                              <span class="text-body-medium list-row-subtitle">${escapeHtml(target.event || 'Kosong')}</span>
                            </span>
                            ${iconSvg('outline/chevron-right', 20)}
                          </button>`
                    )
                    .join('')}
                </div>
              `,
              onMount: (b2, c2) => {
                onSheetClick(b2, (ev) => {
                  const targetBtn = ev.target.closest('[data-move-to]');
                  if (!targetBtn) return;
                  movePlannerDay(dayIndex, Number(targetBtn.dataset.moveTo));
                  c2();
                  ctx.render();
                  ctx.showSnackbar('Jadwal hari ditukar');
                });
              },
            });
          } else if (opt === 'remove') {
            close();
            const undo = removePlannerDay(dayIndex);
            ctx.render();
            ctx.showSnackbar(`Look dihapus dari ${formatDayShort(day.dayShort)}`, 'Urungkan', () => {
              undo();
              ctx.render();
            });
          }
        });
      },
    });
    return true;
  }
  return false;
}
