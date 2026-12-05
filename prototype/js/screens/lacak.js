import { iconSvg } from '../icons.js';
import {
  escapeHtml,
  renderTopAppBar,
  renderEmptyState,
} from '../components.js';
import { getState, advanceDonationStage } from '../state.js';

export function renderLacak(ctx) {
  const { donations } = getState();
  const donation =
    donations.find((d) => d.id === ctx.route.donationId) || donations[0] || null;

  if (!donation) {
    return `
      <div class="screen screen-enter">
        ${renderTopAppBar({ title: 'Lacak donasi', showBack: true })}
        <div class="screen-scroll" style="justify-content: center;">
          ${renderEmptyState({
            icon: 'outline/gift',
            title: 'Belum ada pengiriman aktif',
            body: 'Jadwalkan donasi atau daur ulang dari Lepas baju untuk melacak perjalanan bajumu.',
            actionLabel: 'Lepas baju',
            actionName: 'go-lepas',
          })}
        </div>
      </div>
    `;
  }

  const isCompleted = donation.stageIndex >= 3;
  const activeStage = donation.stages[donation.stageIndex] || donation.stages[0];
  const kgDisplay = Number(donation.weightKg).toFixed(1).replace('.', ',');

  const timelineHtml = donation.stages
    .map((stage, idx) => {
      const isDone = idx < donation.stageIndex || isCompleted;
      const isActive = idx === donation.stageIndex && !isCompleted;
      const isLast = idx === donation.stages.length - 1;

      let dotClass = 'timeline-dot';
      let dotIcon = '';
      if (isDone) {
        dotClass += ' timeline-dot--done';
        dotIcon = iconSvg('outline/check', 16);
      } else if (isActive) {
        dotClass += ' timeline-dot--active';
        dotIcon = iconSvg(idx === 0 ? 'outline/truck' : idx === 1 ? 'outline/package' : 'outline/store', 16);
      }

      return `
        <div class="timeline-step">
          <div class="timeline-rail-col">
            <div class="${dotClass}">${dotIcon}</div>
            ${!isLast ? `<div class="timeline-line ${isDone ? 'timeline-line--done' : ''}"></div>` : ''}
          </div>
          <div class="timeline-content">
            <div class="flex-between gap-2 flex-wrap">
              <span class="text-title-medium ${!isDone && !isActive ? 'text-muted' : ''}">${escapeHtml(stage.title)}</span>
              <span class="text-label-small text-subtle">${escapeHtml(stage.time)}</span>
            </div>
            <span class="text-body-medium text-muted">${escapeHtml(stage.desc)}</span>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="screen screen-enter">
      ${renderTopAppBar({ title: 'Lacak donasi', showBack: true })}

      <div class="screen-scroll" style="padding-top: var(--space-1);">
        ${
          isCompleted
            ? `
              <div class="flex-between gap-3" style="padding: var(--space-4); border-radius: var(--radius-l); background-color: var(--bg-brand-subtle);">
                <div class="flex-col">
                  <span class="text-title-medium" style="color: var(--on-brand-subtle-default);">${kgDisplay} kg tekstil terselamatkan</span>
                  <span class="text-body-medium text-muted">${donation.itemCount} baju · ${escapeHtml(donation.partnerName)}</span>
                </div>
                <div class="icon-circle icon-circle--accent">
                  ${iconSvg('outline/scale', 20)}
                </div>
              </div>
              ${
                donation.recipient
                  ? `
                    <article class="recipient-card" aria-label="Pesan dari penerima">
                      <img src="${escapeHtml(donation.recipient.photo)}" alt="Foto penerima ${escapeHtml(donation.recipient.sender)}" class="recipient-card-photo" />
                      <div class="flex-col gap-3" style="padding: var(--space-4);">
                        <div class="flex-row gap-2" style="color: var(--icon-action-on-surface);">
                          ${iconSvg('outline/message-circle', 16)}
                          <span class="text-label-medium" style="color: var(--on-brand-subtle-default);">Pesan dari penerima</span>
                        </div>
                        <p class="text-body-large">${escapeHtml(donation.recipient.quote)}</p>
                        <span class="text-body-medium text-muted">${escapeHtml(donation.recipient.sender)}</span>
                      </div>
                    </article>
                  `
                  : ''
              }
            `
            : `
              <div class="surface-card surface-card--bordered flex-col gap-1">
                <span class="text-title-medium">${escapeHtml(activeStage.title)} · ${escapeHtml(donation.partnerName)}</span>
                <span class="text-body-medium text-muted">${donation.itemCount} baju (${kgDisplay} kg) · ${escapeHtml(donation.method)}</span>
              </div>
            `
        }

        <section class="flex-col gap-1" aria-label="Perjalanan baju">
          ${isCompleted ? '<h2 class="text-title-medium" style="margin-bottom: var(--space-2);">Perjalanan bajumu</h2>' : ''}
          ${timelineHtml}
        </section>

        ${
          !isCompleted
            ? `
              <div class="banner-info">
                ${iconSvg('outline/info', 20)}
                <span class="text-body-medium">Kami kirim notifikasi begitu penerima mengirim pesan untukmu.</span>
              </div>
            `
            : ''
        }
      </div>

      <div class="pinned-bottom-bar ${!isCompleted ? 'pinned-bottom-bar--col' : ''}">
        ${
          !isCompleted
            ? `
              <button type="button" class="btn btn-tonal btn-full" data-action="lacak-advance" data-donation-id="${escapeHtml(donation.id)}">
                ${iconSvg('outline/sparkles', 20)}
                <span>Simulasikan tahap berikutnya</span>
              </button>
              <button type="button" class="btn btn-outlined btn-full" data-action="lacak-go-beranda">Kembali ke Beranda</button>
            `
            : `
              <button type="button" class="btn btn-filled btn-full" data-action="lacak-go-dampak">
                ${iconSvg('outline/leaf', 20)}
                <span>Lihat dampakmu</span>
              </button>
            `
        }
      </div>
    </div>
  `;
}

export function handleLacakAction(action, el, ctx) {
  if (action === 'lacak-advance') {
    const id = el.dataset.donationId;
    advanceDonationStage(id);
    ctx.render();
    const don = getState().donations.find((d) => d.id === id);
    const stage = don?.stages[don.stageIndex];
    if (stage) ctx.announce(`Tahap sekarang: ${stage.title}. ${stage.desc}`);
    return true;
  }
  // Closing the tracking flow to a top-level tab: replace the stack, never push.
  if (action === 'lacak-go-beranda') {
    ctx.navigate({ name: 'beranda' }, { clearHistory: true });
    return true;
  }
  if (action === 'lacak-go-dampak') {
    ctx.navigate({ name: 'dampak' }, { clearHistory: true });
    return true;
  }
  return false;
}
