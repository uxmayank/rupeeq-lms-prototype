// Screen: Appointments — search, sort, filter popover, "marked on" date range, row selection with bulk
// actions (reassign to agent / mark as follow-up / not interested / remove appointment), pagination.
import { appointments, AGENTS, APPOINTMENT_STATUS } from '../data/appointments.js';
import { showToast } from '../components/toast.js';
import { createLeadList, rowCheckbox, rowActions, formatINR } from '../components/lead-list.js';
import { createFilterPanel, countActive } from '../components/filter-panel.js';
import { createDatePicker, formatValue, formatDate, parseDate, inRange, TODAY, addDays, sameDay } from '../components/date-picker.js';
import { initSelects, setSelectValue, getSelectValue, setSelectDisabled } from '../components/select.js';

const toMinutes = (t) => { const [hm, ap] = t.split(' '); let [h, m] = hm.split(':').map(Number); if (ap === 'PM' && h !== 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return h * 60 + m; };
const when = (r) => parseDate(r.date).getTime() + toMinutes(r.time) * 60000;

const DAY_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'later', label: 'Later' },
  { value: 'past', label: 'Already passed' },
];
function dayBucket(r) {
  const d = parseDate(r.date);
  if (sameDay(d, TODAY)) return 'today';
  if (sameDay(d, addDays(TODAY, 1))) return 'tomorrow';
  return d > TODAY ? 'later' : 'past';
}

const STATIC_CHIPS = [
  { key: 'product', label: 'Product: Personal loan' },
  { key: 'feedback', label: 'Feedback: Follow up' },
  { key: 'sub-feedback', label: 'Sub-feedback: Appointment fixed' },
];

export default function initAppointments(root) {
  // Working copy so bulk actions can change it during the session
  let rows = appointments.map((a) => ({ ...a }));
  let filters = { status: [], agent: [], occupation: [], day: [] };
  let dateValue = { preset: 'custom', from: new Date(2026, 10, 24), to: TODAY };
  const dismissed = new Set();
  const statusOptions = Object.entries(APPOINTMENT_STATUS).map(([value, s]) => ({ value, label: s.label }));

  const matchesFilters = (r, f = filters, date = dateValue) =>
    inRange(parseDate(r.markedOn), date)
    && (!f.status.length || f.status.includes(r.status))
    && (!f.agent.length || f.agent.includes(r.agent))
    && (!f.occupation.length || f.occupation.includes(r.occupation))
    && (!f.day.length || f.day.includes(dayBucket(r)));

  const list = createLeadList(root, {
    getRows: () => rows,
    searchText: (r) => `${r.name} ${r.id} ${r.ref} ${r.mobile}`,
    filter: (r) => matchesFilters(r),
    sort: 'date-asc',
    sorters: {
      'date-asc': (a, b) => when(a) - when(b),
      'date-desc': (a, b) => when(b) - when(a),
      'marked-desc': (a, b) => b.markedOn.localeCompare(a.markedOn),
      'income-desc': (a, b) => b.income - a.income,
      name: (a, b) => a.name.localeCompare(b.name),
    },
    columns: 9,
    selected: ['43517865', '43518044'],
    rowHtml: (r, selected) => {
      const st = APPOINTMENT_STATUS[r.status];
      return `
        <tr data-id="${r.id}" class="${selected ? 'is-selected' : ''}">
          ${rowCheckbox(r.id, r.name, selected)}
          <td><span class="cell-title cell-title--strong">${r.id}</span><span class="cell-subtitle">${r.ref}</span></td>
          <td><span class="cell-title">${r.name}</span><span class="cell-subtitle">${r.mobile}</span></td>
          <td><span class="cell-title">${formatDate(parseDate(r.date))}</span><span class="cell-subtitle">${r.time}</span></td>
          <td><span class="cell-title">${r.city}</span></td>
          <td><span class="cell-title">${r.agent}</span><span class="cell-subtitle">Since ${formatDate(parseDate(r.markedOn))}</span></td>
          <td><span class="cell-title">${formatINR(r.income)}</span><span class="cell-subtitle">${r.occupation}</span></td>
          <td><span class="chip chip--${st.chip}">${st.label}</span></td>
          ${rowActions(r.name)}
        </tr>`;
    },
    chips: () => {
      const chips = STATIC_CHIPS.filter((c) => !dismissed.has(c.key));
      const label = (key, opts) => filters[key].map((v) => opts.find((o) => o.value === v)?.label || v).join(', ');
      if (filters.status.length) chips.push({ key: 'status', label: `Status: ${label('status', statusOptions)}` });
      if (filters.agent.length) chips.push({ key: 'agent', label: `Allocation: ${filters.agent.join(', ')}` });
      else if (!dismissed.has('agent')) chips.push({ key: 'agent', label: 'Allocation: All agents' });
      if (filters.occupation.length) chips.push({ key: 'occupation', label: `Occupation: ${filters.occupation.join(', ')}` });
      if (filters.day.length) chips.push({ key: 'day', label: `Appointment: ${label('day', DAY_OPTIONS)}` });
      return chips;
    },
    onChipRemove: (key) => {
      if (filters[key]?.length) filters[key] = []; else dismissed.add(key);
      updateFilterBadge();
    },
    onClearAll: () => {
      filters = { status: [], agent: [], occupation: [], day: [] };
      [...STATIC_CHIPS.map((c) => c.key), 'agent'].forEach((k) => dismissed.add(k));
      updateFilterBadge();
    },
  });

  // ---------- Filter popover ----------
  createFilterPanel(root.querySelector('#ap-filter'), {
    groups: {
      status: statusOptions,
      agent: AGENTS.map((a) => ({ value: a, label: a })),
      occupation: [{ value: 'Salaried', label: 'Salaried' }, { value: 'Self employed', label: 'Self employed' }],
      day: DAY_OPTIONS,
    },
    getApplied: () => filters,
    preview: (values) => rows.filter((r) => matchesFilters(r, values)).length,
    onApply: (values) => {
      filters = values;
      updateFilterBadge();
      list.reset();
      showToast(countActive(values) ? 'Filters applied' : 'Filters cleared');
    },
  });

  function updateFilterBadge() {
    const n = countActive(filters);
    const badge = root.querySelector('#ap-filter-count');
    badge.textContent = n;
    badge.hidden = n === 0;
  }

  // ---------- Date range (date the appointment was marked) ----------
  const dateLabel = root.querySelector('#ap-date-label');
  createDatePicker(root.querySelector('#ap-date'), {
    presets: ['today', 'yesterday', 'last7', 'thisWeek', 'thisMonth', 'custom'],
    value: dateValue,
    onApply: (value) => {
      dateValue = value;
      dateLabel.textContent = formatValue(value);
      list.reset();
    },
  });

  // ---------- Bulk actions ----------
  const agentList = root.querySelector('#ap-agent-list');
  agentList.innerHTML = AGENTS.map((a) => `<button class="menu__item" role="menuitemradio" aria-checked="false" data-value="${a}">${a}<span class="icon icon--16 menu__check" data-icon="check"></span></button>`).join('');
  initSelects(root);
  const actionSel = root.querySelector('#ap-action');
  const agentSel = root.querySelector('#ap-agent');
  actionSel.dataset.value = 'reassign';
  actionSel.addEventListener('select:change', (e) => {
    const reassign = e.detail.value === 'reassign';
    setSelectDisabled(agentSel, !reassign);
    if (!reassign) setSelectValue(agentSel, '');
  });

  root.querySelector('#ap-submit').addEventListener('click', () => {
    const ids = list.selectedIds();
    const action = getSelectValue(actionSel);
    const n = `${ids.length} ${ids.length === 1 ? 'lead' : 'leads'}`;
    if (!ids.length) return showToast('Select at least one lead.');
    if (!action) return showToast('Choose an action first.');
    if (action === 'reassign') {
      const agent = getSelectValue(agentSel);
      if (!agent) return showToast('Select an agent to reassign to.');
      rows.forEach((r) => { if (ids.includes(r.id)) { r.agent = agent; r.markedOn = '2026-11-27'; } });
      setSelectValue(agentSel, '');
      showToast(`${n} reassigned to ${agent}`);
    } else {
      rows = rows.filter((r) => !ids.includes(r.id));
      const done = { 'follow-up': 'moved to Follow ups', 'not-interested': 'marked as not interested', remove: 'removed from appointments' }[action];
      showToast(`${n} ${done}`);
    }
    list.clearSelection();
  });

  root.querySelector('#ap-export').addEventListener('click', () => showToast(`Exporting ${list.visible().length} appointments…`));
}
