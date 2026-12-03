import { previousHash } from '../app.js';
// Screen: Lead Details — editable lead form with change tracking, feedback + disposition history,
// bank applications (add / stage update / delete) and toast cards.
// Triggers for modals built elsewhere carry data-feature="call-analysis" / "obligation-sheet".
import { openModal, closeModal } from '../components/modal.js';
import { closePopover } from '../components/popover.js';
import { showToast } from '../components/toast.js';
import { showToastCard } from '../components/toast-card.js';
import {
  leadProfile, SALUTATIONS, OCCUPATIONS, COMPANIES, LOCATIONS, STATES,
  FEEDBACK_OPTIONS, feedbackOption, BANKS, LOAN_TYPES, SCHEMES, STAGES, END_MARKS, REASONS,
  CALL_RECORDINGS, DISPOSITIONS,
} from '../data/lead-details.js';

const ME = { name: 'Anurag Mandal', short: 'Anurag', type: 'Team Leader' };

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtNum = (v) => (v === '' || v == null ? '' : Number(v).toLocaleString('en-IN'));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n) => String(n).padStart(2, '0');
const sameDay = (a, b) => a.toDateString() === b.toDateString();
function fmtTime(d) { const h = d.getHours(); return `${h % 12 || 12}:${pad(d.getMinutes())} ${h >= 12 ? 'PM' : 'AM'}`; }
const fmtDateTime = (d) => `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}, ${fmtTime(d)}`;
const fmtShort = (d) => `${d.getDate()} ${MON[d.getMonth()]}, ${fmtTime(d)}`;
const fmtFollow = (d) => (sameDay(d, new Date()) ? `Today, ${fmtTime(d)}` : `${MON[d.getMonth()]} ${d.getDate()}, ${fmtTime(d)}`);
const titleCase = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase());

let menuSeq = 0;

/** Dropdown: a .ld-select trigger + a generated .popover.menu panel. */
function createSelect(host, trigger, { options = [], value = '', placeholder, overModal = false, onChange } = {}) {
  const panel = document.createElement('div');
  panel.className = `popover menu ld-menu${overModal ? ' ld-menu--over-modal' : ''}`;
  panel.id = `ld-menu-${++menuSeq}`;
  panel.setAttribute('role', 'menu');
  panel.hidden = true;
  host.appendChild(panel);
  trigger.dataset.popover = panel.id;
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  const valueEl = trigger.querySelector('.ld-select__value');
  const ph = placeholder || trigger.dataset.placeholder || 'Select';
  let opts = [];

  const api = {
    value,
    setOptions(list) { opts = list.map((o) => (typeof o === 'string' ? { value: o, label: o } : o)); paint(); },
    set(v, { silent = false } = {}) { api.value = v || ''; paint(); if (!silent) onChange?.(api.value); },
  };
  function paint() {
    const cur = opts.find((o) => o.value === api.value);
    valueEl.textContent = cur ? cur.label : (api.value || ph);
    trigger.classList.toggle('is-placeholder', !api.value);
    trigger.dataset.value = api.value;
    panel.innerHTML = opts.map((o) => `
      <button class="menu__item" type="button" role="menuitemradio" aria-checked="${o.value === api.value}" data-value="${esc(o.value)}">
        ${esc(o.label)}<span class="icon icon--16 menu__check" data-icon="check"></span>
      </button>`).join('');
  }
  const sizeUp = () => { panel.style.minWidth = `${trigger.offsetWidth}px`; };
  trigger.addEventListener('pointerdown', sizeUp);
  trigger.addEventListener('keydown', sizeUp);
  panel.addEventListener('click', (e) => {
    const item = e.target.closest('[data-value]');
    if (!item) return;
    api.set(item.dataset.value);
    trigger.focus();
  });
  api.setOptions(options);
  return api;
}

/** Single-choice button group (segmented control, loan type pills). */
function createRadioGroup(el, options, value, { itemClass, icon, onChange } = {}) {
  el.innerHTML = options.map((o) => `
    <button type="button" class="${itemClass}" role="radio" aria-checked="false" data-value="${esc(o)}" title="${esc(o)}">
      ${icon ? `<span class="icon icon--16" data-icon="${icon}"></span>` : ''}${esc(o)}
    </button>`).join('');
  const items = () => [...el.querySelectorAll('[role="radio"]')];
  const api = {
    value,
    set(v, { silent = false } = {}) {
      api.value = v;
      el.dataset.value = v;
      items().forEach((b) => { const on = b.dataset.value === v; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
      if (!silent) onChange?.(v);
    },
  };
  el.addEventListener('click', (e) => { const b = e.target.closest('[role="radio"]'); if (b) api.set(b.dataset.value); });
  el.addEventListener('keydown', (e) => {
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const list = items();
    const i = (list.findIndex((b) => b.dataset.value === api.value) + dir + list.length) % list.length;
    api.set(list[i].dataset.value);
    list[i].focus();
  });
  api.set(value, { silent: true });
  return api;
}

/** Show / clear an inline error on a .ld-field. */
function setError(field, message) {
  if (!field) return;
  let msg = field.querySelector('.ld-error');
  if (!msg && message) { msg = document.createElement('p'); msg.className = 'ld-error b12'; field.appendChild(msg); }
  field.classList.toggle('is-error', Boolean(message));
  field.querySelectorAll('input, .ld-select').forEach((c) => c.setAttribute('aria-invalid', message ? 'true' : 'false'));
  if (msg) { msg.textContent = message || ''; msg.hidden = !message; }
}

// ---------- screen ----------
export default function initLeadDetails(root, params = {}) {
  const $ = (s) => root.querySelector(s);
  const profile = leadProfile(params.id);
  const menuHost = root.querySelector('.lead-details');

  // Back goes to the page you came from (dashboard, follow-ups, notifications…); My Team Leads otherwise.
  const back = /^#(?!lead-details|login)[a-z-]+/.test(previousHash) ? previousHash : '#team-leads';
  $('#ld-back').href = back;

  $('#ld-name').textContent = profile.name;
  $('#ld-rqid').textContent = profile.ref;
  document.title = `${profile.name} · Lead Details · RupeeQ LMS`;

  // Status chip follows the latest feedback
  function setStatus(value) {
    const opt = feedbackOption(value);
    const chip = $('#ld-status');
    chip.className = `chip ld-chip chip--${opt.chip}`;
    chip.textContent = opt.chipLabel;
  }
  setStatus(profile.feedback);

  initHeaderActions(root, $);
  initLeadForm(root, $, profile, menuHost);
  const history = initHistory(root, $);
  initFeedback(root, $, profile, menuHost, history, setStatus);
  initBankApplications(root, $, menuHost, history);
}

// ---------- header: call recordings, Experian ----------
function initHeaderActions(root, $) {
  $('#ld-recordings').innerHTML = CALL_RECORDINGS.map((r, i) => `
    <button class="menu__item" type="button" role="menuitem" data-recording="${i}">
      <span class="icon" data-icon="phone"></span>
      <span class="ld-recordings__text"><span class="b14">${esc(r.at)}</span><span class="ld-recordings__meta b12">${esc(r.by)} · ${esc(r.duration)}</span></span>
    </button>`).join('');
  $('#ld-recordings').addEventListener('click', (e) => {
    const item = e.target.closest('[data-recording]');
    if (!item) return;
    const r = CALL_RECORDINGS[item.dataset.recording];
    showToast(`Playing recording · ${r.at} (${r.duration})`);
    closePopover();
  });

  const experian = $('#ld-experian');
  let pulled = false;
  experian.addEventListener('click', () => {
    if (experian.getAttribute('aria-busy') === 'true') return;
    const label = $('#ld-experian-label').textContent;
    experian.setAttribute('aria-busy', 'true');
    experian.innerHTML = `<span class="btn__spinner" aria-hidden="true"></span><span id="ld-experian-label">Fetching score…</span>`;
    setTimeout(() => {
      const score = 700 + Math.floor(Math.random() * 90);
      experian.removeAttribute('aria-busy');
      experian.innerHTML = `<span class="icon" data-icon="money"></span><span id="ld-experian-label">${pulled ? label : 'Re-pull Experian Credit Score'}</span>`;
      pulled = true;
      $('#ld-obligation').hidden = false;
      showToastCard({ title: 'Credit score fetched', message: `Experian score ${score} · pulled ${fmtShort(new Date())}`, tone: 'positive' });
    }, 1200);
  });
}

// ---------- lead details form ----------
function initLeadForm(root, $, profile, menuHost) {
  const form = $('#ld-form');
  const original = { ...profile.values };
  const ctl = {};

  form.querySelectorAll('input[data-key]').forEach((inp) => {
    const money = inp.hasAttribute('data-money');
    ctl[inp.dataset.key] = {
      box: inp.closest('.tf__field'),
      get: () => (money ? inp.value.replace(/\D/g, '') : inp.value.trim()),
      set: (v) => { inp.value = money ? fmtNum(v) : (v || ''); },
    };
  });

  const selectCtl = (key, api) => {
    const trigger = form.querySelector(`[data-select="${key}"]`);
    ctl[key] = { box: trigger, get: () => api.value, set: (v) => api.set(v, { silent: true }) };
    return api;
  };
  const sel = (key, options, onChange) => createSelect(menuHost, form.querySelector(`[data-select="${key}"]`), { options, value: original[key], onChange });

  selectCtl('salutation', sel('salutation', SALUTATIONS, refresh));
  const cityApi = selectCtl('city', createSelect(menuHost, form.querySelector('[data-select="city"]'), {
    options: LOCATIONS[original.state] || [], value: original.city, placeholder: 'Select city', onChange: refresh,
  }));
  selectCtl('state', sel('state', STATES, (state) => {
    cityApi.setOptions(LOCATIONS[state] || []);
    if (!(LOCATIONS[state] || []).includes(cityApi.value)) cityApi.set('', { silent: true });
    refresh();
  }));

  const occ = createRadioGroup(form.querySelector('[data-segmented]'), OCCUPATIONS, original.occupation, { itemClass: 'segmented__button', onChange: refresh });
  ctl.occupation = { box: form.querySelector('[data-segmented]'), get: () => occ.value, set: (v) => occ.set(v, { silent: true }) };

  function setAll(values) {
    Object.entries(ctl).forEach(([k, c]) => c.set(values[k] ?? ''));
    cityApi.setOptions(LOCATIONS[values.state] || []);
    cityApi.set(values.city, { silent: true });
    form.querySelectorAll('.ld-field').forEach((f) => setError(f, ''));
    syncDateEmpty();
  }

  const fieldEls = [...form.querySelectorAll('.ld-field[data-field]')];
  function refresh() {
    let count = 0;
    fieldEls.forEach((f) => {
      const keys = [...f.querySelectorAll('[data-key]')].map((el) => el.dataset.key);
      let edited = false;
      keys.forEach((k) => {
        const changed = ctl[k] && ctl[k].get() !== (original[k] ?? '');
        ctl[k]?.box?.classList.toggle('is-changed', changed);
        if (changed) edited = true;
      });
      f.classList.toggle('is-edited', edited);
      if (edited) count += 1;
    });
    $('#ld-action-bar').classList.toggle('has-changes', count > 0);
    $('#ld-edit-summary').textContent = count ? `${count} field${count > 1 ? 's' : ''} edited` : 'No unsaved changes';
    const badge = $('#ld-edit-count');
    badge.textContent = count; badge.hidden = !count;
    $('#ld-discard').disabled = !count;
    $('#ld-submit').disabled = !count;
  }

  // Input sanitising
  const SANITIZE = {
    altMobile: (v) => v.replace(/\D/g, '').slice(0, 10),
    pincode: (v) => v.replace(/\D/g, '').slice(0, 6),
    pan: (v) => v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10),
    experience: (v) => v.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').slice(0, 5),
    fullName: (v) => v.replace(/[^A-Za-z .']/g, ''),
  };
  form.addEventListener('input', (e) => {
    const inp = e.target;
    const key = inp.dataset?.key;
    if (key && SANITIZE[key]) {
      const clean = SANITIZE[key](inp.value);
      if (clean !== inp.value) inp.value = clean;
    }
    if (inp.hasAttribute?.('data-money')) inp.value = fmtNum(inp.value.replace(/\D/g, '').slice(0, 9));
    setError(inp.closest('.ld-field'), '');
    if (key === 'dob') syncDateEmpty();
    refresh();
  });
  form.addEventListener('change', refresh);

  // Date of birth — open the picker from anywhere in the field
  const dob = $('#ld-dob');
  function syncDateEmpty() { dob.closest('.ld-date').classList.toggle('is-empty', !dob.value); }
  dob.closest('.ld-date').addEventListener('click', () => { try { dob.showPicker?.(); } catch { /* not supported */ } });

  initCompanySearch(root, $, refresh);

  // Validation
  const RULES = {
    fullName: (v) => (!v ? 'Enter the full name as per PAN' : v.length < 3 ? 'Name looks too short' : ''),
    altMobile: (v) => (v && !/^[6-9]\d{9}$/.test(v) ? 'Enter a valid 10-digit mobile number' : ''),
    email: (v) => (v && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v) ? 'Enter a valid email ID' : ''),
    pan: (v) => (v && !/^[A-Z]{5}\d{4}[A-Z]$/.test(v) ? 'PAN should look like ABCDE1234F' : ''),
    company: (v) => (!v ? 'Enter the company name' : ''),
    income: (v) => (v && +v < 5000 ? 'Income looks too low — check the amount' : ''),
    experience: (v) => (!v ? 'Enter total experience' : !/^\d{1,2}(\.(0?\d|1[01]))?$/.test(v) ? 'Use yy.mm, e.g. 04.06' : ''),
    loanAmount: (v) => (!v ? 'Enter the loan amount' : +v < 10000 ? 'Minimum loan amount is ₹10,000' : +v > 5000000 ? 'Maximum loan amount is ₹50,00,000' : ''),
    pincode: (v) => (v && !/^[1-9]\d{5}$/.test(v) ? 'Enter a valid 6-digit pincode' : ''),
    city: (v) => (!v ? 'Select a city' : ''),
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstBad = null;
    let bad = 0;
    Object.entries(RULES).forEach(([k, rule]) => {
      const msg = rule(ctl[k].get());
      const field = ctl[k].box.closest('.ld-field');
      setError(field, msg);
      if (msg) { bad += 1; firstBad ??= field; }
    });
    if (bad) {
      firstBad.querySelector('input, .ld-select, button')?.focus();
      showToastCard({ title: 'Couldn’t submit changes', message: `Fix ${bad} highlighted field${bad > 1 ? 's' : ''} and try again.`, tone: 'negative' });
      return;
    }
    Object.keys(ctl).forEach((k) => { original[k] = ctl[k].get(); });
    $('#ld-name').textContent = original.fullName;
    refresh();
    showToastCard({ title: 'Submitted Successfully', message: 'Changes saved successfully', tone: 'positive' });
  });

  $('#ld-discard').addEventListener('click', () => {
    setAll(original);
    refresh();
    showToast('Changes discarded.');
  });

  setAll(original);
  refresh();
}

function initCompanySearch(root, $, onPick) {
  const input = $('#ld-company');
  const list = $('#ld-company-list');
  let active = -1;

  const items = () => [...list.querySelectorAll('[role="option"]')];
  function open(show) {
    list.hidden = !show;
    input.setAttribute('aria-expanded', String(show));
    if (!show) active = -1;
  }
  function render() {
    const q = input.value.trim().toLowerCase();
    if (!q) { open(false); return; }
    const hits = COMPANIES.filter((c) => c.toLowerCase().includes(q)).slice(0, 8);
    list.innerHTML = hits.length
      ? hits.map((c, i) => {
        const at = c.toLowerCase().indexOf(q);
        const label = `${esc(c.slice(0, at))}<mark>${esc(c.slice(at, at + q.length))}</mark>${esc(c.slice(at + q.length))}`;
        return `<button class="menu__item" type="button" role="option" id="ld-company-opt-${i}" aria-selected="false" data-company="${esc(c)}">${label}</button>`;
      }).join('')
      : `<p class="ld-suggest__empty b14">No match — “${esc(input.value.trim())}” will be saved as typed.</p>`;
    active = -1;
    open(true);
  }
  function pick(name) {
    input.value = name;
    open(false);
    setError(input.closest('.ld-field'), '');
    onPick();
  }
  function highlight(i) {
    const all = items();
    if (!all.length) return;
    active = (i + all.length) % all.length;
    all.forEach((el, j) => el.setAttribute('aria-selected', String(j === active)));
    input.setAttribute('aria-activedescendant', all[active].id);
    all[active].scrollIntoView({ block: 'nearest' });
  }

  input.addEventListener('input', render);
  input.addEventListener('focus', () => { if (input.value.trim()) render(); });
  input.addEventListener('blur', () => setTimeout(() => open(false), 120));
  input.addEventListener('keydown', (e) => {
    if (list.hidden) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); highlight(active + 1); }
    if (e.key === 'ArrowUp') { e.preventDefault(); highlight(active - 1); }
    if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick(items()[active].dataset.company); }
    if (e.key === 'Escape') { e.stopPropagation(); open(false); }
  });
  list.addEventListener('mousedown', (e) => e.preventDefault());
  list.addEventListener('click', (e) => {
    const opt = e.target.closest('[data-company]');
    if (opt) pick(opt.dataset.company);
  });
}

// ---------- history (tabs + tables) ----------
function initHistory(root, $) {
  const dispositions = DISPOSITIONS.map((d) => ({ ...d }));
  const bankRows = [];
  const tabs = [...root.querySelectorAll('.ld-tab')];

  function select(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $(`#${t.getAttribute('aria-controls')}`).hidden = !on;
    });
  }
  tabs.forEach((t) => t.addEventListener('click', () => select(t)));
  $('.ld-tabs').addEventListener('keydown', (e) => {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!dir) return;
    const i = (tabs.indexOf(document.activeElement) + dir + tabs.length) % tabs.length;
    tabs[i].focus();
    select(tabs[i]);
  });

  const count = (key, n) => { root.querySelector(`[data-count="${key}"]`).textContent = n; };

  function renderDispositions(fresh = false) {
    $('#ld-dispositions').innerHTML = dispositions.map((d, i) => {
      const fb = feedbackOption(d.feedback);
      return `
        <tr class="${fresh && i === 0 ? 'is-new' : ''}">
          <td><span class="cell-title">${esc(d.name)}</span></td>
          <td><span class="cell-title">${esc(d.type)}</span></td>
          <td><span class="chip ld-chip chip--${fb.chip}">${esc(fb.chipLabel)}</span></td>
          <td><span class="cell-title">${esc(d.sub)}</span></td>
          <td><span class="cell-title">${esc(d.followUp)}</span></td>
          <td><span class="cell-title">${esc(d.comment || '—')}</span></td>
          <td><span class="cell-title">${esc(d.createdAt)}</span></td>
        </tr>`;
    }).join('');
    count('dispositions', dispositions.length);
  }

  function renderBank(fresh = false) {
    $('#ld-bank-history').innerHTML = bankRows.map((r, i) => `
      <tr class="${fresh && i === 0 ? 'is-new' : ''}">
        <td><span class="cell-title">${esc(r.name)}</span></td>
        <td><span class="cell-title">${esc(r.bank)}</span></td>
        <td>${r.closed ? `<span class="chip ld-chip chip--${r.stage === 'Rejected' ? 'negative' : 'neutral'}">${esc(r.stage)}</span>` : `<span class="cell-title">${esc(r.stage)}</span>`}</td>
        <td><span class="cell-title">${esc(r.reason || '—')}</span></td>
        <td><span class="cell-title">${esc(r.followUp)}</span></td>
        <td><span class="cell-title cell-title--strong">${esc(r.appNo)}</span></td>
        <td><span class="cell-title">${esc(r.createdAt)}</span></td>
      </tr>`).join('');
    $('#ld-bank-history-wrap').hidden = !bankRows.length;
    $('#ld-bank-history-empty').hidden = bankRows.length > 0;
    count('bank', bankRows.length);
  }

  renderDispositions();
  renderBank();
  return {
    addDisposition(d) { dispositions.unshift(d); renderDispositions(true); },
    addBankRow(r) { bankRows.unshift(r); renderBank(true); },
  };
}

// ---------- feedback ----------
function initFeedback(root, $, profile, menuHost, history, setStatus) {
  const btn = $('#ld-update-feedback');
  const comment = $('#ld-comment');
  const time = $('#ld-fu-time');
  const syncTime = () => time.closest('.ld-date').classList.toggle('is-empty', !time.value);
  time.addEventListener('input', syncTime);
  const sync = () => { btn.disabled = !sub.value; btn.classList.toggle('btn--primary', Boolean(sub.value)); btn.classList.toggle('btn--secondary', !sub.value); };

  const fb = createSelect(menuHost, $('#ld-fb'), {
    options: FEEDBACK_OPTIONS.map((f) => ({ value: f.value, label: f.label })),
    value: profile.feedback,
    onChange: (v) => { sub.setOptions(feedbackOption(v).sub); sub.set('', { silent: true }); syncTimeField(); sync(); },
  });
  const sub = createSelect(menuHost, $('#ld-subfb'), { options: feedbackOption(profile.feedback).sub, onChange: sync });
  // Time of Followup only applies to the "Follow up" feedback.
  function syncTimeField() {
    const show = fb.value === 'followUp';
    time.closest('.ld-feedback__time').hidden = !show;
    $('.ld-feedback').classList.toggle('ld-feedback--no-time', !show);
    if (!show) { time.value = ''; syncTime(); }
  }
  syncTimeField();

  btn.addEventListener('click', () => {
    if (!sub.value) return;
    const opt = feedbackOption(fb.value);
    let followUp = '—';
    if (fb.value === 'followUp') {
      const [hh, mm] = (time.value || '11:00').split(':').map(Number);
      const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(hh, mm, 0, 0);
      followUp = fmtDateTime(d);
    }
    history.addDisposition({ name: ME.name, type: ME.type, feedback: fb.value, sub: sub.value, followUp, comment: comment.value.trim(), createdAt: fmtDateTime(new Date()) });
    setStatus(fb.value);
    sub.set('', { silent: true });
    comment.value = '';
    time.value = ''; syncTime();
    sync();
    showToastCard({ title: 'Feedback updated', message: `${opt.label} · logged to Dispositions`, tone: 'positive' });
  });
  sync();
}

// ---------- bank applications ----------
function initBankApplications(root, $, menuHost, history) {
  let apps = [];
  let seq = 0;
  let pendingDelete = null;
  const list = $('#ld-banks');
  const appMenus = document.createElement('div');
  menuHost.appendChild(appMenus);

  const isClosed = (stage) => typeof stage === 'string';
  const stageLabel = (stage) => (isClosed(stage) ? END_MARKS[stage] : STAGES[stage]);
  const needsFollowUp = (stage) => !isClosed(stage) && stage < STAGES.length - 1;
  const canSubmit = (d) => d.appNo && d.amount && (!needsFollowUp(d.stage) || (d.date && d.time));

  function defaultFollowUp() {
    const d = new Date();
    if (d.getHours() >= 16) d.setDate(d.getDate() + 1);
    d.setHours(16, 0, 0, 0);
    return d;
  }

  // ----- render -----
  function followPill(a) {
    if (!a.followUp) return '';
    const today = sameDay(a.followUp, new Date());
    return `<span class="ld-followup ld-followup--${today ? 'info' : 'warning'}">
      <span class="icon icon--16" data-icon="calendar"></span><span class="b12">Next follow-up</span><span class="l12">${esc(fmtFollow(a.followUp))}</span>
    </span>`;
  }

  function stepper(stage) {
    const closed = isClosed(stage);
    const parts = STAGES.map((label, i) => {
      const state = closed ? '' : i < stage ? 'is-done' : i === stage ? 'is-current' : '';
      const step = `<button type="button" class="ld-step ${state}" data-step="${i}" aria-pressed="${!closed && i === stage}">
        <span class="ld-step__dot">${state === 'is-done' ? '<span class="icon" data-icon="check"></span>' : ''}</span>${esc(label)}
      </button>`;
      const line = i < STAGES.length - 1 ? `<span class="ld-stage__line ${!closed && i < stage ? 'is-done' : ''}"></span>` : '';
      return step + line;
    }).join('');
    return `
      <div class="ld-stage-row">
        <div class="ld-stage ${closed ? 'is-closed' : ''}" role="group" aria-label="Application stage">${parts}</div>
        <div class="ld-stage-end">
          <span class="ld-stage-end__rule"></span>
          <button type="button" class="ld-mark ld-mark--rejected" data-mark="rejected" aria-pressed="${stage === 'rejected'}">Rejected</button>
          <button type="button" class="ld-mark ld-mark--dropped" data-mark="dropped" aria-pressed="${stage === 'dropped'}">Dropped</button>
        </div>
      </div>`;
  }

  function editPanel(a) {
    const d = a.draft;
    return `
      <div class="ld-app__panel">
        ${stepper(d.stage)}
        <div class="ld-app__fields">
          <div class="ld-field">
            <label class="ld-label l12" for="ld-app-${a.id}-no">Application no.</label>
            <div class="tf__field"><input class="tf__input" id="ld-app-${a.id}-no" data-app-field="appNo" maxlength="16" placeholder="Enter here" value="${esc(d.appNo)}"></div>
          </div>
          <div class="ld-field">
            <label class="ld-label l12" for="ld-app-${a.id}-amt">Loan Amount</label>
            <div class="tf__field"><span class="icon icon--16" data-icon="rupee"></span><input class="tf__input" id="ld-app-${a.id}-amt" data-app-field="amount" data-money inputmode="numeric" placeholder="Enter here" value="${esc(fmtNum(d.amount))}"></div>
          </div>
          <div class="ld-field">
            <span class="ld-label l12" id="ld-app-${a.id}-reason">Reason (Optional)</span>
            <button class="tf__field ld-select" type="button" data-app-select="reason" data-placeholder="Select" aria-labelledby="ld-app-${a.id}-reason"><span class="ld-select__value"></span><span class="icon" data-icon="chevron-down"></span></button>
          </div>
          <div class="ld-field">
            <span class="ld-label l12" id="ld-app-${a.id}-fu">Follow Up${needsFollowUp(d.stage) ? '' : ' (Optional)'}</span>
            <div class="ld-followup-fields" role="group" aria-labelledby="ld-app-${a.id}-fu">
              <div class="tf__field ld-date ${d.date ? '' : 'is-empty'}"><input class="tf__input" type="date" data-app-field="date" aria-label="Follow-up date" value="${esc(d.date)}"><span class="icon" data-icon="calendar"></span></div>
              <div class="tf__field ld-date ld-time ${d.time ? '' : 'is-empty'}"><input class="tf__input" type="time" data-app-field="time" aria-label="Follow-up time" value="${esc(d.time)}"><span class="icon" data-icon="clock"></span></div>
            </div>
          </div>
          <button class="btn btn--primary ld-app__submit" type="button" data-app-action="submit" ${canSubmit(d) ? '' : 'disabled'}>Submit</button>
        </div>
      </div>`;
  }

  function summary(a) {
    const s = a.saved;
    return `
      <button class="ld-app__summary" type="button" data-app-action="edit" aria-label="Update ${esc(a.bank)} application ${esc(s.appNo)}" title="Click to update stage">
        <span class="ld-kv ld-kv--200"><span class="ld-kv__label b12">Application No.</span><span class="ld-kv__value l14">${esc(s.appNo)}</span></span>
        <span class="ld-kv ld-kv--200"><span class="ld-kv__label b12">Loan Amount</span><span class="ld-kv__value l14">₹${esc(fmtNum(s.amount))}</span></span>
        <span class="ld-kv ld-kv--150"><span class="ld-kv__label b12">Stage</span><span class="ld-kv__value l14 ${s.stage === 'rejected' ? 'is-rejected' : ''}">${esc(stageLabel(s.stage))}</span></span>
        <span class="ld-kv ld-kv--grow"><span class="ld-kv__label b12">Reason</span><span class="ld-kv__value l14">${esc(s.reason || '—')}</span></span>
        <span class="ld-kv ld-kv--190"><span class="ld-kv__label b12">Last updated</span><span class="ld-kv__value l14">${esc(fmtShort(a.updatedAt))} · ${esc(a.updatedBy)}</span></span>
      </button>`;
  }

  function appHTML(a) {
    const bank = BANKS.find((b) => b.name === a.bank) || {};
    return `
      <article class="ld-app ${a.fresh ? 'is-new' : ''}" data-app="${a.id}" aria-label="${esc(a.bank)} application">
        <div class="ld-app__top">
          <div class="ld-app__bank">
            <span class="ld-app__logo ${bank.logo ? `ld-app__logo--${bank.logo}` : ''}">${bank.logo ? '<span role="img" aria-label=""></span>' : '<span class="icon icon--16" data-icon="building-bank"></span>'}</span>
            <div class="ld-app__name"><p class="l14">${esc(a.bank)}</p><span class="chip chip--neutral ld-chip">${esc(titleCase(a.loanType))}</span></div>
          </div>
          <div class="ld-app__actions">
            ${followPill(a)}
            <button class="icon-btn icon-btn--sm ld-app__trash" type="button" data-app-action="delete" aria-label="Delete ${esc(a.bank)} application ${esc(a.draft.appNo || a.saved?.appNo || '')}"><span class="icon" data-icon="trash"></span></button>
          </div>
        </div>
        ${a.mode === 'edit' ? editPanel(a) : summary(a)}
      </article>`;
  }

  function render(focusSel) {
    appMenus.innerHTML = '';
    list.innerHTML = apps.map((a, i) => (i ? '<div class="ld-banks__divider" role="presentation"></div>' : '') + appHTML(a)).join('');
    apps.forEach((a) => { a.fresh = false; });
    list.hidden = !apps.length;
    $('#ld-banks-empty').hidden = apps.length > 0;
    $('#ld-banks-action').hidden = !apps.some((a) => a.mode === 'edit');
    // Reason dropdowns for apps in edit mode
    apps.filter((a) => a.mode === 'edit').forEach((a) => {
      const trigger = list.querySelector(`[data-app="${a.id}"] [data-app-select="reason"]`);
      createSelect(appMenus, trigger, { options: REASONS, value: a.draft.reason, onChange: (v) => { a.draft.reason = v; } });
    });
    if (focusSel) list.querySelector(focusSel)?.focus();
  }

  const appOf = (el) => apps.find((a) => String(a.id) === el.closest('[data-app]')?.dataset.app);

  // ----- interactions (delegated) -----
  list.addEventListener('input', (e) => {
    const inp = e.target.closest('[data-app-field]');
    const a = inp && appOf(inp);
    if (!a) return;
    if (inp.hasAttribute('data-money')) {
      const digits = inp.value.replace(/\D/g, '').slice(0, 9);
      inp.value = fmtNum(digits);
      a.draft.amount = digits;
    } else if (inp.dataset.appField === 'appNo') {
      inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
      a.draft.appNo = inp.value;
    } else {
      a.draft[inp.dataset.appField] = inp.value;
      inp.closest('.ld-date')?.classList.toggle('is-empty', !inp.value);
    }
    list.querySelector(`[data-app="${a.id}"] [data-app-action="submit"]`).disabled = !canSubmit(a.draft);
  });

  list.addEventListener('click', (e) => {
    const a = appOf(e.target);
    if (!a) return;
    const dateField = e.target.closest('.ld-date');
    if (dateField) { try { dateField.querySelector('input').showPicker?.(); } catch { /* not supported */ } return; }

    const step = e.target.closest('[data-step]');
    if (step) { a.draft.stage = Number(step.dataset.step); render(`[data-app="${a.id}"] [data-step="${step.dataset.step}"]`); return; }
    const mark = e.target.closest('[data-mark]');
    if (mark) {
      a.draft.stage = a.draft.stage === mark.dataset.mark ? (a.saved && !isClosed(a.saved.stage) ? a.saved.stage : 1) : mark.dataset.mark;
      render(`[data-app="${a.id}"] [data-mark="${mark.dataset.mark}"]`);
      return;
    }

    const action = e.target.closest('[data-app-action]')?.dataset.appAction;
    if (action === 'delete') {
      pendingDelete = a.id;
      $('#ld-delete-text').textContent = `Are you sure you want to delete bank application ‘${a.bank} - ${a.saved?.appNo || a.draft.appNo}’?`;
      openModal('ld-delete-modal');
    }
    if (action === 'edit') {
      a.mode = 'edit';
      a.draft = { ...a.saved, date: '', time: '' };
      render(`[data-app="${a.id}"] [aria-pressed="true"]`);
    }
    if (action === 'submit' && canSubmit(a.draft)) submitApp(a);
  });

  function submitApp(a) {
    const d = a.draft;
    a.saved = { ...d };
    a.mode = 'summary';
    a.updatedAt = new Date();
    a.updatedBy = ME.short;
    if (d.date && d.time) a.followUp = new Date(`${d.date}T${d.time}`);
    if (!needsFollowUp(d.stage)) a.followUp = null;
    history.addBankRow({
      name: ME.name, bank: a.bank, stage: stageLabel(d.stage), closed: isClosed(d.stage), reason: d.reason,
      followUp: a.followUp ? fmtDateTime(a.followUp) : '—', appNo: d.appNo, createdAt: fmtDateTime(a.updatedAt),
    });
    render(`[data-app="${a.id}"] [data-app-action="edit"]`);
    showToastCard({ title: 'Bank application updated', message: `${a.bank} · ${stageLabel(d.stage)}`, tone: isClosed(d.stage) && d.stage === 'rejected' ? 'notice' : 'positive' });
  }

  // ----- delete modal -----
  $('#ld-delete-confirm').addEventListener('click', () => {
    const a = apps.find((x) => x.id === pendingDelete);
    if (!a) return;
    apps = apps.filter((x) => x !== a);
    pendingDelete = null;
    closeModal('ld-delete-modal');
    render();
    $('#ld-add-bank').focus();
    showToastCard({ title: 'Bank application deleted', message: `${a.bank} - ${a.saved?.appNo || a.draft.appNo} was removed`, tone: 'positive' });
  });

  // ----- add bank modal -----
  const form = $('#ld-add-bank-form');
  const bankSel = createSelect(menuHost, form.querySelector('[data-select="bank"]'), {
    options: BANKS.map((b) => b.name), overModal: true, onChange: () => { setError(form.querySelector('[data-field="bank"]'), ''); syncAddSubmit(); },
  });
  const schemeSel = createSelect(menuHost, form.querySelector('[data-select="scheme"]'), {
    options: SCHEMES, overModal: true, onChange: () => { setError(form.querySelector('[data-field="scheme"]'), ''); syncAddSubmit(); },
  });
  const loanType = createRadioGroup($('#ld-ab-types'), LOAN_TYPES, LOAN_TYPES[0], { itemClass: 'ld-option', icon: 'check' });
  const appNo = $('#ld-ab-appno');
  const amount = $('#ld-ab-amount');
  // Add Bank Application stays disabled until bank, scheme, application no. and amount are all filled
  const addSubmit = form.querySelector('.ld-modal__confirm');
  function syncAddSubmit() {
    addSubmit.disabled = !(bankSel.value && schemeSel.value && appNo.value.trim() && amount.value.replace(/\D/g, ''));
  }

  form.addEventListener('input', (e) => {
    if (e.target === appNo) appNo.value = appNo.value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (e.target === amount) amount.value = fmtNum(amount.value.replace(/\D/g, '').slice(0, 9));
    setError(e.target.closest('.ld-field'), '');
    syncAddSubmit();
  });

  function resetAddForm() {
    bankSel.set('', { silent: true });
    schemeSel.set('', { silent: true });
    loanType.set(LOAN_TYPES[0], { silent: true });
    appNo.value = '';
    amount.value = '';
    form.querySelectorAll('.ld-field').forEach((f) => setError(f, ''));
    syncAddSubmit();
  }

  $('#ld-add-bank').addEventListener('click', () => { resetAddForm(); openModal('ld-add-bank-modal'); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (addSubmit.disabled) return;
    const amt = amount.value.replace(/\D/g, '');
    const no = appNo.value.trim();
    const checks = {
      bank: !bankSel.value ? 'Select a bank' : '',
      scheme: !schemeSel.value ? 'Select a scheme' : '',
      appNo: !no ? 'Enter the application number'
        : !/^[A-Z0-9-]{6,16}$/.test(no) ? 'Use 6–16 letters or numbers'
          : apps.some((a) => (a.saved?.appNo || a.draft.appNo) === no) ? 'This application is already added' : '',
      amount: !amt ? 'Enter the loan amount' : +amt < 10000 ? 'Minimum loan amount is ₹10,000' : +amt > 5000000 ? 'Maximum loan amount is ₹50,00,000' : '',
    };
    let first = null;
    Object.entries(checks).forEach(([k, msg]) => {
      const f = form.querySelector(`[data-field="${k}"]`);
      setError(f, msg);
      if (msg && !first) first = f;
    });
    if (first) { first.querySelector('input, .ld-select')?.focus(); return; }

    const app = {
      id: ++seq, bank: bankSel.value, loanType: loanType.value, scheme: schemeSel.value, mode: 'edit', fresh: true,
      draft: { stage: 1, appNo: no, amount: amt, reason: '', date: '', time: '' },
      saved: null, followUp: defaultFollowUp(), updatedAt: null, updatedBy: '',
    };
    apps.unshift(app);
    closeModal('ld-add-bank-modal');
    render();
    list.querySelector(`[data-app="${app.id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToastCard({ title: 'Bank application added', message: `${app.bank} · ${app.loanType} · ₹${fmtNum(amt)}`, tone: 'positive' });
  });

  render();
}
