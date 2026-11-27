// Lead list controller — search, sort, row selection, bulk bar, active-filter chips and pagination for a
// selectable leads table (css/components/list-page.css). Screens supply the data and how to filter / draw it.
//
// const list = createLeadList(root, {
//   getRows: () => rows,                 // current records (each with a unique `id`)
//   searchText: (r) => '…',              // text the search box matches against
//   filter: (r) => true,                 // screen filters (date, popover …)
//   sorters: { key: (a, b) => … },  sort: 'key',
//   rowHtml: (r, selected) => '<tr>…</tr>',  columns: 9,
//   chips: () => [{ key, label }],  onChipRemove(key), onClearAll(),
//   selected: ['id', …],                 // initially ticked rows
// });
// Markup hooks inside root: [data-list-search] [data-list-body] [data-list-count] [data-list-range]
// [data-list-prev] [data-list-next] [data-page-size] [data-page-size-label] [data-sort] [data-sort-label]
// [data-select-all] [data-bulk] [data-bulk-count] [data-clear-selection] [data-list-chips]
import { showToast } from './toast.js';

export function createLeadList(root, opts) {
  const state = { query: '', sort: opts.sort, page: 1, pageSize: 10, selected: new Set(opts.selected || []) };
  const $ = (sel) => root.querySelector(sel);
  const tbody = $('[data-list-body]');
  const selectAll = $('[data-select-all]');

  function visible() {
    const q = state.query.trim().toLowerCase();
    const list = opts.getRows().filter((r) => (!q || opts.searchText(r).toLowerCase().includes(q)) && opts.filter(r));
    const sorter = opts.sorters?.[state.sort];
    return sorter ? list.sort(sorter) : list;
  }

  function render() {
    const list = visible();
    const total = list.length;
    const pages = Math.max(1, Math.ceil(total / state.pageSize));
    state.page = Math.min(state.page, pages);
    const start = (state.page - 1) * state.pageSize;
    const pageRows = list.slice(start, start + state.pageSize);

    // drop selections for rows that no longer exist
    const ids = new Set(opts.getRows().map((r) => r.id));
    state.selected.forEach((id) => { if (!ids.has(id)) state.selected.delete(id); });

    tbody.innerHTML = pageRows.length
      ? pageRows.map((r) => opts.rowHtml(r, state.selected.has(r.id))).join('')
      : `<tr class="table__empty"><td colspan="${opts.columns}"><p class="h16" style="margin:0 0 4px;color:var(--color-text-primary)">No leads match</p><p class="b14" style="margin:0">Try a different search, date or filter.</p></td></tr>`;

    const countEl = $('[data-list-count]');
    if (countEl) countEl.textContent = total.toLocaleString('en-IN');
    const rangeEl = $('[data-list-range]');
    if (rangeEl) rangeEl.textContent = total ? `${start + 1}–${start + pageRows.length} of ${total.toLocaleString('en-IN')} leads` : '0 leads';
    const prev = $('[data-list-prev]'); const next = $('[data-list-next]');
    if (prev) prev.disabled = state.page <= 1;
    if (next) next.disabled = state.page >= pages;

    // select-all reflects the current page
    if (selectAll) {
      const onPage = pageRows.filter((r) => state.selected.has(r.id)).length;
      selectAll.checked = pageRows.length > 0 && onPage === pageRows.length;
      selectAll.indeterminate = onPage > 0 && onPage < pageRows.length;
      selectAll.disabled = pageRows.length === 0;
    }

    const bulk = $('[data-bulk]');
    if (bulk) bulk.hidden = state.selected.size === 0;
    const bulkCount = $('[data-bulk-count]');
    if (bulkCount) bulkCount.textContent = `${state.selected.size} ${state.selected.size === 1 ? 'lead' : 'leads'} selected`;

    renderChips();
    root.dispatchEvent(new CustomEvent('list:render', { detail: { total, list } }));
  }

  function renderChips() {
    const wrap = $('[data-list-chips]');
    if (!wrap || !opts.chips) return;
    const chips = opts.chips();
    wrap.innerHTML = chips.map((c) => `
      <span class="filter-chip l12"><span class="filter-chip__text">${c.label}</span>
        <button class="filter-chip__dismiss" type="button" data-chip="${c.key}" aria-label="Remove filter ${c.label}"><span class="icon icon--16" data-icon="close"></span></button>
      </span>`).join('') + (chips.length ? '<button class="list-filters__clear a14" type="button" data-chips-clear>Clear all</button>' : '');
  }

  // ---------- Events ----------
  $('[data-list-search]')?.addEventListener('input', (e) => { state.query = e.target.value; state.page = 1; render(); });

  root.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-chip]');
    if (chip) { opts.onChipRemove?.(chip.dataset.chip); state.page = 1; render(); return; }
    if (e.target.closest('[data-chips-clear]')) { opts.onClearAll?.(); state.page = 1; render(); return; }

    const sort = e.target.closest('[data-sort]');
    if (sort) {
      state.sort = sort.dataset.sort;
      root.querySelectorAll('[data-sort]').forEach((s) => s.setAttribute('aria-checked', String(s === sort)));
      state.page = 1;
      render();
      showToast(`Sorted by ${sort.textContent.trim().toLowerCase()}`);
      return;
    }

    const size = e.target.closest('[data-page-size]');
    if (size) {
      state.pageSize = Number(size.dataset.pageSize);
      state.page = 1;
      root.querySelectorAll('[data-page-size]').forEach((s) => s.setAttribute('aria-checked', String(s === size)));
      const label = $('[data-page-size-label]');
      if (label) label.textContent = size.dataset.pageSize;
      render();
      return;
    }
    if (e.target.closest('[data-list-prev]')) { state.page -= 1; render(); return; }
    if (e.target.closest('[data-list-next]')) { state.page += 1; render(); return; }
    if (e.target.closest('[data-clear-selection]')) { state.selected.clear(); render(); }
  });

  selectAll?.addEventListener('change', () => {
    const rows = [...tbody.querySelectorAll('[data-row-select]')].map((c) => c.value);
    rows.forEach((id) => (selectAll.checked ? state.selected.add(id) : state.selected.delete(id)));
    render();
  });

  tbody.addEventListener('change', (e) => {
    const box = e.target.closest('[data-row-select]');
    if (!box) return;
    if (box.checked) state.selected.add(box.value); else state.selected.delete(box.value);
    render();
  });

  tbody.addEventListener('click', (e) => {
    const row = e.target.closest('tr[data-id]');
    if (!row || e.target.closest('.cell-select')) return;
    const record = opts.getRows().find((r) => r.id === row.dataset.id);
    const action = e.target.closest('[data-row-action]')?.dataset.rowAction;
    if (action === 'call') return showToast(`Calling ${record.name}…`);
    if (action === 'note') return showToast(`Add a note for ${record.name} from the lead details page.`);
    location.hash = `lead-details?id=${record.id}`;
  });

  render();
  return {
    state,
    render,
    visible,
    selectedIds: () => [...state.selected],
    clearSelection() { state.selected.clear(); render(); },
    reset() { state.page = 1; render(); },
  };
}

/** Shared row pieces */
export const CHECK_SVG = '<svg width="10" height="8" viewBox="0 0 10 8" fill="none" aria-hidden="true"><path d="M1 4l2.6 2.5L9 1" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function rowCheckbox(id, name, selected) {
  return `<td class="cell-select"><label class="checkbox"><input class="checkbox__input" type="checkbox" data-row-select value="${id}" ${selected ? 'checked' : ''} aria-label="Select ${name}"><span class="checkbox__control"><span class="checkbox__box">${CHECK_SVG}</span></span></label></td>`;
}

export function rowActions(name) {
  return `<td><div class="table__actions">
    <button class="icon-btn" type="button" aria-label="Call ${name}" data-row-action="call"><span class="icon" data-icon="phone"></span></button>
    <button class="icon-btn" type="button" aria-label="Add note for ${name}" data-row-action="note"><span class="icon" data-icon="comment-note"></span></button>
    <button class="icon-btn" type="button" aria-label="Open details for ${name}" data-row-action="details"><span class="icon" data-icon="file-text"></span></button>
  </div></td>`;
}

export const formatINR = (n) => `₹${n.toLocaleString('en-IN')}`;
