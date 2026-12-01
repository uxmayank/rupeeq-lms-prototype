// Notifications panel behind the top-bar bell: All / Unread filter, unread dots, Mark all as read,
// click a notification to open the related page. Markup: partials/top-bar.html (#notifications-panel).
import { NOTIFICATIONS } from '../data/notifications.js';
import { closePopover } from './popover.js';
import { showToast } from './toast.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Read state lives for this page load, so it survives moving between screens.
const items = NOTIFICATIONS.map((n) => ({ ...n }));
let filter = 'all';

export function initNotifications(shell) {
  const panel = shell.querySelector('#notifications-panel');
  if (!panel) return;
  const list = panel.querySelector('[data-notif-list]');
  const badge = panel.querySelector('[data-notif-badge]');
  const markAll = panel.querySelector('[data-notif-mark-all]');
  const trigger = shell.querySelector('[data-notif-trigger]');
  const dot = shell.querySelector('[data-notif-dot]');

  function render() {
    const unread = items.filter((n) => n.unread).length;
    badge.textContent = `${unread} new`;
    badge.hidden = !unread;
    dot.hidden = !unread;
    markAll.disabled = !unread;
    trigger.setAttribute('aria-label', unread ? `Notifications, ${unread} unread` : 'Notifications');

    const shown = items.filter((n) => filter === 'all' || n.unread);
    if (!shown.length) {
      list.innerHTML = `<div class="notif__empty"><span class="icon" data-icon="check-circle"></span><p class="l14">You’re all caught up</p><p class="b12">No unread notifications.</p></div>`;
      return;
    }
    const days = [...new Set(shown.map((n) => n.day))];
    list.innerHTML = days.map((day) => `
      <section class="notif__group" aria-label="${day}">
        <p class="notif__section l10">${day}</p>
        ${shown.filter((n) => n.day === day).map((n) => `
          <div class="notif__item" role="button" tabindex="0" data-notif="${n.id}" aria-label="${esc(n.title)}${n.unread ? ', unread' : ''}">
            <span class="notif__icon notif__icon--${n.tone}"><span class="icon" data-icon="${n.icon}"></span></span>
            <span class="notif__body">
              <span class="notif__item-title l14">${esc(n.title)}</span>
              <span class="notif__item-meta b12">${esc(n.meta)}</span>
              ${n.action ? `<button class="btn btn--secondary notif__action a12" type="button" data-notif-action="${n.id}">${esc(n.action)}</button>` : ''}
            </span>
            <span class="notif__meta"><span class="notif__time b12">${n.time}</span>${n.unread ? '<span class="notif__unread" aria-hidden="true"></span>' : ''}</span>
          </div>`).join('')}
      </section>`).join('');
  }

  function open(id) {
    const n = items.find((x) => x.id === id);
    if (!n) return;
    n.unread = false;
    render();
    closePopover();
    location.hash = n.href;
  }

  list.addEventListener('click', (e) => {
    const item = e.target.closest('[data-notif-action], [data-notif]');
    if (!item) return;
    e.stopPropagation();
    open(item.dataset.notifAction || item.dataset.notif);
  });
  list.addEventListener('keydown', (e) => {
    const item = e.target.closest('[data-notif]');
    if (item && e.target === item && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(item.dataset.notif); }
  });
  panel.querySelectorAll('input[name="notif-filter"]').forEach((r) => r.addEventListener('change', () => {
    filter = r.value;
    render();
  }));
  markAll.addEventListener('click', () => {
    items.forEach((n) => { n.unread = false; });
    render();
    showToast('All notifications marked as read.');
  });
  panel.querySelector('[data-notif-all]').addEventListener('click', () => {
    closePopover();
    showToast('The full notifications page isn’t designed yet.');
  });
  panel.querySelector(`input[name="notif-filter"][value="${filter}"]`).checked = true;
  render();
}
