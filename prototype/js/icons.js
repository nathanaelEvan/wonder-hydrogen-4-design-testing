import { lineMarkup, animateLine } from './kubai/line.js';
import { KUBAI_DEFS } from './kubai/defs.js';

let iconUid = 0;

export function iconSvg(name, size = 24, className = '') {
  const [variantRaw, keyRaw] = String(name || 'outline/shirt').includes('/')
    ? String(name).split('/')
    : ['outline', String(name)];
  const variant = variantRaw === 'fill' ? 'fill' : 'outline';
  const def = KUBAI_DEFS[keyRaw] || KUBAI_DEFS.shirt;
  iconUid += 1;
  const prefix = `ki${iconUid}`;
  const inner = lineMarkup(def, { s: 1.75, variant }).replace(/__K__/g, prefix);
  const cls = className ? ` class="icon ${className}"` : ' class="icon"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" aria-hidden="true" data-kubai="${variant}/${def.name}"${cls}>${inner}</svg>`;
}

export function attachKubaiMotions(root = document) {
  const svgs = root.querySelectorAll('svg[data-kubai]');
  for (const svg of svgs) {
    if (svg._kubaiAttached) continue;
    svg._kubaiAttached = true;

    const spec = svg.getAttribute('data-kubai') || '';
    const [variant, name] = spec.split('/');
    const def = KUBAI_DEFS[name];
    if (!def || !def.fx || def.fx.length === 0) continue;

    let ctrl;
    try {
      ctrl = animateLine(svg, { line: def }, { variant });
    } catch {
      continue;
    }

    const triggerEl = svg.closest('button, a, label, [role="button"], .nav-tab, .stat-tile, .banner-accent, .icon-circle') || svg;
    if (!triggerEl._kubaiCtrls) {
      triggerEl._kubaiCtrls = [];
      triggerEl.addEventListener('pointerenter', () => {
        for (const c of triggerEl._kubaiCtrls) c.hover(true);
      });
      triggerEl.addEventListener('pointerleave', () => {
        for (const c of triggerEl._kubaiCtrls) c.hover(false);
      });
      triggerEl.addEventListener('focusin', () => {
        for (const c of triggerEl._kubaiCtrls) {
          c.hover(true);
          c.hover(false);
        }
      });
      triggerEl.addEventListener('click', () => {
        // a navigation tab plays its icon when the sliding pill arrives (updateNavigationBar), not on the press
        if (triggerEl.matches('.nav-tab')) return;
        for (const c of triggerEl._kubaiCtrls) {
          c.hover(true);
          c.hover(false);
        }
      });
    }
    triggerEl._kubaiCtrls.push(ctrl);

    // Play subtly once when active nav tab or hero/empty/timeline icon mounts
    if (
      svg.closest('.nav-tab[aria-current="page"]') ||
      svg.closest('.empty-state') ||
      svg.closest('.onboarding-hero') ||
      svg.closest('.timeline-dot--active')
    ) {
      requestAnimationFrame(() => {
        ctrl.hover(true);
        ctrl.hover(false);
      });
    }
  }
}
