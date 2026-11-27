// Screen: Performance Dashboard — period switch, KPI values, recent leads table.
import { leads, FEEDBACK } from '../data/leads.js';
import { showToast } from '../components/toast.js';
import { navigate } from '../app.js';

// Example figures per period
const PERIODS = {
  Daily:   { disbursed: '₹4,82,000',  approvedLabel: 'Approved · 1 loan',  disbursedLabel: 'Disbursed · 1 loan',  caption: '1 loan',  followUps: 57,  appointments: 15,  bank: 1, missed: 0 },
  Weekly:  { disbursed: '₹24,09,644', approvedLabel: 'Approved · 5 loans', disbursedLabel: 'Disbursed · 4 loans', caption: '4 loans', followUps: 401, appointments: 105, bank: 5, missed: 0 },
  Monthly: { disbursed: '₹96,40,250', approvedLabel: 'Approved · 21 loans', disbursedLabel: 'Disbursed · 18 loans', caption: '18 loans', followUps: 1642, appointments: 418, bank: 19, missed: 3 },
};

export default function initDashboard(root) {
  renderRecentLeads(root.querySelector('#recent-leads'));

  // Period menu
  root.querySelectorAll('[data-period]').forEach((item) => {
    item.addEventListener('click', () => setPeriod(root, item.dataset.period));
  });

  root.querySelector('#dashboard-export').addEventListener('click', () => showToast('Exporting dashboard…'));
}

function setPeriod(root, period) {
  const p = PERIODS[period];
  root.querySelector('#period-label').textContent = period;
  root.querySelectorAll('[data-period]').forEach((i) => i.setAttribute('aria-checked', String(i.dataset.period === period)));
  const set = (key, val) => { const el = root.querySelector(`[data-kpi="${key}"]`); if (el) el.textContent = val; };
  set('disbursed', p.disbursed);
  set('approved', p.disbursed);
  set('disbursed-row', p.disbursed);
  set('approved-label', p.approvedLabel);
  set('disbursed-label', p.disbursedLabel);
  set('disbursed-caption', p.caption);
  set('follow-ups', p.followUps.toLocaleString('en-IN'));
  set('appointments', p.appointments.toLocaleString('en-IN'));
  set('bank-added', p.bank);
  set('missed', p.missed);
  root.dispatchEvent(new CustomEvent('dashboard:period', { detail: { period } }));
}

function renderRecentLeads(tbody) {
  tbody.innerHTML = leads.map((l) => {
    const fb = FEEDBACK[l.feedback];
    return `
      <tr data-href="lead-details?id=${l.id}">
        <td><span class="cell-title cell-title--strong">${l.id}</span><span class="cell-subtitle">${l.ref}</span></td>
        <td><span class="cell-title">${l.name}</span></td>
        <td><span class="cell-title">${l.date}</span><span class="cell-subtitle">${l.time}</span></td>
        <td><span class="cell-title">${l.city.replace(', ', ',<br>')}</span></td>
        <td><span class="cell-title">${l.occupation}</span></td>
        <td><span class="cell-title">${l.mobile}</span></td>
        <td><span class="cell-title">${l.income}</span></td>
        <td><span class="chip chip--${fb.chip}">${fb.label}</span></td>
        <td>
          <div class="table__actions">
            <button class="icon-btn" type="button" aria-label="Call ${l.name}" data-row-action="call"><span class="icon" data-icon="phone"></span></button>
            <button class="icon-btn" type="button" aria-label="Add note for ${l.name}" data-row-action="note"><span class="icon" data-icon="comment-note"></span></button>
            <button class="icon-btn" type="button" aria-label="Open details for ${l.name}" data-row-action="details"><span class="icon" data-icon="file-text"></span></button>
          </div>
        </td>
      </tr>`;
  }).join('');

  tbody.addEventListener('click', (e) => {
    const row = e.target.closest('tr');
    if (!row) return;
    const action = e.target.closest('[data-row-action]')?.dataset.rowAction;
    const name = row.children[1].textContent.trim();
    if (action === 'call') return showToast(`Calling ${name}…`);
    if (action === 'note') return showToast(`Add a note for ${name} from the lead details page.`);
    location.hash = row.dataset.href;
  });
}
