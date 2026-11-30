// Screen: Script — script tabs, English / Hindi switch (ACE), call-flow navigation with scroll-spy,
// and sidebar checklists. Route params: #scripts?script=ace&lang=hi  (script: flexi-od | ace, lang: en | hi)
import { scripts, SCRIPT_ORDER } from '../data/scripts.js';
import { initTabs } from '../components/tabs.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
// [Customer name] → purple blank
const blanks = (s) => esc(s).replace(/\[[^\]]+\]/g, (m) => `<span class="script-blank">${m}</span>`);

const CHECK_SVG = '<svg width="10" height="8" viewBox="0 0 10 8" fill="none" aria-hidden="true"><path d="M1 4l2.6 2.5L9 1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export default function initScripts(root, params = {}) {
  const tabList = root.querySelector('#script-tabs');
  const stepsEl = root.querySelector('#script-steps');
  const flowEl = root.querySelector('#script-flow');
  const langWrap = root.querySelector('#script-language');
  const langOptions = root.querySelector('#script-language-options');

  let scriptId = scripts[params.script] ? params.script : SCRIPT_ORDER[0];
  let lang = params.lang === 'hi' ? 'hi' : 'en';
  let observer = null;
  const checked = new Set(); // sidebar checklist state, kept while on this screen

  tabList.innerHTML = SCRIPT_ORDER.map((id) => `
    <button class="tabs__item" role="tab" type="button" data-tab="${id}" aria-selected="${id === scriptId}" aria-controls="script-steps">
      <span class="tabs__label">${esc(scripts[id].label)}</span>
    </button>`).join('');

  initTabs(tabList, (id) => { scriptId = id; render(); syncUrl(); });

  langOptions.addEventListener('change', (e) => {
    lang = e.target.value;
    const y = window.scrollY;
    render();
    window.scrollTo(0, y); // keep the reader on the same step after switching language
    syncUrl();
  });

  flowEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-step]');
    if (!btn) return;
    const step = root.querySelector(`#script-step-${btn.dataset.step}`);
    setActive(Number(btn.dataset.step));
    step.scrollIntoView({ behavior: 'smooth', block: 'start' });
    step.classList.add('is-flash');
    setTimeout(() => step.classList.remove('is-flash'), 1200);
  });

  root.querySelector('#script-sidebar').addEventListener('change', (e) => {
    const box = e.target.closest('.checkbox__input');
    if (!box) return;
    if (box.checked) checked.add(box.id); else checked.delete(box.id);
  });

  function syncUrl() {
    const q = scriptId === 'ace' ? `script=ace&lang=${lang}` : `script=${scriptId}`;
    history.replaceState(null, '', `#scripts?${q}`);
  }

  function render() {
    const s = scripts[scriptId];
    const steps = Array.isArray(s.steps) ? s.steps : s.steps[lang];

    // Meta row
    const chip = root.querySelector('#script-language-chip');
    chip.hidden = !s.language;
    chip.textContent = s.language || '';
    root.querySelector('#script-meta').textContent = s.meta;
    langWrap.hidden = !s.languages;
    if (s.languages) {
      langOptions.innerHTML = Object.entries(s.languages).map(([code, name]) => `
        <label class="segmented__item">
          <input class="segmented__input" type="radio" name="script-lang" value="${code}" ${code === lang ? 'checked' : ''}>
          <span class="segmented__label">${esc(name)}</span>
        </label>`).join('');
    }

    // Call flow
    root.querySelector('#script-flow-count').textContent = `${steps.length} steps`;
    flowEl.innerHTML = steps.map((st, i) => `
      ${st.part ? `<p class="script-flow__group l12">${esc(st.part)}</p>` : ''}
      <button class="script-flow__step" type="button" data-step="${i + 1}">
        <span class="script-flow__num">${pad(i + 1)}</span>
        <span class="script-flow__label">${esc(st.title)}</span>
      </button>`).join('');

    // Steps
    stepsEl.innerHTML = steps.map((st, i) => `
      ${st.part ? `<p class="script-part l12">${esc(st.part)}</p>` : ''}
      <section class="script-step" id="script-step-${i + 1}" data-step="${i + 1}" aria-labelledby="script-step-${i + 1}-title">
        <header class="script-step__header">
          <span class="count-badge count-badge--primary">${pad(i + 1)}</span>
          <h2 class="script-step__title h16" id="script-step-${i + 1}-title">${esc(st.title)}</h2>
          ${st.chip ? `<span class="chip chip--${st.chip.color}">${esc(st.chip.label)}</span>` : ''}
        </header>
        ${st.blocks.map(blockHtml).join('')}
      </section>`).join('');

    // Sidebar
    root.querySelector('#script-sidebar').innerHTML = s.sidebar.map((card, ci) => asideHtml(card, `${scriptId}-${ci}`, checked)).join('');

    setActive(1);
    watchSteps();
  }

  function setActive(n) {
    flowEl.querySelectorAll('.script-flow__step').forEach((b) => {
      const on = Number(b.dataset.step) === n;
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }

  // Scroll-spy: highlight the step nearest the top of the viewport
  function watchSteps() {
    observer?.disconnect();
    const visible = new Map();
    observer = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) visible.set(en.target, en.boundingClientRect.top); else visible.delete(en.target); });
      if (!visible.size) return;
      const top = [...visible.keys()].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
      setActive(Number(top.dataset.step));
    }, { rootMargin: '-100px 0px -55% 0px' });
    stepsEl.querySelectorAll('.script-step').forEach((el) => observer.observe(el));
  }

  // Stop observing once the router swaps this screen out
  window.addEventListener('hashchange', function stop() {
    if (!document.body.contains(stepsEl)) { observer?.disconnect(); window.removeEventListener('hashchange', stop); }
  });

  render();
}

function blockHtml(b) {
  switch (b.type) {
    case 'say':
      return `<p class="script-say b16">${blanks(b.text)}</p>`;
    case 'branch':
      return `<div class="script-branch"><span class="chip chip--information">${esc(b.label)}</span><p class="b16">${blanks(b.text)}</p></div>`;
    case 'example':
      return `<div class="script-example"><span class="script-example__label l12">EXAMPLE</span><p class="b14">${blanks(b.text)}</p></div>`;
    case 'note':
      return `<div class="script-note" role="note"><span class="icon icon--16" data-icon="alert-circle"></span><p class="b14">${blanks(b.text)}</p></div>`;
    case 'questions':
    case 'list': {
      const q = b.type === 'questions';
      return `<ol class="script-list${q ? ' script-list--questions' : ''}">${b.items.map((t, i) => `
        <li><span class="script-list__num l14">${i + 1}.</span><span class="script-list__text ${q ? 'b16' : 'b14'}">${blanks(t)}</span></li>`).join('')}</ol>`;
    }
    default:
      return '';
  }
}

function asideHtml(card, key, checked) {
  const header = `
    <div class="script-aside__header">
      <h2 class="script-aside__title a14">${esc(card.title)}</h2>
      <p class="script-aside__subtitle b12">${esc(card.subtitle)}</p>
    </div>`;
  if (card.type === 'numbers') {
    return `<section class="script-aside">${header}
      <dl class="script-aside__numbers">${card.rows.map(([k, v]) => `
        <div class="script-aside__row"><dt class="b14">${esc(k)}</dt><dd class="l14">${esc(v)}</dd></div>`).join('')}</dl>
    </section>`;
  }
  return `<section class="script-aside">${header}
    <div class="script-aside__checks">${card.items.map((label, i) => {
      const id = `chk-${key}-${i}`;
      return `
      <label class="checkbox">
        <input class="checkbox__input" type="checkbox" id="${id}" ${checked.has(id) ? 'checked' : ''}>
        <span class="checkbox__control"><span class="checkbox__box">${CHECK_SVG}</span></span>
        <span class="checkbox__label b14">${esc(label)}</span>
      </label>`;
    }).join('')}</div>
  </section>`;
}
