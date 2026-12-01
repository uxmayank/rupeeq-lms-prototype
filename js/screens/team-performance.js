// Screen: Team performance — agent spotlight (tabs), where leads drop (funnel), AI call analysis with
// cross-filtering segments, lead feedback tiles + reasons, live floor with ticking timers, today's rhythm timeline.
// Figma: Final Screens › Prototype › Team performance – DS Foundations (281:21219). Example data: js/data/team-floor.js.
import { AGENTS, FUNNEL, AI_CALLS, AI_QUALITY, AI_GROUPS, FEEDBACK_TYPES, SHIFT } from '../data/team-floor.js';
import { showToast } from '../components/toast.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => Math.round(n).toLocaleString('en-IN');
// Period multipliers for team totals (figures in Figma are the Weekly view).
const PERIOD_SCALE = { Daily: 0.2, Weekly: 1, Monthly: 4.3, Quarterly: 12.6 };

export default function initTeamPerformance(root) {
  const $ = (s) => root.querySelector(s);
  const state = { agent: 'tushar', period: 'Weekly', ai: { priority: new Set(), salary: new Set(), qa: new Set(), fatal: new Set() }, feedback: 'not-contactable' };

  // ---------- period ----------
  $('#tp-period-menu').addEventListener('click', (e) => {
    const item = e.target.closest('[data-period]');
    if (!item) return;
    state.period = item.dataset.period;
    $('#tp-period-label').textContent = state.period;
    root.querySelectorAll('[data-period]').forEach((i) => i.setAttribute('aria-checked', String(i === item)));
    renderFunnel();
    renderFeedback();
  });

  // ---------- agent spotlight ----------
  const tabs = $('#tp-agent-tabs');
  function renderTabs() {
    tabs.innerHTML = AGENTS.map((a) => {
      const sel = a.id === state.agent;
      return `<button class="tp-tab ${a.online ? '' : 'is-off'}" type="button" role="tab" aria-selected="${sel}" data-agent="${a.id}">
        <span class="tp-avatar ${sel ? 'tp-avatar--brand' : a.online ? '' : 'tp-avatar--muted'}">${esc(a.initials)}</span>
        <span class="tp-tab__text"><span class="tp-tab__name l12">${esc(a.short)}</span><span class="tp-tab__time b10">${esc(a.talktime)}</span></span>
      </button>`;
    }).join('');
  }
  tabs.addEventListener('click', (e) => {
    const t = e.target.closest('[data-agent]');
    if (t) selectAgent(t.dataset.agent);
  });
  tabs.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = AGENTS.findIndex((a) => a.id === state.agent);
    const next = AGENTS[(i + (e.key === 'ArrowRight' ? 1 : -1) + AGENTS.length) % AGENTS.length];
    selectAgent(next.id);
    tabs.querySelector(`[data-agent="${next.id}"]`).focus();
  });

  function selectAgent(id) {
    state.agent = id;
    renderTabs();
    renderSpotlight();
    renderRhythm();
  }

  function renderSpotlight() {
    const a = AGENTS.find((x) => x.id === state.agent);
    const k = a.kpis;
    const kpi = (label, [value, note, tone], mark) => `
      <div class="tp-kpi">
        <span class="tp-kpi__label b10">${mark ? `<i data-tone="${mark}"></i>` : ''}${label}</span>
        <strong class="tp-kpi__value a16 ${/^(₹)?0$/.test(String(value)) ? 'is-zero' : ''}">${esc(value)}</strong>
        <span class="tp-kpi__note b10 ${tone === 'success' ? 'is-success' : ''}">${esc(note)}</span>
      </div>`;
    const ap = a.appointments;
    const apTotal = Object.values(ap).reduce((s, n) => s + n, 0);
    const apRows = [['followUp', 'Follow up', 'warning'], ['eligible', 'Eligible', 'positive'], ['notInterested', 'Not interested', 'negative'], ['notEligible', 'Not eligible', 'brand'], ['notContactable', 'Not contactable', 'neutral']];
    const fu = a.followUpTypes;
    const fuTotal = fu.callBack + fu.interested + fu.alreadyOd;
    const meter = (label, n, tone) => `
      <div class="tp-meter">
        <div class="tp-meter__row b10"><span>${label}</span><strong class="l10">${n}</strong></div>
        <div class="tp-bar"><span class="tp-bar__fill" data-tone="${tone}" style="width:${fuTotal ? (n / fuTotal) * 100 : 0}%"></span></div>
      </div>`;
    const q = a.quality;
    const qClass = !q ? '' : q.score >= 70 ? '' : q.score >= 55 ? 'is-warn' : 'is-bad';

    $('#tp-spotlight-body').innerHTML = `
      <div class="tp-identity">
        <div class="tp-identity__who">
          <span class="tp-identity__avatar"><span class="tp-avatar tp-avatar--44 tp-avatar--brand">${esc(a.initials)}</span><span class="tp-identity__presence ${a.online ? '' : 'is-off'}"></span></span>
          <div>
            <div class="tp-identity__name"><strong class="a16">${esc(a.name)}</strong><span class="tp-presence-chip tp-presence-chip--${a.status.kind}">${esc(a.status.label)}</span></div>
            <div class="tp-identity__meta b12"><span>${esc(a.login)}</span><span class="sep">·</span><span>Dialer ${a.dialer}</span><span class="sep">·</span><span class="icon" data-icon="phone"></span><span>${esc(a.mobile)}</span></div>
          </div>
        </div>
        <div class="tp-identity__rank"><span class="tp-pill">${esc(a.rank)}</span><span class="tp-pill tp-pill--brand">${esc(a.badge)}</span></div>
      </div>
      <div class="tp-kpis">
        ${kpi('Talktime', k.talktime)}${kpi('Appointments', k.appointments)}${kpi('Follow-ups', k.followUps)}${kpi('Banks added', k.banks)}${kpi('Approved', k.approved, 'negative')}${kpi('Disbursed', k.disbursed, 'positive')}
      </div>
      <div class="tp-boxes">
        <div class="tp-box">
          <div class="tp-box__head"><strong class="a12">Appointment leads</strong><span class="b10">${apTotal} lead${apTotal === 1 ? '' : 's'}</span></div>
          <div class="tp-stack" aria-hidden="true">${apTotal ? apRows.filter(([key]) => ap[key]).map(([key, , tone]) => `<span class="tp-stack__seg" data-tone="${tone}" style="flex:${ap[key]}"></span>`).join('') : ''}</div>
          <ul class="tp-legend-list">${apRows.map(([key, label, tone]) => `<li class="b10 ${ap[key] ? '' : 'is-zero'}"><span class="tp-swatch" data-tone="${tone}"></span>${label}<strong>${ap[key]}</strong></li>`).join('')}</ul>
        </div>
        <div class="tp-box">
          <div class="tp-box__head"><strong class="a12">Follow-up type</strong><span class="b10">${fuTotal} total</span></div>
          ${meter('Call back', fu.callBack, 'info')}${meter('Interested follow-up', fu.interested, 'brand')}${meter('Already OD', fu.alreadyOd, 'warning')}
        </div>
        <div class="tp-box">
          <div class="tp-box__head"><strong class="a12">Call quality</strong><span class="b10">AI QA</span></div>
          ${q ? `
            <div class="tp-quality">
              <div class="tp-ring tp-ring--64" style="--pct:${q.score}"><span class="tp-ring__value"><strong class="a16">${q.score}</strong><span class="b10">/100</span></span></div>
              <div><p class="tp-quality__label l14 ${qClass}">${esc(q.label)}</p><p class="tp-quality__note b10">${q.calls} calls analysed · team avg ${AI_QUALITY}</p></div>
            </div>
            <div class="tp-fatal ${q.fatal ? '' : 'is-none'}"><span class="icon icon--16" data-icon="${q.fatal ? 'alert-triangle' : 'check-circle'}"></span><span class="l12">${q.fatal ? 'Fatal errors' : 'No fatal errors'}</span><strong class="b12">${q.fatal || ''}</strong></div>
            ${q.fatal ? '<button class="tp-link a12" type="button" data-listen>Listen to flagged call<span class="icon icon--16" data-icon="arrow-right"></span></button>' : ''}
          ` : '<p class="tp-box__empty b12">No calls analysed today.</p>'}
        </div>
      </div>`;
  }
  $('#tp-spotlight-body').addEventListener('click', async (e) => {
    if (!e.target.closest('[data-listen]')) return;
    const a = AGENTS.find((x) => x.id === state.agent);
    const mod = await import('../features/call-analysis.js');
    mod.open({ leadId: 'RQ1012432', name: a.floor.note.split(' · ')[0] || a.name });
  });

  // ---------- where leads drop ----------
  function renderFunnel() {
    const s = PERIOD_SCALE[state.period];
    const vals = FUNNEL.map((f) => Math.round(f.value * s));
    const max = vals[0] || 1;
    $('#tp-funnel').innerHTML = FUNNEL.map((f, i) => {
      const v = vals[i];
      const prev = i ? vals[i - 1] : null;
      const drop = prev ? Math.round(((prev - v) / prev) * 100) : null;
      const delta = drop === null || !prev ? '' : `<span class="tp-funnel__delta b12 ${drop >= 50 ? 'is-bad' : ''}">−${drop}%</span>`;
      const tone = drop >= 90 ? 'negative' : 'brand';
      return `<li>
        <div class="tp-funnel__row"><span class="tp-funnel__label b12">${f.label}</span>${delta}<strong class="tp-funnel__value l14 ${v ? '' : 'is-zero'}">${fmt(v)}</strong></div>
        <div class="tp-bar"><span class="tp-bar__fill" data-tone="${tone}" style="width:${(v / max) * 100}%"></span></div>
      </li>`;
    }).join('');
    $('#tp-drop-subtitle').textContent = `${fmt(vals[0])} calls → ₹0 disbursed`;
    // Biggest leak: connected calls that never pass the 1-minute mark
    const leak = vals[1] ? Math.round(((vals[1] - vals[2]) / vals[1]) * 100) : 0;
    $('#tp-leak').textContent = `Biggest leak: ${leak}% of connected calls end before 1 minute`;
  }

  // ---------- AI call analysis ----------
  const ai = state.ai;
  const matches = (call, skipKey) => AI_GROUPS.every(({ key }) => key === skipKey || !ai[key].size || ai[key].has(call[key]));
  function renderAi() {
    const filtered = AI_CALLS.filter((c) => matches(c));
    const total = AI_CALLS.length;
    $('#tp-ai-ring').style.setProperty('--pct', AI_QUALITY);
    $('#tp-ai-ring').innerHTML = `<span class="tp-ring__value l14">${AI_QUALITY}</span>`;
    $('#tp-ai-ring').setAttribute('aria-label', `Quality score ${AI_QUALITY} out of 100`);
    $('#tp-ai-fatal').textContent = filtered.filter((c) => c.fatal).length;
    $('#tp-ai-filtered').textContent = filtered.length;
    $('#tp-ai-filtered-label').textContent = filtered.length === 1 ? 'filtered lead' : 'filtered leads';
    $('#tp-ai-groups').innerHTML = AI_GROUPS.map((g) => {
      const pool = AI_CALLS.filter((c) => matches(c, g.key));
      const counts = g.items.map((it) => pool.filter((c) => c[g.key] === it.value).length);
      const covered = AI_CALLS.filter((c) => c[g.key] !== null && c[g.key] !== false).length;
      return `<div class="tp-ai-group">
        <div class="tp-ai-group__head"><strong class="a12">${g.title}</strong><span class="b10">${covered} of ${total}</span></div>
        <div class="tp-stack" aria-hidden="true">${g.items.map((it, i) => (counts[i] ? `<span class="tp-stack__seg" data-tone="${it.tone}" style="width:${(counts[i] / total) * 100}%"></span>` : '')).join('')}</div>
        <div class="tp-ai-group__items">${g.items.map((it, i) => `
          <button class="tp-seg ${counts[i] ? '' : 'is-zero'}" type="button" aria-pressed="${ai[g.key].has(it.value)}" data-group="${g.key}" data-value="${String(it.value)}">
            <span class="tp-dot" data-tone="${it.tone}"></span><span class="tp-seg__label b12">${esc(it.label)}</span>
            <span class="tp-seg__count l12">${counts[i]}</span><span class="tp-seg__pct b10">${Math.round((counts[i] / total) * 100)}%</span>
          </button>`).join('')}</div>
      </div>`;
    }).join('');
  }
  $('#tp-ai-groups').addEventListener('click', (e) => {
    const seg = e.target.closest('[data-group]');
    if (!seg) return;
    const set = ai[seg.dataset.group];
    const v = seg.dataset.value === 'true' ? true : seg.dataset.value;
    set.has(v) ? set.delete(v) : set.add(v);
    renderAi();
    root.querySelector(`[data-group="${seg.dataset.group}"][data-value="${seg.dataset.value}"]`)?.focus();
  });

  // ---------- lead feedback ----------
  function renderFeedback() {
    const s = PERIOD_SCALE[state.period];
    const total = FEEDBACK_TYPES.reduce((sum, t) => sum + Math.round(t.count * s), 0);
    $('#tp-fb-total').textContent = fmt(total);
    $('#tp-fb-bar').innerHTML = FEEDBACK_TYPES.map((t) => `<span class="tp-stack__seg" data-tone="${t.tone}" style="flex:${Math.max(t.count, 40)}"></span>`).join('');
    $('#tp-fb-tiles').innerHTML = FEEDBACK_TYPES.map((t) => `
      <button class="tp-fb-tile" type="button" aria-expanded="${state.feedback === t.key}" aria-controls="tp-fb-reasons" data-type="${t.key}">
        <span class="tp-fb-tile__head b12"><span class="tp-swatch" data-tone="${t.tone}"></span><span>${t.label}</span><span class="icon icon--16" data-icon="chevron-right"></span></span>
        <span class="tp-fb-tile__value"><strong class="h16">${fmt(t.count * s)}</strong><span class="b10">${t.share}</span></span>
      </button>`).join('');
    const sel = FEEDBACK_TYPES.find((t) => t.key === state.feedback);
    $('#tp-fb-reasons').innerHTML = sel ? `<strong class="l12">${sel.label} · top reasons</strong>${sel.reasons.map(([r, n]) => `<span class="tp-fb-reasons__item b12">${esc(r)} <strong>${fmt(n * s)}</strong></span>`).join('')}` : '';
  }
  $('#tp-fb-tiles').addEventListener('click', (e) => {
    const tile = e.target.closest('[data-type]');
    if (!tile) return;
    state.feedback = state.feedback === tile.dataset.type ? null : tile.dataset.type;
    renderFeedback();
    root.querySelector(`[data-type="${tile.dataset.type}"]`)?.focus();
  });
  $('#tp-fb-details').addEventListener('click', () => showToast('The full feedback report isn’t designed yet.'));

  // ---------- live floor ----------
  const timers = AGENTS.map((a) => a.floor.timer);
  const mmss = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  function renderFloor() {
    const count = (kind) => AGENTS.filter((a) => a.floor.chip[1] === kind).length;
    const off = AGENTS.filter((a) => a.floor.muted).length;
    $('#tp-floor-summary').innerHTML = `
      <span class="chip chip--positive">On call · ${count('On call')}</span>
      <span class="chip chip--information">Wrap-up · ${count('Wrap-up')}</span>
      <span class="chip chip--notice">Idle · ${count('Idle')}</span>
      <span class="chip chip--neutral">Offline · ${off}</span>`;
    $('#tp-floor').innerHTML = AGENTS.map((a, i) => {
      const f = a.floor;
      const time = f.timer != null ? mmss(timers[i]) : f.idle || '';
      return `<article class="tp-agent ${f.nudge ? 'tp-agent--idle' : ''} ${f.muted ? 'tp-agent--muted' : ''}">
        <div class="tp-agent__who"><span class="tp-avatar tp-avatar--32 ${a.online ? '' : 'tp-avatar--muted'}">${esc(a.initials)}</span>
          <span class="tp-agent__name"><strong class="a14" title="${esc(a.name)}">${esc(a.name)}</strong>${a.role === 'Agent' && !a.online ? '' : `<span class="b12">${esc(a.role)}</span>`}</span></div>
        <div class="tp-agent__status"><span class="chip chip--${f.chip[0]}">${esc(f.chip[1])}</span>${time ? `<strong class="tp-agent__timer h16" data-tone="${f.timerTone}" data-timer="${i}">${time}</strong>` : ''}</div>
        <p class="tp-agent__note b12">${esc(f.note)}</p>
        ${f.nudge ? `<button class="tp-nudge a12" type="button" data-nudge="${a.id}"><span class="icon icon--16" data-icon="bell"></span>Nudge ${esc(a.short)}</button>` : ''}
      </article>`;
    }).join('');
  }
  $('#tp-floor').addEventListener('click', (e) => {
    const b = e.target.closest('[data-nudge]');
    if (!b) return;
    const a = AGENTS.find((x) => x.id === b.dataset.nudge);
    b.disabled = true;
    b.lastChild.textContent = 'Nudge sent';
    showToast(`Nudge sent to ${a.short}.`);
  });
  const tick = setInterval(() => {
    if (!root.isConnected || !$('#tp-floor')) { clearInterval(tick); return; }
    timers.forEach((t, i) => {
      if (t == null) return;
      timers[i] = t + 1;
      const el = root.querySelector(`[data-timer="${i}"]`);
      if (el) el.textContent = mmss(timers[i]);
    });
  }, 1000);

  // ---------- today's rhythm ----------
  const span = SHIFT.end - SHIFT.start;
  const pos = (h) => ((h - SHIFT.start) / span) * 100;
  const AXIS = ['10 AM', '11', '12 PM', '1', '2', '3', '4', '5', '6', null, '7 PM'];
  const rhythmMarks = AGENTS.map((a, idx) => {
    if (!a.rhythm.calls) return '';
    let seed = idx * 9301 + 49297;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const startH = SHIFT.start + 0.4 + rnd() * 0.6;
    const endH = a.rhythm.idleTail ? SHIFT.now - 0.3 : SHIFT.now - 0.05;
    const bars = [];
    const shortN = Math.min(a.rhythm.calls - a.rhythm.long, 70);
    for (let i = 0; i < shortN; i++) {
      const h = startH + rnd() * (endH - startH);
      if (a.id === 'tushar' && h > 13.2 && h < 16.8) continue; // long quiet stretch, as drawn
      bars.push(`<span class="tp-rhythm__call tp-rhythm__call--short" style="left:${pos(h)}%"></span>`);
    }
    for (let i = 0; i < a.rhythm.long; i++) {
      const h = startH + ((i + 0.5 + (rnd() - 0.5) * 0.6) / a.rhythm.long) * (endH - startH);
      bars.push(`<span class="tp-rhythm__call tp-rhythm__call--long" style="left:${pos(h)}%;width:${4 + rnd() * 8}px"></span>`);
    }
    for (let i = 0; i < a.rhythm.appts; i++) {
      const h = startH + ((i + 0.3 + rnd() * 0.4) / a.rhythm.appts) * (endH - startH);
      bars.push(`<span class="tp-rhythm__appt" style="left:${pos(h)}%" title="Appointment booked"></span>`);
    }
    if (a.rhythm.idleTail) bars.push(`<span class="tp-rhythm__idle" style="left:${pos(SHIFT.now - 0.3)}%;width:${pos(SHIFT.now) - pos(SHIFT.now - 0.3)}%" title="Idle 18 min"></span>`);
    return bars.join('');
  });
  function renderRhythm() {
    const ticks = AXIS.map((t, i) => (t ? `<span class="tp-rhythm__tick b10" style="left:${(i / (AXIS.length - 1)) * 100}%">${t}</span>` : '')).join('');
    $('#tp-rhythm').innerHTML = `
      <div class="tp-rhythm__axis" aria-hidden="true"><span></span><div class="tp-rhythm__ticks">${ticks}<span class="tp-rhythm__now l12" style="left:${pos(SHIFT.now)}%">Now</span></div><span></span></div>
      ${AGENTS.map((a, i) => `
        <button class="tp-rhythm__row ${a.online ? '' : 'is-off'}" type="button" data-agent="${a.id}" aria-current="${a.id === state.agent}" aria-label="${esc(a.name)}: ${esc(a.rhythm.summary)}. Show in spotlight">
          <span class="tp-rhythm__who"><span class="tp-avatar tp-avatar--32 ${a.online ? '' : 'tp-avatar--muted'}">${esc(a.initials)}</span><span class="l14">${esc(a.name)}</span></span>
          <span class="tp-rhythm__track">${a.rhythm.calls ? rhythmMarks[i] : `<span class="tp-rhythm__empty b12">${esc(a.rhythm.empty)}</span>`}<span class="tp-rhythm__nowline" style="left:${pos(SHIFT.now)}%"></span></span>
          <span class="tp-rhythm__sum"><strong class="a16">${esc(a.talktime === 'Off' ? '0h 00m' : a.talktime)}</strong><span class="b12 ${a.rhythm.alert ? 'is-alert' : ''}">${esc(a.rhythm.summary)}</span></span>
        </button>`).join('')}`;
  }
  $('#tp-rhythm').addEventListener('click', (e) => {
    const row = e.target.closest('[data-agent]');
    if (!row) return;
    selectAgent(row.dataset.agent);
    $('.tp-spotlight').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  renderTabs();
  renderSpotlight();
  renderFunnel();
  renderAi();
  renderFeedback();
  renderFloor();
  renderRhythm();
}
