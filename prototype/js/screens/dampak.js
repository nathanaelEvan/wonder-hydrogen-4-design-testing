import { iconSvg } from '../icons.js';
import { escapeHtml, renderEmptyState } from '../components.js';
import {
  getState,
  getTotalKgSaved,
  getTotalReleasedCount,
  getTotalLooksCount,
  getEstimatedSavedMoney,
  reopenOnboarding,
  resetToDemoData,
  resetToEmptyWardrobe,
} from '../state.js';

// The tile's label carries the currency ("Rp dihemat"), so the number fits a third of a 360px phone
function formatRupiahCompact(amount) {
  if (amount <= 0) return '0';
  if (amount >= 1000000) {
    const jt = (amount / 1000000).toFixed(1).replace('.', ',').replace(',0', '');
    return `${jt} jt`;
  }
  return `${Math.round(amount / 1000)} rb`;
}

function getCurrentSchemePref() {
  try {
    return localStorage.getItem('lemari-muter-color-scheme') || 'light dark';
  } catch {
    return 'light dark';
  }
}

function getSystemResolvedLabel() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'Saat ini gelap'
    : 'Saat ini terang';
}

export function renderDampak() {
  const state = getState();
  const totalKg = getTotalKgSaved();
  const totalKgText = `${totalKg.toFixed(1).replace('.', ',').replace(',0', '')} kg`;
  const totalLooks = getTotalLooksCount();
  const totalReleased = getTotalReleasedCount();
  const savedMoney = formatRupiahCompact(getEstimatedSavedMoney());
  const latestDonation = state.donations[0];
  const latestKgText = latestDonation
    ? `+${Number(latestDonation.weightKg).toFixed(1).replace('.', ',')} kg bulan ini, setara ${Math.max(1, latestDonation.itemCount * 2)} kaos`
    : 'Lepas baju pertamamu, angkanya mulai jalan dari sini';

  return `
    <div class="screen screen-enter">
      <div class="screen-scroll">
        <header class="flex-row gap-3 screen-header">
          <div class="icon-circle icon-circle--accent" style="inline-size: var(--space-12); block-size: var(--space-12);">
            <span class="text-title-medium">${escapeHtml(state.userInitials)}</span>
          </div>
          <div class="flex-col flex-1">
            <h1 class="text-title-medium">${escapeHtml(state.userName)}</h1>
            <span class="text-body-medium text-muted tabular">${state.items.length} baju di lemari · sejak Sep 2026</span>
          </div>
          <button type="button" class="icon-btn" data-action="dampak-open-settings" aria-label="Pengaturan tampilan dan data">
            ${iconSvg('outline/more-vertical', 24)}
          </button>
        </header>

        <section class="dampak-hero" aria-label="Total tekstil terselamatkan">
          <span class="text-body-medium">Tekstil yang tidak jadi sampah</span>
          <span class="text-display dampak-hero-number tabular">${escapeHtml(totalKgText)}</span>
          <span class="text-body-medium">${escapeHtml(latestKgText)}</span>
        </section>

        <div class="stats-row">
          <div class="stat-tile">
            <span class="icon-circle icon-circle--accent-subtle">${iconSvg('outline/sparkles', 20)}</span>
            <span class="text-headline-small tabular">${totalLooks}</span>
            <span class="text-label-small text-muted">Look baru</span>
          </div>
          <div class="stat-tile">
            <span class="icon-circle icon-circle--accent-subtle">${iconSvg('outline/gift', 20)}</span>
            <span class="text-headline-small tabular">${totalReleased}</span>
            <span class="text-label-small text-muted">Baju dilepas</span>
          </div>
          <div class="stat-tile">
            <span class="icon-circle icon-circle--accent-subtle">${iconSvg('outline/banknote', 20)}</span>
            <span class="text-headline-small tabular">${escapeHtml(savedMoney)}</span>
            <span class="text-label-small text-muted">Rp dihemat</span>
          </div>
        </div>

        <section class="flex-col gap-2" aria-label="Riwayat donasi dan daur ulang">
          <div class="flex-between">
            <h2 class="text-title-medium">Riwayat donasi</h2>
            ${
              state.items.length > 0
                ? `<button type="button" class="btn btn-text btn-compact" data-action="go-lepas">Lepas lagi</button>`
                : ''
            }
          </div>

          ${
            state.donations.length > 0
              ? `<div class="list-card">
                  ${state.donations
                    .map((don) => {
                      const stageTitle = don.stages[don.stageIndex]?.title || 'Diproses';
                      const icon =
                        don.mode === 'daur_ulang'
                          ? 'outline/repeat'
                          : don.stageIndex >= 3
                            ? 'outline/gift'
                            : 'outline/truck';
                      return `
                        <button
                          type="button"
                          class="list-row"
                          data-action="dampak-open-donation"
                          data-donation-id="${escapeHtml(don.id)}"
                        >
                          <span class="icon-circle icon-circle--brand-subtle">${iconSvg(icon, 20)}</span>
                          <span class="list-row-text">
                            <span class="text-title-medium">${don.itemCount} baju ke ${escapeHtml(don.partnerName)}</span>
                            <span class="text-body-medium list-row-subtitle">${escapeHtml(stageTitle)} · ${escapeHtml(don.dateLabel)}</span>
                          </span>
                          ${iconSvg('outline/chevron-right', 20)}
                        </button>
                      `;
                    })
                    .join('')}
                </div>`
              : `<div class="surface-card">
                  ${renderEmptyState({
                    icon: 'outline/gift',
                    title: 'Belum ada donasi',
                    body: 'Baju yang 6 bulan tidak dipakai akan muncul di Beranda. Lepas ke mitra, lalu lacak sampai ke penerimanya.',
                    actionLabel: 'Lepas baju',
                    actionName: 'go-lepas',
                  })}
                </div>`
          }
        </section>
      </div>
    </div>
  `;
}

export function handleDampakAction(action, el, ctx) {
  if (action === 'dampak-open-donation') {
    ctx.navigate({ name: 'lacak', donationId: el.dataset.donationId });
    return true;
  }
  if (action === 'dampak-open-settings') {
    const current = getCurrentSchemePref();
    const state = getState();
    const sysHint = getSystemResolvedLabel();

    ctx.openSheet({
      title: 'Pengaturan',
      subtitle: 'Tampilan & data prototype Lemari Muter',
      html: `
        <div class="flex-col gap-2">
          <span class="text-title-small">Mode tampilan</span>
          <div class="list-card" role="radiogroup" aria-label="Pilih mode tampilan">
            <button type="button" class="list-row" role="radio" aria-checked="${current === 'light dark' ? 'true' : 'false'}" data-theme-choice="light dark">
              <span class="list-row-text">
                <span class="text-title-medium">Ikuti sistem</span>
                <span class="text-body-medium list-row-subtitle">${escapeHtml(sysHint)}</span>
              </span>
              ${current === 'light dark' ? iconSvg('outline/check', 20) : ''}
            </button>
            <button type="button" class="list-row" role="radio" aria-checked="${current === 'light' ? 'true' : 'false'}" data-theme-choice="light">
              <span class="list-row-text"><span class="text-title-medium">Terang</span></span>
              ${current === 'light' ? iconSvg('outline/check', 20) : ''}
            </button>
            <button type="button" class="list-row" role="radio" aria-checked="${current === 'dark' ? 'true' : 'false'}" data-theme-choice="dark">
              <span class="list-row-text"><span class="text-title-medium">Gelap</span></span>
              ${current === 'dark' ? iconSvg('outline/check', 20) : ''}
            </button>
          </div>
        </div>

        <div class="flex-col gap-2">
          <span class="text-title-small">Simulasi prototype</span>
          <div class="list-card">
            <button type="button" class="list-row" data-demo-action="onboarding">
              ${iconSvg('outline/sparkles', 20)}
              <span class="list-row-text">
                <span class="text-title-medium">Ulangi onboarding</span>
                <span class="text-body-medium list-row-subtitle">Lihat alur pengenalan dari awal</span>
              </span>
            </button>
            <button type="button" class="list-row list-row--danger" data-demo-action="reset-demo">
              ${iconSvg('outline/rotate-cw', 20)}
              <span class="list-row-text">
                <span class="text-title-medium">Reset ke data demo awal</span>
                <span class="text-body-medium list-row-subtitle">12 baju, 5 look, planner, 3 riwayat donasi</span>
              </span>
            </button>
            <button type="button" class="list-row list-row--danger" data-demo-action="empty">
              ${iconSvg('outline/trash', 20)}
              <span class="list-row-text">
                <span class="text-title-medium">Coba kondisi lemari kosong</span>
                <span class="text-body-medium list-row-subtitle">Uji empty state di semua tab</span>
              </span>
            </button>
          </div>
        </div>
      `,
      onMount: (body, close, signal) => {
        body.addEventListener('click', (e) => {
          const themeBtn = e.target.closest('[data-theme-choice]');
          if (themeBtn) {
            const val = themeBtn.dataset.themeChoice;
            ctx.setColorScheme(val);
            close();
            ctx.render();
            return;
          }
          const demoBtn = e.target.closest('[data-demo-action]');
          if (!demoBtn) return;
          const act = demoBtn.dataset.demoAction;
          close();
          if (act === 'onboarding') {
            reopenOnboarding();
            ctx.navigate({ name: 'onboarding', step: 0 }, { clearHistory: true });
          } else if (act === 'reset-demo') {
            // Destructive: the confirm names what is replaced (danger tone, filled confirm).
            ctx.openConfirmDialog({
              title: 'Reset ke data demo?',
              body: `${state.items.length} baju, ${state.looks.length} look, planner, dan riwayat donasimu diganti data demo awal. Ini tidak bisa dibatalkan.`,
              confirmLabel: 'Reset data',
              onConfirm: () => {
                resetToDemoData();
                ctx.navigate({ name: 'beranda' }, { clearHistory: true });
                ctx.showSnackbar('Data demo dipulihkan');
              },
            });
          } else if (act === 'empty') {
            ctx.openConfirmDialog({
              title: 'Kosongkan lemari?',
              body: `${state.items.length} baju, ${state.looks.length} look, isi planner, dan riwayat donasi dihapus untuk menguji kondisi kosong. Ini tidak bisa dibatalkan.`,
              confirmLabel: 'Kosongkan lemari',
              onConfirm: () => {
                resetToEmptyWardrobe();
                ctx.navigate({ name: 'beranda' }, { clearHistory: true });
                ctx.showSnackbar('Lemari dikosongkan untuk uji empty state');
              },
            });
          }
        }, { signal });
      },
    });
    return true;
  }
  return false;
}
