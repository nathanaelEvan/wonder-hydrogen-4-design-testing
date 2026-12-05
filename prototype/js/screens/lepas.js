import { iconSvg } from '../icons.js';
import { PARTNERS } from '../data.js';
import {
  escapeHtml,
  renderTopAppBar,
  renderKartuBaju,
  renderEmptyState,
} from '../components.js';
import {
  getState,
  getRarelyUsedItems,
  createDonation,
} from '../state.js';

const DAYS = ['Sen, 7 Des', 'Sel, 8 Des', 'Rab, 9 Des', 'Kam, 10 Des'];
const TIME_SLOTS = ['09.00–12.00', '13.00–16.00'];

const lepasDraft = {
  step: 1, // 1..4
  selectedIds: [],
  showAllItems: false,
  mode: 'donasi', // 'donasi' | 'daur_ulang'
  partnerId: 'lemari-berbagi',
  method: 'Dijemput kurir', // 'Dijemput kurir' | 'Antar ke drop-off'
  day: 'Sen, 7 Des',
  timeSlot: '09.00–12.00',
  address: 'Jl. Kenanga No. 12, Coblong, Bandung',
  initializedSeq: 0,
};

export function initLepasFromRoute(route) {
  const seq = route._seq || 0;
  if (lepasDraft.initializedSeq !== seq) {
    lepasDraft.initializedSeq = seq;
    lepasDraft.step = route.step || 1;
    if (route.preselectIds?.length) {
      lepasDraft.selectedIds = [...route.preselectIds];
    } else {
      const rarely = getRarelyUsedItems();
      lepasDraft.selectedIds = rarely.slice(0, 3).map((it) => it.id);
    }
  }
  // Drop IDs that no longer exist in wardrobe
  const validSet = new Set(getState().items.map((it) => it.id));
  lepasDraft.selectedIds = lepasDraft.selectedIds.filter((id) => validSet.has(id));
}

export function renderLepas(ctx) {
  initLepasFromRoute(ctx.route);
  const state = getState();
  const step = lepasDraft.step;

  if (state.items.length === 0) {
    return `
      <div class="screen screen-enter">
        ${renderTopAppBar({ title: 'Lepas baju', showBack: true })}
        <div class="screen-scroll" style="justify-content: center;">
          ${renderEmptyState({
            icon: 'outline/gift',
            title: 'Belum ada baju untuk dilepas',
            body: 'Tambahkan baju ke lemarimu terlebih dahulu sebelum menjadwalkan donasi atau daur ulang.',
            actionLabel: 'Tambah baju',
            actionName: 'go-tambah',
          })}
        </div>
      </div>
    `;
  }

  if (step === 1) {
    const sorted = [...state.items].sort((a, b) => b.monthsUnused - a.monthsUnused || a.wearCount - b.wearCount);
    const visibleItems = lepasDraft.showAllItems ? sorted : sorted.slice(0, 6);
    const count = lepasDraft.selectedIds.length;

    return `
      <div class="screen screen-enter">
        ${renderTopAppBar({ title: 'Lepas baju', showBack: true })}

        <div class="screen-scroll" style="padding-top: var(--space-1);">
          <div class="flex-col gap-2">
            <span class="text-label-medium text-muted">Langkah 1 dari 3</span>
            <div class="step-rail"><div class="step-rail-fill" style="inline-size: 33%;"></div></div>
          </div>

          <div class="flex-col gap-1">
            <h2 class="text-headline-small">Baju mana yang mau dilepas?</h2>
            <p class="text-body-medium text-muted">Kami tandai yang lama tidak dipakai di depan. Pilih yang memang sudah siap pergi.</p>
          </div>

          <div class="wardrobe-grid">
            ${visibleItems
              .map((it) =>
                renderKartuBaju(it, {
                  selectable: true,
                  selected: lepasDraft.selectedIds.includes(it.id),
                  compactMeta: `Terakhir ${it.lastWornShort || it.lastWorn}`,
                })
              )
              .join('')}
          </div>

          ${
            sorted.length > 6
              ? `<button type="button" class="btn btn-text" data-action="lepas-toggle-all">
                  ${lepasDraft.showAllItems ? 'Tampilkan 6 teratas' : `Lihat semua ${sorted.length} baju`}
                </button>`
              : ''
          }
        </div>

        <div class="pinned-bottom-bar">
          <button
            type="button"
            class="btn btn-filled btn-full"
            data-action="lepas-next"
            ${count === 0 ? 'aria-disabled="true" disabled' : ''}
          >
            ${count > 0 ? `Lanjut dengan ${count} baju` : 'Pilih minimal 1 baju'}
          </button>
        </div>
      </div>
    `;
  }

  if (step === 2) {
    const partnerList = PARTNERS[lepasDraft.mode] || PARTNERS.donasi;
    if (!partnerList.some((p) => p.id === lepasDraft.partnerId)) {
      lepasDraft.partnerId = partnerList[0].id;
    }
    const activePartner = partnerList.find((p) => p.id === lepasDraft.partnerId) || partnerList[0];

    return `
      <div class="screen screen-enter">
        ${renderTopAppBar({ title: 'Lepas baju', showBack: true, backAction: 'lepas-prev' })}

        <div class="screen-scroll" style="padding-top: var(--space-1);">
          <div class="flex-col gap-2">
            <span class="text-label-medium text-muted">Langkah 2 dari 3</span>
            <div class="step-rail"><div class="step-rail-fill" style="inline-size: 66%;"></div></div>
          </div>

          <div class="flex-col gap-1">
            <h2 class="text-headline-small">Mau dibawa ke mana?</h2>
            <p class="text-body-medium text-muted">Donasi untuk yang masih layak pakai, daur ulang untuk yang sudah rusak.</p>
          </div>

          <div class="segmented" role="group" aria-label="Tujuan lepas baju">
            <button
              type="button"
              class="segmented-btn"
              aria-pressed="${lepasDraft.mode === 'donasi' ? 'true' : 'false'}"
              data-action="lepas-set-mode"
              data-mode="donasi"
            >
              ${iconSvg('outline/gift', 20)}
              <span>Donasi</span>
            </button>
            <button
              type="button"
              class="segmented-btn"
              aria-pressed="${lepasDraft.mode === 'daur_ulang' ? 'true' : 'false'}"
              data-action="lepas-set-mode"
              data-mode="daur_ulang"
            >
              ${iconSvg('outline/repeat', 20)}
              <span>Daur ulang</span>
            </button>
          </div>

          <div class="flex-col gap-3" role="radiogroup" aria-label="Pilih mitra tujuan">
            ${partnerList
              .map((p) => {
                const selected = p.id === activePartner.id;
                return `
                  <button
                    type="button"
                    class="kartu-mitra"
                    role="radio"
                    aria-checked="${selected ? 'true' : 'false'}"
                    data-action="lepas-set-partner"
                    data-partner-id="${escapeHtml(p.id)}"
                  >
                    <span class="icon-circle icon-circle--brand-subtle">
                      ${iconSvg(p.icon, 20)}
                    </span>
                    <span class="flex-col flex-1" style="min-inline-size: 0;">
                      <span class="text-title-medium">${escapeHtml(p.name)}</span>
                      <span class="text-body-medium text-muted">${escapeHtml(p.description)}</span>
                      <span class="text-label-small text-subtle">${escapeHtml(p.distance)}</span>
                    </span>
                    <span class="radio-dot" aria-hidden="true"></span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="pinned-bottom-bar">
          <button type="button" class="btn btn-filled btn-full" data-action="lepas-next">
            Pilih ${escapeHtml(activePartner.name)}
          </button>
        </div>
      </div>
    `;
  }

  if (step === 3) {
    const isDropOff = lepasDraft.method === 'Antar ke drop-off';

    return `
      <div class="screen screen-enter">
        ${renderTopAppBar({ title: 'Lepas baju', showBack: true, backAction: 'lepas-prev' })}

        <div class="screen-scroll" style="padding-top: var(--space-1);">
          <div class="flex-col gap-2">
            <span class="text-label-medium text-muted">Langkah 3 dari 3</span>
            <div class="step-rail"><div class="step-rail-fill" style="inline-size: 100%;"></div></div>
          </div>

          <h2 class="text-headline-small">Dijemput atau antar sendiri?</h2>

          <div class="flex-col gap-2">
            <span class="text-title-small">Cara</span>
            <div class="chip-row" role="group" aria-label="Cara">
              <button
                type="button"
                class="chip"
                aria-pressed="${!isDropOff ? 'true' : 'false'}"
                data-action="lepas-set-method"
                data-method="Dijemput kurir"
              >
                ${iconSvg('outline/truck', 16)}
                <span>Dijemput kurir</span>
              </button>
              <button
                type="button"
                class="chip"
                aria-pressed="${isDropOff ? 'true' : 'false'}"
                data-action="lepas-set-method"
                data-method="Antar ke drop-off"
              >
                ${iconSvg('outline/map-pin', 16)}
                <span>Antar ke drop-off</span>
              </button>
            </div>
          </div>

          <div class="flex-col gap-2">
            <span class="text-title-small">Hari</span>
            <div class="chip-row" role="group" aria-label="Hari">
              ${DAYS.map(
                (d) => `
                  <button
                    type="button"
                    class="chip"
                    aria-pressed="${lepasDraft.day === d ? 'true' : 'false'}"
                    data-action="lepas-set-day"
                    data-day="${escapeHtml(d)}"
                  >${escapeHtml(d)}</button>
                `
              ).join('')}
            </div>
          </div>

          ${
            !isDropOff
              ? `
                <div class="flex-col gap-2">
                  <span class="text-title-small">Jam</span>
                  <div class="chip-row" role="group" aria-label="Jam">
                    ${TIME_SLOTS.map(
                      (t) => `
                        <button
                          type="button"
                          class="chip"
                          aria-pressed="${lepasDraft.timeSlot === t ? 'true' : 'false'}"
                          data-action="lepas-set-time"
                          data-time="${escapeHtml(t)}"
                        >${escapeHtml(t)}</button>
                      `
                    ).join('')}
                  </div>
                </div>

                <div class="text-field-group">
                  <label for="lepas-address-input" class="text-title-small text-field-label">Alamat jemput</label>
                  <input
                    id="lepas-address-input"
                    type="text"
                    class="text-field-input"
                    value="${escapeHtml(lepasDraft.address)}"
                  />
                  <span class="text-label-small text-field-helper">Kurir menelepon 30 menit sebelum datang</span>
                </div>
              `
              : `
                <div class="banner-info">
                  ${iconSvg('outline/map-pin', 20)}
                  <span class="text-body-medium">Bawa kemasan bajumu ke posko mitra antara pukul 09.00–17.00 WIB.</span>
                </div>
              `
          }
        </div>

        <div class="pinned-bottom-bar">
          <button type="button" class="btn btn-filled btn-full" data-action="lepas-next">Cek ringkasan</button>
        </div>
      </div>
    `;
  }

  // step === 4: Ringkasan Konfirmasi
  const selectedItems = state.items.filter((it) => lepasDraft.selectedIds.includes(it.id));
  const partnerList = PARTNERS[lepasDraft.mode] || PARTNERS.donasi;
  const partner = partnerList.find((p) => p.id === lepasDraft.partnerId) || partnerList[0];
  const isDropOff = lepasDraft.method === 'Antar ke drop-off';
  const estKg = (selectedItems.length * 0.45).toFixed(1).replace('.', ',');

  return `
    <div class="screen screen-enter">
      ${renderTopAppBar({ title: 'Ringkasan', showBack: true, backAction: 'lepas-prev' })}

      <div class="screen-scroll" style="padding-top: var(--space-1);">
        <h2 class="text-headline-small">Cek dulu sebelum dijadwalkan</h2>

        <div class="list-card">
          <div class="list-row">
            <span class="icon-circle icon-circle--brand-subtle">${iconSvg('outline/shirt', 20)}</span>
            <div class="list-row-text">
              <span class="text-title-medium tabular">${selectedItems.length} baju</span>
              <span class="text-body-medium list-row-subtitle">${escapeHtml(selectedItems.map((it) => it.name).join(', '))}</span>
            </div>
          </div>
          <div class="list-row">
            <span class="icon-circle icon-circle--brand-subtle">${iconSvg(lepasDraft.mode === 'daur_ulang' ? 'outline/repeat' : 'outline/gift', 20)}</span>
            <div class="list-row-text">
              <span class="text-title-medium">${lepasDraft.mode === 'daur_ulang' ? 'Daur ulang' : 'Donasi'} ke ${escapeHtml(partner.name)}</span>
              <span class="text-body-medium list-row-subtitle">${escapeHtml(partner.description)}</span>
            </div>
          </div>
          <div class="list-row">
            <span class="icon-circle icon-circle--brand-subtle">${iconSvg(isDropOff ? 'outline/map-pin' : 'outline/truck', 20)}</span>
            <div class="list-row-text">
              <span class="text-title-medium">${escapeHtml(lepasDraft.method)} · ${escapeHtml(lepasDraft.day)}</span>
              <span class="text-body-medium list-row-subtitle">${escapeHtml(isDropOff ? '09.00–17.00 di posko mitra' : lepasDraft.timeSlot)}</span>
            </div>
          </div>
          ${
            !isDropOff
              ? `<div class="list-row">
                  <span class="icon-circle icon-circle--brand-subtle">${iconSvg('outline/map-pin', 20)}</span>
                  <div class="list-row-text">
                    <span class="text-title-medium">Alamat jemput</span>
                    <span class="text-body-medium list-row-subtitle">${escapeHtml(lepasDraft.address)}</span>
                  </div>
                </div>`
              : ''
          }
        </div>

        <div class="banner-accent">
          <span class="icon-circle icon-circle--accent">${iconSvg('outline/leaf', 20)}</span>
          <span class="text-body-medium flex-1">Sekitar ${estKg} kg tekstil tidak jadi sampah. Kamu bisa lacak sampai ke penerimanya.</span>
        </div>
      </div>

      <div class="pinned-bottom-bar">
        <button type="button" class="btn btn-filled btn-full" data-action="lepas-confirm">
          ${isDropOff ? 'Jadwalkan antar' : 'Jadwalkan jemput'}
        </button>
      </div>
    </div>
  `;
}

// One chip of a single-choice group is pressed; the others are released in place,
// so the selected state fades in (rule 14) and focus and scroll stay put.
function selectOneChip(chip) {
  const group = chip.closest('[role="group"]');
  if (!group) return;
  for (const other of group.querySelectorAll('.chip')) {
    other.setAttribute('aria-pressed', String(other === chip));
  }
}

function syncItemSelection(id) {
  const root = document.getElementById('main-content');
  const selected = lepasDraft.selectedIds.includes(id);
  for (const ctl of root.querySelectorAll('[data-action="toggle-select-item"]')) {
    if (ctl.dataset.itemId !== id) continue;
    if (ctl.classList.contains('checkbox-overlay')) {
      ctl.setAttribute('aria-checked', String(selected));
      const box = ctl.querySelector('.checkbox-box');
      if (box) box.innerHTML = selected ? iconSvg('outline/check', 16) : '';
    } else {
      ctl.setAttribute('aria-pressed', String(selected));
    }
  }
  const count = lepasDraft.selectedIds.length;
  const cta = root.querySelector('[data-action="lepas-next"]');
  if (cta) {
    cta.disabled = count === 0;
    if (count === 0) cta.setAttribute('aria-disabled', 'true');
    else cta.removeAttribute('aria-disabled');
    cta.textContent = count > 0 ? `Lanjut dengan ${count} baju` : 'Pilih minimal 1 baju';
  }
}

export function bindLepasEvents(root) {
  const addrInput = root.querySelector('#lepas-address-input');
  if (addrInput) {
    addrInput.addEventListener('input', (e) => {
      lepasDraft.address = e.target.value;
    });
  }
}

export function handleLepasAction(action, el, ctx) {
  if (action === 'toggle-select-item') {
    const id = el.dataset.itemId;
    if (lepasDraft.selectedIds.includes(id)) {
      lepasDraft.selectedIds = lepasDraft.selectedIds.filter((x) => x !== id);
    } else {
      lepasDraft.selectedIds = [...lepasDraft.selectedIds, id];
    }
    syncItemSelection(id);
    return true;
  }
  if (action === 'lepas-toggle-all') {
    lepasDraft.showAllItems = !lepasDraft.showAllItems;
    ctx.render();
    return true;
  }
  if (action === 'lepas-next') {
    lepasDraft.step = Math.min(4, lepasDraft.step + 1);
    ctx.render({ freshScreen: true });
    return true;
  }
  if (action === 'lepas-prev') {
    lepasDraft.step = Math.max(1, lepasDraft.step - 1);
    ctx.render({ freshScreen: true });
    return true;
  }
  if (action === 'lepas-set-mode') {
    lepasDraft.mode = el.dataset.mode;
    const list = PARTNERS[lepasDraft.mode] || PARTNERS.donasi;
    lepasDraft.partnerId = list[0].id;
    ctx.render();
    return true;
  }
  if (action === 'lepas-set-partner') {
    lepasDraft.partnerId = el.dataset.partnerId;
    for (const radio of el.closest('[role="radiogroup"]')?.querySelectorAll('[role="radio"]') || []) {
      radio.setAttribute('aria-checked', String(radio === el));
    }
    const partner = (PARTNERS[lepasDraft.mode] || PARTNERS.donasi).find((p) => p.id === lepasDraft.partnerId);
    const cta = document.querySelector('#main-content [data-action="lepas-next"]');
    if (cta && partner) cta.textContent = `Pilih ${partner.name}`;
    return true;
  }
  if (action === 'lepas-set-method') {
    lepasDraft.method = el.dataset.method;
    ctx.render();
    return true;
  }
  if (action === 'lepas-set-day') {
    lepasDraft.day = el.dataset.day;
    selectOneChip(el);
    return true;
  }
  if (action === 'lepas-set-time') {
    lepasDraft.timeSlot = el.dataset.time;
    selectOneChip(el);
    return true;
  }
  if (action === 'lepas-confirm') {
    const created = createDonation({
      itemIds: lepasDraft.selectedIds,
      mode: lepasDraft.mode,
      partnerId: lepasDraft.partnerId,
      method: lepasDraft.method,
      day: lepasDraft.day,
      timeSlot: lepasDraft.timeSlot,
      address: lepasDraft.address,
    });
    lepasDraft.step = 1;
    lepasDraft.selectedIds = [];
    lepasDraft.initializedSeq = 0;
    // The flow is finished: replace it, so back from Lacak never returns into the form.
    ctx.navigate({ name: 'lacak', donationId: created.id }, { replace: true });
    ctx.showSnackbar('Penjemputan dijadwalkan');
    return true;
  }
  return false;
}
