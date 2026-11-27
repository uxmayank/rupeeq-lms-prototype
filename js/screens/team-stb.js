// Screen: Team STB — leads sent to banks. Search, sort, filters + chips, date range, KPIs, pagination, row actions.
import { stbLeads, STB_STATUS, STB_PRODUCTS, STB_BANKS, STB_AGENTS } from '../data/team-stb.js';
import { createListView, emptyRow, inr, parseDay, esc } from '../components/stb-list.js';
import { showToast } from '../components/toast.js';

const all = (label) => ({ value: 'all', label });

export default function init(root) {
  const data = stbLeads.map((l) => ({ ...l }));
  const tbody = root.querySelector('#stb-rows');
  const set = (sel, val) => { const el = root.querySelector(sel); if (el) el.textContent = val; };

  const view = createListView(root, {
    prefix: 'stb',
    noun: ['lead', 'leads'],
    getData: () => data,
    searchText: (r) => `${r.name} ${r.id} ${r.rq} ${r.bank} ${r.region}`,
    dateOf: (r, s) => parseDay(s.filters.dateBy === 'disbursal' ? (r.disbursedOn || r.sentOn) : r.sentOn),
    sorts: [
      { id: 'newest', label: 'Newest first', compare: (a, b) => parseDay(b.disbursedOn || b.sentOn) - parseDay(a.disbursedOn || a.sentOn) },
      { id: 'oldest', label: 'Oldest first', compare: (a, b) => parseDay(a.disbursedOn || a.sentOn) - parseDay(b.disbursedOn || b.sentOn) },
      { id: 'amount-desc', label: 'Disbursed amount: high to low', compare: (a, b) => (b.disbursedAmt || 0) - (a.disbursedAmt || 0) },
      { id: 'income-desc', label: 'Monthly income: high to low', compare: (a, b) => b.income - a.income },
      { id: 'name', label: 'Customer name: A to Z', compare: (a, b) => a.name.localeCompare(b.name) },
    ],
    filters: [
      { key: 'product', label: 'Product', defaultValue: 'all', initial: 'personal',
        options: [all('All products'), ...STB_PRODUCTS.map((p) => ({ value: p.value, label: p.label }))],
        match: (r, v) => r.product === v },
      { key: 'dateBy', label: 'Date by', defaultValue: 'sent', initial: 'disbursal',
        options: [{ value: 'sent', label: 'Sent to bank date' }, { value: 'disbursal', label: 'Disbursal date' }] },
      { key: 'bank', label: 'Bank', defaultValue: 'all',
        options: [all('All banks'), ...STB_BANKS.map((b) => ({ value: b, label: b }))],
        match: (r, v) => r.bank === v },
      { key: 'agent', label: 'Agent', defaultValue: 'all',
        options: [all('All agents'), ...STB_AGENTS.map((a) => ({ value: a, label: a }))],
        match: (r, v) => r.agent === v },
    ],
    render: ({ rows, all: filtered, state }) => {
      // Card header
      const product = STB_PRODUCTS.find((p) => p.value === state.filters.product);
      set('[data-list="product"]', product ? product.plural : 'All products');
      set('[data-list="count"]', filtered.length.toLocaleString('en-IN'));

      // KPIs
      const approved = filtered.filter((r) => r.approvedAmt);
      const disbursed = filtered.filter((r) => r.disbursedAmt);
      const sum = (list, key) => list.reduce((t, r) => t + r[key], 0);
      const leadsWord = (n) => `${n} ${n === 1 ? 'lead' : 'leads'} · This period`;
      set('[data-kpi="approved"]', inr(sum(approved, 'approvedAmt')));
      set('[data-kpi="approved-caption"]', leadsWord(approved.length));
      set('[data-kpi="disbursed"]', inr(sum(disbursed, 'disbursedAmt')));
      set('[data-kpi="disbursed-caption"]', leadsWord(disbursed.length));
      set('[data-kpi="with-bank"]', filtered.filter((r) => r.status === 'sent').length);

      tbody.innerHTML = rows.length ? rows.map(rowHtml).join('') : emptyRow(9);
    },
  });

  // Row actions
  tbody.addEventListener('click', (e) => {
    if (e.target.closest('[data-list-clear]')) { view.clearAll(); return; }
    const row = e.target.closest('tr[data-id]');
    if (!row) return;
    const lead = data.find((l) => l.id === row.dataset.id);
    const action = e.target.closest('[data-row-action]')?.dataset.rowAction;
    if (action === 'call') { showToast(`Calling ${lead.name}…`); return; }
    if (action === 'note') {
      view.openNote(lead, (text) => {
        lead.subFeedback = text;
        lead.leadType = 'Note';
        lead.updatedOn = '27 Nov';
        view.update();
        showToast(`Note added for ${lead.name}.`);
      });
      return;
    }
    location.hash = `lead-details?id=${lead.id}`;
  });

  root.querySelector('[data-action-export]').addEventListener('click', () => {
    showToast(`Exporting ${root.querySelector('[data-list="count"]').textContent} sent-to-bank leads as CSV…`);
  });
}

function rowHtml(l) {
  const st = STB_STATUS[l.status];
  const disbursedOn = l.disbursedOn
    ? `<span class="cell-title">${l.disbursedOn}</span><span class="cell-subtitle">${l.disbursedTime}</span>`
    : '<span class="cell-title">—</span><span class="cell-subtitle">Date not added</span>';
  const agentFirst = l.agent.split(' ')[0];
  return `
    <tr data-id="${l.id}" data-href="lead-details?id=${l.id}">
      <td><span class="cell-title cell-title--strong">${l.id}</span><span class="cell-subtitle">${l.rq}</span></td>
      <td><span class="cell-title">${esc(l.name)}</span><span class="cell-subtitle">${l.region}</span></td>
      <td>${disbursedOn}</td>
      <td><span class="cell-title">${esc(l.bank)}</span><span class="cell-subtitle">${esc(l.bankProduct)}</span></td>
      <td><span class="cell-title">${l.disbursedAmt ? inr(l.disbursedAmt) : '—'}</span></td>
      <td><span class="cell-title">${inr(l.income)}</span><span class="cell-subtitle">${l.occupation}</span></td>
      <td><span class="cell-title">${esc(l.subFeedback)}</span><span class="cell-subtitle">${l.leadType} · ${agentFirst}, ${l.updatedOn}</span></td>
      <td><span class="chip chip--${st.chip}">${st.label}</span></td>
      <td>
        <div class="table__actions">
          <button class="icon-btn" type="button" aria-label="Call ${esc(l.name)}" data-row-action="call"><span class="icon" data-icon="phone"></span></button>
          <button class="icon-btn" type="button" aria-label="Add note for ${esc(l.name)}" data-row-action="note"><span class="icon" data-icon="comment-note"></span></button>
          <button class="icon-btn" type="button" aria-label="Open details for ${esc(l.name)}" data-row-action="details"><span class="icon" data-icon="file-text"></span></button>
        </div>
      </td>
    </tr>`;
}
