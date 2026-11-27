// Modal — open with a trigger `data-modal-open="modal-id"` or openModal(id). Close with
// `data-modal-close`, a click on the scrim, or Esc.
let lastFocus = null;

export function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  lastFocus = document.activeElement;
  modal.hidden = false;
  document.body.classList.add('has-modal');
  modal.dispatchEvent(new CustomEvent('modal:open'));
  const focusable = modal.querySelector('[autofocus], input, select, textarea, button:not([data-modal-close])');
  (focusable || modal.querySelector('button'))?.focus();
}

export function closeModal(id) {
  const modal = id ? document.getElementById(id) : document.querySelector('.modal:not([hidden])');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  if (!document.querySelector('.modal:not([hidden])')) document.body.classList.remove('has-modal');
  modal.dispatchEvent(new CustomEvent('modal:close'));
  lastFocus?.focus?.();
}

document.addEventListener('click', (e) => {
  const opener = e.target.closest('[data-modal-open]');
  if (opener) { e.preventDefault(); openModal(opener.dataset.modalOpen); return; }
  const closer = e.target.closest('[data-modal-close]');
  if (closer) { closeModal(closer.closest('.modal')?.id); return; }
  if (e.target.classList?.contains('modal')) closeModal(e.target.id);
});

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
window.addEventListener('hashchange', () => document.querySelectorAll('.modal:not([hidden])').forEach((m) => closeModal(m.id)));
