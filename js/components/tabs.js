// Tabs — wires a .tabs[role="tablist"]: click or ←/→/Home/End selects a .tabs__item[data-tab].
// initTabs(list, onChange) returns { select(id) }. onChange(id) runs whenever the selection changes.

export function initTabs(list, onChange) {
  const items = () => [...list.querySelectorAll('.tabs__item')];

  function select(id, { focus = false, silent = false } = {}) {
    let changed = false;
    items().forEach((tab) => {
      const on = tab.dataset.tab === id;
      if (on && tab.getAttribute('aria-selected') !== 'true') changed = true;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    });
    if (changed && !silent) onChange?.(id);
  }

  list.addEventListener('click', (e) => {
    const tab = e.target.closest('.tabs__item');
    if (tab && list.contains(tab)) select(tab.dataset.tab);
  });

  list.addEventListener('keydown', (e) => {
    const all = items();
    const i = all.indexOf(document.activeElement);
    if (i < 0) return;
    let next = null;
    if (e.key === 'ArrowRight') next = all[(i + 1) % all.length];
    if (e.key === 'ArrowLeft') next = all[(i - 1 + all.length) % all.length];
    if (e.key === 'Home') next = all[0];
    if (e.key === 'End') next = all[all.length - 1];
    if (next) { e.preventDefault(); select(next.dataset.tab, { focus: true }); }
  });

  // Roving tabindex from the initial markup
  const current = items().find((t) => t.getAttribute('aria-selected') === 'true') || items()[0];
  if (current) select(current.dataset.tab, { silent: true });

  return { select };
}
