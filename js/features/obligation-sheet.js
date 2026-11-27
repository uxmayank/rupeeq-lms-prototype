// Obligation sheet modal (Figma 134:35360) with Add Loan / Add Card (134:35314 / 134:35340) and the
// Payment history tooltip (134:35554). Opened from Lead Details:
//   import { open, attachPaymentHistory } from './features/obligation-sheet.js';
//   open({ leadId: 'RQ52392171', name: 'Dharmendra' });
//   attachPaymentHistory(el, { start: '01/05/2026', late: [7] });   // or data-pay-start / data-late on el
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { initTextFields, setFieldError } from '../components/text-field.js';

const PARTIAL = 'partials/features/obligation-sheet.html';
const SHEET_ID = 'obligation-sheet-modal';
const LOAN_FORM_ID = 'ob-add-loan';
const CARD_FORM_ID = 'ob-add-card';
const LOAN_TYPES = ['Personal', 'Home', 'Auto', 'Two-wheeler', 'Gold', 'Consumer', 'Business', 'Education'];
const CARD_EMI_RATE = 0.05; // cards count as 5% of balance
const REPORT_YEAR = 2026;
const LAST_REPORTED_MONTH = 9; // Oct 2026 — bureau data runs a month behind
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

let loading = null;
let sheet = null;
let state = null;
let trigger = null;
let nextId = 1;
const saved = new Map(); // leadId → saved state (survives Cancel / reopen)

/* ---------- Helpers ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = (n) => Math.round(Number(n) || 0).toLocaleString('en-IN');
const rupees = (n) => `₹${inr(n)}`;
const digits = (s) => String(s ?? '').replace(/[^\d]/g, '');
const toNum = (s) => { const d = digits(s); return d === '' ? null : Number(d); };
const toDec = (s) => { const v = String(s ?? '').replace(/[^\d.]/g, ''); return v === '' || Number.isNaN(Number(v)) ? null : Number(v); };
const pad2 = (n) => String(n).padStart(2, '0');
const clone = (o) => JSON.parse(JSON.stringify(o));

function parseDate(str) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(str ?? '').trim());
  if (!m) return null;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  return date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d ? date : null;
}
const todayStr = () => { const d = new Date(); return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`; };
const longDate = (date) => `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;

/* ---------- Example data ---------- */
function exampleState({ leadId = 'RQ52392171', name = 'Dharmendra', creditScore = 736, salary = 145000 } = {}) {
  const loan = (o) => ({ id: nextId++, ...o });
  const card = (o) => ({ id: nextId++, emiAuto: true, ...o });
  return {
    leadId, name, creditScore, salary,
    loans: [
      loan({ lender: 'Suryoday Small Finance Bank', type: 'Consumer', sanction: 120000, balance: 64500, emi: 6850, roi: 22.5, tenure: 24, start: '12/10/2025', status: 'Active', history: { late: [6] } }),
      loan({ lender: 'State Bank of India', type: 'Gold', sanction: 250000, balance: 186400, emi: 8450, roi: 8.6, tenure: 36, start: '05/03/2025', status: 'Active', history: {} }),
      loan({ lender: 'HDFC Bank', type: 'Personal', sanction: 500000, balance: 296800, emi: 11120, roi: 11.25, tenure: 60, start: '18/07/2023', status: 'Active', history: { late: [1], unreported: [4] } }),
      loan({ lender: 'Bajaj Finance', type: 'Two-wheeler', sanction: 85000, balance: 0, emi: 3950, roi: 12.5, tenure: 24, start: '02/01/2024', status: 'Closed', history: {} }),
    ],
    cards: [
      card({ name: 'HDFC Bank Regalia', last4: '8902', balance: 50925, limit: 48800, emi: 2546, status: 'Active', start: '14/08/2022', history: { late: [8] } }),
      card({ name: 'ICICI Bank Amazon Pay', last4: '4417', balance: 18340, limit: 150000, emi: 917, status: 'Active', start: '03/02/2024', history: {} }),
      card({ name: 'SBI Card SimplyCLICK', last4: '2290', balance: 0, limit: 80000, emi: 0, status: 'Closed', start: '20/11/2021', history: {} }),
    ],
  };
}

/* ---------- Table cells ---------- */
function inputCell({ key, value, width, label, mode = 'numeric', format = inr, extra = '' }) {
  const shown = value == null || value === '' ? '' : format(value);
  return `<div class="ob-cell ob-cell--${width}${extra}" data-key="${key}" data-orig="${esc(shown)}">
    <input value="${esc(shown)}" inputmode="${mode}" autocomplete="off" aria-label="${esc(label)}">
    <button type="button" class="ob-cell__clear" data-ob-revert aria-label="Undo change"><span class="icon icon--16" data-icon="close"></span></button>
  </div>`;
}

function selectCell({ key, value, options, width, label, status = false }) {
  return `<div class="ob-cell ob-cell--${width}${status ? ' ob-status' : ''}" data-key="${key}"${status ? ` data-status="${esc(value)}"` : ''}>
    ${status ? '<span class="ob-status__dot"></span>' : ''}
    <select aria-label="${esc(label)}">${options.map((o) => `<option${o === value ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>
    <span class="icon icon--16 ob-cell__chevron" data-icon="chevron-down"></span>
  </div>`;
}

function historyBtn(item, label) {
  const h = item.history || {};
  return `<button type="button" class="icon-btn ob-history-btn" aria-label="Payment history, ${esc(label)}"
    data-pay-start="${esc(item.start || '')}" data-late="${(h.late || []).join(',')}" data-severe="${(h.severe || []).join(',')}"
    data-unreported="${(h.unreported || []).join(',')}"><span class="icon" data-icon="history"></span></button>`;
}

function loanRow(l) {
  const types = LOAN_TYPES.includes(l.type) ? LOAN_TYPES : [l.type, ...LOAN_TYPES];
  return `<tr data-kind="loan" data-id="${l.id}" class="${l.isNew ? 'is-new' : ''}${l.status === 'Closed' ? ' is-closed' : ''}">
    <td><span class="ob__lender">${esc(l.lender)}</span></td>
    <td>${selectCell({ key: 'type', value: l.type, options: types, width: 'w108', label: `Loan type, ${l.lender}` })}</td>
    <td>${inputCell({ key: 'sanction', value: l.sanction, width: 'w108', label: `Sanction amount, ${l.lender}` })}</td>
    <td>${inputCell({ key: 'balance', value: l.balance, width: 'w88', label: `Balance, ${l.lender}` })}</td>
    <td>${inputCell({ key: 'emi', value: l.emi, width: 'w78', label: `EMI, ${l.lender}` })}</td>
    <td>${inputCell({ key: 'roi', value: l.roi, width: 'w68', label: `ROI, ${l.lender}`, mode: 'decimal', format: String })}</td>
    <td>${inputCell({ key: 'tenure', value: l.tenure, width: 'w68', label: `Tenure in months, ${l.lender}`, format: String })}</td>
    <td>${inputCell({ key: 'start', value: l.start, width: 'w117', label: `Start date, ${l.lender}`, format: String })}</td>
    <td>${selectCell({ key: 'status', value: l.status, options: ['Active', 'Closed'], width: 'w108', label: `Status, ${l.lender}`, status: true })}</td>
    <td class="ob__actions-cell">${historyBtn(l, l.lender)}</td>
  </tr>`;
}

function cardRow(c) {
  const title = `${c.name}${c.last4 ? ` ${c.last4}` : ''}`;
  return `<tr data-kind="card" data-id="${c.id}" class="${c.isNew ? 'is-new' : ''}${c.status === 'Closed' ? ' is-closed' : ''}">
    <td><span class="ob__lender ob__lender--card">${esc(c.name)}</span>${c.last4 ? `<span class="ob__lender-sub">*** ${esc(c.last4)}</span>` : ''}</td>
    <td>${inputCell({ key: 'balance', value: c.balance, width: 'w108', label: `Balance, ${title}`, extra: c.balance > c.limit ? ' is-over' : '' })}</td>
    <td>${inputCell({ key: 'limit', value: c.limit, width: 'w108', label: `Limit, ${title}` })}</td>
    <td>${inputCell({ key: 'emi', value: c.emi, width: 'w108', label: `EMI, ${title}` })}</td>
    <td>${selectCell({ key: 'status', value: c.status, options: ['Active', 'Closed'], width: 'w108', label: `Status, ${title}`, status: true })}</td>
    <td class="ob__actions-cell">${historyBtn(c, title)}</td>
  </tr>`;
}

const q = (sel) => sheet.querySelector(`[data-ob="${sel}"]`);

function renderRows() {
  q('loans').innerHTML = state.loans.length ? state.loans.map(loanRow).join('')
    : '<tr class="ob__empty"><td colspan="10" class="b14">No loans yet. Use Add Loan to record one.</td></tr>';
  q('cards').innerHTML = state.cards.length ? state.cards.map(cardRow).join('')
    : '<tr class="ob__empty"><td colspan="6" class="b14">No credit cards yet. Use Add Card to record one.</td></tr>';
  sheet.querySelectorAll('.ob-history-btn').forEach((b) => attachPaymentHistory(b));
}

/* ---------- Totals ---------- */
function totals() {
  const loans = state.loans.filter((l) => l.status === 'Active');
  const cards = state.cards.filter((c) => c.status === 'Active');
  const loanEmi = loans.reduce((s, l) => s + (l.emi || 0), 0);
  const cardEmi = cards.reduce((s, c) => s + (c.emi || 0), 0);
  const obligation = loans.reduce((s, l) => s + (l.balance || 0), 0) + cards.reduce((s, c) => s + (c.balance || 0), 0);
  return { loanEmi, cardEmi, total: loanEmi + cardEmi, obligation, activeLoans: loans.length, activeCards: cards.length };
}

function scoreBand(score) {
  if (score >= 750) return { label: 'Excellent', tone: 'positive' };
  if (score >= 700) return { label: 'Good', tone: 'positive' };
  if (score >= 650) return { label: 'Fair', tone: 'notice' };
  return { label: 'Poor', tone: 'negative' };
}

function renderTotals() {
  const t = totals();
  q('total-emi').textContent = rupees(t.total);
  const loanPct = t.total ? (t.loanEmi / t.total) * 100 : 0;
  q('bar-loans').style.width = `${loanPct}%`;
  q('bar-cards').style.width = `${t.total ? 100 - loanPct : 0}%`;
  q('legend-loans').textContent = rupees(t.loanEmi);
  q('legend-cards').textContent = rupees(t.cardEmi);
  q('total-obligation').textContent = rupees(t.obligation);
  q('accounts').textContent = `${t.activeLoans} loan${t.activeLoans === 1 ? '' : 's'} · ${t.activeCards} card${t.activeCards === 1 ? '' : 's'}`;
  q('loan-count').textContent = pad2(state.loans.length);
  q('card-count').textContent = pad2(state.cards.length);
  q('loan-total').textContent = `${rupees(t.loanEmi)} / month`;
  q('card-total').textContent = `${rupees(t.cardEmi)} / month`;
  renderEligibility();
}

function renderHeader() {
  q('lead').textContent = `${state.name} · ${state.leadId}`;
  q('score').textContent = state.creditScore;
  const band = scoreBand(state.creditScore);
  const chip = q('score-chip');
  chip.className = `chip ob__chip chip--${band.tone}`;
  chip.textContent = band.label;
}

/* ---------- Eligibility ---------- */
function renderEligibility() {
  if (!sheet) return;
  const salary = toNum(sheet.querySelector('#ob-salary').value) || 0;
  const foir = toDec(sheet.querySelector('#ob-foir').value) || 0;
  const roi = toDec(sheet.querySelector('#ob-elig-roi').value) || 0;
  const n = toNum(sheet.querySelector('#ob-elig-tenure').value) || 0;
  const max = (salary * Math.min(foir, 100)) / 100;
  const current = totals().total;
  const headroom = Math.max(0, max - current);
  const r = roi / 1200;
  const amount = n ? (r ? headroom * (1 - (1 + r) ** -n) / r : headroom * n) : 0;
  q('elig-max').textContent = rupees(max);
  q('elig-current').textContent = rupees(current);
  q('elig-headroom').textContent = rupees(headroom);
  const out = q('elig-amount');
  out.textContent = headroom > 0 && n ? rupees(Math.floor(amount / 1000) * 1000) : 'Not eligible';
  out.classList.toggle('is-negative', !(headroom > 0 && n));
}

/* ---------- Inline editing ---------- */
function itemFor(tr) {
  const list = tr.dataset.kind === 'loan' ? state.loans : state.cards;
  return list.find((x) => String(x.id) === tr.dataset.id);
}

function validateCell(cell, item) {
  const key = cell.dataset.key;
  const v = cell.querySelector('input').value.trim();
  let ok = true;
  if (['sanction', 'balance', 'emi', 'limit'].includes(key)) ok = v !== '' && toNum(v) != null;
  if (key === 'roi') ok = toDec(v) != null && toDec(v) <= 60;
  if (key === 'tenure') ok = toNum(v) != null && toNum(v) >= 1 && toNum(v) <= 480;
  if (key === 'start') ok = Boolean(parseDate(v));
  if (key === 'balance' && ok && item.sanction != null && 'sanction' in item) ok = toNum(v) <= item.sanction;
  cell.classList.toggle('is-error', !ok);
  cell.title = ok ? '' : ({ balance: 'Balance can’t exceed the sanctioned amount', roi: 'Enter a rate up to 60%', tenure: 'Enter 1–480 months', start: 'Use dd/mm/yyyy' }[key] || 'Enter an amount');
  return ok;
}

function applyCell(cell, { reformat = false } = {}) {
  const tr = cell.closest('tr');
  const item = itemFor(tr);
  const key = cell.dataset.key;
  const input = cell.querySelector('input');
  if (key === 'roi') item.roi = toDec(input.value);
  else if (key === 'start') item.start = input.value.trim();
  else if (key === 'tenure') item.tenure = toNum(input.value);
  else item[key] = toNum(input.value);
  if (reformat && ['sanction', 'balance', 'emi', 'limit'].includes(key) && item[key] != null) input.value = inr(item[key]);
  if (key === 'emi' && tr.dataset.kind === 'card') item.emiAuto = false;

  // Cards: EMI follows 5% of balance until edited by hand; flag over-limit balances.
  if (tr.dataset.kind === 'card' && (key === 'balance' || key === 'limit')) {
    if (key === 'balance' && item.emiAuto) {
      item.emi = Math.round((item.balance || 0) * CARD_EMI_RATE);
      const emiCell = tr.querySelector('[data-key="emi"]');
      emiCell.querySelector('input').value = inr(item.emi);
      markDirty(emiCell);
    }
    tr.querySelector('[data-key="balance"]').classList.toggle('is-over', (item.balance || 0) > (item.limit || 0));
  }
  if (tr.dataset.kind === 'loan' && (key === 'balance' || key === 'sanction')) validateCell(tr.querySelector('[data-key="balance"]'), item);
  markDirty(cell);
  validateCell(cell, item);
  renderTotals();
}

function markDirty(cell) {
  const input = cell.querySelector('input');
  const norm = (s) => String(s).replace(/[,\s]/g, '');
  cell.classList.toggle('is-dirty', norm(input.value) !== norm(cell.dataset.orig));
}

function wireSheet() {
  sheet.addEventListener('input', (e) => {
    const cell = e.target.closest('.ob-cell');
    if (cell && e.target.tagName === 'INPUT') {
      if (cell.dataset.key === 'start') e.target.value = maskDate(e.target.value);
      applyCell(cell);
      return;
    }
    if (e.target.closest('.ob__elig-inputs')) renderEligibility();
  });
  sheet.addEventListener('focusout', (e) => {
    const cell = e.target.closest('.ob-cell');
    if (cell && e.target.tagName === 'INPUT') applyCell(cell, { reformat: true });
    if (e.target.matches('[data-ob-money]') && toNum(e.target.value) != null) e.target.value = inr(toNum(e.target.value));
  });
  sheet.addEventListener('change', (e) => {
    const cell = e.target.closest('.ob-cell');
    if (cell && e.target.tagName === 'SELECT') {
      const tr = cell.closest('tr');
      const item = itemFor(tr);
      item[cell.dataset.key] = e.target.value;
      if (cell.dataset.key === 'status') {
        cell.dataset.status = e.target.value;
        tr.classList.toggle('is-closed', e.target.value === 'Closed');
      }
      renderTotals();
      return;
    }
    if (e.target.name === 'ob-view') {
      const view = e.target.value;
      sheet.querySelector('#ob-panel-obligations').hidden = view !== 'obligations';
      sheet.querySelector('#ob-panel-eligibility').hidden = view !== 'eligibility';
      if (view === 'eligibility') renderEligibility();
    }
  });
  sheet.addEventListener('click', (e) => {
    const revert = e.target.closest('[data-ob-revert]');
    if (revert) {
      const cell = revert.closest('.ob-cell');
      const input = cell.querySelector('input');
      input.value = cell.dataset.orig;
      applyCell(cell, { reformat: true });
      input.focus();
      return;
    }
    const action = e.target.closest('[data-ob-action]')?.dataset.obAction;
    if (action === 'add-loan') openForm(LOAN_FORM_ID);
    else if (action === 'add-card') openForm(CARD_FORM_ID);
    else if (action === 'experian') showToast('Opening Experian credit report…');
    else if (action === 'save') save();
  });
  sheet.addEventListener('modal:close', () => {
    hideTip();
    const back = trigger;
    trigger = null;
    if (back?.isConnected) setTimeout(() => back.focus(), 0);
  });
}

function save() {
  const bad = sheet.querySelectorAll('.ob-cell.is-error');
  if (bad.length) {
    sheet.querySelector('input[name="ob-view"][value="obligations"]').click();
    bad[0].querySelector('input')?.focus();
    showToast(`Fix ${bad.length} highlighted field${bad.length === 1 ? '' : 's'} before saving.`);
    return;
  }
  const snapshot = clone(state);
  snapshot.loans.forEach((l) => delete l.isNew);
  snapshot.cards.forEach((c) => delete c.isNew);
  saved.set(state.leadId, snapshot);
  const t = totals();
  document.dispatchEvent(new CustomEvent('obligation:save', { detail: { leadId: state.leadId, ...t } }));
  closeModal(SHEET_ID);
  showToast(`Obligation sheet saved · Total EMI ${rupees(t.total)} / month`);
}

/* ---------- Add Loan / Add Card ---------- */
function maskDate(v) {
  const d = digits(v).slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/');
}

function tfOf(form, name) { return form.querySelector(`.tf[data-name="${name}"]`); }

function resetForm(form) {
  form.reset();
  form.querySelectorAll('.tf').forEach((tf) => { if (tf.querySelector('.tf__message')) setFieldError(tf, ''); });
  form.querySelectorAll('.ob-status').forEach((s) => { s.dataset.status = 'Active'; });
  form.querySelectorAll('select.tf__input').forEach((s) => s.classList.toggle('is-placeholder', s.value === ''));
}

function openForm(id) {
  const modal = document.getElementById(id);
  resetForm(modal.querySelector('form'));
  openModal(id);
}

function validateLoan(form) {
  const v = Object.fromEntries(new FormData(form));
  const errs = {};
  const sanction = toNum(v.sanction);
  const balance = toNum(v.balance);
  const emi = toNum(v.emi);
  const roi = toDec(v.roi);
  const tenure = toNum(v.tenure);
  const start = parseDate(v.start);
  if (v.lender.trim().length < 2) errs.lender = 'Enter the lender’s name';
  if (!v.type) errs.type = 'Select a loan type';
  if (!sanction) errs.sanction = 'Enter the sanctioned amount';
  if (balance == null) errs.balance = 'Enter the outstanding balance';
  else if (sanction && balance > sanction) errs.balance = 'Can’t exceed the sanctioned amount';
  if (!emi) errs.emi = 'Enter the monthly EMI';
  else if (sanction && emi > sanction) errs.emi = 'EMI can’t exceed the sanctioned amount';
  if (roi == null || v.roi.trim() === '') errs.roi = 'Enter the interest rate';
  else if (roi <= 0 || roi > 60) errs.roi = 'Enter a rate between 0 and 60%';
  if (!tenure) errs.tenure = 'Enter the tenure';
  else if (tenure > 480 || !/^\d+$/.test(v.tenure.trim())) errs.tenure = 'Enter whole months, up to 480';
  if (!v.start) errs.start = 'Enter the start date';
  else if (!start) errs.start = 'Use the format dd/mm/yyyy';
  else if (start > new Date()) errs.start = 'Start date can’t be in the future';
  else if (start.getFullYear() < 1990) errs.start = 'Enter a date after 1990';
  return { errs, item: { lender: v.lender.trim(), type: v.type, sanction, balance, emi, roi, tenure, start: v.start, status: v.status, history: {} } };
}

function validateCard(form) {
  const v = Object.fromEntries(new FormData(form));
  const errs = {};
  const balance = toNum(v.balance);
  const limit = toNum(v.limit);
  const emiRaw = toNum(v.emi);
  const m = /^(.*?)[\s*-]*(\d{4})\s*$/.exec(v.card.trim());
  const name = (m ? m[1] : v.card).trim();
  if (name.length < 2) errs.card = 'Enter the card name';
  if (balance == null) errs.balance = 'Enter the outstanding balance';
  if (!limit) errs.limit = 'Enter the credit limit';
  if (emiRaw != null && balance != null && emiRaw > balance && balance > 0) errs.emi = 'EMI can’t exceed the balance';
  const emi = emiRaw ?? Math.round((balance || 0) * CARD_EMI_RATE);
  return { errs, item: { name, last4: m ? m[2] : '', balance, limit, emi, emiAuto: emiRaw == null, status: v.status, start: todayStr(), history: {} } };
}

function wireForm(id, kind) {
  const modal = document.getElementById(id);
  const form = modal.querySelector('form');
  initTextFields(form);
  if (kind === 'loan') {
    const sel = form.querySelector('select[name="type"]');
    sel.insertAdjacentHTML('beforeend', LOAN_TYPES.map((t) => `<option>${t}</option>`).join(''));
  }
  form.addEventListener('input', (e) => {
    if (e.target.matches('[data-ob-date]')) e.target.value = maskDate(e.target.value);
    if (e.target.matches('[data-ob-money]')) {
      const n = toNum(e.target.value);
      e.target.value = n == null ? '' : inr(n);
    }
  });
  form.addEventListener('change', (e) => {
    if (e.target.matches('select')) {
      e.target.classList.toggle('is-placeholder', e.target.value === '');
      const st = e.target.closest('.ob-status');
      if (st) st.dataset.status = e.target.value;
    }
    if (e.target.matches('.ob-date__native') && e.target.value) {
      const [y, mo, d] = e.target.value.split('-');
      const text = form.querySelector('[data-ob-date]');
      text.value = `${d}/${mo}/${y}`;
      setFieldError(text.closest('.tf'), '');
    }
  });
  form.addEventListener('click', (e) => {
    if (!e.target.closest('[data-ob-picker]')) return;
    const native = form.querySelector('.ob-date__native');
    const cur = parseDate(form.querySelector('[data-ob-date]').value);
    const today = new Date();
    native.max = `${today.getFullYear()}-${pad2(today.getMonth() + 1)}-${pad2(today.getDate())}`;
    native.value = cur ? `${cur.getFullYear()}-${pad2(cur.getMonth() + 1)}-${pad2(cur.getDate())}` : '';
    try { native.showPicker(); } catch { form.querySelector('[data-ob-date]').focus(); }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { errs, item } = kind === 'loan' ? validateLoan(form) : validateCard(form);
    form.querySelectorAll('.tf[data-name]').forEach((tf) => {
      if (!tf.querySelector('.tf__message')) return;
      setFieldError(tf, errs[tf.dataset.name] || '');
    });
    const first = Object.keys(errs)[0];
    if (first) { tfOf(form, first).querySelector('.tf__input').focus(); return; }
    item.id = nextId++;
    item.isNew = true;
    (kind === 'loan' ? state.loans : state.cards).push(item);
    renderRows();
    renderTotals();
    closeModal(id);
    const label = kind === 'loan' ? item.lender : item.name;
    showToast(`${kind === 'loan' ? 'Loan' : 'Card'} added · ${label}`);
    const row = sheet.querySelector(`tr[data-id="${item.id}"]`);
    row?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

/* ---------- Payment history tooltip ---------- */
let tip = null;
let tipFor = null;
let hideTimer = null;

function historyFrom(el, given) {
  const list = (s) => String(s || '').split(',').filter(Boolean).map(Number);
  const h = given || el._payHistory || {
    start: el.dataset.payStart, late: list(el.dataset.late), severe: list(el.dataset.severe), unreported: list(el.dataset.unreported),
  };
  const start = parseDate(h.start) || parseDate('01/05/2026');
  const year = h.year || REPORT_YEAR;
  const last = h.lastReported ?? LAST_REPORTED_MONTH;
  const statuses = MONTHS.map((_, m) => {
    if (m > last) return null;
    if (start > new Date(year, m + 1, 0)) return null;
    if (h.severe?.includes(m)) return 'severe';
    if (h.late?.includes(m)) return 'late';
    if (h.unreported?.includes(m)) return 'unreported';
    return 'ontime';
  });
  return { start, year, statuses };
}

function renderTip(h) {
  const reported = h.statuses.filter((s) => s && s !== 'unreported');
  const onTime = reported.filter((s) => s === 'ontime').length;
  const worst = reported.includes('severe') ? ' is-severe' : reported.includes('late') ? ' is-late' : '';
  tip.innerHTML = `
    <div class="pay-tip__top">
      <div class="pay-tip__title">
        <p class="l14">Payment history</p>
        <p class="pay-tip__sub"><span class="b12 text-tertiary">Pay start</span><span class="l12">${longDate(h.start)}</span></p>
      </div>
      <span class="pay-tip__badge l12${worst}">${reported.length ? `${onTime}/${reported.length} on time` : 'No data yet'}</span>
    </div>
    <div class="pay-tip__year">
      <p class="l12">${h.year}</p>
      <div class="pay-tip__months">${MONTHS.map((m, i) => `
        <span class="pay-tip__month${h.statuses[i] ? ' has-data' : ''}"><span class="pay-tip__m">${m}</span><span class="pay-tip__dot"${h.statuses[i] ? ` data-s="${h.statuses[i]}"` : ''}></span></span>`).join('')}
      </div>
    </div>
    <div class="pay-tip__legend">
      <span class="pay-tip__key" data-s="ontime">On time</span>
      <span class="pay-tip__key" data-s="late">1–89 days late</span>
      <span class="pay-tip__key" data-s="severe">90+ days late</span>
      <span class="pay-tip__key" data-s="unreported">Not reported</span>
    </div>`;
}

function positionTip(el) {
  const r = el.getBoundingClientRect();
  const w = tip.offsetWidth;
  const h = tip.offsetHeight;
  const gap = 8;
  let left = r.right - w;
  left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
  let top = r.bottom + gap;
  if (top + h > window.innerHeight - 8 && r.top - gap - h > 8) top = r.top - gap - h;
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}

function showTip(el) {
  clearTimeout(hideTimer);
  if (!tip) {
    tip = document.createElement('div');
    tip.className = 'pay-tip';
    tip.id = 'pay-history-tip';
    tip.setAttribute('role', 'tooltip');
    tip.hidden = true;
    document.body.append(tip);
  }
  if (tipFor && tipFor !== el) tipFor.setAttribute('aria-expanded', 'false');
  tipFor = el;
  renderTip(historyFrom(el));
  tip.hidden = false;
  positionTip(el);
  el.setAttribute('aria-describedby', tip.id);
  el.setAttribute('aria-expanded', 'true');
}

function hideTip() {
  clearTimeout(hideTimer);
  if (!tip || tip.hidden) return;
  tip.hidden = true;
  tipFor?.removeAttribute('aria-describedby');
  tipFor?.setAttribute('aria-expanded', 'false');
  tipFor = null;
}

/**
 * Show the Payment history tooltip on hover / focus of `el`.
 * history (optional): { start: 'dd/mm/yyyy', late: [monthIndex…], severe: […], unreported: […], year, lastReported }.
 * Without it, reads data-pay-start / data-late / data-severe / data-unreported (comma-separated 0–11) from el.
 */
export function attachPaymentHistory(el, history) {
  if (!el) return;
  if (history) el._payHistory = history;
  if (el.dataset.payBound) return;
  el.dataset.payBound = '1';
  el.setAttribute('aria-expanded', 'false');
  el.addEventListener('mouseenter', () => showTip(el));
  el.addEventListener('focus', () => showTip(el));
  el.addEventListener('click', () => (tipFor === el && tip && !tip.hidden ? hideTip() : showTip(el)));
  el.addEventListener('mouseleave', () => { hideTimer = setTimeout(hideTip, 80); });
  el.addEventListener('blur', () => hideTip());
}

window.addEventListener('scroll', () => { if (tipFor) positionTip(tipFor); }, true);
window.addEventListener('resize', () => hideTip());
window.addEventListener('hashchange', () => hideTip());

// Esc closes the topmost layer only: the tooltip, then Add Loan / Add Card, then the sheet (modal.js).
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (tip && !tip.hidden) { hideTip(); e.stopImmediatePropagation(); return; }
  const child = [CARD_FORM_ID, LOAN_FORM_ID].map((id) => document.getElementById(id)).find((m) => m && !m.hidden);
  if (child) { closeModal(child.id); e.stopImmediatePropagation(); }
}, true);

/* ---------- Mount + open ---------- */
async function ensureMounted() {
  if (sheet) return sheet;
  if (!loading) {
    loading = (async () => {
      if (!document.getElementById(SHEET_ID)) {
        const res = await fetch(PARTIAL, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`Could not load ${PARTIAL} (${res.status})`);
        const tpl = document.createElement('template');
        tpl.innerHTML = (await res.text()).trim();
        document.body.append(tpl.content);
      }
      sheet = document.getElementById(SHEET_ID);
      wireSheet();
      wireForm(LOAN_FORM_ID, 'loan');
      wireForm(CARD_FORM_ID, 'card');
      return sheet;
    })();
  }
  return loading;
}

/** Open the obligation sheet. context: { leadId, name, creditScore?, salary? } */
export async function open(context = {}) {
  const opener = document.activeElement;
  try {
    await ensureMounted();
  } catch (err) {
    loading = null;
    showToast(err.message);
    return;
  }
  const leadId = context.leadId || 'RQ52392171';
  state = saved.has(leadId) ? clone(saved.get(leadId)) : exampleState({ ...context, leadId });
  if (context.name) state.name = context.name;

  sheet.querySelector('input[name="ob-view"][value="obligations"]').checked = true;
  sheet.querySelector('#ob-panel-obligations').hidden = false;
  sheet.querySelector('#ob-panel-eligibility').hidden = true;
  sheet.querySelector('#ob-salary').value = inr(state.salary);
  sheet.querySelector('#ob-foir').value = '55';
  sheet.querySelector('#ob-elig-roi').value = '11';
  sheet.querySelector('#ob-elig-tenure').value = '60';

  renderHeader();
  renderRows();
  renderTotals();
  sheet.querySelector('.ob__body').scrollTop = 0;
  openModal(SHEET_ID);
  trigger = opener;
  sheet.querySelector('input[name="ob-view"]:checked')?.focus();
}

export default open;
