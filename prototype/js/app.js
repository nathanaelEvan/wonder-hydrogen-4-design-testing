import { getState, completeOnboarding, resetToEmptyWardrobe } from './state.js';
import { attachKubaiMotions } from './icons.js';
import { escapeHtml, renderNavigationBar, updateNavigationBar } from './components.js';
import { renderOnboarding, handleOnboardingAction } from './screens/onboarding.js';
import { renderBeranda, bindBerandaEvents, handleBerandaAction } from './screens/beranda.js';
import { renderLemari, bindLemariEvents, handleLemariAction } from './screens/lemari.js';
import { renderTambah, bindTambahEvents, handleTambahAction, resetTambahDraft } from './screens/tambah.js';
import { renderDetail, handleDetailAction } from './screens/detail.js';
import { renderPadu, handlePaduAction, shuffleUnlocked } from './screens/padu.js';
import { renderPlanner, bindPlannerEvents, handlePlannerAction } from './screens/planner.js';
import { renderLepas, bindLepasEvents, handleLepasAction } from './screens/lepas.js';
import { renderLacak, handleLacakAction } from './screens/lacak.js';
import { renderDampak, handleDampakAction } from './screens/dampak.js';
import { renderSkeleton } from './skeletons.js';
import { attachPullToRefresh } from './pull-refresh.js';

const MAIN_TABS = new Set(['beranda', 'lemari', 'planner', 'dampak']);

const ROUTE_TITLES = {
  onboarding: 'Selamat Datang | Lemari Muter',
  beranda: 'Beranda | Lemari Muter',
  lemari: 'Lemari | Lemari Muter',
  tambah: 'Tambah Baju | Lemari Muter',
  detail: 'Detail Baju | Lemari Muter',
  padu: 'Padu Padan | Lemari Muter',
  planner: 'Planner | Lemari Muter',
  lepas: 'Lepas Baju | Lemari Muter',
  lacak: 'Lacak Donasi | Lemari Muter',
  dampak: 'Dampak & Profil | Lemari Muter',
};

const mainEl = document.getElementById('main-content');
const bottomNavEl = document.getElementById('bottom-nav');
const snackbarRegionEl = document.getElementById('snackbar-region');
const sheetEl = document.getElementById('app-sheet');
const sheetTitleEl = document.getElementById('sheet-title');
const sheetSubtitleEl = document.getElementById('sheet-subtitle');
let sheetBodyEl = document.getElementById('sheet-body');
const sheetGrabEl = sheetEl.querySelector('.sheet-grab');
const announcerEl = document.getElementById('app-announcer');
const dialogEl = document.getElementById('app-dialog');
const dialogTitleEl = document.getElementById('dialog-title');
const dialogBodyEl = document.getElementById('dialog-body');
const dialogCancelBtn = document.getElementById('dialog-cancel-btn');
const dialogConfirmBtn = document.getElementById('dialog-confirm-btn');

let routeSeq = 1;
let renderedSeq = 0;
let routeHistory = [];
// Deep link for demos and the design checker: ?screen=detail&item=item-kaos-putih, ?screen=lemari&empty,
// ?screen=lepas&step=2, ?screen=padu&look=look-kuliah-santai. Without it the app opens as usual.
const DEEP_LINK_SCREENS = new Set(['onboarding', 'beranda', 'lemari', 'tambah', 'detail', 'padu', 'planner', 'lepas', 'lacak', 'dampak']);
function initialRoute() {
  const query = new URLSearchParams(location.search);
  const screen = query.get('screen');
  if (screen && DEEP_LINK_SCREENS.has(screen)) {
    if (query.has('empty')) resetToEmptyWardrobe();
    if (screen !== 'onboarding' && !getState().onboarded) completeOnboarding();
    const route = { name: screen, _seq: 1 };
    if (query.has('step')) route.step = Number(query.get('step')) || 0;
    if (query.has('item')) route.itemId = query.get('item');
    if (query.has('look')) route.lookId = query.get('look');
    return route;
  }
  return getState().onboarded ? { name: 'beranda', _seq: 1 } : { name: 'onboarding', step: 0, _seq: 1 };
}
let currentRoute = initialRoute();
let snackbarTimer = null;
let snackbarCallback = null;
let dialogConfirmHandler = null;

// Light-dismiss fallback for browsers without <dialog closedby="any">
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dlg of [sheetEl, dialogEl]) {
    let pressedOutside = false;
    dlg.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, dlg);
    });
    dlg.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dlg)) dlg.close();
    });
  }
}

let sheetAbort = null;

sheetEl.addEventListener('close', () => {
  sheetEl.returnValue = '';
  sheetEl.style.removeProperty('--sheet-y');
  // 'close' fires a task later: if the sheet was reopened meanwhile, keep the new content.
  if (sheetEl.open) return;
  sheetAbort?.abort();
  sheetAbort = null;
  sheetBodyEl.innerHTML = '';
});

dialogEl.addEventListener('close', () => {
  const result = dialogEl.returnValue;
  dialogEl.returnValue = '';
  if (result === 'confirm' && typeof dialogConfirmHandler === 'function') {
    const fn = dialogConfirmHandler;
    dialogConfirmHandler = null;
    fn();
  } else {
    dialogConfirmHandler = null;
  }
});

function setColorScheme(value) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  try {
    if (value === 'light dark') {
      localStorage.removeItem('lemari-muter-color-scheme');
    } else {
      localStorage.setItem('lemari-muter-color-scheme', value);
    }
  } catch {}
  if (meta) meta.content = value;
}

window.addEventListener('storage', (e) => {
  if (e.key === 'lemari-muter-color-scheme') {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = e.newValue || 'light dark';
  }
});

function showSnackbar(message, actionLabel = '', onAction = null) {
  if (snackbarTimer) {
    clearTimeout(snackbarTimer);
    snackbarTimer = null;
  }
  snackbarCallback = onAction;
  snackbarRegionEl.innerHTML = `
    <div class="snackbar">
      <span class="text-body-medium">${escapeHtml(message)}</span>
      ${
        actionLabel && onAction
          ? `<button type="button" class="snackbar-action text-label-large" id="snackbar-action-btn">${escapeHtml(actionLabel)}</button>`
          : ''
      }
    </div>
  `;
  const btn = snackbarRegionEl.querySelector('#snackbar-action-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      const fn = snackbarCallback;
      snackbarRegionEl.innerHTML = '';
      snackbarCallback = null;
      if (fn) fn();
    });
  }
  // An action needs time to be read and reached (WCAG 2.2.1): 4.5s plain, 8s with an action.
  snackbarTimer = setTimeout(() => {
    snackbarRegionEl.innerHTML = '';
    snackbarCallback = null;
  }, actionLabel && onAction ? 8000 : 4500);
}

// Polite announcement for loading stages and in-place changes (screens/states.md).
function announce(message) {
  if (!announcerEl) return;
  announcerEl.textContent = '';
  requestAnimationFrame(() => {
    announcerEl.textContent = message;
  });
}

function openSheet({ title, subtitle = '', html, onMount }) {
  // A fresh body and AbortController per sheet, so listeners added by an earlier onMount
  // do not pile up (opening while open replaces the content in place).
  sheetAbort?.abort();
  sheetAbort = new AbortController();
  const freshBody = sheetBodyEl.cloneNode(false);
  sheetBodyEl.replaceWith(freshBody);
  sheetBodyEl = freshBody;
  sheetTitleEl.textContent = title;
  if (subtitle) {
    sheetSubtitleEl.textContent = subtitle;
    sheetSubtitleEl.hidden = false;
  } else {
    sheetSubtitleEl.hidden = true;
    sheetSubtitleEl.textContent = '';
  }
  sheetBodyEl.innerHTML = html;
  attachKubaiMotions(sheetBodyEl);
  if (!sheetEl.open) sheetEl.showModal();
  if (typeof onMount === 'function') {
    onMount(sheetBodyEl, () => sheetEl.close(), sheetAbort.signal);
  }
}

function openConfirmDialog({ title, body, confirmLabel = 'Hapus', cancelLabel = 'Batal', onConfirm }) {
  dialogTitleEl.textContent = title;
  dialogBodyEl.textContent = body;
  dialogConfirmBtn.textContent = confirmLabel;
  dialogCancelBtn.textContent = cancelLabel;
  dialogConfirmHandler = onConfirm;
  if (!dialogEl.open) dialogEl.showModal();
}

function navigate(nextRoute, { replace = false, resetBase = null, clearHistory = false } = {}) {
  if (currentRoute.name === 'tambah' && nextRoute.name !== 'tambah') {
    resetTambahDraft();
  }
  const prev = routeHistory[routeHistory.length - 1];
  if (clearHistory) {
    routeHistory = [];
  } else if (resetBase) {
    routeHistory = [resetBase];
  } else if (prev && sameRoute(prev, nextRoute)) {
    // Never the same screen twice in a row: going to exactly the previous screen steps back.
    routeHistory.pop();
  } else if (!replace && currentRoute.name !== nextRoute.name) {
    routeHistory.push(currentRoute);
    if (routeHistory.length > 20) routeHistory.shift();
  }
  routeSeq += 1;
  currentRoute = { ...nextRoute, _seq: routeSeq };
  render();
  const scroller = mainEl.querySelector('.screen-scroll, .onboarding-screen');
  if (scroller) scroller.scrollTop = 0;
}

function goBack() {
  if (currentRoute.name === 'tambah') {
    resetTambahDraft();
  }
  const prev = routeHistory.pop();
  if (prev) {
    currentRoute = prev;
  } else {
    routeSeq += 1;
    currentRoute = { name: 'beranda', _seq: routeSeq };
  }
  render();
}

function sameRoute(a, b) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  keys.delete('_seq');
  for (const k of keys) {
    if (JSON.stringify(a[k] ?? null) !== JSON.stringify(b[k] ?? null)) return false;
  }
  return true;
}

// ---- System / browser back agrees with the app's back -------------------------------
// One guard history entry sits above the page while the app has somewhere to go back to.
// System back pops it; popstate then runs exactly what the on-screen back control does.
let guardArmed = history.state?.lemariMuterGuard === true;
let ignoreNextPop = false;

function canGoBack() {
  if (routeHistory.length > 0) return true;
  if (mainEl.querySelector('[data-back]')) return true;
  return currentRoute.name !== 'beranda' && currentRoute.name !== 'onboarding';
}

function syncHistoryGuard() {
  const want = canGoBack();
  if (want && !guardArmed) {
    history.pushState({ lemariMuterGuard: true }, '');
    guardArmed = true;
  } else if (!want && guardArmed) {
    guardArmed = false;
    ignoreNextPop = true;
    history.back();
  }
}

window.addEventListener('popstate', () => {
  if (ignoreNextPop) {
    ignoreNextPop = false;
    return;
  }
  guardArmed = false;
  if (dialogEl.open) {
    dialogEl.close('cancel');
  } else if (sheetEl.open) {
    sheetEl.close();
  } else {
    const backControl = mainEl.querySelector('[data-back]');
    if (backControl) backControl.click();
    else if (canGoBack()) goBack();
  }
  syncHistoryGuard();
});

const ctx = {
  get route() {
    return currentRoute;
  },
  navigate,
  goBack,
  render,
  openSheet,
  openConfirmDialog,
  showSnackbar,
  announce,
  setColorScheme,
};

// Identifies a control so focus can come back to it after an in-place re-render.
function focusKeyOf(el) {
  if (!el || el === document.body || !mainEl.contains(el)) return null;
  if (el.id) return `#${CSS.escape(el.id)}`;
  const action = el.getAttribute('data-action');
  if (!action) return null;
  let sel = `[data-action="${CSS.escape(action)}"]`;
  for (const attr of el.getAttributeNames()) {
    if (attr.startsWith('data-') && attr !== 'data-action') {
      sel += `[${attr}="${CSS.escape(el.getAttribute(attr))}"]`;
    }
  }
  return sel;
}

// render({ freshScreen: true }) for a step change inside one route (a new screen to the user).
function render({ freshScreen = false } = {}) {
  document.title = ROUTE_TITLES[currentRoute.name] || 'Lemari Muter';

  // Re-rendering the same screen (a chip, a step, a toggle) keeps its scroll, focus and
  // does not replay the screen's entrance motion.
  const sameScreen = !freshScreen && renderedSeq === currentRoute._seq;
  const prevScroller = mainEl.querySelector('.screen-scroll, .onboarding-screen');
  const prevScrollTop = sameScreen && prevScroller ? prevScroller.scrollTop : 0;
  const prevFocusKey = sameScreen ? focusKeyOf(document.activeElement) : null;
  const focusWasInApp = mainEl.contains(document.activeElement) || bottomNavEl.contains(document.activeElement);

  let html = '';
  switch (currentRoute.name) {
    case 'onboarding':
      html = renderOnboarding(ctx);
      break;
    case 'beranda':
      html = renderBeranda(ctx);
      break;
    case 'lemari':
      html = renderLemari(ctx);
      break;
    case 'tambah':
      html = renderTambah(ctx);
      break;
    case 'detail':
      html = renderDetail(ctx);
      break;
    case 'padu':
      html = renderPadu(ctx);
      break;
    case 'planner':
      html = renderPlanner(ctx);
      break;
    case 'lepas':
      html = renderLepas(ctx);
      break;
    case 'lacak':
      html = renderLacak(ctx);
      break;
    case 'dampak':
      html = renderDampak(ctx);
      break;
    default:
      html = renderBeranda(ctx);
  }

  mainEl.innerHTML = html;

  if (sameScreen) {
    mainEl.querySelector('.screen-enter')?.classList.remove('screen-enter');
    const scroller = mainEl.querySelector('.screen-scroll, .onboarding-screen');
    if (scroller) scroller.scrollTop = prevScrollTop;
    if (prevFocusKey) mainEl.querySelector(prevFocusKey)?.focus({ preventScroll: true });
  } else if (renderedSeq !== 0 && focusWasInApp && !bottomNavEl.contains(document.activeElement)) {
    // A new screen: the pressed control is gone, so focus moves to the new screen's content.
    mainEl.focus({ preventScroll: true });
  }
  renderedSeq = currentRoute._seq;

  if (MAIN_TABS.has(currentRoute.name)) {
    if (bottomNavEl.hidden || !bottomNavEl.firstElementChild) {
      bottomNavEl.hidden = false;
      bottomNavEl.innerHTML = renderNavigationBar(currentRoute.name);
    } else {
      // Update in place so the active pill fades in instead of cutting (rule 14).
      updateNavigationBar(bottomNavEl, currentRoute.name, () => attachKubaiMotions(bottomNavEl));
    }
  } else {
    bottomNavEl.hidden = true;
    bottomNavEl.innerHTML = '';
  }

  if (MAIN_TABS.has(currentRoute.name)) {
    attachPullToRefresh(mainEl.querySelector('.screen'), mainEl.querySelector('.screen-scroll'), refreshCurrentScreen);
  }
  if (currentRoute.name === 'beranda') bindBerandaEvents(mainEl);
  if (currentRoute.name === 'lemari') bindLemariEvents(mainEl, ctx);
  if (currentRoute.name === 'planner') bindPlannerEvents(mainEl, ctx);
  if (currentRoute.name === 'tambah') bindTambahEvents(mainEl, ctx);
  if (currentRoute.name === 'lepas') bindLepasEvents(mainEl, ctx);

  if (window.DeviceShell?.setStatusBar) {
    const isCameraViewfinder = currentRoute.name === 'tambah' && !mainEl.querySelector('.top-app-bar');
    window.DeviceShell.setStatusBar(isCameraViewfinder ? 'light' : 'auto');
  }

  attachKubaiMotions(document.getElementById('app'));
  syncHistoryGuard();
}

// Delegated navigation and action handler
document.addEventListener('click', (e) => {
  const navBtn = e.target.closest('[data-nav]');
  if (navBtn) {
    const tab = navBtn.dataset.nav;
    // the tab you are on: back to the top, as native tab bars do; never a re-render (refresh is pull-down)
    if (tab === currentRoute.name) {
      const scroller = mainEl.querySelector('.screen-scroll');
      if (scroller) {
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        scroller.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      }
      return;
    }
    routeHistory = [];
    navigate({ name: tab }, { replace: true });
    return;
  }

  const actionEl = e.target.closest('[data-action]');
  if (!actionEl) return;
  const action = actionEl.dataset.action;

  if (action === 'back') {
    goBack();
    return;
  }
  if (action === 'open-item') {
    navigate({ name: 'detail', itemId: actionEl.dataset.itemId });
    return;
  }

  if (handleOnboardingAction(action, actionEl, ctx)) return;
  if (handleBerandaAction(action, actionEl, ctx)) return;
  if (handleLemariAction(action, actionEl, ctx)) return;
  if (handleTambahAction(action, actionEl, ctx)) return;
  if (handleDetailAction(action, actionEl, ctx)) return;
  if (handlePaduAction(action, actionEl, ctx)) return;
  if (handlePlannerAction(action, actionEl, ctx)) return;
  if (handleLepasAction(action, actionEl, ctx)) return;
  if (handleLacakAction(action, actionEl, ctx)) return;
  if (handleDampakAction(action, actionEl, ctx)) return;
});

document.addEventListener('keydown', (e) => {
  if (sheetEl.open || dialogEl.open) return;
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  if (currentRoute.name === 'padu' && (e.key === 'r' || e.key === 'R')) {
    shuffleUnlocked();
    render();
  }
});

// Radio groups built from buttons: arrow keys move the selection (ARIA radio pattern).
// Inside a sheet, arrows only move focus: choosing a row there closes the sheet.
document.addEventListener('keydown', (e) => {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  const radio = e.target.closest?.('[role="radio"]');
  const group = radio?.closest('[role="radiogroup"]');
  if (!group) return;
  const radios = [...group.querySelectorAll('[role="radio"]')];
  const next = radios[(radios.indexOf(radio) + step + radios.length) % radios.length];
  e.preventDefault();
  next.focus();
  if (!next.closest('dialog')) next.click();
});

// Bottom sheet: drag the handle and header down to dismiss (the close button is the visible
// alternative). The sheet follows the finger 1:1; on release it closes when its projected
// position (position + velocity × 200ms) passes 35% of its height, else springs back.
// Pointer deltas are screen px in the desktop frame: divide by DeviceShell.scale.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let sheetDrag = null;
let sheetSettle = null;

function motionToken(name, fallback) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

sheetGrabEl?.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || e.target.closest('button')) return; // a press on Tutup stays a press
  sheetGrabEl.setPointerCapture(e.pointerId);
  const scale = window.DeviceShell?.scale || 1;
  const now = parseFloat(getComputedStyle(sheetEl).translate.split(' ')[1]) || 0; // grab it mid-return (px)
  sheetSettle?.cancel();
  sheetSettle = null;
  sheetEl.style.setProperty('--sheet-y', `${now}px`);
  sheetDrag = { y0: e.clientY - now * scale, y: now, t: e.timeStamp, v: 0 };
});

sheetGrabEl?.addEventListener('pointermove', (e) => {
  if (!sheetDrag) return;
  const y = Math.max(0, (e.clientY - sheetDrag.y0) / (window.DeviceShell?.scale || 1)); // no lift: no gap below
  const dt = e.timeStamp - sheetDrag.t;
  if (dt > 0) {
    sheetDrag.v = (y - sheetDrag.y) / dt;
    sheetDrag.y = y;
    sheetDrag.t = e.timeStamp;
  }
  sheetEl.style.setProperty('--sheet-y', `${y}px`);
});

function releaseSheetDrag(e) {
  if (!sheetDrag) return;
  const { y } = sheetDrag;
  const v = e.timeStamp - sheetDrag.t > 100 ? 0 : sheetDrag.v; // paused before letting go: no fling
  const dismiss = e.type === 'pointerup' && y + v * 200 > sheetEl.offsetHeight * 0.35;
  sheetDrag = null;
  if (dismiss) {
    if (reduceMotion.matches) {
      sheetEl.close();
      return;
    }
    sheetSettle = sheetEl.animate([{ '--sheet-y': `${y}px` }, { '--sheet-y': `${sheetEl.offsetHeight}px` }], {
      duration: parseFloat(motionToken('--dur-short-3', '200ms')),
      easing: motionToken('--ease-exit', 'ease-in'),
      fill: 'forwards',
    });
    sheetSettle.onfinish = () => {
      sheetSettle?.cancel();
      sheetSettle = null;
      sheetEl.close();
    };
    return;
  }
  sheetEl.style.removeProperty('--sheet-y');
  if (y === 0 || reduceMotion.matches) return;
  try {
    sheetSettle = sheetEl.animate([{ '--sheet-y': `${y}px` }, { '--sheet-y': '0px' }], {
      duration: parseFloat(motionToken('--dur-spring', '350ms')),
      easing: motionToken('--ease-spring', 'ease-out'),
    });
  } catch {
    sheetSettle = sheetEl.animate([{ '--sheet-y': `${y}px` }, { '--sheet-y': '0px' }], {
      duration: 350,
      easing: 'ease-out',
    });
  }
  sheetSettle.onfinish = () => {
    sheetSettle = null;
  };
}

sheetGrabEl?.addEventListener('pointerup', releaseSheetDrag);
sheetGrabEl?.addEventListener('pointercancel', releaseSheetDrag);

// Pull to refresh: fetch the screen's data again (local in the prototype, so a short simulated wait),
// then re-render in place (scroll and focus kept).
async function refreshCurrentScreen() {
  announce('Memuat ulang…');
  const wait = matchMedia('(prefers-reduced-motion: reduce)').matches ? 400 : 900;
  await new Promise((resolve) => setTimeout(resolve, wait));
  render();
  announce('Sudah yang terbaru');
}

// First load shows the screen's skeleton while its data "loads" (screens/states.md). A deep link
// (?screen=…) opens straight on the content; add &loading to keep the skeleton on screen (demo, checker).
function showSkeleton() {
  mainEl.innerHTML = renderSkeleton(currentRoute.name);
  if (MAIN_TABS.has(currentRoute.name)) {
    bottomNavEl.hidden = false;
    bottomNavEl.innerHTML = renderNavigationBar(currentRoute.name);
  }
  announce('Memuat…');
}

const bootQuery = new URLSearchParams(location.search);
if (bootQuery.has('loading')) {
  showSkeleton();
} else if (bootQuery.has('screen')) {
  render();
} else {
  showSkeleton();
  setTimeout(render, 700);
}

