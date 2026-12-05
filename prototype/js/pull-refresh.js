// Pull to refresh for the main tabs: drag the screen down from its top, past the threshold, let go.
// The indicator follows the finger (damped), its icon turns with the pull, then spins while the data is
// fetched again. Touch drives it with touch events (so the pull can stop the browser's own overscroll);
// the desktop frame's mouse with pointer events, deltas divided by the frame's scale.
import { iconSvg } from './icons.js';

const THRESHOLD = 72; // px of indicator travel that arms a refresh
const MAX_PULL = 112;
const DAMPING = 0.5;

export function attachPullToRefresh(screenEl, scroller, onRefresh) {
  if (!screenEl || !scroller || scroller._pullRefresh) return;
  scroller._pullRefresh = true;

  const indicator = document.createElement('div');
  indicator.className = 'ptr';
  indicator.setAttribute('aria-hidden', 'true');
  indicator.innerHTML = iconSvg('outline/rotate-cw', 24);
  screenEl.appendChild(indicator);

  let startY = null;
  let pull = 0;
  let busy = false;

  const scale = () => window.DeviceShell?.scale || 1;
  const setPull = (y) => {
    pull = y;
    indicator.style.setProperty('--ptr-pull', `${y}px`);
    indicator.style.setProperty('--ptr-progress', String(Math.min(1, y / THRESHOLD)));
    indicator.classList.toggle('is-armed', y >= THRESHOLD);
  };

  const begin = (clientY) => {
    if (busy || scroller.scrollTop > 0) return;
    startY = clientY;
  };

  const move = (clientY, event) => {
    if (startY === null) return;
    const dy = (clientY - startY) / scale();
    if (dy <= 0 || scroller.scrollTop > 0) {
      if (pull) setPull(0);
      indicator.classList.remove('is-pulling');
      if (scroller.scrollTop > 0) startY = null;
      return;
    }
    if (event.cancelable) event.preventDefault();
    indicator.classList.add('is-pulling');
    setPull(Math.min(MAX_PULL, dy * DAMPING));
  };

  const end = async () => {
    if (startY === null) return;
    startY = null;
    indicator.classList.remove('is-pulling');
    if (pull < THRESHOLD) {
      setPull(0);
      return;
    }
    busy = true;
    setPull(THRESHOLD);
    indicator.classList.add('is-refreshing');
    try {
      await onRefresh();
    } finally {
      busy = false;
      if (indicator.isConnected) {
        indicator.classList.remove('is-refreshing');
        setPull(0);
      }
    }
  };

  scroller.addEventListener('touchstart', (e) => begin(e.touches[0].clientY), { passive: true });
  scroller.addEventListener('touchmove', (e) => move(e.touches[0].clientY, e), { passive: false });
  scroller.addEventListener('touchend', end);
  scroller.addEventListener('touchcancel', end);

  scroller.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    begin(e.clientY);
    const onMove = (ev) => move(ev.clientY, ev);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      end();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  });
}
