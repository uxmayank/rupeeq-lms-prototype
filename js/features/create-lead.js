// Feature: Create Lead modal. Opened by any element with data-feature="create-lead" (wired in js/app.js).
// Fields check themselves on blur; pressing Create Lead checks everything at once (Figma 167:37177 error
// state) and then keeps the button disabled until every error is fixed. Saving adds the lead to My Team Leads and fires `lead:created` on document.
import { openModal, closeModal } from '../components/modal.js';
import { initSelects, setSelectValue, getSelectValue } from '../components/select.js';
import { showToastCard } from '../components/toast-card.js';
import { teamLeads, AGENTS, TODAY } from '../data/team-leads.js';

const PARTIAL = 'partials/features/create-lead.html';
const MODAL_ID = 'create-lead-modal';
let ready = null;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const RULES = {
  name(v) {
    if (!v.trim()) return 'This field is required';
    if (!/^[A-Za-z][A-Za-z .'-]*$/.test(v.trim())) return 'Use letters only, as printed on the PAN card';
    if (v.trim().length < 3) return 'Enter the full name as per PAN';
    return '';
  },
  mobile(v) {
    if (!v) return '';
    return /^[6-9]\d{9}$/.test(v) ? '' : 'Enter a valid 10-digit mobile no.';
  },
};

async function mount() {
  const res = await fetch(PARTIAL, { cache: 'no-cache' });
  const html = await res.text();
  const wrap = document.createElement('div');
  wrap.innerHTML = html;
  document.body.append(...wrap.children);

  const modal = document.getElementById(MODAL_ID);
  const form = modal.querySelector('#create-lead-form');
  const submit = modal.querySelector('#cl-submit');
  const select = modal.querySelector('#cl-agent');
  const list = document.getElementById('cl-agent-list');
  const fields = {
    name: modal.querySelector('[data-field="name"]'),
    mobile: modal.querySelector('[data-field="mobile"]'),
  };
  const input = (k) => fields[k].querySelector('input');

  list.innerHTML = AGENTS.map((a) => `
    <button class="menu__item" type="button" role="menuitemradio" aria-checked="false" data-value="${esc(a)}">${esc(a)}<span class="icon icon--16 menu__check" data-icon="check"></span></button>`).join('');
  initSelects(modal);

  function showError(key, message) {
    const f = fields[key];
    f.classList.toggle('is-error', Boolean(message));
    input(key).setAttribute('aria-invalid', message ? 'true' : 'false');
    const err = f.querySelector('.cl-field__error');
    err.hidden = !message;
    err.querySelector('.cl-field__error-text').textContent = message;
    syncSubmit();
  }
  const validate = (key) => { const m = RULES[key](input(key).value); showError(key, m); return !m; };
  let attempted = false;
  const syncSubmit = () => { submit.disabled = attempted && Object.values(fields).some((f) => f.classList.contains('is-error')); };

  // Digits only in the mobile field
  input('mobile').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10); });

  Object.keys(fields).forEach((key) => {
    const el = input(key);
    el.addEventListener('blur', () => { if (el.value || fields[key].classList.contains('is-error')) validate(key); });
    // While an error shows, re-check as the user types so it clears as soon as the value is fixed
    el.addEventListener('input', () => { if (fields[key].classList.contains('is-error')) validate(key); });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    attempted = true;
    const ok = ['name', 'mobile'].map(validate).every(Boolean);
    if (!ok) { modal.querySelector('.cl-field.is-error input')?.focus(); return; }
    const lead = createLead({
      name: input('name').value.trim().replace(/\s+/g, ' '),
      mobile: input('mobile').value,
      agent: getSelectValue(select),
    });
    closeModal(MODAL_ID);
    showToastCard({
      title: 'Lead created',
      message: `${lead.name} (${lead.id}) is assigned to ${lead.agent}${lead.allocation === 'Auto' ? ' automatically' : ''}.`,
    });
    document.dispatchEvent(new CustomEvent('lead:created', { detail: lead }));
  });

  // Fresh form every time it opens
  modal.addEventListener('modal:open', () => {
    form.reset();
    attempted = false;
    setSelectValue(select, '');
    Object.keys(fields).forEach((k) => showError(k, ''));
    input('name').focus();
  });
}

function createLead({ name, mobile, agent }) {
  const maxId = Math.max(...teamLeads.map((l) => Number(l.id)));
  const maxRef = Math.max(...teamLeads.map((l) => Number(l.ref.replace(/\D/g, ''))));
  // No agent picked → auto-allocate to the agent with the fewest leads
  let assigned = agent;
  if (!assigned) {
    const load = Object.fromEntries(AGENTS.map((a) => [a, 0]));
    teamLeads.forEach((l) => { if (l.agent in load) load[l.agent] += 1; });
    assigned = AGENTS.reduce((a, b) => (load[b] < load[a] ? b : a));
  }
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  const lead = {
    id: String(maxId + 1),
    ref: `RQ${maxRef + 1}`,
    name,
    date: TODAY,
    time: `${String(h % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`,
    time24: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    city: '',
    occupation: '—',
    mobile: mobile ? `${mobile.slice(0, 5)}*****` : '—',
    income: 0,
    feedback: 'noFeedback',
    subFeedback: null,
    agent: assigned,
    process: 'PL Fresh',
    allocation: agent ? 'Manual' : 'Auto',
    appointment: false,
    aiPriority: 'medium',
    qaScore: 0,
    fatal: false,
    aiAnalysed: false,
    pan: '',
    approved: 0,
    disbursed: 0,
    followUpDue: false,
    missedFollowUp: false,
    isNew: true,
  };
  teamLeads.unshift(lead);
  return lead;
}

/** Open the Create Lead modal. */
export async function open() {
  ready ??= mount();
  await ready;
  openModal(MODAL_ID);
}
