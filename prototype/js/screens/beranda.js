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
  getRarelyUsedItems,
  wearLookToday,
} from '../state.js';

const SLOT_ORDER = ['Atasan', 'Bawahan', 'Sepatu', 'Aksesori'];

// The look's pieces with photos, in wearing order: the hero board lays them out like a flat lay.
function lookPieces(look) {
  return SLOT_ORDER.map((slot) => (look.slots?.[slot] ? getItemById(look.slots[slot]) : null)).filter(
    (it) => it && it.photo
  );
}

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 11) return 'Pagi';
  if (hour < 15) return 'Siang';
  if (hour < 18) return 'Sore';
  return 'Malam';
}

function formatDayShort(dayShort) {
  const s = String(dayShort || '');
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

function getFormattedToday() {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    })
      .format(new Date());
  } catch {
    return 'Sabtu, 5 Des';
  }
}

// The week pager: the planner's week (7–13 Des) with the week before and two after, one page each.
// Swipe (scroll-snap) or the ‹ › buttons move a whole week; only the planner's week opens a day.
const DAY_LETTERS = ['S', 'S', 'R', 'K', 'J', 'S', 'M'];
const DAY_NAMES = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const WEEK_ONE = new Date(2026, 11, 7); // Senin, 7 Des 2026: the planner's week
const CURRENT_WEEK = 1;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const WEEKS = [-1, 0, 1, 2].map((offset) => {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(WEEK_ONE);
    d.setDate(d.getDate() + offset * 7 + i);
    return d;
  });
  const first = days[0];
  const last = days[6];
  const range =
    first.getMonth() === last.getMonth()
      ? `${first.getDate()} – ${last.getDate()} ${MONTHS[last.getMonth()]}`
      : `${first.getDate()} ${MONTHS[first.getMonth()]} – ${last.getDate()} ${MONTHS[last.getMonth()]}`;
  const label = offset === 0 ? `Minggu ini · ${range}` : offset === -1 ? `Minggu lalu · ${range}` : range;
  return { days, label };
});

function renderOtherWeek(week, w) {
  return `
    <div class="week-strip week-page week-page--other" data-week="${w}" role="group" aria-label="${escapeHtml(week.label)}">
      ${week.days
        .map(
          (d, i) => `
            <div class="week-strip-day" aria-label="${DAY_NAMES[i]} ${d.getDate()} ${MONTHS[d.getMonth()]}">
              <span class="text-label-small" aria-hidden="true">${DAY_LETTERS[i]}</span>
              <span class="text-title-medium tabular" aria-hidden="true">${d.getDate()}</span>
            </div>`
        )
        .join('')}
    </div>`;
}

// Opens on the planner's week; keeps the label in step with the page in view; ‹ › page by a week.
export function bindBerandaEvents(root) {
  const pager = root.querySelector('[data-week-pager]');
  const label = root.querySelector('#week-pager-label');
  if (!pager || !label) return;
  const pageAt = (i) => pager.querySelector(`[data-week="${i}"]`);
  const currentIndex = () => {
    let best = 0;
    let bestDist = Infinity;
    for (const page of pager.children) {
      const dist = Math.abs(page.offsetLeft - pager.offsetLeft - pager.scrollLeft);
      if (dist < bestDist) {
        bestDist = dist;
        best = Number(page.dataset.week);
      }
    }
    return best;
  };
  const sync = () => {
    const i = currentIndex();
    if (label.textContent !== WEEKS[i].label) label.textContent = WEEKS[i].label;
    root.querySelector('[data-week-step="-1"]').disabled = i === 0;
    root.querySelector('[data-week-step="1"]').disabled = i === WEEKS.length - 1;
  };
  if (!pager.dataset.bound) {
    pager.dataset.bound = '1';
    const start = pageAt(CURRENT_WEEK);
    if (start) pager.scrollLeft = start.offsetLeft - pager.offsetLeft;
    let t = 0;
    pager.addEventListener('scroll', () => {
      cancelAnimationFrame(t);
      t = requestAnimationFrame(sync);
    }, { passive: true });
    for (const btn of root.querySelectorAll('[data-week-step]')) {
      btn.addEventListener('click', () => {
        const target = pageAt(Math.min(WEEKS.length - 1, Math.max(0, currentIndex() + Number(btn.dataset.weekStep))));
        if (!target) return;
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        pager.scrollTo({ left: target.offsetLeft - pager.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
      });
    }
  }
  sync();
}

export function renderBeranda() {
  const state = getState();
  const firstName = state.userName.split(' ')[0] || 'Kamu';
  const todayPlan = state.planner[state.todayDayIndex] || state.planner[0];
  const todayLook = todayPlan?.lookId ? getLookById(todayPlan.lookId) : null;
  const rarelyUsed = getRarelyUsedItems();
  const isAlreadyWorn = todayLook && state.wornTodayLookId === todayLook.id;

  const currentWeekHtml = state.planner
    .map((day, idx) => {
      const isToday = idx === state.todayDayIndex;
      const letter = day.dayShort.slice(0, 1);
      return `
        <button
          type="button"
          class="week-strip-day ${isToday ? 'week-strip-day--today' : ''}"
          data-action="beranda-open-day"
          data-day-index="${idx}"
          aria-label="${escapeHtml(formatDayShort(day.dayShort))} ${escapeHtml(day.dateNum)}${isToday ? ', hari ini' : ''}"
        >
          <span class="text-label-small">${escapeHtml(letter)}</span>
          <span class="text-title-medium tabular">${escapeHtml(day.dateNum)}</span>
        </button>
      `;
    })
    .join('');

  let mainHeroHtml = '';
  if (state.items.length === 0) {
    mainHeroHtml = `
      <div class="surface-card">
        ${renderEmptyState({
          icon: 'outline/shirt',
          title: 'Lemarimu masih kosong',
          body: 'Foto 5 baju favoritmu dulu. Setelah itu kami bisa racik look harian dari yang kamu punya.',
          actionLabel: 'Foto baju pertama',
          actionName: 'go-tambah',
        })}
      </div>
    `;
  } else if (!todayLook) {
    mainHeroHtml = `
      <div class="surface-card">
        ${renderEmptyState({
          icon: 'outline/sparkles',
          title: 'Belum ada look untuk hari ini',
          body: 'Racik kombinasi baru dari baju di lemarimu atau pasang look dari Planner.',
          actionLabel: 'Racik look hari ini',
          actionName: 'go-padu',
        })}
      </div>
    `;
  } else {
    const pieces = lookPieces(todayLook);
    const filledCount = Object.values(todayLook.slots || {}).filter(Boolean).length;
    const board = pieces.length
      ? pieces
          .map(
            (it, i) => `
              <button
                type="button"
                class="beranda-board-piece beranda-board-piece--${i + 1}"
                data-action="beranda-open-item"
                data-item-id="${escapeHtml(it.id)}"
                aria-label="Lihat foto ${escapeHtml(it.name)}"
              >
                <img src="${escapeHtml(it.photo)}" alt="" loading="lazy" />
              </button>`
          )
          .join('')
      : renderLookCollage(todayLook.slots);
    mainHeroHtml = `
      <section class="beranda-hero" aria-labelledby="beranda-hero-title">
        <div class="beranda-hero-top">
          <span class="pop-sticker pop-sticker--lime text-label-large">Look hari ini</span>
          <span class="pop-sticker pop-sticker--plain text-label-large tabular">
            ${iconSvg(todayPlan.weatherIcon, 20)}
            <span>${escapeHtml(todayPlan.temp)} ${escapeHtml(todayPlan.weatherLabel || '')}</span>
          </span>
        </div>
        <div class="beranda-board beranda-board--${Math.min(pieces.length, 4)}" role="group" aria-label="Isi ${escapeHtml(todayLook.name)}">${board}</div>
        <div class="beranda-hero-row">
          <div class="beranda-hero-text">
            <h2 id="beranda-hero-title" class="text-title-medium">${escapeHtml(todayLook.name)}</h2>
            <p class="text-body-medium text-muted">${escapeHtml(todayPlan.event || 'Aktivitas harian')}</p>
          </div>
          <button
            type="button"
            class="btn btn-text btn-compact beranda-hero-edit"
            data-action="open-look-in-padu"
            data-look-id="${escapeHtml(todayLook.id)}"
            aria-label="Ubah ${escapeHtml(todayLook.name)} di Padu padan"
          >Ubah</button>
        </div>
        <button
          type="button"
          class="btn ${isAlreadyWorn ? 'btn-tonal' : 'btn-filled'} btn-full"
          data-action="wear-today-look"
          data-look-id="${escapeHtml(todayLook.id)}"
        >
          ${isAlreadyWorn ? `${iconSvg('outline/check', 20)}<span>Sudah dipakai hari ini</span>` : 'Pakai look ini'}
        </button>
      </section>
    `;
  }

  const kangenPhotos = rarelyUsed.filter((it) => it.photo).slice(0, 3);

  return `
    <div class="screen screen-enter beranda-screen">
      <div class="screen-scroll">
        <header class="flex-between screen-header">
          <div class="flex-col">
            <span class="text-label-small text-muted">${escapeHtml(getFormattedToday())}</span>
            <h1 class="text-headline-medium">${escapeHtml(getGreetingPrefix())}, ${escapeHtml(firstName)}</h1>
          </div>
          <button type="button" class="icon-btn beranda-avatar" data-action="go-dampak" aria-label="Ringkasan dampak dan profil">
            ${iconSvg('outline/user', 24)}
          </button>
        </header>

        <section class="week-pager-wrap" aria-label="Kalender mingguan">
          <div class="week-pager-head">
            <span class="text-label-small text-muted tabular" id="week-pager-label" aria-live="polite">${escapeHtml(WEEKS[CURRENT_WEEK].label)}</span>
            <div class="flex-row">
              <button type="button" class="icon-btn week-pager-prev" data-week-step="-1" aria-label="Minggu sebelumnya">
                ${iconSvg('outline/chevron-right', 20)}
              </button>
              <button type="button" class="icon-btn" data-week-step="1" aria-label="Minggu berikutnya">
                ${iconSvg('outline/chevron-right', 20)}
              </button>
            </div>
          </div>
          <div class="week-pager" data-week-pager>
            ${WEEKS.map((week, w) =>
              w === CURRENT_WEEK
                ? `<div class="week-strip week-page" data-week="${w}" role="group" aria-label="${escapeHtml(week.label)}">${currentWeekHtml}</div>`
                : renderOtherWeek(week, w)
            ).join('')}
          </div>
        </section>

        ${mainHeroHtml}

        <div class="beranda-tiles">
          <button type="button" class="beranda-tile beranda-tile--brand" data-action="go-tambah">
            <span class="beranda-tile-icon">${iconSvg('outline/camera', 24)}</span>
            <span class="flex-col">
              <span class="text-title-medium">Tambah baju</span>
              <span class="text-label-small tabular">${state.items.length} baju di lemari</span>
            </span>
          </button>
          <button type="button" class="beranda-tile beranda-tile--lime" data-action="go-padu">
            <span class="beranda-tile-icon">${iconSvg('outline/shuffle', 24)}</span>
            <span class="flex-col">
              <span class="text-title-medium">Padu padan</span>
              <span class="text-label-small tabular">${state.looks.length} look tersimpan</span>
            </span>
          </button>
        </div>

        ${
          rarelyUsed.length > 0
            ? `<button type="button" class="beranda-kangen" data-action="go-lepas">
                <span class="beranda-kangen-fan" aria-hidden="true">
                  ${
                    kangenPhotos.length
                      ? kangenPhotos.map((it) => `<span class="beranda-kangen-photo"><img src="${escapeHtml(it.photo)}" alt="" loading="lazy" /></span>`).join('')
                      : `<span class="icon-circle icon-circle--accent">${iconSvg('outline/clock', 20)}</span>`
                  }
                </span>
                <span class="flex-col beranda-kangen-text">
                  <span class="text-title-medium">${rarelyUsed.length} baju kangen dipakai</span>
                  <span class="text-body-medium">Nganggur 6 bulan. Pakai lagi, atau lepas ke yang butuh</span>
                </span>
                ${iconSvg('outline/chevron-right', 20)}
              </button>`
            : ''
        }
      </div>
    </div>
  `;
}

export function handleBerandaAction(action, el, ctx) {
  if (action === 'beranda-open-day') {
    ctx.navigate({ name: 'planner', focusDay: Number(el.dataset.dayIndex || 0) });
    return true;
  }
  if (action === 'wear-today-look') {
    const lookId = el.dataset.lookId;
    const undo = wearLookToday(lookId);
    if (undo) {
      ctx.showSnackbar('Pemakaian hari ini dicatat', 'Urungkan', () => {
        undo();
        ctx.render();
      });
    }
    ctx.render();
    return true;
  }
  if (action === 'beranda-open-item') {
    ctx.navigate({ name: 'detail', itemId: el.dataset.itemId });
    return true;
  }
  if (action === 'open-look-in-padu') {
    ctx.navigate({ name: 'padu', lookId: el.dataset.lookId });
    return true;
  }
  if (action === 'go-tambah') {
    ctx.navigate({ name: 'tambah', mode: 'camera' });
    return true;
  }
  if (action === 'go-padu') {
    ctx.navigate({ name: 'padu' });
    return true;
  }
  if (action === 'go-lepas') {
    ctx.navigate({ name: 'lepas', step: 1 });
    return true;
  }
  if (action === 'go-dampak') {
    ctx.navigate({ name: 'dampak' });
    return true;
  }
  return false;
}
