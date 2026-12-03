// Comment on hover · Figma: My Team Leads rows (193:41848), Tooltip 257:19523.
// Hover (or focus) a row's comment icon [data-row-action="note"] to see the lead's comment in a small card;
// the pencil, or a click on the icon, edits it in place. Rows need data-id.
// Usage: const pop = initNotePop(root, tbody, { defaultFor: (id) => 'CD' });
//        tbody click handler: if (action === 'note') pop.open(btn, true);
import { showToast } from './toast.js';

/** Comments typed this page load, by lead id — shared across screens (and the My Team Leads View All column). */
export const comments = new Map();

// Starting comment for a lead with no typed comment yet: a short dialer note for its feedback.
const SEED = {
  callDisconnect: 'CD', disconnected: 'CD', followUp: 'Call back', 'Follow Up': 'Call back', converted: 'Docs done',
  notInterested: 'NI', notContactable: 'VM', notEligible: 'Low CIBIL', noFeedback: '',
};
export const seedComment = (feedback) => SEED[feedback] ?? '';

export function initNotePop(root, tbody, { defaultFor = () => '' } = {}) {
  const pop = document.createElement('div');
  pop.className = 'note-pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', 'Comment');
  pop.hidden = true;
  pop.innerHTML = `
    <p class="note-pop__text b14"></p>
    <input class="note-pop__input b14" type="text" maxlength="80" placeholder="Add comment" aria-label="Comment" hidden>
    <button class="note-pop__edit" type="button" aria-label="Edit comment"><span class="icon icon--16" data-icon="edit"></span></button>`;
  root.append(pop);
  const text = pop.querySelector('.note-pop__text');
  const input = pop.querySelector('.note-pop__input');
  const edit = pop.querySelector('.note-pop__edit');
  let current = null; // { id, btn }
  let hideTimer = 0;
  const editing = () => pop.classList.contains('is-editing');
  const commentOf = (id) => (comments.has(id) ? comments.get(id) : defaultFor(id));

  // Right-aligned under the icon, kept inside the viewport (clientWidth leaves out the scrollbar).
  function place(btn = current?.btn) {
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    pop.style.maxWidth = `${Math.min(280, vw - 16)}px`;
    pop.style.left = `${Math.max(8, Math.min(r.right - pop.offsetWidth, vw - pop.offsetWidth - 8))}px`;
    const below = r.bottom + 4;
    pop.style.top = `${below + pop.offsetHeight > vh - 8 ? Math.max(8, r.top - pop.offsetHeight - 4) : below}px`;
  }

  function open(btn, startEditing = false) {
    clearTimeout(hideTimer);
    const id = btn.closest('tr[data-id]')?.dataset.id;
    if (!id) return;
    if (current && current.id !== id) close(true);
    current = { id, btn };
    const value = commentOf(id);
    text.textContent = value || 'No comment yet';
    text.classList.toggle('is-empty', !value);
    pop.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    place(btn);
    if (startEditing) beginEdit();
  }

  function beginEdit() {
    pop.classList.add('is-editing');
    text.hidden = true;
    input.hidden = false;
    input.value = commentOf(current.id);
    edit.setAttribute('aria-label', 'Save comment');
    place(); // the edit field is wider than the text — re-fit before showing it
    input.focus();
    input.select();
  }

  function close(save) {
    if (!current) return;
    if (editing() && save) {
      const next = input.value.trim();
      if (next !== commentOf(current.id)) {
        comments.set(current.id, next);
        showToast(next ? 'Comment saved.' : 'Comment removed.');
      }
    }
    pop.classList.remove('is-editing');
    text.hidden = false;
    input.hidden = true;
    edit.setAttribute('aria-label', 'Edit comment');
    current.btn.setAttribute('aria-expanded', 'false');
    pop.hidden = true;
    current = null;
  }

  const scheduleHide = () => {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { if (!editing()) close(false); }, 150);
  };
  const trigger = (e) => e.target.closest?.('[data-row-action="note"]');

  tbody.addEventListener('mouseover', (e) => { const b = trigger(e); if (b && !editing()) open(b); });
  tbody.addEventListener('mouseout', (e) => { if (trigger(e) && !pop.contains(e.relatedTarget)) scheduleHide(); });
  tbody.addEventListener('focusin', (e) => { const b = trigger(e); if (b && !editing()) open(b); });
  tbody.addEventListener('focusout', (e) => { if (trigger(e) && !pop.contains(e.relatedTarget)) scheduleHide(); });
  pop.addEventListener('mouseenter', () => clearTimeout(hideTimer));
  pop.addEventListener('mouseleave', scheduleHide);
  edit.addEventListener('click', () => (editing() ? close(true) : beginEdit()));
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    const btn = current.btn;
    close(e.key === 'Enter');
    btn.focus();
  });
  input.addEventListener('blur', (e) => { if (!pop.contains(e.relatedTarget)) close(true); });
  pop.addEventListener('keydown', (e) => { if (e.key === 'Escape' && current) { const b = current.btn; close(false); b.focus(); } });
  // Close a read-only card when the page scrolls under it
  const onScroll = () => { if (current && !editing()) close(false); };
  window.addEventListener('scroll', onScroll, { capture: true, passive: true });
  window.addEventListener('hashchange', () => window.removeEventListener('scroll', onScroll, { capture: true }), { once: true });

  return { open, close: () => close(false) };
}
