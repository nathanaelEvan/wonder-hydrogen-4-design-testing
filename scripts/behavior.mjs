#!/usr/bin/env node
/*
  behavior.mjs — interaction checks the static design checker cannot see, in headless Chrome over CDP.
  Serves prototype/ itself (like check.mjs), no installs. Node 22+, Chrome / Edge (CHROME_PATH to override).

    node scripts/behavior.mjs            exit 0 when every check passes, 1 otherwise

  Checks: skeleton on first load then content; FAB never moves while a tab enters; the nav pill moves
  before the new tab's icon lights up; tapping the current tab does not re-render; pull to refresh
  arms, spins and reloads; the Beranda week pager opens on this week and pages with its buttons;
  the open sheet takes the phone's bottom corners in the desktop frame and a dragged sheet is clipped
  at the screen edge; no console errors.
*/
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..', 'prototype');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const c = {
    win32: [`${process.env.PROGRAMFILES}\\Google\\Chrome\\Application\\chrome.exe`, `${process.env['PROGRAMFILES(X86)']}\\Google\\Chrome\\Application\\chrome.exe`, `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`, `${process.env['PROGRAMFILES(X86)']}\\Microsoft\\Edge\\Application\\msedge.exe`],
    darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],
    linux: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'],
  }[process.platform] || [];
  const hit = c.find((p) => p && fs.existsSync(p));
  if (!hit) throw new Error('Chrome not found; set CHROME_PATH');
  return hit;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function serve() {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}

async function launch() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'behavior-'));
  const proc = spawn(findChrome(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  const portFile = path.join(dir, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !fs.existsSync(portFile); i++) await sleep(100);
  const port = fs.readFileSync(portFile, 'utf8').split('\n')[0];
  return { proc, dir, port };
}

async function openPage(port, { width, height, mobile }) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { const { resolve, reject } = pending.get(msg.id); pending.delete(msg.id); msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result); }
    if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const evaluate = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const goto = async (url) => { await send('Page.navigate', { url }); await sleep(900); };
  return { send, evaluate, goto, errors, close: () => ws.close() };
}

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`); };

const { server, origin } = await serve();
const chrome = await launch();
try {
  const phone = await openPage(chrome.port, { width: 412, height: 915, mobile: true });

  // 1. skeleton on first load, then content
  await phone.send('Page.navigate', { url: `${origin}/index.html` });
  await sleep(250);
  const early = await phone.evaluate(`!!document.querySelector('.skeleton-screen[aria-busy="true"]')`);
  await sleep(1200);
  const later = await phone.evaluate(`!document.querySelector('.skeleton-screen') && document.getElementById('main-content').children.length > 0`);
  check('first load shows the skeleton, then the screen', early && later, `skeleton early: ${early}, content after: ${later}`);

  // 2. FAB never moves while Lemari enters (sampled every frame for 600ms)
  await phone.goto(`${origin}/index.html?screen=beranda`);
  const fab = await phone.evaluate(`new Promise((resolve) => {
    document.querySelector('[data-nav="lemari"]').click();
    const ys = []; const t0 = performance.now();
    (function tick() { const f = document.querySelector('.fab'); if (f) { const b = f.getBoundingClientRect(); ys.push(Math.round(b.top + b.height / 2)); }
      performance.now() - t0 < 600 ? requestAnimationFrame(tick) : resolve(ys); })();
  })`);
  const spread = fab.length ? Math.max(...fab) - Math.min(...fab) : NaN;
  check('FAB stays put while the tab enters', fab.length > 5 && spread <= 1, `samples ${fab.length}, centre moved ${spread}px`);

  // 3. nav: the pill starts moving before the new tab's fill icon appears
  await phone.goto(`${origin}/index.html?screen=beranda`);
  const nav = await phone.evaluate(`new Promise((resolve) => {
    const nav = document.querySelector('.bottom-nav');
    const pillX = () => new DOMMatrix(getComputedStyle(nav, '::before').transform).m41 || parseFloat(getComputedStyle(nav, '::before').translate) || 0;
    const x0 = pillX();
    document.querySelector('[data-nav="planner"]').click();
    const t0 = performance.now(); let pillAt = null, iconAt = null;
    (function tick() { const t = performance.now() - t0;
      if (pillAt === null && Math.abs(pillX() - x0) > 2) pillAt = t;
      const pill = document.querySelector('[data-nav="planner"] .nav-tab-pill');
      if (iconAt === null && pill && pill.dataset.icon === 'fill/calendar-week') iconAt = t;
      t < 700 ? requestAnimationFrame(tick) : resolve({ pillAt, iconAt }); })();
  })`);
  check('nav pill moves first, the icon lights up as it arrives', nav.pillAt !== null && nav.iconAt !== null && nav.iconAt > nav.pillAt + 100, `pill moved at ${Math.round(nav.pillAt)}ms, icon at ${Math.round(nav.iconAt)}ms`);

  // 4. tapping the current tab keeps the screen (no re-render) and scrolls to the top
  const retap = await phone.evaluate(`new Promise((resolve) => {
    const s = document.querySelector('#main-content .screen'); const sc = s.querySelector('.screen-scroll'); sc.scrollTop = 300;
    document.querySelector('[data-nav="planner"]').click();
    setTimeout(() => resolve({ same: document.querySelector('#main-content .screen') === s, top: sc.scrollTop }), 900);
  })`);
  check('tapping the current tab does not refresh, it scrolls to top', retap.same && retap.top === 0, `same screen: ${retap.same}, scrollTop ${retap.top}`);

  // 5. pull to refresh (mouse drag from the top): arms, spins, re-renders
  const ptr = await phone.evaluate(`new Promise((resolve) => {
    const s = document.querySelector('#main-content .screen'); const sc = s.querySelector('.screen-scroll'); sc.scrollTop = 0;
    const r = sc.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + 120;
    const ev = (type, dy) => new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'mouse', button: 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y + dy, isPrimary: true });
    sc.dispatchEvent(ev('pointerdown', 0));
    for (let dy = 10; dy <= 220; dy += 10) window.dispatchEvent(ev('pointermove', dy));
    const armed = s.querySelector('.ptr')?.classList.contains('is-armed');
    window.dispatchEvent(ev('pointerup', 220));
    const spinning = s.querySelector('.ptr')?.classList.contains('is-refreshing');
    setTimeout(() => resolve({ armed, spinning, rerendered: document.querySelector('#main-content .screen') !== s }), 1500);
  })`);
  check('pull to refresh arms, spins and reloads the screen', ptr.armed && ptr.spinning && ptr.rerendered, JSON.stringify(ptr));

  // 6. week pager: opens on this week, ‹ › page by a week
  await phone.goto(`${origin}/index.html?screen=beranda`);
  const pager = await phone.evaluate(`new Promise((resolve) => {
    const label = () => document.querySelector('#week-pager-label').textContent;
    const first = label();
    document.querySelector('[data-week-step="1"]').click();
    setTimeout(() => { const next = label(); document.querySelector('[data-week-step="-1"]').click();
      setTimeout(() => resolve({ first, next, back: label() }), 900); }, 900);
  })`);
  check('week pager opens on this week and pages with its buttons', /Minggu ini/.test(pager.first) && pager.next !== pager.first && pager.back === pager.first, JSON.stringify(pager));

  if (phone.errors.length) check('no console errors (phone)', false, phone.errors.slice(0, 3).join(' | '));
  else check('no console errors (phone)', true);
  phone.close();

  // 7. desktop frame: the open sheet takes the screen's bottom corners
  const desk = await openPage(chrome.port, { width: 1440, height: 900, mobile: false });
  await desk.goto(`${origin}/index.html?screen=dampak`);
  const sheet = await desk.evaluate(`new Promise((resolve) => {
    document.querySelector('[data-action="dampak-open-settings"]').click();
    setTimeout(() => { const d = document.getElementById('app-sheet'); const cs = getComputedStyle(d);
      resolve({ open: d.open, shell: document.documentElement.dataset.shell, radius: cs.borderEndStartRadius }); }, 900);
  })`);
  check('desktop frame: sheet has the phone screen bottom corners', sheet.open && sheet.shell === 'frame' && parseFloat(sheet.radius) >= 30, JSON.stringify(sheet));
  // 8. desktop frame: a sheet dragged down is cut at the screen's bottom edge, not drawn past the phone
  const drag = await desk.evaluate(`new Promise((resolve) => {
    const d = document.getElementById('app-sheet');
    d.style.setProperty('--sheet-y', '120px');
    requestAnimationFrame(() => { const cs = getComputedStyle(d);
      resolve({ translate: cs.translate, clip: cs.clipPath }); d.style.removeProperty('--sheet-y'); });
  })`);
  check('desktop frame: a dragged sheet is clipped at the screen edge', /120px/.test(drag.translate) && /inset\(0px 0px 120px/.test(drag.clip), JSON.stringify(drag));
  if (desk.errors.length) check('no console errors (frame)', false, desk.errors.slice(0, 3).join(' | '));
  else check('no console errors (frame)', true);
  desk.close();
} finally {
  chrome.proc.kill();
  server.close();
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} behaviour checks passed`);
process.exit(failed ? 1 : 0);
