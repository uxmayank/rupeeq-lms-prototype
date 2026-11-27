// Screen: FAQs — category tabs, live search, expand/collapse Q&As, Top 10 jump links.
// Route params: #faqs?tab=rate-fees  (dispositions | need-interest | rate-fees | using-od | trust-privacy)
import { faqs, CATEGORIES, FAQ_TABS, QUICK_FACTS, TOP_10 } from '../data/faqs.js';
import { initTabs } from '../components/tabs.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const inTab = (faq, tab) => !tab.category || faq.category === tab.category;

export default function initFaqs(root, params = {}) {
  const list = root.querySelector('#faq-list');
  const search = root.querySelector('#faq-search');
  const tabList = root.querySelector('#faq-tabs');

  let tab = FAQ_TABS.find((t) => t.id === params.tab) || FAQ_TABS[0];
  let query = '';
  const open = new Set();

  // Tabs with counts
  tabList.innerHTML = FAQ_TABS.map((t) => `
    <button class="tabs__item" role="tab" type="button" data-tab="${t.id}" aria-selected="${t.id === tab.id}" aria-controls="faq-list">
      <span class="tabs__label">${esc(t.label)}</span>
      <span class="tabs__count">${faqs.filter((f) => inTab(f, t)).length}</span>
    </button>`).join('');

  const tabs = initTabs(tabList, (id) => {
    tab = FAQ_TABS.find((t) => t.id === id);
    resetOpen();
    render();
    // Keep the URL shareable without re-running the router
    history.replaceState(null, '', `#faqs?tab=${id}`);
  });

  // First question of the tab starts open (as in Figma)
  function resetOpen() {
    open.clear();
    const first = faqs.find((f) => inTab(f, tab));
    if (first) open.add(first.id);
  }

  function matches(faq) {
    if (!query) return true;
    const hay = [faq.question, CATEGORIES[faq.category], ...faq.answers, faq.tip || ''].join(' ').toLowerCase();
    return query.split(/\s+/).every((word) => hay.includes(word));
  }

  function render() {
    const items = faqs.filter((f) => inTab(f, tab) && matches(f));
    if (!items.length) {
      list.innerHTML = `
        <div class="faqs__empty">
          <strong class="h16">No questions found</strong>
          <span class="b14">Nothing in ${esc(tab.label)} matches “${esc(search.value.trim())}”. Try another word.</span>
        </div>`;
      return;
    }
    // While searching, open every match so the answer is visible straight away
    list.innerHTML = items.map((f) => faqHtml(f, query ? true : open.has(f.id))).join('');
  }

  // Expand / collapse
  list.addEventListener('click', (e) => {
    const trigger = e.target.closest('.faq__trigger');
    if (!trigger) return;
    const id = Number(trigger.dataset.id);
    const isOpen = trigger.getAttribute('aria-expanded') === 'true';
    trigger.setAttribute('aria-expanded', String(!isOpen));
    root.querySelector(`#faq-answer-${id}`).hidden = isOpen;
    if (isOpen) open.delete(id); else open.add(id);
  });

  // Live search (within the current tab)
  search.addEventListener('input', () => {
    query = search.value.trim().toLowerCase();
    if (!query) resetOpen();
    render();
  });

  // Sidebar
  root.querySelector('#faq-facts').innerHTML = QUICK_FACTS.map((f) => `
    <div class="faqs-facts__row"><dt class="b12">${esc(f.label)}</dt><dd class="l14">${esc(f.value)}</dd></div>`).join('');

  root.querySelector('#faq-top').innerHTML = TOP_10.map((t, i) => `
    <li><button class="faqs-top__item" type="button" data-jump="${t.id}">
      <span class="faqs-top__num a12">${pad(i + 1)}</span>
      <span class="faqs-top__text b14">${esc(t.label)}</span>
      <span class="faqs-top__ref a12">Q${t.id}</span>
    </button></li>`).join('');

  root.querySelector('#faq-top').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-jump]');
    if (!btn) return;
    jumpTo(Number(btn.dataset.jump));
  });

  // Open a question and scroll to it — switches to Dispositions and clears search if it's hidden
  function jumpTo(id) {
    const faq = faqs.find((f) => f.id === id);
    if (!inTab(faq, tab) || (query && !matches(faq))) {
      search.value = '';
      query = '';
      tab = FAQ_TABS[0];
      tabs.select(tab.id, { silent: true });
      history.replaceState(null, '', `#faqs?tab=${tab.id}`);
    }
    open.add(id);
    render();
    const el = root.querySelector(`#faq-${id}`);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.classList.add('is-flash');
    setTimeout(() => el.classList.remove('is-flash'), 1200);
  }

  resetOpen();
  render();
}

function faqHtml(f, isOpen) {
  const options = f.answers.length > 1;
  const answers = f.answers.map((text, i) => `
    ${i ? '<div class="faq__or a12" aria-hidden="true">OR</div>' : ''}
    <div class="faq__rebuttal">
      <span class="faq__label a12">SAY THIS${options ? ` · OPTION ${i + 1}` : ''}</span>
      <p class="b14">${esc(text)}</p>
    </div>`).join('');

  return `
    <article class="faq" id="faq-${f.id}">
      <button class="faq__trigger" type="button" data-id="${f.id}" aria-expanded="${isOpen}" aria-controls="faq-answer-${f.id}">
        <span class="count-badge count-badge--primary faq__num">${pad(f.id)}</span>
        <span class="faq__question">
          <span class="faq__tags">
            <span class="chip chip--neutral">${esc(CATEGORIES[f.category])}</span>
            ${f.top10 ? '<span class="chip chip--notice">Top 10</span>' : ''}
          </span>
          <span class="faq__title h16">${esc(f.question)}</span>
        </span>
        <span class="icon faq__chevron" data-icon="chevron-down"></span>
      </button>
      <div class="faq__answer" id="faq-answer-${f.id}" ${isOpen ? '' : 'hidden'}>
        ${f.pending ? `<p class="faq__pending b14">${esc(f.pending)}</p>` : answers}
        ${f.tip ? `<div class="faq__tip"><span class="faq__tip-label a12">Tip</span><p class="b14">${esc(f.tip)}</p></div>` : ''}
      </div>
    </article>`;
}
