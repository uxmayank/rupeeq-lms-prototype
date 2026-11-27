// Filter panel — behaviour for a .filter-popover (css/components/filter-popover.css) whose sections are
// accordions (js/components/accordion.js). Edits are a draft until "Apply Filters"; Cancel / close discards.
//
// createFilterPanel(panel, {
//   groups: { status: [{ value, label }], … },   // checkbox lists rendered into [data-options="status"]
//   getApplied: () => values,                     // values the panel opens with
//   onApply: (values) => {},
//   preview: (values) => matchingCount,           // shown in [data-filter-match] as "(n leads)"
// });
// Any other control with a `name` (text input, native select) is read as a string.
// [data-count="a,b"] badges count active values; [data-summary="a"] shows the picked labels while closed.
import { initAccordions } from './accordion.js';
import { closePopover } from './popover.js';
import { CHECK_SVG } from './lead-list.js';

export function createFilterPanel(panel, { groups = {}, getApplied, onApply, preview }) {
  Object.entries(groups).forEach(([name, options]) => {
    const wrap = panel.querySelector(`[data-options="${name}"]`);
    if (!wrap) return;
    wrap.innerHTML = options.map((o) => `
      <label class="checkbox">
        <input class="checkbox__input" type="checkbox" name="${name}" value="${o.value}">
        <span class="checkbox__control"><span class="checkbox__box">${CHECK_SVG}</span></span>
        <span class="checkbox__label b14">${o.label}</span>
      </label>`).join('');
  });
  initAccordions(panel);

  function read() {
    const values = {};
    panel.querySelectorAll('[name]').forEach((el) => {
      if (el.type === 'checkbox') {
        values[el.name] = values[el.name] || [];
        if (el.checked) values[el.name].push(el.value);
      } else {
        values[el.name] = el.value.trim();
      }
    });
    return values;
  }

  function write(values = {}) {
    panel.querySelectorAll('[name]').forEach((el) => {
      const v = values[el.name];
      if (el.type === 'checkbox') el.checked = Array.isArray(v) && v.includes(el.value);
      else el.value = v || '';
      if (el.tagName === 'SELECT') el.classList.toggle('is-placeholder', !el.value);
    });
  }

  const isActive = (v) => (Array.isArray(v) ? v.length > 0 : Boolean(v));

  function update() {
    const values = read();
    panel.querySelectorAll('[data-count]').forEach((badge) => {
      const n = badge.dataset.count.split(',').reduce((sum, key) => {
        const v = values[key];
        return sum + (Array.isArray(v) ? v.length : v ? 1 : 0);
      }, 0);
      badge.textContent = n;
      badge.hidden = n === 0;
    });
    panel.querySelectorAll('[data-summary]').forEach((el) => {
      const key = el.dataset.summary;
      const v = values[key];
      const labels = Array.isArray(v) ? v.map((val) => groups[key]?.find((o) => o.value === val)?.label || val) : v ? [v] : [];
      el.textContent = labels.join(', ');
    });
    const match = panel.querySelector('[data-filter-match]');
    if (match && preview) { const n = preview(values); match.textContent = `(${n} ${n === 1 ? 'lead' : 'leads'})`; }
    const reset = panel.querySelector('[data-filter-reset]');
    if (reset) reset.disabled = !Object.values(values).some(isActive);
  }

  panel.addEventListener('change', update);
  panel.addEventListener('input', update);
  panel.addEventListener('click', (e) => {
    if (e.target.closest('[data-filter-reset]')) { write({}); update(); }
    if (e.target.closest('[data-filter-apply]')) { onApply(read()); closePopover(); }
  });
  panel.addEventListener('popover:open', () => { write(getApplied()); update(); });

  return { read, write, update, isActive };
}

/** Count of active filter values (for the Filter button badge). */
export function countActive(values = {}) {
  return Object.values(values).reduce((n, v) => n + (Array.isArray(v) ? v.length : v ? 1 : 0), 0);
}
