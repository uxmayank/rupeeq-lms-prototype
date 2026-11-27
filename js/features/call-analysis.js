// AI call analysis modal (Figma 134:34266), opened from Lead Details.
//   import { open } from './features/call-analysis.js';
//   open({ leadId: 'RQ1012432', name: 'N Satish' });
import { openModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';

const PARTIAL = 'partials/features/call-analysis.html';
const MODAL_ID = 'call-analysis-modal';
const TARGET = 60; // QA target %

let loading = null;
let modal = null;
let player = null; // { timer, pos, duration }

/** Example analysis — would come from the AI call-analysis API. */
function exampleData({ leadId = 'RQ1012432', name = 'N Satish' } = {}) {
  return {
    lead: `${name} · ${leadId}`,
    analysed: 'Analysed 16 Nov 2026, 11:51 AM',
    analysedAt: '16 Nov 2026, 11:51:46 AM',
    callStatus: { label: 'Connected', tone: 'positive' },
    fatal: { count: 2, items: ['Mis-selling', 'Incorrect info'] },
    recommendation: 'Route to STPL / alt. lender — low salary, interested',
    summary: 'Purpose and consent covered. Benefits incomplete, long dead air, and an unsupported 100% approval promise. No proper closing.',
    qaScore: 38.8,
    signals: [
      { label: 'Priority', chip: { label: 'PL · Hot', tone: 'negative' } },
      { label: 'Interest', chip: { label: 'Medium', tone: 'notice' } },
      { label: 'Product', value: 'Flexi OD' },
      { label: 'Salary', value: '₹32K', note: 'Unclear' },
      { label: 'Amount', value: null, note: 'Urgent', noteTone: 'negative' },
      { label: 'Callback', value: null },
      { label: 'Suspicion', chip: { label: '5 · Mild', tone: 'notice' }, note: 'No mismatch' },
      { label: 'Compliance', chip: { label: 'Clean', tone: 'positive' } },
    ],
    scorecard: [
      { name: 'Opening', params: [['Greeting & intro', 1], ['Purpose of call', 1], ['Consent taken', 1], ['Recording disclosure', 0]] },
      { name: 'Tone', params: [['Polite & clear', 1], ['Empathy & apology', 0]] },
      { name: 'Pitching', params: [['Product explained', 1], ['Eligibility check', 1], ['Benefits', 0], ['Queries asked', 0]] },
      { name: 'Objections', params: [['Active listening', 1], ['No dead air', 0], ['FCR', 0], ['Rebuttal', 0]] },
      { name: 'Closing', params: [['Script', 0], ['Follow-up', 0], ['Disposition', 0]] },
    ],
    interestMismatch: { label: 'No', tone: 'positive' },
    disposition: 'Explained Bajaj overdraft product, asked details, sought consent for check',
    recording: { file: '7697736920_BASEMENT_3353_20261116-114114_RQS2353171-all.mp3', duration: 258 },
    history: [
      { when: '11 Nov 2026, 04:12 PM', agent: 'Priya Sharma', disposition: 'Call back requested', score: 64.7 },
      { when: '04 Nov 2026, 10:37 AM', agent: 'Rohit Verma', disposition: 'Not interested — existing loan', score: 47.1 },
    ],
  };
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const band = (pct) => (pct >= 70 ? 'is-good' : pct >= 40 ? 'is-mid' : 'is-low');
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function setChip(el, { label, tone }) {
  el.className = `chip ca__chip chip--${tone}`;
  el.textContent = label;
}

function q(sel) { return modal.querySelector(`[data-ca="${sel}"]`); }

function fill(d) {
  q('lead').textContent = d.lead;
  q('analysed').textContent = d.analysed;
  setChip(q('call-status'), d.callStatus);
  q('fatal-title').textContent = `${d.fatal.count} fatal error${d.fatal.count === 1 ? '' : 's'}`;
  q('fatal-desc').textContent = d.fatal.items.join(', ');
  q('recommendation').textContent = d.recommendation;
  q('summary').textContent = d.summary;

  // QA score ring
  const ring = q('ring');
  const bar = ring.querySelector('.ca__ring-bar');
  const r = Number(bar.getAttribute('r'));
  const c = 2 * Math.PI * r;
  const b = band(d.qaScore);
  const tone = { 'is-good': ['--color-surface-success', '--color-text-success'], 'is-mid': ['--color-surface-warning', '--color-text-warning'], 'is-low': ['--color-surface-error', '--color-text-error'] }[b];
  ring.style.setProperty('--ring-color', `var(${tone[0]})`);
  ring.style.setProperty('--ring-text', `var(${tone[1]})`);
  bar.setAttribute('stroke-dasharray', c.toFixed(2));
  bar.setAttribute('stroke-dashoffset', c.toFixed(2));
  requestAnimationFrame(() => requestAnimationFrame(() => bar.setAttribute('stroke-dashoffset', (c * (1 - d.qaScore / 100)).toFixed(2))));
  q('score').textContent = `${d.qaScore}%`;
  const below = d.qaScore < TARGET;
  setChip(q('score-chip'), { label: `${below ? 'Below' : 'Above'} target · ${TARGET}%`, tone: below ? 'negative' : 'positive' });
  const all = d.scorecard.flatMap((cat) => cat.params);
  q('passed').textContent = `${all.filter((p) => p[1]).length} of ${all.length} parameters passed`;

  // Lead signals
  q('signals').innerHTML = d.signals.map((s) => `
    <div class="ca__signal">
      <span class="ca__signal-label b12">${esc(s.label)}</span>
      <div class="ca__signal-value a14${s.chip || s.value ? '' : ' is-empty'}">${s.chip
        ? `<span class="chip ca__chip chip--${s.chip.tone}">${esc(s.chip.label)}</span>`
        : esc(s.value ?? '—')}</div>
      ${s.note ? `<span class="ca__signal-note b12${s.noteTone === 'negative' ? ' is-negative' : ''}">${esc(s.note)}</span>` : ''}
    </div>`).join('');

  // Scorecard
  q('target-label').textContent = `${TARGET}% target`;
  q('scorecard').innerHTML = d.scorecard.map((cat, i) => {
    const passed = cat.params.filter((p) => p[1]).length;
    const pct = Math.round((passed / cat.params.length) * 100);
    const missed = cat.params.filter((p) => !p[1]);
    return `
      <div class="ca__cat">
        <button type="button" class="ca__cat-row" aria-expanded="false" aria-controls="ca-cat-${i}">
          <span class="ca__cat-name l14">${esc(cat.name)}</span>
          <span class="ca__bar" aria-hidden="true">
            <span class="ca__bar-fill ${band(pct)}" style="width:0" data-w="${pct}%"></span>
            <span class="ca__bar-target" style="left:${TARGET}%"></span>
          </span>
          <span class="ca__pct"><span class="a14 ${band(pct)}">${pct}%</span><span class="b12">${passed}/${cat.params.length}</span></span>
          <span class="ca__missed">${missed.map((p) => `<span class="ca__miss b12"><span class="icon" data-icon="circle-small-filled"></span>${esc(p[0])}</span>`).join('')}</span>
          <span class="icon icon--16 ca__cat-chevron" data-icon="chevron-down"></span>
        </button>
        <div class="ca__params" id="ca-cat-${i}" hidden>
          ${cat.params.map(([n, ok]) => `<span class="ca__param b14${ok ? ' is-pass' : ''}"><span class="ca__param-dot"></span>${esc(n)}<span class="ca__param-state b12">${ok ? 'Passed' : 'Missed'}</span></span>`).join('')}
        </div>
      </div>`;
  }).join('');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    modal.querySelectorAll('.ca__bar-fill').forEach((el) => { el.style.width = el.dataset.w; });
  }));

  setChip(q('mismatch'), d.interestMismatch);
  q('disposition').textContent = d.disposition;
  q('analysed-at').textContent = d.analysedAt;

  // Recording
  q('rec-file').textContent = d.recording.file;
  q('rec-file').title = d.recording.file;
  stopPlayer(true);
  player = { timer: null, pos: 0, duration: d.recording.duration };
  renderPlayer();

  // History
  const n = d.history.length;
  q('history-label').textContent = `Previous analysed calls (${n})`;
  const toggle = modal.querySelector('[data-ca-action="history"]');
  toggle.disabled = n === 0;
  toggle.setAttribute('aria-expanded', 'false');
  modal.querySelector('#ca-history').hidden = true;
  q('history').innerHTML = d.history.map((h) => `
    <div class="ca__hist">
      <div class="ca__hist-main"><span class="l14">${esc(h.when)}</span><span class="b12">${esc(h.agent)} · ${esc(h.disposition)}</span></div>
      <span class="ca__hist-score a14 ${band(h.score)}">${h.score}%</span>
    </div>`).join('');

  // Reset one-off action states
  const comp = modal.querySelector('[data-ca-action="compliance"]');
  comp.disabled = false; comp.textContent = 'Compliance review';
  modal.querySelector('.ca__body').scrollTop = 0;
}

/* ---------- Fake playback ---------- */
function renderPlayer() {
  if (!player) return;
  const pct = player.duration ? (player.pos / player.duration) * 100 : 0;
  q('rec-progress').style.width = `${pct}%`;
  q('rec-track').setAttribute('aria-valuenow', String(Math.round(pct)));
  q('rec-time').textContent = player.pos > 0 || player.timer ? `· ${fmtTime(player.pos)} / ${fmtTime(player.duration)}` : `· ${fmtTime(player.duration)}`;
  const btn = modal.querySelector('[data-ca-action="play"]');
  const playing = Boolean(player.timer);
  btn.classList.toggle('is-playing', playing);
  btn.setAttribute('aria-pressed', String(playing));
  btn.setAttribute('aria-label', playing ? 'Pause call recording' : 'Play call recording');
}

function startPlayer() {
  if (player.pos >= player.duration) player.pos = 0;
  player.timer = setInterval(() => {
    player.pos = Math.min(player.duration, player.pos + 1);
    if (player.pos >= player.duration) stopPlayer();
    renderPlayer();
  }, 1000);
  renderPlayer();
}

function stopPlayer(silent) {
  if (player?.timer) { clearInterval(player.timer); player.timer = null; }
  if (!silent) renderPlayer();
}

function seek(e) {
  const track = q('rec-track');
  const rect = track.getBoundingClientRect();
  player.pos = Math.round(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * player.duration);
  renderPlayer();
}

/* ---------- Wiring (once) ---------- */
function wire() {
  modal.addEventListener('click', (e) => {
    const row = e.target.closest('.ca__cat-row');
    if (row) {
      const open = row.getAttribute('aria-expanded') !== 'true';
      row.setAttribute('aria-expanded', String(open));
      document.getElementById(row.getAttribute('aria-controls')).hidden = !open;
      return;
    }
    if (e.target.closest('[data-ca="rec-track"]')) { seek(e); return; }
    const action = e.target.closest('[data-ca-action]')?.dataset.caAction;
    if (!action) return;
    const btn = e.target.closest('[data-ca-action]');
    if (action === 'compliance') {
      btn.disabled = true; btn.textContent = 'Sent for review';
      showToast('Call sent for compliance review.');
    } else if (action === 'recovery') {
      showToast('Lead moved to the recovery queue.');
    } else if (action === 'play') {
      if (player.timer) stopPlayer(); else startPlayer();
    } else if (action === 'copy') {
      const file = q('rec-file').textContent;
      (navigator.clipboard?.writeText(file) ?? Promise.reject()).then(
        () => showToast('File name copied.'),
        () => showToast('Couldn’t copy — select the file name instead.'),
      );
    } else if (action === 'report') {
      showToast('Downloading call analysis report…');
    } else if (action === 'history') {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      const panel = modal.querySelector('#ca-history');
      panel.hidden = !open;
      if (open) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  q('rec-track').addEventListener('keydown', (e) => {
    const step = { ArrowRight: 5, ArrowLeft: -5 }[e.key];
    if (!step) return;
    e.preventDefault();
    player.pos = Math.max(0, Math.min(player.duration, player.pos + step));
    renderPlayer();
  });

  modal.addEventListener('modal:close', () => stopPlayer());
}

async function ensureMounted() {
  if (modal) return modal;
  if (!loading) {
    loading = (async () => {
      let el = document.getElementById(MODAL_ID);
      if (!el) {
        const res = await fetch(PARTIAL, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`Could not load ${PARTIAL} (${res.status})`);
        const tpl = document.createElement('template');
        tpl.innerHTML = (await res.text()).trim();
        document.body.append(tpl.content);
        el = document.getElementById(MODAL_ID);
      }
      modal = el;
      wire();
      return modal;
    })();
  }
  return loading;
}

/** Open the AI call analysis modal. context: { leadId, name } */
export async function open(context = {}) {
  try {
    await ensureMounted();
  } catch (err) {
    loading = null;
    showToast(err.message);
    return;
  }
  fill(exampleData(context));
  openModal(MODAL_ID);
  modal.querySelector('.ca__footer .btn--primary')?.focus();
}

export default open;
