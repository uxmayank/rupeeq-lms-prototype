// Screen: My Team Leads — search, sort, date range, filter popover (accordion), active-filter chips,
// KPI cards, leads table with pagination.
import {
  teamLeads, TEAM_FEEDBACK, SUB_FEEDBACK, OCCUPATIONS, INCOME_BANDS, PROCESSES, ALLOCATION_TYPES, AGENTS,
} from '../data/team-leads.js';
import { showToast } from '../components/toast.js';
import { navigate } from '../app.js';
import { initNotePop, comments, seedComment } from '../components/note-pop.js';
import { setIcon } from '../components/icons.js';
import { initAccordions } from '../components/accordion.js';
import { createDatePicker, formatValue, inRange, parseDate } from '../components/date-picker.js';

const AGENTS_PREVIEW = 4;
// Comments (View All column + comment-icon card) live in the shared note store, seeded with short dialer notes.
const defaultComment = (l) => seedComment(l.feedback);
let onLeadCreated = null;
const PRIORITY_TEXT = { high: 'High', medium: 'Medium', low: 'Low' };
const APPOINTMENT_TEXT = { booked: 'Appointment booked', notBooked: 'Appointment not booked' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const defaultFilters = () => ({
  feedback: [], subFeedback: '',
  city: '', occupation: '', income: '',
  process: '', allocation: '', appointment: '', // '' = nothing picked (same as All)
  agents: [],
  aiPriority: '', qaMin: 0, qaMax: 100, fatal: false, aiAnalysed: false,
  rqId: '', pan: '',
});
const clone = (f) => ({ ...f, feedback: [...f.feedback], agents: [...f.agents] });

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;
const fmtDate = (iso) => { const [y, m, d] = iso.split('-'); return `${d} ${MONTHS[+m - 1]} ${y}`; };
const listText = (arr, max = 2) => (arr.length > max ? `${arr.slice(0, max).join(', ')} +${arr.length - max}` : arr.join(', '));

// ---------- Filter logic ----------

function matchesFilters(l, f) {
  if (f.rqId && l.ref.toUpperCase() !== f.rqId.trim().toUpperCase()) return false;
  if (f.pan && l.pan.toUpperCase() !== f.pan.trim().toUpperCase()) return false;
  if (f.feedback.length && !f.feedback.includes(l.feedback)) return false;
  if (f.subFeedback && l.subFeedback !== f.subFeedback) return false;
  if (f.city && !l.city.toLowerCase().includes(f.city.trim().toLowerCase())) return false;
  if (f.occupation && l.occupation !== f.occupation) return false;
  if (f.income && !INCOME_BANDS[f.income].test(l.income)) return false;
  if (f.process && l.process !== f.process) return false;
  if (f.allocation && l.allocation !== f.allocation) return false;
  if (f.appointment === 'booked' && !l.appointment) return false;
  if (f.appointment === 'notBooked' && l.appointment) return false;
  if (f.agents.length && !f.agents.includes(l.agent)) return false;
  if (f.aiPriority && f.aiPriority !== 'any' && l.aiPriority !== f.aiPriority) return false;
  if ((f.qaMin > 0 || f.qaMax < 100) && (!l.aiAnalysed || l.qaScore < f.qaMin || l.qaScore > f.qaMax)) return false;
  if (f.fatal && !l.fatal) return false;
  if (f.aiAnalysed && !l.aiAnalysed) return false;
  return true;
}

function matchesSearch(l, q) {
  if (!q) return true;
  const digits = q.replace(/\D/g, '');
  return l.name.toLowerCase().includes(q)
    || l.id.includes(q) || l.ref.toLowerCase().includes(q)
    || (digits.length >= 2 && l.mobile.replace(/\D/g, '').includes(digits));
}

// Lead identifiers are an exact match "across all dates", so they bypass the date range.
function query(f, dateValue, search = '') {
  const byId = Boolean(f.rqId || f.pan);
  return teamLeads.filter((l) => (byId || inRange(parseDate(l.date), dateValue)) && matchesFilters(l, f) && matchesSearch(l, search));
}

const SORTS = {
  newest: (a, b) => (b.date + b.time24).localeCompare(a.date + a.time24),
  oldest: (a, b) => (a.date + a.time24).localeCompare(b.date + b.time24),
  'income-desc': (a, b) => b.income - a.income,
  'income-asc': (a, b) => a.income - b.income,
  name: (a, b) => a.name.localeCompare(b.name),
};
teamLeads.forEach((l) => {
  const [hm, ap] = l.time.split(' ');
  let [h, m] = hm.split(':').map(Number);
  if (ap === 'PM' && h !== 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  l.time24 = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
});

// Per-section summary text + active count, used by the accordion triggers, the Filter button and the chips.
function sections(f) {
  const fb = f.feedback.map((k) => TEAM_FEEDBACK[k].filter);
  const profile = [f.city && `City: ${f.city.trim()}`, f.occupation, f.income && INCOME_BANDS[f.income].label].filter(Boolean);
  const process = [f.process, f.allocation, APPOINTMENT_TEXT[f.appointment]].filter(Boolean);
  const qa = f.qaMin > 0 || f.qaMax < 100;
  const ai = [f.aiPriority && f.aiPriority !== 'any' && `${PRIORITY_TEXT[f.aiPriority]} priority`, qa && `QA score ${f.qaMin}–${f.qaMax}`,
    f.fatal && 'Fatal calls only', f.aiAnalysed && 'AI analysed only'].filter(Boolean);
  const ids = [f.rqId && `RQ ID ${f.rqId.trim()}`, f.pan && `PAN ${f.pan.trim()}`].filter(Boolean);
  return {
    feedback: { count: fb.length + (f.subFeedback ? 1 : 0), summary: [...fb, f.subFeedback].filter(Boolean).join(', ') },
    profile: { count: profile.length, summary: profile.join(', ') },
    process: { count: process.length, summary: process.join(', ') },
    agent: { count: f.agents.length, summary: listText(f.agents) },
    ai: { count: ai.length, summary: ai.join(', ') },
    identifiers: { count: ids.length, summary: ids.join(', ') },
  };
}

// One chip per applied criterion; `remove` clears just that criterion.
function chips(f) {
  const out = [];
  if (f.feedback.length) out.push({ label: `Feedback: ${listText(f.feedback.map((k) => TEAM_FEEDBACK[k].filter))}`, remove: (x) => { x.feedback = []; } });
  if (f.subFeedback) out.push({ label: `Sub feedback: ${f.subFeedback}`, remove: (x) => { x.subFeedback = ''; } });
  if (f.city) out.push({ label: `City: ${f.city.trim()}`, remove: (x) => { x.city = ''; } });
  if (f.occupation) out.push({ label: `Occupation: ${f.occupation}`, remove: (x) => { x.occupation = ''; } });
  if (f.income) out.push({ label: `Income: ${INCOME_BANDS[f.income].label}`, remove: (x) => { x.income = ''; } });
  if (f.process) out.push({ label: `Process: ${f.process}`, remove: (x) => { x.process = ''; } });
  if (f.allocation) out.push({ label: `Allocation: ${f.allocation}`, remove: (x) => { x.allocation = ''; } });
  if (f.appointment && f.appointment !== 'all') out.push({ label: APPOINTMENT_TEXT[f.appointment], remove: (x) => { x.appointment = ''; } });
  if (f.agents.length) out.push({ label: `Agent: ${listText(f.agents)}`, remove: (x) => { x.agents = []; } });
  if (f.aiPriority && f.aiPriority !== 'any') out.push({ label: `AI priority: ${PRIORITY_TEXT[f.aiPriority]}`, remove: (x) => { x.aiPriority = ''; } });
  if (f.qaMin > 0 || f.qaMax < 100) out.push({ label: `QA score: ${f.qaMin}–${f.qaMax}`, remove: (x) => { x.qaMin = 0; x.qaMax = 100; } });
  if (f.fatal) out.push({ label: 'Fatal calls only', remove: (x) => { x.fatal = false; } });
  if (f.aiAnalysed) out.push({ label: 'AI analysed only', remove: (x) => { x.aiAnalysed = false; } });
  if (f.rqId) out.push({ label: `RQ ID: ${f.rqId.trim()}`, remove: (x) => { x.rqId = ''; } });
  if (f.pan) out.push({ label: `PAN: ${f.pan.trim()}`, remove: (x) => { x.pan = ''; } });
  return out;
}

// ---------- Screen ----------

export default function initTeamLeads(root, params = {}) {
  const $ = (sel) => root.querySelector(sel);
  // View All: full-width table with a Comment column (Figma 201:65028). Header, KPIs and side nav are hidden by CSS.
  const viewAll = params.view === 'all';
  if (viewAll) {
    $('.team-leads').classList.add('team-leads--all');
    $('#tl-view-all').href = '#team-leads';
    $('#tl-view-all-label').textContent = 'Go Back';
    $('.tl-col-comment').hidden = false;
    $('#tl-total').classList.remove('count-badge--primary'); // neutral count on View All (Figma)
  }
  const state = { applied: defaultFilters(), draft: defaultFilters(), search: '', sort: 'newest', dateValue: null, page: 1, size: 10, agentsExpanded: false };

  const panel = $('#tl-filter');
  const filterBtn = $('#tl-filter-btn');

  // ----- Table, KPIs, chips -----
  function render() {
    const base = query(state.applied, state.dateValue);
    const rows = base.filter((l) => matchesSearch(l, state.search)).sort(SORTS[state.sort]);
    renderKpis(base);
    renderRows(rows);
    renderAppliedState();
  }

  function renderKpis(list) {
    const approved = list.filter((l) => l.approved);
    const disbursed = list.filter((l) => l.disbursed);
    const upcoming = list.filter((l) => l.followUpDue).length;
    const missed = list.filter((l) => l.missedFollowUp).length;
    const set = (k, v) => { const el = root.querySelector(`[data-kpi="${k}"]`); if (el) el.textContent = v; };
    const leadsText = (n) => `${n} lead${n === 1 ? '' : 's'}`;
    set('approved', rupees(approved.reduce((s, l) => s + l.approved, 0)));
    set('approved-caption', leadsText(approved.length));
    set('disbursed', rupees(disbursed.reduce((s, l) => s + l.disbursed, 0)));
    set('disbursed-caption', leadsText(disbursed.length));
    set('upcoming', upcoming);
    set('missed', missed);
  }

  function commentCell(l) {
    const text = comments.has(l.id) ? comments.get(l.id) : defaultComment(l);
    return `<td class="tl-comment-cell"><div class="tl-comment">
      <input class="tl-comment__input b14" type="text" value="${esc(text)}" placeholder="Add note" maxlength="80" readonly aria-label="Comment for ${esc(l.name)}" data-comment="${l.id}">
      <button class="tl-comment__btn" type="button" data-comment-btn aria-label="Edit comment"><span class="icon icon--16" data-icon="edit"></span></button>
    </div></td>`;
  }

  function renderRows(rows) {
    const total = rows.length;
    const pages = Math.max(1, Math.ceil(total / state.size));
    state.page = Math.min(state.page, pages);
    const start = (state.page - 1) * state.size;
    const pageRows = rows.slice(start, start + state.size);

    $('#tl-rows').innerHTML = pageRows.map((l) => {
      const fb = TEAM_FEEDBACK[l.feedback];
      return `
        <tr data-href="lead-details?id=${l.id}" data-id="${l.id}" data-name="${esc(l.name)}" tabindex="0">
          <td><span class="cell-title cell-title--strong">${l.id}</span><span class="cell-subtitle">${l.ref}</span></td>
          <td><span class="cell-title">${esc(l.name)}</span></td>
          <td><span class="cell-title">${fmtDate(l.date)}</span><span class="cell-subtitle">${l.time}</span></td>
          <td><span class="cell-title">${l.city ? esc(l.city).replace(', ', ',<br>') : '—'}</span></td>
          <td><span class="cell-title">${l.occupation}</span></td>
          <td><span class="cell-title">${l.mobile}</span></td>
          <td><span class="cell-title">${l.income ? rupees(l.income) : '—'}</span></td>
          ${viewAll ? commentCell(l) : ''}
          <td><span class="chip chip--${fb.chip}">${fb.label}</span></td>
          <td>
            <div class="table__actions">
              <button class="icon-btn" type="button" aria-label="Call ${esc(l.name)}" data-row-action="call"><span class="icon" data-icon="phone"></span></button>
              <button class="icon-btn" type="button" aria-label="Comment for ${esc(l.name)}" aria-haspopup="dialog" aria-expanded="false" data-row-action="note"><span class="icon" data-icon="comment-note"></span></button>
            </div>
          </td>
        </tr>`;
    }).join('');

    $('#tl-total').textContent = total.toLocaleString('en-IN');
    $('#tl-empty').hidden = total > 0;
    root.querySelector('.team-leads__table').hidden = total === 0;
    $('#tl-range').textContent = total ? `${start + 1}–${start + pageRows.length} of ${total.toLocaleString('en-IN')} leads` : '0 leads';
    $('#tl-prev').disabled = state.page <= 1;
    $('#tl-next').disabled = state.page >= pages;
  }

  function renderAppliedState() {
    const list = chips(state.applied);
    $('#tl-active').hidden = list.length === 0;
    $('#tl-chips').innerHTML = list.map((c, i) => `
      <span class="filter-chip l12"><span class="filter-chip__text">${esc(c.label)}</span>
        <button class="filter-chip__dismiss" type="button" data-chip="${i}" aria-label="Remove filter ${esc(c.label)}"><span class="icon icon--16" data-icon="close"></span></button>
      </span>`).join('');
    const count = Object.values(sections(state.applied)).reduce((s, x) => s + x.count, 0);
    const badge = $('#tl-filter-count');
    badge.textContent = count;
    badge.hidden = count === 0;
    filterBtn.classList.toggle('is-active', count > 0);
    filterBtn.setAttribute('aria-label', count ? `Filter, ${count} active` : 'Filter');
  }

  const update = () => { state.page = 1; render(); };
  const resetAll = () => {
    state.applied = defaultFilters(); state.search = ''; $('#tl-search').value = '';
    state.dateValue = null; picker.setValue(null); dateLabel.textContent = 'All dates';
    update();
  };

  // ----- Toolbar -----
  let searchTimer;
  $('#tl-search').addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.search = e.target.value.trim().toLowerCase(); update(); }, 120);
  });

  const pickMenu = (attr, apply) => root.querySelectorAll(`[data-${attr}]`).forEach((item) => {
    item.addEventListener('click', () => {
      root.querySelectorAll(`[data-${attr}]`).forEach((i) => i.setAttribute('aria-checked', String(i === item)));
      apply(item.dataset[attr]);
      update();
    });
  });
  pickMenu('sort', (v) => { state.sort = v; });
  // Date range — the same calendar picker as Appointments. Starts on All dates (nothing filtered).
  const dateLabel = $('#tl-date-label');
  const picker = createDatePicker($('#tl-date'), {
    presets: ['today', 'yesterday', 'last7', 'thisWeek', 'thisMonth', 'custom'],
    value: state.dateValue,
    onApply: (value) => { state.dateValue = value; dateLabel.textContent = formatValue(value); state.page = 1; update(); },
  });
  pickMenu('size', (v) => { state.size = Number(v); $('#tl-size-label').textContent = v; });

  $('#tl-prev').addEventListener('click', () => { state.page -= 1; render(); });
  $('#tl-next').addEventListener('click', () => { state.page += 1; render(); });

  $('#tl-clear-all').addEventListener('click', () => { state.applied = defaultFilters(); update(); });
  $('#tl-empty-clear').addEventListener('click', resetAll);

  $('#tl-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chip]');
    if (!btn) return;
    chips(state.applied)[Number(btn.dataset.chip)].remove(state.applied);
    update();
  });

  // ----- Rows -----
  const tbody = $('#tl-rows');

  // ----- Inline comments (View All) -----
  function setBtn(box, editing) {
    const btn = box.querySelector('[data-comment-btn]');
    btn.setAttribute('aria-label', editing ? 'Clear comment' : 'Edit comment');
    setIcon(btn.querySelector('.icon'), editing ? 'close' : 'edit');
  }
  function startEdit(box) {
    const input = box.querySelector('input');
    box.classList.add('is-editing');
    input.readOnly = false;
    input.dataset.before = input.value;
    setBtn(box, true);
    input.focus();
    input.select();
  }
  function endEdit(box, save) {
    if (!box.classList.contains('is-editing')) return;
    const input = box.querySelector('input');
    const next = input.value.trim();
    if (!save) input.value = input.dataset.before;
    else {
      input.value = next;
      if (next !== input.dataset.before) {
        comments.set(input.dataset.comment, next);
        showToast(next ? 'Comment saved.' : 'Comment removed.');
      }
    }
    input.readOnly = true;
    box.classList.remove('is-editing');
    setBtn(box, false);
  }
  tbody.addEventListener('mousedown', (e) => {
    // Clear (×) keeps focus in the field instead of blurring (which would save first)
    if (e.target.closest('.tl-comment.is-editing [data-comment-btn]')) e.preventDefault();
  });
  tbody.addEventListener('click', (e) => {
    const box = e.target.closest('.tl-comment');
    if (!box) return;
    e.stopImmediatePropagation(); // don't open lead details
    if (!box.classList.contains('is-editing')) { startEdit(box); return; }
    if (e.target.closest('[data-comment-btn]')) { const i = box.querySelector('input'); i.value = ''; i.focus(); }
  }, true);
  tbody.addEventListener('keydown', (e) => {
    const box = e.target.closest('.tl-comment');
    if (!box) return;
    e.stopImmediatePropagation();
    if (e.key === 'Enter') { e.preventDefault(); if (box.classList.contains('is-editing')) endEdit(box, true); else startEdit(box); }
    if (e.key === 'Escape') { e.preventDefault(); endEdit(box, false); }
  }, true);
  // Comment on hover from the row's comment icon (shared with Dashboard, Appointments, Follow ups)
  const notePop = initNotePop(root, tbody, { defaultFor: (id) => defaultComment(teamLeads.find((l) => l.id === id) || {}) });

  // Hover a cut-off comment to read all of it
  const tip = document.createElement('p');
  tip.className = 'tl-comment-tip b14';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  root.append(tip);
  tbody.addEventListener('mouseover', (e) => {
    const box = e.target.closest('.tl-comment');
    const input = box?.querySelector('input');
    if (!box || box.classList.contains('is-editing') || input.scrollWidth <= input.clientWidth) { tip.hidden = true; return; }
    tip.textContent = input.value;
    tip.hidden = false;
    const r = box.getBoundingClientRect();
    tip.style.left = `${Math.min(r.left, innerWidth - tip.offsetWidth - 8)}px`;
    tip.style.top = `${r.bottom + 6 + tip.offsetHeight > innerHeight ? r.top - tip.offsetHeight - 6 : r.bottom + 6}px`;
  });
  tbody.addEventListener('mouseleave', () => { tip.hidden = true; });
  tbody.addEventListener('focusin', () => { tip.hidden = true; });
  tbody.addEventListener('focusout', (e) => {
    const box = e.target.closest('.tl-comment');
    if (box && !box.contains(e.relatedTarget)) endEdit(box, true);
  });
  tbody.addEventListener('click', (e) => {
    const row = e.target.closest('tr[data-id]');
    if (!row) return;
    const action = e.target.closest('[data-row-action]')?.dataset.rowAction;
    if (action === 'call') return showToast(`Calling ${row.dataset.name}…`);
    if (action === 'note') return notePop.open(e.target.closest('[data-row-action]'), true);
    navigate('lead-details', { id: row.dataset.id });
  });
  tbody.addEventListener('keydown', (e) => {
    const row = e.target.closest('tr[data-id]');
    if (row && e.target === row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); navigate('lead-details', { id: row.dataset.id }); }
  });

  // ----- Filter popover -----
  initAccordions(panel);
  buildFilterForm();

  function buildFilterForm() {
    $('#tl-feedback-options').innerHTML = Object.entries(TEAM_FEEDBACK).filter(([, v]) => v.filter).map(([k, v]) => checkbox('feedback', k, v.filter)).join('');
    const fill = (id, placeholder, options) => {
      $(id).innerHTML = `<option value="">${placeholder}</option>${options.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}`;
    };
    fill('#tl-sub-feedback', 'Select feedback', SUB_FEEDBACK.map((s) => [s, s]));
    fill('#tl-occupation', 'Select Occupation', OCCUPATIONS.map((s) => [s, s]));
    fill('#tl-income', 'Select income', Object.entries(INCOME_BANDS).map(([k, v]) => [k, v.label]));
    fill('#tl-process', 'Select Processes', PROCESSES.map((s) => [s, s]));
    fill('#tl-allocation', 'Select allocation type', ALLOCATION_TYPES.map((s) => [s, s]));
  }

  function checkbox(name, value, label, extra = '') {
    return `
      <label class="checkbox${extra ? ' filter-popover__agent' : ''}">
        <input class="checkbox__input" type="checkbox" data-filter="${name}" value="${esc(value)}">
        <span class="checkbox__control"><span class="checkbox__box">
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none" aria-hidden="true"><path d="M1 4l2.6 2.5L9 1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span></span>
        <span class="checkbox__label ${extra ? 'b12' : 'b14'}">${esc(label)}</span>${extra}
      </label>`;
  }

  function renderAgents() {
    const d = state.draft;
    const q = $('#tl-agent-search').value.trim().toLowerCase();
    const counts = Object.fromEntries(AGENTS.map((a) => [a, 0]));
    query(defaultFilters(), state.dateValue).forEach((l) => { counts[l.agent] += 1; });
    const matched = AGENTS.filter((a) => a.toLowerCase().includes(q));
    const shown = q || state.agentsExpanded ? matched : matched.slice(0, AGENTS_PREVIEW);
    $('#tl-agents').innerHTML = shown.length
      ? shown.map((a) => checkbox('agents', a, a, `<span class="filter-popover__agent-count b12">${counts[a]} Lead${counts[a] === 1 ? '' : 's'}</span>`)).join('')
      : '<p class="filter-popover__empty b12">No agents match.</p>';
    $('#tl-agents').querySelectorAll('input').forEach((i) => { i.checked = d.agents.includes(i.value); });
    const more = $('#tl-agents-more');
    more.hidden = Boolean(q) || AGENTS.length <= AGENTS_PREVIEW;
    more.textContent = state.agentsExpanded ? 'Show fewer agents' : `Show all ${AGENTS.length} agents`;
  }

  // Push the draft into every control.
  function renderForm() {
    const d = state.draft;
    panel.querySelectorAll('[data-filter="feedback"]').forEach((i) => { i.checked = d.feedback.includes(i.value); });
    const setVal = (id, v) => { const el = $(id); el.value = v; el.classList.toggle('is-placeholder', el.tagName === 'SELECT' && !v); };
    setVal('#tl-sub-feedback', d.subFeedback);
    setVal('#tl-city', d.city);
    setVal('#tl-occupation', d.occupation);
    setVal('#tl-income', d.income);
    setVal('#tl-process', d.process);
    setVal('#tl-allocation', d.allocation);
    setVal('#tl-rqid', d.rqId);
    setVal('#tl-pan', d.pan);
    panel.querySelectorAll('[name="tl-appointment"]').forEach((i) => { i.checked = i.value === d.appointment; });
    panel.querySelectorAll('[name="tl-priority"]').forEach((i) => { i.checked = i.value === d.aiPriority; });
    $('#tl-qa-min').value = d.qaMin;
    $('#tl-qa-max').value = d.qaMax;
    $('#tl-fatal').checked = d.fatal;
    $('#tl-analysed').checked = d.aiAnalysed;
    $('#tl-agent-search').value = '';
    renderAgents();
    renderDraftState();
  }

  // Trigger summaries/counts, QA slider paint, live match count, Reset availability.
  function renderDraftState() {
    const d = state.draft;
    const info = sections(d);
    panel.querySelectorAll('.accordion__item').forEach((item) => {
      const s = info[item.dataset.section];
      item.querySelector('.accordion__summary').textContent = s.summary;
      const badge = item.querySelector('.accordion__count');
      badge.textContent = s.count;
      badge.hidden = s.count === 0;
    });
    const slider = $('#tl-qa');
    slider.style.setProperty('--from', d.qaMin / 100);
    slider.style.setProperty('--to', d.qaMax / 100);
    $('#tl-qa-min').style.zIndex = d.qaMin > 90 ? '2' : ''; // keep the low handle grabbable at the far right
    $('#tl-qa-value').textContent = `${d.qaMin} – ${d.qaMax}`;
    const n = query(d, state.dateValue, state.search).length;
    $('#tl-filter-match').textContent = `(${n.toLocaleString('en-IN')} lead${n === 1 ? '' : 's'})`;
    panel.querySelector('[data-filter-action="reset"]').disabled = Object.values(info).every((s) => s.count === 0);
  }

  // Read a changed control back into the draft.
  function onFilterInput(e) {
    const el = e.target;
    const d = state.draft;
    if (el.id === 'tl-agent-search') { renderAgents(); fitPanel(); return; }
    if (el.id === 'tl-qa-min' || el.id === 'tl-qa-max') {
      let lo = Number($('#tl-qa-min').value);
      let hi = Number($('#tl-qa-max').value);
      if (lo > hi) { if (el.id === 'tl-qa-min') lo = hi; else hi = lo; el.value = el.id === 'tl-qa-min' ? lo : hi; }
      d.qaMin = lo; d.qaMax = hi;
      renderDraftState();
      return;
    }
    const key = el.dataset.filter;
    if (!key) return;
    if (key === 'feedback' || key === 'agents') {
      d[key] = el.checked ? [...new Set([...d[key], el.value])] : d[key].filter((v) => v !== el.value);
    } else if (el.type === 'checkbox') {
      d[key] = el.checked;
    } else if (el.type === 'radio') {
      if (el.checked) d[key] = el.value;
    } else {
      d[key] = el.value;
      if (el.tagName === 'SELECT') el.classList.toggle('is-placeholder', !el.value);
    }
    renderDraftState();
  }
  panel.addEventListener('input', onFilterInput);

  $('#tl-agents-more').addEventListener('click', () => { state.agentsExpanded = !state.agentsExpanded; renderAgents(); fitPanel(); });

  panel.addEventListener('click', (e) => {
    const action = e.target.closest('[data-filter-action]')?.dataset.filterAction;
    if (action === 'reset') { state.draft = defaultFilters(); state.agentsExpanded = false; renderForm(); }
    if (action === 'apply') {
      state.applied = clone(state.draft);
      update();
      const n = Number($('#tl-total').textContent.replace(/,/g, ''));
      showToast(`Filters applied · ${n} lead${n === 1 ? '' : 's'}`);
    }
    // Cancel / close: the draft is thrown away on popover:close below.
  });
  // Enter in a text field applies, like a form.
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('input[type="text"]') && e.target.id !== 'tl-agent-search') {
      e.preventDefault();
      panel.querySelector('[data-filter-action="apply"]').click();
    }
  });

  panel.addEventListener('popover:open', () => {
    state.draft = clone(state.applied);
    state.agentsExpanded = false;
    renderForm();
    fitPanel();
  });
  panel.addEventListener('popover:close', () => { state.draft = clone(state.applied); });
  panel.addEventListener('accordion:toggle', fitPanel);

  // Keep the panel inside the viewport: the body scrolls between the fixed header and footer.
  function fitPanel() {
    if (panel.hidden) return;
    const r = filterBtn.getBoundingClientRect();
    const maxH = window.innerHeight - 16;
    const body = panel.querySelector('.filter-popover__body');
    const natural = panel.offsetHeight - body.clientHeight + body.scrollHeight;
    const h = Math.min(natural, maxH);
    let top = r.bottom + 8;
    if (top + h > window.innerHeight - 8) top = Math.max(8, window.innerHeight - 8 - h);
    panel.style.top = `${top}px`;
    panel.style.maxHeight = `${maxH}px`;
  }
  const onViewport = () => {
    if (!panel.isConnected) { window.removeEventListener('resize', onViewport); window.removeEventListener('scroll', onViewport, true); return; }
    fitPanel();
  };
  window.addEventListener('resize', onViewport);
  window.addEventListener('scroll', onViewport, true);

  // New lead from the Create Lead modal: show it at the top of the first page
  if (onLeadCreated) document.removeEventListener('lead:created', onLeadCreated);
  onLeadCreated = (e) => {
    if (!root.isConnected || root.dataset.route !== 'team-leads') return;
    state.sort = 'newest';
    state.page = 1;
    render();
  };
  document.addEventListener('lead:created', onLeadCreated);

  render();
}
