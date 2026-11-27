// Screen: Follow ups — search, Sort by menu, Filters popover, follow-up date picker, row selection with
// bulk actions (reassign / reschedule / appointment fixed / not interested), pagination.
import { followUps, FOLLOW_UP_FEEDBACK, SUB_FEEDBACK } from '../data/follow-ups.js';
import { AGENTS } from '../data/appointments.js';
import { showToast } from '../components/toast.js';
import { createLeadList, rowCheckbox, rowActions, formatINR } from '../components/lead-list.js';
import { createFilterPanel, countActive } from '../components/filter-panel.js';
import { createDatePicker, formatValue, formatDate, parseDate, inRange, TODAY, addDays } from '../components/date-picker.js';
import { initSelects, setSelectValue, getSelectValue, setSelectDisabled } from '../components/select.js';

const toMinutes = (t) => { const [hm, ap] = t.split(' '); let [h, m] = hm.split(':').map(Number); if (ap === 'PM' && h !== 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return h * 60 + m; };
const when = (r) => parseDate(r.date).getTime() + toMinutes(r.time) * 60000;
const DAY_MS = 86400000;

const INCOME = [
  { value: 'lt50', label: 'Below ₹50,000', test: (n) => n < 50000 },
  { value: '50to150', label: '₹50,000 – ₹1,50,000', test: (n) => n >= 50000 && n <= 150000 },
  { value: 'gt150', label: 'Above ₹1,50,000', test: (n) => n > 150000 },
];
const ALLOCATION = [
  { value: '30d', label: 'In the last 30 days', test: (days) => days <= 30 },
  { value: '1to6m', label: '1 – 6 months ago', test: (days) => days > 30 && days <= 182 },
  { value: '6m', label: 'Over 6 months ago', test: (days) => days > 182 },
];
const AI = [
  { value: 'qa', label: 'QA score 40–100', test: (r) => r.qa >= 40 },
  { value: 'fatal', label: 'Fatal calls only', test: (r) => r.fatal },
];
const EMPTY = { feedback: [], subFeedback: '', occupation: [], income: [], allocation: [], agent: [], ai: [], identifier: '' };

export default function initFollowUps(root) {
  let rows = followUps.map((f) => ({ ...f }));
  let filters = { ...EMPTY, feedback: ['Follow Up'] };
  let dateValue = { preset: 'today' };
  const dismissed = new Set();
  const agents = [...new Set(['Tushar', ...AGENTS, ...rows.map((r) => r.agent)])];

  const matches = (r, f = filters, date = dateValue) => {
    const allocatedDays = Math.round((TODAY - parseDate(r.since)) / DAY_MS);
    const id = (f.identifier || '').toLowerCase();
    return inRange(parseDate(r.date), date)
      && (!f.feedback.length || f.feedback.includes(r.feedback))
      && (!f.subFeedback || f.subFeedback === r.subFeedback)
      && (!f.occupation.length || f.occupation.includes(r.occupation))
      && (!f.income.length || INCOME.some((b) => f.income.includes(b.value) && b.test(r.income)))
      && (!f.allocation.length || ALLOCATION.some((b) => f.allocation.includes(b.value) && b.test(allocatedDays)))
      && (!f.agent.length || f.agent.includes(r.agent))
      && f.ai.every((key) => AI.find((a) => a.value === key).test(r))
      && (!id || r.id.includes(id) || r.ref.toLowerCase().includes(id));
  };

  const labelsOf = (values, opts) => values.map((v) => opts.find((o) => o.value === v)?.label || v).join(', ');

  const list = createLeadList(root, {
    getRows: () => rows,
    searchText: (r) => `${r.name} ${r.id} ${r.ref} ${r.city}`,
    filter: (r) => matches(r),
    sort: 'date-asc',
    sorters: {
      'date-asc': (a, b) => when(a) - when(b),
      'date-desc': (a, b) => when(b) - when(a),
      'updated-desc': (a, b) => b.comment.on.localeCompare(a.comment.on),
      'income-desc': (a, b) => b.income - a.income,
      'allocated-desc': (a, b) => b.since.localeCompare(a.since),
    },
    columns: 9,
    selected: ['6757739', '10742187'],
    rowHtml: (r, selected) => {
      const sf = SUB_FEEDBACK[r.subFeedback];
      return `
        <tr data-id="${r.id}" class="${selected ? 'is-selected' : ''}">
          ${rowCheckbox(r.id, r.name, selected)}
          <td><span class="cell-title cell-title--strong">${r.id}</span><span class="cell-subtitle">${r.ref}</span></td>
          <td><span class="cell-title">${r.name}</span><span class="cell-subtitle">${r.city || 'City not added'}</span></td>
          <td><span class="cell-title">${formatDate(parseDate(r.date))}</span><span class="cell-subtitle">${r.time}</span></td>
          <td><span class="cell-title">${r.comment.text}</span><span class="cell-subtitle">${r.comment.by} · ${formatDate(parseDate(r.comment.on), false)}</span></td>
          <td><span class="cell-title">${r.agent}</span><span class="cell-subtitle">Since ${formatDate(parseDate(r.since))}</span></td>
          <td><span class="cell-title">${formatINR(r.income)}</span><span class="cell-subtitle">${r.occupation}</span></td>
          <td><span class="chip chip--${sf.chip}">${sf.label}</span></td>
          ${rowActions(r.name)}
        </tr>`;
    },
    chips: () => {
      const chips = [];
      if (!dismissed.has('product')) chips.push({ key: 'product', label: 'Product: Personal loan' });
      if (dateValue) chips.push({ key: 'date', label: `Follow-up date: ${['today', 'tomorrow', 'yesterday', 'overdue'].includes(dateValue.preset) ? formatValue(dateValue).split(',')[0] : formatValue(dateValue)}` });
      if (filters.feedback.length) chips.push({ key: 'feedback', label: `Feedback: ${filters.feedback.join(', ').replace('Follow Up', 'Follow up')}` });
      if (filters.subFeedback) chips.push({ key: 'subFeedback', label: `Sub-feedback: ${SUB_FEEDBACK[filters.subFeedback].label}` });
      if (filters.agent.length) chips.push({ key: 'agent', label: `Allocation: ${filters.agent.join(', ')}` });
      else if (!dismissed.has('agent')) chips.push({ key: 'agent', label: 'Allocation: All agents' });
      if (filters.occupation.length) chips.push({ key: 'occupation', label: `Occupation: ${filters.occupation.join(', ')}` });
      if (filters.income.length) chips.push({ key: 'income', label: `Income: ${labelsOf(filters.income, INCOME)}` });
      if (filters.allocation.length) chips.push({ key: 'allocation', label: `Allocated: ${labelsOf(filters.allocation, ALLOCATION)}` });
      if (filters.ai.length) chips.push({ key: 'ai', label: `AI insights: ${labelsOf(filters.ai, AI)}` });
      if (filters.identifier) chips.push({ key: 'identifier', label: `Lead ID: ${filters.identifier}` });
      return chips;
    },
    onChipRemove: (key) => {
      if (key === 'date') { dateValue = null; picker.setValue(null); dateLabel.textContent = 'All dates'; return; }
      if (key in filters && countActive({ [key]: filters[key] })) { filters = { ...filters, [key]: EMPTY[key] }; updateFilterBadge(); return; }
      dismissed.add(key);
    },
    onClearAll: () => {
      filters = { ...EMPTY };
      dateValue = null; picker.setValue(null); dateLabel.textContent = 'All dates';
      dismissed.add('product'); dismissed.add('agent');
      updateFilterBadge();
    },
  });

  // ---------- Filters popover ----------
  root.querySelector('#fu-subfeedback').innerHTML = `<option value="">Select feedback</option>${Object.entries(SUB_FEEDBACK).map(([v, s]) => `<option value="${v}">${s.label}</option>`).join('')}`;
  root.querySelector('#fu-subfeedback').addEventListener('change', (e) => e.target.classList.toggle('is-placeholder', !e.target.value));

  createFilterPanel(root.querySelector('#fu-filter'), {
    groups: {
      feedback: FOLLOW_UP_FEEDBACK.map((f) => ({ value: f, label: f })),
      occupation: [{ value: 'Salaried', label: 'Salaried' }, { value: 'Self employed', label: 'Self employed' }],
      income: INCOME,
      allocation: ALLOCATION,
      agent: agents.map((a) => ({ value: a, label: a })),
      ai: AI,
    },
    getApplied: () => filters,
    preview: (values) => rows.filter((r) => matches(r, values)).length,
    onApply: (values) => {
      filters = { ...EMPTY, ...values };
      updateFilterBadge();
      list.reset();
      showToast(countActive(filters) ? 'Filters applied' : 'Filters cleared');
    },
  });

  function updateFilterBadge() {
    const n = countActive(filters);
    const badge = root.querySelector('#fu-filter-count');
    badge.textContent = n;
    badge.hidden = n === 0;
  }
  updateFilterBadge();

  // ---------- Follow-up date ----------
  const dateLabel = root.querySelector('#fu-date-label');
  const picker = createDatePicker(root.querySelector('#fu-date'), {
    presets: ['today', 'tomorrow', 'yesterday', 'next7', 'thisWeek', 'overdue', 'custom'],
    value: dateValue,
    onApply: (value) => {
      dateValue = value;
      dateLabel.textContent = formatValue(value);
      list.reset();
    },
  });

  // ---------- Bulk actions ----------
  root.querySelector('#fu-agent-list').innerHTML = agents.map((a) => `<button class="menu__item" role="menuitemradio" aria-checked="false" data-value="${a}">${a}<span class="icon icon--16 menu__check" data-icon="check"></span></button>`).join('');
  initSelects(root);
  const actionSel = root.querySelector('#fu-action');
  const agentSel = root.querySelector('#fu-agent');
  actionSel.dataset.value = 'reassign';
  actionSel.addEventListener('select:change', (e) => {
    const reassign = e.detail.value === 'reassign';
    setSelectDisabled(agentSel, !reassign);
    if (!reassign) setSelectValue(agentSel, '');
  });

  root.querySelector('#fu-submit').addEventListener('click', () => {
    const ids = list.selectedIds();
    const action = getSelectValue(actionSel);
    const n = `${ids.length} ${ids.length === 1 ? 'lead' : 'leads'}`;
    if (!ids.length) return showToast('Select at least one lead.');
    if (!action) return showToast('Choose an action first.');
    const picked = rows.filter((r) => ids.includes(r.id));
    if (action === 'reassign') {
      const agent = getSelectValue(agentSel);
      if (!agent) return showToast('Select an agent to reassign to.');
      picked.forEach((r) => { r.agent = agent; r.since = '2026-11-27'; });
      setSelectValue(agentSel, '');
      showToast(`${n} reassigned to ${agent}`);
    } else if (action === 'reschedule') {
      const t = addDays(TODAY, 1);
      picked.forEach((r) => { r.date = `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; });
      showToast(`${n} rescheduled to ${formatDate(t)}`);
    } else if (action === 'appointment') {
      rows = rows.filter((r) => !ids.includes(r.id));
      showToast(`${n} moved to Appointments`);
    } else if (action === 'not-interested') {
      picked.forEach((r) => { r.feedback = 'Not Interested'; });
      showToast(`${n} marked as not interested`);
    }
    list.clearSelection();
  });

  root.querySelector('#fu-export').addEventListener('click', () => showToast(`Exporting ${list.visible().length} follow-ups…`));
}
