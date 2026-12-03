// Screen: Performance Dashboard — date range (calendar picker), KPI values, approvals chart, recent leads.
import { leads, FEEDBACK } from '../data/leads.js';
import { TEAM_LEADERS, TEAM_PERFORMANCE } from '../data/team-performance.js';
import { createBarChart } from '../components/bar-chart.js';
import { showToast } from '../components/toast.js';
import { initNotePop, seedComment } from '../components/note-pop.js';
import { createDatePicker, formatValue, resolveValue, TODAY } from '../components/date-picker.js';

// Example figures per base period. A picked date range uses the closest base period, scaled by its length.
const PERIODS = {
  Daily:     { days: 1,  amount: 482000,   approvedLoans: 1,  disbursedLoans: 1,  followUps: 57,   appointments: 15,   bank: 1,  missed: 0 },
  Weekly:    { days: 7,  amount: 2409644,  approvedLoans: 5,  disbursedLoans: 4,  followUps: 401,  appointments: 105,  bank: 5,  missed: 0 },
  Monthly:   { days: 27, amount: 9640250,  approvedLoans: 21, disbursedLoans: 18, followUps: 1642, appointments: 418,  bank: 19, missed: 3 },
  Quarterly: { days: 58, amount: 27185900, approvedLoans: 58, disbursedLoans: 52, followUps: 4815, appointments: 1236, bank: 54, missed: 11 },
};
// Presets map straight onto a base period; anything else is a custom range.
const PRESET_PERIOD = { today: 'Daily', yesterday: 'Daily', last7: 'Weekly', thisWeek: 'Weekly', thisMonth: 'Monthly', thisQuarter: 'Quarterly' };
const DEFAULT_RANGE = { preset: 'thisWeek' };

export default function initDashboard(root) {
  renderRecentLeads(root.querySelector('#recent-leads'));
  initChart(root);
  initDateRange(root);
}

const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** { period, scale } for a picked range: which base figures to use and how much to scale them. */
function figuresFor(value) {
  if (PRESET_PERIOD[value.preset]) return { period: PRESET_PERIOD[value.preset], scale: 1 };
  const { from, to } = resolveValue(value);
  const end = to > TODAY ? TODAY : to;
  const days = from > TODAY ? 0 : Math.round((end - from) / 86400000) + 1;
  const period = days <= 1 ? 'Daily' : days <= 14 ? 'Weekly' : days <= 40 ? 'Monthly' : 'Quarterly';
  return { period, scale: days / PERIODS[period].days };
}

// ---------- Date range ----------
function initDateRange(root) {
  const panel = root.querySelector('#period-picker');
  const scrim = root.querySelector('#period-scrim');
  const label = root.querySelector('#period-label');
  panel.addEventListener('popover:open', () => { scrim.hidden = false; });
  panel.addEventListener('popover:close', () => { scrim.hidden = true; });
  createDatePicker(panel, {
    presets: ['today', 'yesterday', 'last7', 'thisWeek', 'thisMonth', 'thisQuarter', 'custom'],
    value: DEFAULT_RANGE,
    onApply: (value) => setRange(root, value),
  });
  label.textContent = formatValue(DEFAULT_RANGE);
}

function setRange(root, value) {
  const { period, scale } = figuresFor(value);
  const p = PERIODS[period];
  const n = (x) => Math.round(x * scale);
  const amount = p.amount * scale;
  const approved = n(p.approvedLoans), disbursed = n(p.disbursedLoans);
  root.querySelector('#period-label').textContent = formatValue(value);
  const set = (key, val) => { const el = root.querySelector(`[data-kpi="${key}"]`); if (el) el.textContent = val; };
  set('disbursed', inr(amount));
  set('approved', inr(amount));
  set('disbursed-row', inr(amount));
  set('approved-label', `Approved · ${plural(approved, 'loan')}`);
  set('disbursed-label', `Disbursed · ${plural(disbursed, 'loan')}`);
  set('disbursed-caption', plural(disbursed, 'loan'));
  set('follow-ups', n(p.followUps).toLocaleString('en-IN'));
  set('appointments', n(p.appointments).toLocaleString('en-IN'));
  set('bank-added', n(p.bank));
  set('missed', n(p.missed));
  root.dispatchEvent(new CustomEvent('dashboard:range', { detail: { period, scale, label: formatValue(value) } }));
}

// ---------- Approvals vs disbursement chart ----------
function chartData(period, scale = 1, label) {
  const d = TEAM_PERFORMANCE[period];
  const round = (v) => Math.round(v * scale * 10) / 10;
  return {
    subtitle: label ? `By team leader · ${label}` : d.subtitle,
    series: [
      { name: 'Approval amount', values: d.approved.map(round) },
      { name: 'Disbursement amount', values: d.disbursed.map(round) },
    ],
  };
}

function initChart(root) {
  const chart = createBarChart(root.querySelector('#approvals-chart'), {
    title: 'Approvals vs disbursement',
    categories: TEAM_LEADERS,
    ...chartData('Weekly'),
  });
  root.addEventListener('dashboard:range', (e) => chart.update(chartData(e.detail.period, e.detail.scale, e.detail.label)));
}

// ---------- Recent leads ----------
function renderRecentLeads(tbody) {
  tbody.innerHTML = leads.map((l) => {
    const fb = FEEDBACK[l.feedback];
    return `
      <tr data-href="lead-details?id=${l.id}" data-id="${l.id}">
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
            <button class="icon-btn" type="button" aria-label="Comment for ${l.name}" aria-haspopup="dialog" aria-expanded="false" data-row-action="note"><span class="icon" data-icon="comment-note"></span></button>
          </div>
        </td>
      </tr>`;
  }).join('');

  const notePop = initNotePop(tbody.closest('.card') || tbody.parentElement, tbody, { defaultFor: (id) => seedComment(leads.find((l) => l.id === id)?.feedback) });
  tbody.addEventListener('click', (e) => {
    const row = e.target.closest('tr');
    if (!row) return;
    const action = e.target.closest('[data-row-action]')?.dataset.rowAction;
    const name = row.children[1].textContent.trim();
    if (action === 'call') return showToast(`Calling ${name}…`);
    if (action === 'note') return notePop.open(e.target.closest('[data-row-action]'), true);
    location.hash = row.dataset.href;
  });
}
