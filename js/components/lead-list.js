// Lead list controller — search, sort, active-filter chips and pagination for a
// leads table (css/components/list-page.css). Screens supply the data and how to filter / draw it.
//
// const list = createLeadList(root, {
//   getRows: () => rows,                 // current records (each with a unique `id`)
//   searchText: (r) => '…',              // text the search box matches against
//   filter: (r) => true,                 // screen filters (date, popover …)
//   sorters: { key: (a, b) => … },  sort: 'key',
//   rowHtml: (r) => '<tr>…</tr>',  columns: 8,
//   chips: () => [{ key, label }],  onChipRemove(key), onClearAll(),
// });
// Markup hooks inside root: [data-list-search] [data-list-body] [data-list-count] [data-list-range]
// [data-list-prev] [data-list-next] [data-page-size] [data-page-size-label] [data-sort] [data-sort-label]
// [data-list-chips]
import { showToast } from './toast.js';
import { initNotePop, seedComment } from './note-pop.js';

export function createLeadList(root, opts) {
  const state = { query: '', sort: opts.sort, page: 1, pageSize: 10 };
  const $ = (sel) => root.querySelector(sel);
  const tbody = $('[data-list-body]');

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

    tbody.innerHTML = pageRows.length
      ? pageRows.map((r) => opts.rowHtml(r)).join('')
      : `<tr class="table__empty"><td colspan="${opts.columns}"><p class="h16" style="margin:0 0 4px;color:var(--color-text-primary)">No leads match</p><p class="b14" style="margin:0">Try a different search, date or filter.</p></td></tr>`;

    const countEl = $('[data-list-count]');
    if (countEl) countEl.textContent = total.toLocaleString('en-IN');
    const rangeEl = $('[data-list-range]');
    if (rangeEl) rangeEl.textContent = total ? `${start + 1}–${start + pageRows.length} of ${total.toLocaleString('en-IN')} leads` : '0 leads';
    const prev = $('[data-list-prev]'); const next = $('[data-list-next]');
    if (prev) prev.disabled = state.page <= 1;
    if (next) next.disabled = state.page >= pages;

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
    if (e.target.closest('[data-list-next]')) { state.page += 1; render(); }
  });

  const notePop = initNotePop(root, tbody, { defaultFor: (id) => seedComment(opts.getRows().find((r) => r.id === id)?.feedback) });
  tbody.addEventListener('click', (e) => {
    const row = e.target.closest('tr[data-id]');
    if (!row) return;
    const record = opts.getRows().find((r) => r.id === row.dataset.id);
    const action = e.target.closest('[data-row-action]')?.dataset.rowAction;
    if (action === 'call') return showToast(`Calling ${record.name}…`);
    if (action === 'note') return notePop.open(e.target.closest('[data-row-action]'), true);
    location.hash = `lead-details?id=${record.id}`;
  });

  render();
  return {
    state,
    render,
    visible,
    reset() { state.page = 1; render(); },
  };
}

/** Shared row pieces */
// Checkmark for .checkbox controls (used by the filter popovers)
export const CHECK_SVG = '<svg width="10" height="8" viewBox="0 0 10 8" fill="none" aria-hidden="true"><path d="M1 4l2.6 2.5L9 1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';


export function rowActions(name) {
  return `<td><div class="table__actions">
    <button class="icon-btn" type="button" aria-label="Call ${name}" data-row-action="call"><span class="icon" data-icon="phone"></span></button>
    <button class="icon-btn" type="button" aria-label="Comment for ${name}" aria-haspopup="dialog" aria-expanded="false" data-row-action="note"><span class="icon" data-icon="comment-note"></span></button>
  </div></td>`;
}

export const formatINR = (n) => `₹${n.toLocaleString('en-IN')}`;
