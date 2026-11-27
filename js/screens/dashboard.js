// Screen: Performance Dashboard — period switch, KPI values, approvals chart, export flow, recent leads.
import { leads, FEEDBACK } from '../data/leads.js';
import { TEAM_LEADERS, TEAM_PERFORMANCE } from '../data/team-performance.js';
import { createBarChart } from '../components/bar-chart.js';
import { showToast } from '../components/toast.js';
import { closeModal } from '../components/modal.js';

// Example figures per period
const PERIODS = {
  Daily:     { disbursed: '₹4,82,000',   approvedLabel: 'Approved · 1 loan',   disbursedLabel: 'Disbursed · 1 loan',   caption: '1 loan',   followUps: 57,   appointments: 15,   bank: 1,  missed: 0 },
  Weekly:    { disbursed: '₹24,09,644',  approvedLabel: 'Approved · 5 loans',  disbursedLabel: 'Disbursed · 4 loans',  caption: '4 loans',  followUps: 401,  appointments: 105,  bank: 5,  missed: 0 },
  Monthly:   { disbursed: '₹96,40,250',  approvedLabel: 'Approved · 21 loans', disbursedLabel: 'Disbursed · 18 loans', caption: '18 loans', followUps: 1642, appointments: 418,  bank: 19, missed: 3 },
  Quarterly: { disbursed: '₹2,71,85,900', approvedLabel: 'Approved · 58 loans', disbursedLabel: 'Disbursed · 52 loans', caption: '52 loans', followUps: 4815, appointments: 1236, bank: 54, missed: 11 },
};

// Export file name stem per period (today is 27 Nov 2026)
const EXPORT_RANGE = {
  Daily: '27-nov-2026',
  Weekly: '21-27-nov-2026',
  Monthly: '1-27-nov-2026',
  Quarterly: '1-oct-27-nov-2026',
};

export default function initDashboard(root) {
  renderRecentLeads(root.querySelector('#recent-leads'));
  initChart(root);
  initPeriodMenu(root);
  initExport(root);
}

// ---------- Period ----------
function initPeriodMenu(root) {
  const menu = root.querySelector('#period-menu');
  const scrim = root.querySelector('#period-scrim');
  menu.addEventListener('popover:open', () => { scrim.hidden = false; });
  menu.addEventListener('popover:close', () => { scrim.hidden = true; });

  root.querySelectorAll('[data-period]').forEach((item) => {
    item.addEventListener('click', () => {
      if (item.dataset.period === 'Custom') {
        showToast('Custom date ranges aren’t designed yet.');
        return;
      }
      setPeriod(root, item.dataset.period);
    });
  });
}

function setPeriod(root, period) {
  const p = PERIODS[period];
  root.querySelector('.dashboard').dataset.currentPeriod = period;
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

// ---------- Approvals vs disbursement chart ----------
function chartData(period) {
  const d = TEAM_PERFORMANCE[period];
  return {
    subtitle: d.subtitle,
    series: [
      { name: 'Approval amount', values: d.approved },
      { name: 'Disbursement amount', values: d.disbursed },
    ],
  };
}

function initChart(root) {
  const chart = createBarChart(root.querySelector('#approvals-chart'), {
    title: 'Approvals vs disbursement',
    categories: TEAM_LEADERS,
    ...chartData('Weekly'),
  });
  root.addEventListener('dashboard:period', (e) => chart.update(chartData(e.detail.period)));
}

// ---------- Export ----------
function initExport(root) {
  const modal = root.querySelector('#export-modal');
  const form = root.querySelector('#export-form');
  const submit = root.querySelector('#export-submit');
  const error = root.querySelector('#export-error');
  const includes = [...form.querySelectorAll('input[name="include"]')];
  const toast = root.querySelector('#export-toast');
  let timer;

  const validate = () => {
    const ok = includes.some((c) => c.checked);
    error.hidden = ok;
    submit.disabled = !ok;
    return ok;
  };
  includes.forEach((c) => c.addEventListener('change', validate));

  // Each time the modal opens, start from the dashboard's current period.
  modal.addEventListener('modal:open', () => {
    form.elements.period.value = root.querySelector('.dashboard').dataset.currentPeriod || 'Weekly';
    validate();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate() || submit.getAttribute('aria-busy') === 'true') return;
    const format = form.elements.format.value;
    const file = `performance-dashboard-${EXPORT_RANGE[form.elements.period.value]}.${format}`;

    submit.setAttribute('aria-busy', 'true');
    submit.innerHTML = '<span class="btn__spinner" aria-hidden="true"></span>Exporting…';
    setTimeout(() => {
      submit.removeAttribute('aria-busy');
      submit.textContent = 'Export';
      if (!modal.isConnected) return; // left the screen while exporting
      closeModal('export-modal');
      root.querySelector('#export-toast-file').textContent = file;
      toast.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(() => { toast.hidden = true; }, 6000);
    }, 1200);
  });

  toast.querySelector('.export-toast__dismiss').addEventListener('click', () => {
    clearTimeout(timer);
    toast.hidden = true;
  });
}

// ---------- Recent leads ----------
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
