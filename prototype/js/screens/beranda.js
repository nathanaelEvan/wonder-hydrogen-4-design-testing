import { iconSvg } from '../icons.js';
import {
  escapeHtml,
  renderKartuCuaca,
  renderLookCollage,
  renderEmptyState,
} from '../components.js';
import {
  getState,
  getLookById,
  getRarelyUsedItems,
  wearLookToday,
} from '../state.js';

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

export function renderBeranda() {
  const state = getState();
  const firstName = state.userName.split(' ')[0] || 'Kamu';
  const todayPlan = state.planner[state.todayDayIndex] || state.planner[0];
  const todayLook = todayPlan?.lookId ? getLookById(todayPlan.lookId) : null;
  const rarelyUsed = getRarelyUsedItems();
  const isAlreadyWorn = todayLook && state.wornTodayLookId === todayLook.id;

  const stripHtml = state.planner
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
    const filledCount = Object.values(todayLook.slots || {}).filter(Boolean).length;
    mainHeroHtml = `
      <section class="surface-card flex-col gap-3" aria-label="Look hari ini">
        <div class="look-today-row">
          <button
            type="button"
            class="kartu-look look-today-card"
            data-action="open-look-in-padu"
            data-look-id="${escapeHtml(todayLook.id)}"
            aria-label="${escapeHtml(todayLook.name)}, ${filledCount} item. Buka di Padu padan"
          >
            ${renderLookCollage(todayLook.slots, { compact: true })}
            <div class="flex-col">
              <span class="text-title-medium">${escapeHtml(todayLook.name)}</span>
              <span class="text-label-small text-subtle tabular">${filledCount} item</span>
            </div>
          </button>
          <div class="flex-col gap-2 look-today-info">
            <h2 class="text-title-medium">Look hari ini</h2>
            <p class="text-body-medium text-muted">${escapeHtml(todayPlan.event || 'Aktivitas harian')}</p>
            <div>
              ${renderKartuCuaca({
                icon: todayPlan.weatherIcon,
                temp: todayPlan.temp,
                condition: todayPlan.weatherLabel,
              })}
            </div>
          </div>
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

  return `
    <div class="screen screen-enter">
      <div class="screen-scroll">
        <header class="flex-between screen-header">
          <div class="flex-col">
            <span class="text-label-small text-muted">${escapeHtml(getFormattedToday())}</span>
            <h1 class="text-title-large">${escapeHtml(getGreetingPrefix())}, ${escapeHtml(firstName)}</h1>
          </div>
          <button type="button" class="icon-btn" data-action="go-dampak" aria-label="Ringkasan dampak dan profil">
            ${iconSvg('outline/user', 24)}
          </button>
        </header>

        <div class="week-strip" role="region" aria-label="Jadwal minggu ini">
          ${stripHtml}
        </div>

        ${mainHeroHtml}

        <div class="flex-row gap-3">
          <button type="button" class="btn btn-tonal flex-1" data-action="go-tambah">
            ${iconSvg('outline/camera', 20)}
            <span>Tambah baju</span>
          </button>
          <button type="button" class="btn btn-tonal flex-1" data-action="go-padu">
            ${iconSvg('outline/shuffle', 20)}
            <span>Padu padan</span>
          </button>
        </div>

        ${
          rarelyUsed.length > 0
            ? `<button type="button" class="banner-accent" data-action="go-lepas">
                <span class="icon-circle icon-circle--accent">
                  ${iconSvg('outline/clock', 20)}
                </span>
                <span class="flex-col flex-1">
                  <span class="text-title-medium">${rarelyUsed.length} baju belum dipakai 6 bulan</span>
                  <span class="text-body-medium">Pakai lagi, atau lepas ke yang butuh</span>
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
