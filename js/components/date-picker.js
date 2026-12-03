// Date picker popover — presets + month calendar + Cancel / Apply (see css/components/date-picker.css).
// Usage:
//   <button data-popover="fu-date" aria-expanded="false">…</button>
//   <div class="popover date-popover" id="fu-date" role="dialog" aria-label="Choose date" data-align="end" hidden></div>
//   const picker = createDatePicker(panel, { presets: ['today', 'tomorrow', …], value: { preset: 'today' }, onApply(value) {} });
// A value is { preset, from, to } with Date objects (from or to may be null for open ranges, e.g. Overdue).
// Clicking days picks a range: first click sets the start, second click (on or after it) sets the end.
import { closePopover } from './popover.js';

/** "Today" in the prototype. */
export const TODAY = new Date(2026, 10, 27);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const sameDay = (a, b) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
/** '2026-11-27' → Date (local). */
export const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
/** 27 Nov 2026 (withYear=false → 27 Nov) */
export const formatDate = (d, withYear = true) => `${d.getDate()} ${MONTHS[d.getMonth()]}${withYear ? ` ${d.getFullYear()}` : ''}`;
const mondayOf = (d) => addDays(d, -((d.getDay() + 6) % 7));

export function formatRange(from, to) {
  if (!from && !to) return 'All dates';
  if (!from) return `Before ${formatDate(addDays(to, 1))}`;
  if (!to) return `From ${formatDate(from)}`;
  if (sameDay(from, to)) return formatDate(from);
  if (from.getFullYear() !== to.getFullYear()) return `${formatDate(from)} – ${formatDate(to)}`;
  if (from.getMonth() !== to.getMonth()) return `${formatDate(from, false)} – ${formatDate(to)}`;
  return `${from.getDate()} – ${formatDate(to)}`;
}

export const PRESETS = {
  today:     { label: 'Today',        range: () => [TODAY, TODAY] },
  tomorrow:  { label: 'Tomorrow',     range: () => [addDays(TODAY, 1), addDays(TODAY, 1)] },
  yesterday: { label: 'Yesterday',    range: () => [addDays(TODAY, -1), addDays(TODAY, -1)] },
  next7:     { label: 'Next 7 days',  range: () => [TODAY, addDays(TODAY, 6)] },
  last7:     { label: 'Last 7 days',  range: () => [addDays(TODAY, -6), TODAY] },
  thisWeek:  { label: 'This week',    range: () => [mondayOf(TODAY), addDays(mondayOf(TODAY), 6)] },
  thisMonth: { label: 'This month',   range: () => [new Date(TODAY.getFullYear(), TODAY.getMonth(), 1), new Date(TODAY.getFullYear(), TODAY.getMonth() + 1, 0)] },
  thisQuarter: { label: 'This quarter', range: () => [new Date(TODAY.getFullYear(), Math.floor(TODAY.getMonth() / 3) * 3, 1), new Date(TODAY.getFullYear(), Math.floor(TODAY.getMonth() / 3) * 3 + 3, 0)] },
  overdue:   { label: 'Overdue',      range: () => [null, addDays(TODAY, -1)] },
  custom:    { label: 'Custom range' },
};

/** Fill in from/to for a preset value. */
export function resolveValue(value) {
  const p = PRESETS[value.preset];
  if (p?.range && value.from === undefined) { const [from, to] = p.range(); return { ...value, from, to }; }
  return value;
}

/** Label for a toolbar trigger: "Today, 27 Nov 2026", "Overdue", "24 – 27 Nov 2026". */
export function formatValue(value) {
  if (!value) return 'All dates';
  const v = resolveValue(value);
  if (['today', 'tomorrow', 'yesterday'].includes(v.preset)) return `${PRESETS[v.preset].label}, ${formatDate(v.from)}`;
  if (v.preset === 'overdue') return 'Overdue';
  return formatRange(v.from, v.to);
}

/** Is the date inside the value's range? A null value matches everything. */
export function inRange(date, value) {
  if (!value) return true;
  const { from, to } = resolveValue(value);
  const t = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return (!from || t >= from.getTime()) && (!to || t <= to.getTime());
}

export function createDatePicker(panel, { presets = Object.keys(PRESETS), value, onApply } = {}) {
  let committed = value ? resolveValue(value) : { preset: 'custom', from: null, to: null }; // null = all dates
  let draft = { ...committed };
  let view = new Date((committed.to || committed.from || TODAY).getFullYear(), (committed.to || committed.from || TODAY).getMonth(), 1);
  let picking = 'start';

  panel.classList.add('date-popover');
  panel.innerHTML = `
    <div class="date-popover__body">
      <div class="date-popover__presets" role="listbox" aria-label="Presets">
        ${presets.map((id) => `<button class="menu__item b14" type="button" role="option" aria-checked="false" data-preset="${id}">${PRESETS[id].label}<span class="icon icon--16 menu__check" data-icon="check"></span></button>`).join('')}
      </div>
      <div class="calendar">
        <div class="calendar__header">
          <button class="icon-btn icon-btn--sm" type="button" data-cal="prev" aria-label="Previous month"><span class="icon icon--16" data-icon="chevron-left"></span></button>
          <p class="calendar__title l14" aria-live="polite"></p>
          <button class="icon-btn icon-btn--sm" type="button" data-cal="next" aria-label="Next month"><span class="icon icon--16" data-icon="chevron-right"></span></button>
        </div>
        <div class="calendar__weekdays">${WEEKDAYS.map((d) => `<span class="calendar__weekday l12">${d}</span>`).join('')}</div>
        <div class="calendar__days"></div>
      </div>
    </div>
    <footer class="date-popover__footer">
      <p class="date-popover__summary b14"></p>
      <button class="btn btn--secondary" type="button" data-popover-close>Cancel</button>
      <button class="btn btn--primary" type="button" data-date-apply>Apply</button>
    </footer>`;

  const titleEl = panel.querySelector('.calendar__title');
  const daysEl = panel.querySelector('.calendar__days');
  const summaryEl = panel.querySelector('.date-popover__summary');

  function render() {
    panel.querySelectorAll('[data-preset]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.preset === draft.preset)));
    titleEl.textContent = `${MONTHS_LONG[view.getMonth()]} ${view.getFullYear()}`;
    summaryEl.textContent = draft.preset === 'overdue' ? `Overdue · ${formatRange(draft.from, draft.to)}` : formatRange(draft.from, draft.to);
    const start = mondayOf(view);
    let html = '';
    for (let w = 0; w < 6; w++) {
      html += '<div class="calendar__week">';
      for (let i = 0; i < 7; i++) {
        const d = addDays(start, w * 7 + i);
        const t = d.getTime();
        const selected = sameDay(d, draft.from) || sameDay(d, draft.to);
        const between = draft.from && draft.to && t > draft.from.getTime() && t < draft.to.getTime();
        const cls = ['calendar__day',
          d.getMonth() !== view.getMonth() && 'is-outside',
          selected && 'is-selected',
          selected && draft.from && draft.to && !sameDay(draft.from, draft.to) && (sameDay(d, draft.from) ? 'is-range-start' : 'is-range-end'),
          between && 'is-in-range',
          sameDay(d, TODAY) && 'is-today'].filter(Boolean).join(' ');
        html += `<button class="${cls}" type="button" data-day="${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}" aria-pressed="${selected}" aria-label="${formatDate(d)}">${d.getDate()}</button>`;
      }
      html += '</div>';
    }
    daysEl.innerHTML = html;
  }

  panel.addEventListener('click', (e) => {
    const preset = e.target.closest('[data-preset]');
    const day = e.target.closest('[data-day]');
    const nav = e.target.closest('[data-cal]');
    const apply = e.target.closest('[data-date-apply]');
    if (preset || day || nav) e.stopPropagation(); // the clicked node is re-rendered; keep the popover open
    if (preset) {
      const id = preset.dataset.preset;
      if (PRESETS[id].range) { const [from, to] = PRESETS[id].range(); draft = { preset: id, from, to }; }
      else { draft = { ...draft, preset: id, from: draft.from || TODAY, to: draft.to || draft.from || TODAY }; picking = 'start'; }
      const anchor = draft.to || draft.from || TODAY;
      view = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
      render();
    } else if (day) {
      const [y, m, d] = day.dataset.day.split('-').map(Number);
      const date = new Date(y, m - 1, d);
      if (picking === 'start' || !draft.from || date < draft.from) {
        draft = { preset: 'custom', from: date, to: date };
        picking = 'end';
      } else {
        draft = { preset: 'custom', from: draft.from, to: date };
        picking = 'start';
      }
      render();
    } else if (nav) {
      view = new Date(view.getFullYear(), view.getMonth() + (nav.dataset.cal === 'next' ? 1 : -1), 1);
      render();
    } else if (apply) {
      committed = { ...draft };
      onApply?.(committed);
      closePopover();
    }
  });

  // Each time it opens, start from the applied value.
  panel.addEventListener('popover:open', () => {
    draft = { ...committed };
    picking = 'start';
    const anchor = committed.to || committed.from || TODAY;
    view = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    render();
  });

  render();
  return {
    get value() { return committed; },
    setValue(v) { committed = v ? resolveValue(v) : { preset: 'custom', from: null, to: null }; draft = { ...committed }; render(); },
  };
}
