// Popover / dropdown menu. Markup:
//   <button data-popover="period-menu" aria-expanded="false">Weekly</button>
//   <div class="popover menu" id="period-menu" data-align="end" hidden>…</div>
// Clicking the trigger toggles the panel under it (data-align="end" right-aligns it).
// Click outside or Esc closes. Panels with role="menu" close after an item is picked.
let open = null; // { panel, trigger }

export function openPopover(trigger, panel) {
  closePopover();
  panel.hidden = false;
  trigger.setAttribute('aria-expanded', 'true');
  position(trigger, panel);
  open = { panel, trigger };
  panel.dispatchEvent(new CustomEvent('popover:open'));
}

export function closePopover() {
  if (!open) return;
  open.panel.hidden = true;
  open.trigger.setAttribute('aria-expanded', 'false');
  open.panel.dispatchEvent(new CustomEvent('popover:close'));
  open = null;
}

function position(trigger, panel) {
  const r = trigger.getBoundingClientRect();
  const gap = 8;
  panel.style.top = `${r.bottom + gap}px`;
  const w = panel.offsetWidth;
  let left = panel.dataset.align === 'end' ? r.right - w : r.left;
  left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
  panel.style.left = `${left}px`;
  // keep inside the viewport vertically
  const h = panel.offsetHeight;
  if (r.bottom + gap + h > window.innerHeight - 8 && r.top - gap - h > 8) panel.style.top = `${r.top - gap - h}px`;
  panel.style.maxHeight = `${window.innerHeight - 16}px`;
  panel.style.overflowY = 'auto';
}

document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-popover]');
  if (trigger) {
    const panel = document.getElementById(trigger.dataset.popover);
    if (!panel) return;
    e.preventDefault();
    if (open?.panel === panel) closePopover(); else openPopover(trigger, panel);
    return;
  }
  if (!open) return;
  if (open.panel.contains(e.target)) {
    if (open.panel.getAttribute('role') === 'menu' && e.target.closest('[role^="menuitem"]')) closePopover();
    if (e.target.closest('[data-popover-close]')) closePopover();
    return;
  }
  closePopover();
});

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePopover(); });
window.addEventListener('resize', () => { if (open) position(open.trigger, open.panel); });
window.addEventListener('scroll', () => { if (open) position(open.trigger, open.panel); }, true);
window.addEventListener('hashchange', closePopover);
