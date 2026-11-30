// STB / DND list view — search, sort menu, date range (presets + custom range modal), filter panel
// with removable chips, pagination and a note modal. Shared by Team STB and Team DND.
//
// Markup hooks inside the screen root (prefix = 'stb' | 'dnd'):
//   [data-list="search"]            search <input>
//   #<p>-sort-menu                  .popover.menu, filled here
//   #<p>-date-menu                  .popover.menu, filled here;  [data-list="date-label"] trigger label
//   #<p>-filter-panel               .popover, filled here
//   [data-list="chips"]             active filter chips row
//   [data-list="pagination"]        .stb-pagination (static markup) + #<p>-size-menu

import { openModal, closeModal } from './modal.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const TODAY = new Date(2026, 10, 27);

export const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
export const parseDay = (s) => { const [d, m, y] = s.split(' '); return new Date(+y, MONTHS.indexOf(m), +d); };
export const fmtDay = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
export const fmtShort = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const toIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function rangeLabel(from, to) {
  if (!from || !to) return 'All dates';
  if (from.getTime() === to.getTime()) return fmtDay(to);
  if (from.getFullYear() !== to.getFullYear()) return `${fmtDay(from)} – ${fmtDay(to)}`;
  if (from.getMonth() !== to.getMonth()) return `${fmtShort(from)} – ${fmtDay(to)}`;
  return `${from.getDate()} – ${fmtDay(to)}`;
}

export const DATE_PRESETS = [
  { id: 'all', label: 'All dates', from: null, to: null },
  { id: 'today', label: 'Today', from: TODAY, to: TODAY },
  { id: '2d', label: 'Yesterday and today', from: addDays(TODAY, -1), to: TODAY },
  { id: '7d', label: 'Last 7 days', from: addDays(TODAY, -6), to: TODAY },
  { id: 'month', label: 'This month', from: new Date(2026, 10, 1), to: TODAY },
  { id: 'last-month', label: 'Last month', from: new Date(2026, 9, 1), to: new Date(2026, 9, 31) },
];

const checkMark = '<span class="icon icon--16 menu__check" data-icon="check"></span>';
const menuItem = (value, label, checked, caption) => `
  <button class="menu__item" type="button" role="menuitemradio" aria-checked="${checked}" data-value="${esc(value)}">
    ${caption ? `<span class="stb-menu-text"><span>${esc(label)}</span><span class="stb-menu-text__caption b12">${esc(caption)}</span></span>` : esc(label)}
    ${checkMark}
  </button>`;
const markChecked = (menu, value) => menu.querySelectorAll('[data-value]').forEach((i) => i.setAttribute('aria-checked', String(i.dataset.value === value)));

/**
 * @param {HTMLElement} root
 * @param {object} cfg
 *   prefix, noun: ['lead','leads'], getData(): rows, searchText(row): string,
 *   dateOf(row, state): Date, sorts: [{ id, label, compare }],
 *   filters: [{ key, label, options: [{ value, label }], defaultValue, initial, match?(row, value) }],
 *   defaultPreset, render({ rows, all, state, view })
 */
export function createListView(root, cfg) {
  const p = cfg.prefix;
  const $ = (s) => root.querySelector(s);
  const preset = DATE_PRESETS.find((d) => d.id === (cfg.defaultPreset || 'all'));
  // Lists open with nothing filtered: every filter starts at its default ("All …").
  const initialFilters = () => Object.fromEntries(cfg.filters.map((f) => [f.key, f.defaultValue]));
  const state = {
    query: '', sort: cfg.sorts[0].id,
    preset: preset.id, from: preset.from, to: preset.to,
    filters: initialFilters(),
    shown: new Set(),
    page: 1, size: 10,
  };
  const view = { state, update, clearAll, openNote, root };

  // ---------- Search ----------
  const search = $('[data-list="search"]');
  search.addEventListener('input', () => { state.query = search.value.trim().toLowerCase(); state.page = 1; update(); });
  search.closest('.stb-search')?.addEventListener('mousedown', (e) => { if (e.target !== search) { e.preventDefault(); search.focus(); } });

  // ---------- Sort ----------
  const sortMenu = $(`#${p}-sort-menu`);
  sortMenu.innerHTML = `<p class="menu__label o12">SORT BY</p>${cfg.sorts.map((s) => menuItem(s.id, s.label, s.id === state.sort)).join('')}`;
  sortMenu.addEventListener('click', (e) => {
    const it = e.target.closest('[data-value]');
    if (!it) return;
    state.sort = it.dataset.value; state.page = 1;
    markChecked(sortMenu, state.sort);
    update();
  });

  // ---------- Date range ----------
  const dateMenu = $(`#${p}-date-menu`);
  const dateLabel = $('[data-list="date-label"]');
  dateMenu.innerHTML = `${DATE_PRESETS.map((d) => menuItem(d.id, d.label, d.id === state.preset, d.from ? rangeLabel(d.from, d.to) : '')).join('')}
    <div class="menu__divider"></div>
    ${menuItem('custom', 'Custom range…', false)}`;
  dateMenu.addEventListener('click', (e) => {
    const it = e.target.closest('[data-value]');
    if (!it) return;
    if (it.dataset.value === 'custom') { openRangeModal(); return; }
    const d = DATE_PRESETS.find((x) => x.id === it.dataset.value);
    setRange(d.id, d.from, d.to);
  });
  function setRange(id, from, to) {
    Object.assign(state, { preset: id, from, to, page: 1 });
    markChecked(dateMenu, id);
    dateLabel.textContent = rangeLabel(from, to);
    update();
  }
  dateLabel.textContent = rangeLabel(state.from, state.to);

  root.insertAdjacentHTML('beforeend', `
    <div class="modal" id="${p}-range-modal" role="dialog" aria-modal="true" aria-labelledby="${p}-range-title" hidden>
      <div class="modal__panel" style="width:440px">
        <header class="modal__header">
          <h2 class="modal__title h18" id="${p}-range-title">Custom date range</h2>
          <button class="icon-btn" type="button" data-modal-close aria-label="Close"><span class="icon" data-icon="close"></span></button>
        </header>
        <div class="modal__body stb-modal-body">
          <div class="stb-date-row">
            <label class="stb-field"><span class="stb-field__label l14">From</span><input class="stb-date-input" type="date" data-range="from"></label>
            <label class="stb-field"><span class="stb-field__label l14">To</span><input class="stb-date-input" type="date" data-range="to"></label>
          </div>
          <p class="stb-error b12" data-range="error" hidden></p>
        </div>
        <footer class="modal__footer">
          <button class="btn btn--secondary" type="button" data-modal-close>Cancel</button>
          <button class="btn btn--primary" type="button" data-range="apply">Apply</button>
        </footer>
      </div>
    </div>`);
  const rangeModal = $(`#${p}-range-modal`);
  const rFrom = rangeModal.querySelector('[data-range="from"]');
  const rTo = rangeModal.querySelector('[data-range="to"]');
  const rErr = rangeModal.querySelector('[data-range="error"]');
  function openRangeModal() {
    [rFrom, rTo].forEach((i) => { i.max = toIso(TODAY); i.min = '2025-01-01'; });
    rFrom.value = state.from ? toIso(state.from) : ''; rTo.value = state.to ? toIso(state.to) : ''; rErr.hidden = true;
    openModal(`${p}-range-modal`);
  }
  rangeModal.querySelector('[data-range="apply"]').addEventListener('click', () => {
    if (!rFrom.value || !rTo.value) { rErr.textContent = 'Pick both a start and an end date.'; rErr.hidden = false; return; }
    const from = fromIso(rFrom.value); const to = fromIso(rTo.value);
    if (from > to) { rErr.textContent = 'The start date must be on or before the end date.'; rErr.hidden = false; return; }
    if (to > TODAY) { rErr.textContent = 'The end date can’t be after today (27 Nov 2026).'; rErr.hidden = false; return; }
    closeModal(`${p}-range-modal`);
    setRange('custom', from, to);
  });

  // ---------- Filter panel + chips ----------
  const panel = $(`#${p}-filter-panel`);
  panel.innerHTML = `
    <div class="stb-filter-panel__head"><h2 class="stb-filter-panel__title h16">Filters</h2>
      <button class="btn btn--tertiary a12" type="button" data-filter="reset">Reset</button></div>
    <div class="stb-filter-panel__body">
      ${cfg.filters.map((f) => `
        <label class="stb-field">
          <span class="stb-field__label l12">${esc(f.label)}</span>
          <span class="stb-native-select">
            <select data-filter-key="${f.key}">${f.options.map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('')}</select>
            <span class="icon icon--16" data-icon="chevron-down"></span>
          </span>
        </label>`).join('')}
    </div>
    <div class="stb-filter-panel__footer">
      <button class="btn btn--secondary btn--sm" type="button" data-popover-close>Cancel</button>
      <button class="btn btn--primary btn--sm" type="button" data-filter="apply" data-popover-close>Apply filters</button>
    </div>`;
  const selects = () => panel.querySelectorAll('[data-filter-key]');
  panel.addEventListener('popover:open', () => selects().forEach((s) => { s.value = state.filters[s.dataset.filterKey]; }));
  panel.querySelector('[data-filter="reset"]').addEventListener('click', () => {
    selects().forEach((s) => { s.value = cfg.filters.find((f) => f.key === s.dataset.filterKey).defaultValue; });
  });
  panel.querySelector('[data-filter="apply"]').addEventListener('click', () => {
    selects().forEach((s) => { state.filters[s.dataset.filterKey] = s.value; });
    state.shown = new Set(cfg.filters.filter((f) => state.filters[f.key] !== f.defaultValue).map((f) => f.key));
    state.page = 1;
    update();
  });

  const chips = $('[data-list="chips"]');
  chips.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-chip-remove]');
    if (rm) {
      const f = cfg.filters.find((x) => x.key === rm.dataset.chipRemove);
      state.filters[f.key] = f.defaultValue;
      state.shown.delete(f.key);
      state.page = 1;
      update();
      return;
    }
    if (e.target.closest('[data-chip-clear]')) clearFilters();
  });
  function renderChips() {
    const html = cfg.filters.filter((f) => state.shown.has(f.key)).map((f) => {
      const opt = f.options.find((o) => o.value === state.filters[f.key]);
      return `<span class="stb-filter-chip l12">${esc(f.label)}: ${esc(opt?.label)}
        <button class="stb-filter-chip__remove" type="button" data-chip-remove="${f.key}" aria-label="Remove ${esc(f.label)} filter"><span class="icon icon--16" data-icon="close"></span></button></span>`;
    }).join('');
    chips.innerHTML = html ? `${html}<button class="stb-chips__clear a14" type="button" data-chip-clear>Clear all</button>` : '';
    chips.hidden = !html;
  }
  function clearFilters() {
    cfg.filters.forEach((f) => { state.filters[f.key] = f.defaultValue; });
    state.shown.clear();
    state.page = 1;
    update();
  }
  function clearAll() {
    search.value = ''; state.query = '';
    clearFilters();
  }

  // ---------- Pagination ----------
  const pager = $('[data-list="pagination"]');
  const sizeMenu = $(`#${p}-size-menu`);
  sizeMenu.addEventListener('click', (e) => {
    const it = e.target.closest('[data-value]');
    if (!it) return;
    state.size = Number(it.dataset.value); state.page = 1;
    markChecked(sizeMenu, it.dataset.value);
    pager.querySelector('[data-list="size"]').textContent = state.size;
    update();
  });
  pager.querySelector('[data-page="prev"]').addEventListener('click', () => { state.page -= 1; update(); });
  pager.querySelector('[data-page="next"]').addEventListener('click', () => { state.page += 1; update(); });
  function renderPager(total, pages) {
    const [one, many] = cfg.noun;
    const start = total ? (state.page - 1) * state.size + 1 : 0;
    const end = Math.min(total, state.page * state.size);
    pager.querySelector('[data-list="range"]').textContent = total
      ? `${start}–${end} of ${total.toLocaleString('en-IN')} ${total === 1 ? one : many}`
      : `0 ${many}`;
    pager.querySelector('[data-page="prev"]').disabled = state.page <= 1;
    pager.querySelector('[data-page="next"]').disabled = state.page >= pages;
  }

  // ---------- Note modal ----------
  root.insertAdjacentHTML('beforeend', `
    <div class="modal" id="${p}-note-modal" role="dialog" aria-modal="true" aria-labelledby="${p}-note-title" hidden>
      <div class="modal__panel" style="width:480px">
        <header class="modal__header">
          <h2 class="modal__title h18" id="${p}-note-title">Add note</h2>
          <button class="icon-btn" type="button" data-modal-close aria-label="Close"><span class="icon" data-icon="close"></span></button>
        </header>
        <div class="modal__body stb-modal-body">
          <p class="b14 text-secondary" data-note="lead" style="margin:0"></p>
          <label class="stb-field"><span class="stb-field__label l14">Note</span>
            <textarea class="stb-textarea" data-note="text" rows="4" placeholder="E.g. Customer asked to be called after 6 PM"></textarea></label>
          <p class="stb-error b12" data-note="error" hidden>Write a note before saving.</p>
        </div>
        <footer class="modal__footer">
          <button class="btn btn--secondary" type="button" data-modal-close>Cancel</button>
          <button class="btn btn--primary" type="button" data-note="save">Save note</button>
        </footer>
      </div>
    </div>`);
  const noteModal = $(`#${p}-note-modal`);
  const noteText = noteModal.querySelector('[data-note="text"]');
  const noteErr = noteModal.querySelector('[data-note="error"]');
  let noteCb = null;
  function openNote(lead, onSave) {
    noteCb = onSave;
    noteModal.querySelector(`#${p}-note-title`).textContent = `Add note · ${lead.name}`;
    noteModal.querySelector('[data-note="lead"]').textContent = `Lead ${lead.id} · ${lead.rq}`;
    noteText.value = ''; noteErr.hidden = true;
    openModal(`${p}-note-modal`);
    noteText.focus();
  }
  noteText.addEventListener('input', () => { noteErr.hidden = true; });
  noteModal.querySelector('[data-note="save"]').addEventListener('click', () => {
    const text = noteText.value.trim();
    if (!text) { noteErr.hidden = false; noteText.focus(); return; }
    closeModal(`${p}-note-modal`);
    noteCb?.(text);
  });

  // ---------- Pipeline ----------
  function getFiltered() {
    const { query, from, to } = state;
    const toEnd = to && addDays(to, 1);
    const sort = cfg.sorts.find((s) => s.id === state.sort);
    return cfg.getData()
      .filter((r) => !query || cfg.searchText(r).toLowerCase().includes(query))
      .filter((r) => { if (!from) return true; const d = cfg.dateOf(r, state); return d >= from && d < toEnd; })
      .filter((r) => cfg.filters.every((f) => !f.match || state.filters[f.key] === f.defaultValue || f.match(r, state.filters[f.key])))
      .sort(sort.compare);
  }

  function update() {
    const all = getFiltered();
    const pages = Math.max(1, Math.ceil(all.length / state.size));
    state.page = Math.min(Math.max(1, state.page), pages);
    const rows = all.slice((state.page - 1) * state.size, state.page * state.size);
    renderChips();
    renderPager(all.length, pages);
    cfg.render({ rows, all, state, view });
  }

  update();
  return view;
}

/** Empty-table row with a "Clear filters" link. */
export function emptyRow(colspan, noun = 'leads') {
  return `<tr><td class="stb-empty" colspan="${colspan}">
    <p class="b14">No ${noun} match your search and filters.</p>
    <button class="btn btn--tertiary a12" type="button" data-list-clear>Clear search and filters</button>
  </td></tr>`;
}

