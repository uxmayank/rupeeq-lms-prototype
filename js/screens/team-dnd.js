// Screen: Team DND — DND leads with search, sort, filters + chips, date range, KPIs, pagination and
// row actions; clicking a row opens the lead details.
import { dndLeads, DND_SUB_FEEDBACK, DND_AGENTS } from '../data/team-dnd.js';
import { STB_PRODUCTS } from '../data/team-stb.js';
import { createListView, emptyRow, inr, parseDay, esc } from '../components/stb-list.js';
import { showToast } from '../components/toast.js';

const all = (label) => ({ value: 'all', label });
const stamp = (r) => {
  const [t, ap] = r.markedTime.split(' ');
  let [h, m] = t.split(':').map(Number);
  if (ap === 'PM' && h !== 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return parseDay(r.markedOn).getTime() + (h * 60 + m) * 60000;
};

export default function init(root) {
  const data = dndLeads.map((l) => ({ ...l }));

  const tbody = root.querySelector('#dnd-rows');
  const set = (sel, val) => { const el = root.querySelector(sel); if (el) el.textContent = val; };

  const view = createListView(root, {
    prefix: 'dnd',
    noun: ['lead', 'leads'],
    getData: () => data,
    searchText: (r) => `${r.name} ${r.id} ${r.rq} ${r.city} ${r.mobile}`,
    dateOf: (r) => parseDay(r.markedOn),
    sorts: [
      { id: 'recent', label: 'Recently allocated', compare: () => 0 },
      { id: 'oldest', label: 'Marked DND: oldest first', compare: (a, b) => stamp(a) - stamp(b) },
      { id: 'newest', label: 'Marked DND: newest first', compare: (a, b) => stamp(b) - stamp(a) },
      { id: 'income-desc', label: 'Monthly income: high to low', compare: (a, b) => (b.income ?? -1) - (a.income ?? -1) },
      { id: 'name', label: 'Customer name: A to Z', compare: (a, b) => a.name.localeCompare(b.name) },
      { id: 'agent', label: 'Allocated to: A to Z', compare: (a, b) => a.agent.localeCompare(b.agent) },
    ],
    filters: [
      { key: 'product', label: 'Product', defaultValue: 'all', initial: 'personal',
        options: [all('All products'), ...STB_PRODUCTS.map((p) => ({ value: p.value, label: p.label }))],
        match: (r, v) => r.product === v },
      { key: 'feedback', label: 'Feedback', defaultValue: 'dnd',
        options: [{ value: 'dnd', label: 'DND' }] },
      { key: 'subFeedback', label: 'Sub-feedback', defaultValue: 'all', initial: 'global',
        options: [all('All sub-feedback'), ...Object.entries(DND_SUB_FEEDBACK).map(([value, s]) => ({ value, label: s.label }))],
        match: (r, v) => r.subFeedback === v },
      { key: 'allocation', label: 'Allocation', defaultValue: 'all',
        options: [all('All agents'), ...DND_AGENTS.map((a) => ({ value: a, label: a }))],
        match: (r, v) => r.agent === v },
    ],
    render: ({ rows, all: filtered, state }) => {
      const product = STB_PRODUCTS.find((p) => p.value === state.filters.product);
      set('[data-list="product"]', product ? product.plural : 'All products');
      set('[data-list="count"]', filtered.length.toLocaleString('en-IN'));

      const approved = filtered.filter((r) => r.approvedAmt);
      const disbursed = filtered.filter((r) => r.disbursedAmt);
      const sum = (list, key) => list.reduce((t, r) => t + r[key], 0);
      const leadsWord = (n) => `${n} ${n === 1 ? 'lead' : 'leads'} · This period`;
      set('[data-kpi="approved"]', inr(sum(approved, 'approvedAmt')));
      set('[data-kpi="approved-caption"]', leadsWord(approved.length));
      set('[data-kpi="disbursed"]', inr(sum(disbursed, 'disbursedAmt')));
      set('[data-kpi="disbursed-caption"]', leadsWord(disbursed.length));
      set('[data-kpi="dnd"]', filtered.length);

      tbody.innerHTML = rows.length ? rows.map(rowHtml).join('') : emptyRow(8);
    },
  });

  // ---------- Rows ----------
  tbody.addEventListener('click', (e) => {
    if (e.target.closest('[data-list-clear]')) { view.clearAll(); return; }
    const row = e.target.closest('tr[data-id]');
    if (!row) return;
    const lead = data.find((l) => l.id === row.dataset.id);
    const action = e.target.closest('[data-row-action]')?.dataset.rowAction;
    if (action === 'call') { showToast(`${lead.name} is on DND — calls are blocked for this lead.`); return; }
    if (action === 'note') {
      view.openNote(lead, (text) => {
        Object.assign(lead, { comment: text, commentBy: 'Anurag', commentOn: '27 Nov' });
        view.update();
        showToast(`Comment added for ${lead.name}.`);
      });
      return;
    }
    location.hash = `lead-details?id=${lead.id}`;
  });

  root.querySelector('[data-action-export]').addEventListener('click', () => {
    showToast(`Exporting ${root.querySelector('[data-list="count"]').textContent} DND leads as CSV…`);
  });
}

function rowHtml(l) {
  const sf = DND_SUB_FEEDBACK[l.subFeedback];
  const where = [l.city, l.mobile].filter(Boolean).join(' · ');
  return `
    <tr data-id="${l.id}">
      <td><span class="cell-title cell-title--strong">${l.id}</span><span class="cell-subtitle">${l.rq}</span></td>
      <td><span class="cell-title">${esc(l.name)}</span><span class="cell-subtitle">${esc(where)}</span></td>
      <td><span class="cell-title">${l.markedOn}</span><span class="cell-subtitle">${l.markedTime}</span></td>
      <td><span class="cell-title">${esc(l.comment)}</span><span class="cell-subtitle">${esc(l.commentBy)} · ${l.commentOn}</span></td>
      <td><span class="cell-title">${esc(l.agent)}</span><span class="cell-subtitle">Since ${l.since}</span></td>
      <td><span class="cell-title">${l.income ? inr(l.income) : 'Not added'}</span><span class="cell-subtitle">${l.occupation || '—'}</span></td>
      <td><span class="chip chip--${sf.chip}">${sf.label}</span></td>
      <td>
        <div class="table__actions">
          <button class="icon-btn" type="button" aria-label="Call ${esc(l.name)}" data-row-action="call"><span class="icon" data-icon="phone"></span></button>
          <button class="icon-btn" type="button" aria-label="Add comment for ${esc(l.name)}" data-row-action="note"><span class="icon" data-icon="comment-note"></span></button>
          <button class="icon-btn" type="button" aria-label="Open details for ${esc(l.name)}" data-row-action="details"><span class="icon" data-icon="file-text"></span></button>
        </div>
      </td>
    </tr>`;
}
