// skeletons.js — first-load skeletons for every route (references/screens/states.md).
// Each mirrors its screen's layout with the screen's own layout classes; blocks come from
// styles/skeleton.css. The app bar stays real so Kembali works while the screen loads.
import { renderTopAppBar } from './components.js';

const line = (style, w = '100%') =>
  `<span class="skeleton skeleton-text skeleton-text--${style}" style="--sk-w: ${w}"></span>`;
const box = (w, h, extra = '') =>
  `<span class="skeleton skeleton-box ${extra}" style="--sk-w: ${w}; --sk-h: ${h}"></span>`;
const media = (kind) => `<span class="skeleton skeleton-box skeleton-media-${kind}"></span>`;
const circle = (size = 'var(--space-10)') =>
  `<span class="skeleton skeleton-circle" style="--sk-size: ${size}"></span>`;
const chip = (w) => `<span class="skeleton skeleton-chip" style="--sk-w: ${w}"></span>`;
const button = (w = '100%', extra = '') =>
  `<span class="skeleton skeleton-button ${extra}" style="--sk-w: ${w}"></span>`;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

const CHIP_WIDTHS = ['3.5rem', '4.5rem', '4rem', '5rem', '4rem'];
const NAME_WIDTHS = ['80%', '64%', '72%'];

// Root: aria-busy + a status line for screen readers; everything drawn is aria-hidden.
function screen({ appBar = '', scrollClass = '', scrollStyle = '', body, bottom = '', bottomClass = '' }) {
  return `
    <div class="screen skeleton-screen" aria-busy="true">
      <p class="visually-hidden" role="status">Memuat…</p>
      ${appBar}
      <div class="screen-scroll ${scrollClass}" ${scrollStyle ? `style="${scrollStyle}"` : ''} aria-hidden="true">
        ${body}
      </div>
      ${bottom ? `<div class="pinned-bottom-bar ${bottomClass}" aria-hidden="true">${bottom}</div>` : ''}
    </div>
  `;
}

const kartuBaju = (i) => `
  <div class="kartu-baju-wrap">
    <div class="kartu-baju">
      ${media('baju')}
      ${line('body', NAME_WIDTHS[i % 3])}
      ${line('label', '48%')}
    </div>
  </div>`;

const listRow = (i) => `
  <div class="list-row">
    ${circle()}
    <span class="list-row-text flex-1">
      ${line('title', NAME_WIDTHS[i % 3])}
      ${line('body', '48%')}
    </span>
  </div>`;

const SKELETONS = {
  beranda: () =>
    screen({
      body: `
        <header class="flex-between screen-header">
          <div class="flex-col flex-1">${line('label', '7rem')}${line('title-l', '11rem')}</div>
          ${circle()}
        </header>
        <div class="week-strip">
          ${repeat(7, () => `<div class="week-strip-day">${line('label', '0.75rem')}${line('title', '1.5rem')}</div>`)}
        </div>
        <section class="surface-card flex-col gap-3">
          <div class="look-today-row">
            <div class="kartu-look look-today-card">
              ${box('7.5rem', '8rem')}
              <div class="flex-col">${line('title', '6rem')}${line('label', '3rem')}</div>
            </div>
            <div class="flex-col gap-2 look-today-info">
              ${line('title', '70%')}
              ${line('body', '90%')}
              ${box('6rem', '2rem', 'skeleton-pill')}
            </div>
          </div>
          ${button()}
        </section>
        <div class="flex-row gap-3">${button('auto', 'flex-1')}${button('auto', 'flex-1')}</div>
        ${box('100%', '4.5rem')}
      `,
    }),

  // mirrors the redesigned Lemari: title + count sticker, search, category circles,
  // "Kangen dipakai" polaroid row, then the two staggered columns of the collection
  lemari: () =>
    screen({
      scrollClass: 'screen-scroll--tight screen-scroll--with-fab',
      body: `
        <header class="flex-between screen-header" style="min-block-size: var(--space-12);">
          <div class="flex-row gap-2">${line('headline-m', '6.5rem')}${box('4rem', '1.75rem', 'skeleton-pill')}</div>
          ${line('body', '7rem')}
        </header>
        ${box('100%', 'var(--target)', 'skeleton-pill')}
        <div class="flex-row gap-4" style="overflow: hidden;">
          ${repeat(5, () => `<div class="flex-col gap-2" style="align-items: center;">${circle('3.5rem')}${line('label', '3rem')}</div>`)}
        </div>
        <div class="flex-col gap-1">${line('title', '8rem')}${line('body', '14rem')}</div>
        <div class="flex-row gap-3" style="overflow: hidden;">
          ${repeat(3, () => `<span class="skeleton skeleton-box" style="--sk-w: 7.5rem; --sk-h: 11rem; flex-shrink: 0;"></span>`)}
        </div>
        <div class="flex-between">${line('title', '6rem')}${line('label', '7rem')}</div>
        <div class="flex-row gap-3" style="align-items: flex-start;">
          <div class="flex-col gap-3 flex-1">${box('100%', '13rem')}${line('title', '80%')}${box('100%', '9rem')}</div>
          <div class="flex-col gap-3 flex-1">${box('100%', '9rem')}${line('title', '64%')}${box('100%', '13rem')}</div>
        </div>
      `,
    }),

  planner: () =>
    screen({
      scrollClass: 'screen-scroll--tight',
      body: `
        <header class="flex-between gap-2 screen-header">
          <div class="flex-col">${line('headline-m', '8rem')}${line('body', '10rem')}</div>
          ${button('7rem')}
        </header>
        <div class="flex-col gap-2">
          ${repeat(7, (i) => `
            <div class="planner-day-card">
              <div class="planner-day-col">${line('label', '1.5rem')}${line('title', '1.25rem')}</div>
              <div class="flex-row gap-3 flex-1 planner-day-main">
                <span class="skeleton skeleton-box" style="--sk-w: 3rem; --sk-h: 3rem; border-radius: var(--radius-m);"></span>
                <div class="flex-col flex-1" style="min-inline-size: 0;">
                  ${line('title', NAME_WIDTHS[i % 3])}
                  ${line('body', '56%')}
                  ${line('label', '2.5rem')}
                </div>
              </div>
              ${circle('var(--space-6)')}
            </div>`)}
        </div>
      `,
    }),

  dampak: () =>
    screen({
      body: `
        <header class="flex-row gap-3 screen-header">
          ${circle('var(--space-12)')}
          <div class="flex-col flex-1">${line('title', '50%')}${line('body', '80%')}</div>
          ${circle()}
        </header>
        <div class="skeleton-card gap-1" style="padding: var(--space-5);">
          ${line('body', '70%')}${line('display', '9rem')}${line('body', '55%')}
        </div>
        <div class="stats-row">
          ${repeat(3, () => `<div class="stat-tile">${circle()}${line('headline-s', '50%')}${line('label', '75%')}</div>`)}
        </div>
        <section class="flex-col gap-2">
          <div class="flex-between">${line('title', '9rem')}${line('body', '4.5rem')}</div>
          <div class="list-card">${repeat(3, listRow)}</div>
        </section>
      `,
    }),

  detail: () =>
    screen({
      appBar: renderTopAppBar({ title: '', showBack: true }),
      scrollClass: 'screen-scroll--flush',
      body: `
        ${box('100%', '15.5rem')}
        <div class="flex-col gap-2">
          ${line('headline-s', '65%')}
          <div class="chip-row">${CHIP_WIDTHS.slice(0, 4).map(chip).join('')}</div>
        </div>
        <div class="list-card">
          ${repeat(2, () => `<div class="list-row list-row--compact"><span class="flex-1">${line('body', '40%')}</span>${line('title', '4.5rem')}</div>`)}
        </div>
        ${button()}
        <section class="flex-col gap-2">
          ${line('title', '45%')}
          <div class="looks-grid">${repeat(2, () => `<div class="kartu-look">${media('look')}${line('title', '70%')}</div>`)}</div>
        </section>
      `,
      bottom: `${button('8rem')}${button('auto', 'flex-1')}`,
    }),

  padu: () =>
    screen({
      appBar: renderTopAppBar({ title: 'Padu padan', showBack: true }),
      scrollStyle: 'padding-top: var(--space-1);',
      body: `
        <div class="flex-between gap-2">${line('body', '55%')}${box('6rem', '2rem', 'skeleton-pill')}</div>
        <div class="padu-grid">
          ${repeat(4, () => `
            <div class="skeleton-card">
              <span class="skeleton skeleton-box skeleton-media-slot" style="border-radius: 0;"></span>
              <div class="slot-card-footer">${line('body', '50%')}${circle('var(--space-6)')}</div>
            </div>`)}
        </div>
      `,
      bottom: `${button('auto', 'flex-1')}${button('auto', 'flex-1')}`,
    }),

  lacak: () =>
    screen({
      appBar: renderTopAppBar({ title: 'Lacak donasi', showBack: true }),
      scrollStyle: 'padding-top: var(--space-1);',
      body: `
        <div class="surface-card flex-col gap-1">${line('title', '75%')}${line('body', '55%')}</div>
        <section class="flex-col gap-1">
          ${repeat(4, (i) => `
            <div class="timeline-step">
              <div class="timeline-rail-col">
                ${circle('var(--space-8)')}
                ${i < 3 ? '<div class="timeline-line"></div>' : ''}
              </div>
              <div class="timeline-content">${line('title', NAME_WIDTHS[i % 3])}${line('body', '45%')}</div>
            </div>`)}
        </section>
        ${box('100%', '3.5rem')}
      `,
      bottom: button(),
      bottomClass: 'pinned-bottom-bar--col',
    }),

  lepas: () =>
    screen({
      appBar: renderTopAppBar({ title: 'Lepas baju', showBack: true }),
      scrollStyle: 'padding-top: var(--space-1);',
      body: `
        <div class="flex-col gap-2">${line('label', '6rem')}<div class="step-rail"></div></div>
        <div class="flex-col gap-1">${line('headline-s', '85%')}${line('body', '100%')}${line('body', '60%')}</div>
        <div class="wardrobe-grid">${repeat(6, kartuBaju)}</div>
      `,
      bottom: button(),
    }),

  tambah: () => generic(renderTopAppBar({ title: 'Tambah baju', showBack: true })),
  onboarding: () => generic(''),
};

// Simple shape for the flows that are mostly one hero and one action.
function generic(appBar) {
  return screen({
    appBar,
    body: `
      ${box('100%', '15.5rem')}
      <div class="flex-col gap-1">${line('headline-s', '75%')}${line('body', '100%')}${line('body', '65%')}</div>
      <div class="flex-col gap-2">${repeat(3, () => `<span class="skeleton skeleton-box" style="--sk-h: var(--field-min); border-radius: var(--radius-m);"></span>`)}</div>
    `,
    bottom: button(),
  });
}

/** HTML string for the loading skeleton of a route; unknown routes get the generic shape. */
export function renderSkeleton(routeName) {
  return (SKELETONS[routeName] || (() => generic('')))();
}
