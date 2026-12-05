import { iconSvg } from './icons.js';
import { getItemById } from './state.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderTopAppBar({
  title = '',
  showBack = true,
  backAction = 'back',
  trailingIcon = '',
  trailingLabel = '',
  trailingAction = '',
}) {
  return `
    <header class="top-app-bar">
      <div class="top-app-bar-start">
        ${
          showBack
            ? `<button type="button" class="icon-btn" data-action="${escapeHtml(backAction)}" data-back aria-label="Kembali">
                ${iconSvg('outline/arrow-left', 24)}
              </button>`
            : '<div class="top-app-bar-slot"></div>'
        }
        ${title ? `<h1 class="text-title-large top-app-bar-title">${escapeHtml(title)}</h1>` : ''}
      </div>
      ${
        trailingIcon && trailingAction
          ? `<button type="button" class="icon-btn" data-action="${escapeHtml(trailingAction)}" aria-label="${escapeHtml(trailingLabel || 'Opsi')}">
              ${iconSvg(trailingIcon, 24)}
            </button>`
          : '<div class="top-app-bar-slot"></div>'
      }
    </header>
  `;
}

const NAV_TABS = [
  { id: 'beranda', label: 'Beranda', outline: 'outline/home', fill: 'fill/home' },
  { id: 'lemari', label: 'Lemari', outline: 'outline/hanger', fill: 'fill/hanger' },
  { id: 'planner', label: 'Planner', outline: 'outline/calendar-week', fill: 'fill/calendar-week' },
  { id: 'dampak', label: 'Dampak', outline: 'outline/leaf', fill: 'fill/leaf' },
];

// When the sliding pill (--dur-spring, see .bottom-nav::before) is close enough to its new tab for the
// icon to light up: the new tab's fill icon, colour and icon motion wait for it instead of leading it.
function navPillArrivalMs() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--dur-spring').trim();
  const ms = raw.endsWith('ms') ? parseFloat(raw) : parseFloat(raw) * 1000;
  return Number.isFinite(ms) ? Math.round(ms * 0.6) : 200;
}

// Switch the selected tab without replacing the bar, so the pill slides. The tab left behind goes
// back to its outline icon at once; the new tab gets its fill icon when the pill arrives, then
// onArrive runs (the caller attaches the icon's motion, which plays on the active tab).
export function updateNavigationBar(navEl, activeTab, onArrive) {
  clearTimeout(navEl._navIconTimer);
  let arriving = null;
  for (const tab of NAV_TABS) {
    const btn = navEl.querySelector(`[data-nav="${tab.id}"]`);
    if (!btn) continue;
    const active = tab.id === activeTab;
    const pill = btn.querySelector('.nav-tab-pill');
    if (active !== btn.hasAttribute('aria-current')) {
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    }
    const wanted = active ? tab.fill : tab.outline;
    if (!pill || pill.dataset.icon === wanted) continue;
    if (active) arriving = { pill, wanted };
    else {
      pill.dataset.icon = wanted;
      pill.innerHTML = iconSvg(wanted, 24);
    }
  }
  if (!arriving) return;
  const land = () => {
    arriving.pill.dataset.icon = arriving.wanted;
    arriving.pill.innerHTML = iconSvg(arriving.wanted, 24);
    if (typeof onArrive === 'function') onArrive();
  };
  const ms = navPillArrivalMs();
  if (ms) navEl._navIconTimer = setTimeout(land, ms);
  else land();
}

export function renderNavigationBar(activeTab) {
  const tabs = NAV_TABS;

  return tabs
    .map((tab) => {
      const active = tab.id === activeTab;
      const iconName = active ? tab.fill : tab.outline;
      return `
        <button
          type="button"
          class="nav-tab"
          data-nav="${tab.id}"
          ${active ? 'aria-current="page"' : ''}
        >
          <span class="nav-tab-pill" data-icon="${iconName}">${iconSvg(iconName, 24)}</span>
          <span class="text-label-medium">${escapeHtml(tab.label)}</span>
        </button>
      `;
    })
    .join('');
}

export function renderKartuCuaca({ icon = 'outline/cloud-sun', temp = '29°', condition = 'Cerah' }) {
  return `
    <div class="weather-pill" role="img" aria-label="Perkiraan cuaca ${escapeHtml(temp)} ${escapeHtml(condition)}">
      ${iconSvg(icon, 16)}
      <span class="text-label-large tabular">${escapeHtml(temp)}</span>
      <span class="text-body-medium text-muted">${escapeHtml(condition)}</span>
    </div>
  `;
}

export function renderKartuBaju(item, { badgeText = '', selectable = false, selected = false, compactMeta = '' } = {}) {
  const showBadge = badgeText || (item.monthsUnused >= 5 ? `${item.monthsUnused} bln` : '');
  const metaText = compactMeta || `Dipakai ${item.wearCount}× · ${item.lastWornShort || item.lastWorn}`;

  return `
    <div class="kartu-baju-wrap">
      <button
        type="button"
        class="kartu-baju"
        data-action="${selectable ? 'toggle-select-item' : 'open-item'}"
        data-item-id="${escapeHtml(item.id)}"
        ${selectable ? `aria-pressed="${selected ? 'true' : 'false'}"` : ''}
      >
        <div class="kartu-baju-media">
          <img src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.name)}" loading="lazy" />
          ${
            showBadge && !selectable
              ? `<span class="badge-lime text-label-medium">${escapeHtml(showBadge)}</span>`
              : ''
          }
        </div>
        <span class="text-title-small kartu-baju-name">${escapeHtml(item.name)}</span>
        <span class="text-label-small kartu-baju-meta tabular">${escapeHtml(metaText)}</span>
      </button>
      ${
        selectable
          ? `<span
              class="checkbox-overlay"
              aria-hidden="true"
              aria-checked="${selected ? 'true' : 'false'}"
              data-action="toggle-select-item"
              data-item-id="${escapeHtml(item.id)}"
            >
              <span class="checkbox-box">${selected ? iconSvg('outline/check', 16) : ''}</span>
            </span>`
          : ''
      }
    </div>
  `;
}

export function renderLookCollage(slots, { compact = false } = {}) {
  const slotOrder = ['Atasan', 'Bawahan', 'Sepatu', 'Aksesori'];
  const fallbackIcons = {
    Atasan: 'outline/shirt',
    Bawahan: 'outline/hanger',
    Sepatu: 'outline/footprints',
    Aksesori: 'outline/glasses',
  };

  const cells = slotOrder
    .map((key) => {
      const item = slots?.[key] ? getItemById(slots[key]) : null;
      if (item) {
        return `<div class="look-collage-cell"><img src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.name)}" loading="lazy" /></div>`;
      }
      return `<div class="look-collage-cell">${iconSvg(fallbackIcons[key], compact ? 16 : 24)}</div>`;
    })
    .join('');

  return `<div class="${compact ? 'planner-thumb' : 'look-collage'}">${cells}</div>`;
}

export function renderKartuLook(look, { action = 'open-look' } = {}) {
  const filledCount = Object.values(look.slots || {}).filter(Boolean).length;
  return `
    <button type="button" class="kartu-look" data-action="${escapeHtml(action)}" data-look-id="${escapeHtml(look.id)}">
      ${renderLookCollage(look.slots)}
      <div class="flex-col">
        <span class="text-title-medium">${escapeHtml(look.name)}</span>
        <span class="text-label-small text-subtle tabular">${filledCount} item · dipakai ${look.wearCount || 0}×</span>
      </div>
    </button>
  `;
}

export function renderEmptyState({ icon = 'outline/shirt', title, body, actionLabel = '', actionName = '', secondaryLabel = '', secondaryAction = '' }) {
  return `
    <div class="empty-state">
      <div class="icon-circle icon-circle--xl icon-circle--accent">
        ${iconSvg(icon, 28)}
      </div>
      <h2 class="text-headline-small">${escapeHtml(title)}</h2>
      <p class="text-body-medium empty-state-body">${escapeHtml(body)}</p>
      ${
        actionLabel && actionName
          ? `<button type="button" class="btn btn-filled" data-action="${escapeHtml(actionName)}">${escapeHtml(actionLabel)}</button>`
          : ''
      }
      ${
        secondaryLabel && secondaryAction
          ? `<button type="button" class="btn btn-text" data-action="${escapeHtml(secondaryAction)}">${escapeHtml(secondaryLabel)}</button>`
          : ''
      }
    </div>
  `;
}
