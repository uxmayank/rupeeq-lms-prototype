// Bar chart — Grouped (two series) vertical bars drawn to scale, with legend, y-axis ticks,
// value labels and a hover / focus tooltip per bar. Figma: Bar chart (107:6158).
//
//   const chart = createBarChart(el, {
//     title: 'Approvals vs disbursement', subtitle: 'By team leader',
//     categories: ['Ankit Singh', …],
//     series: [{ name: 'Approval amount', values: [83, …] }, { name: 'Disbursement amount', values: [53, …] }],
//   });
//   chart.update({ subtitle, series });   // same categories → bars animate to the new values
//
// Values are in ₹ lakh. Series colour follows the series index (series 1 purple, series 2 green).

const BASELINE = 270;      // px from plot top to the 0 line (plot is 302px; category labels sit below)
const SCALE_TOP = 20;      // px from plot top to the top tick
const TICKS = 5;           // intervals between 0 and the top tick

/** ₹ lakh → axis tick label: 20L, 1.6Cr */
export function formatTick(v) {
  if (v === 0) return '0';
  return v >= 100 ? `${trim(v / 100)}Cr` : `${trim(v)}L`;
}

/** ₹ lakh → value label: ₹57.5L, ₹3.3Cr */
export function formatShort(v) {
  return v >= 100 ? `₹${trim(Math.round(v / 10) / 10)}Cr` : `₹${trim(v)}L`;
}

/** ₹ lakh → full amount in Indian grouping: ₹57,50,000 */
export function formatFull(v) {
  return `₹${Math.round(v * 100000).toLocaleString('en-IN')}`;
}

function trim(n) { return String(+n.toFixed(2)); }

function niceMax(max) {
  const raw = Math.max(max, 1) / TICKS;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 4, 5, 8, 10].map((m) => m * pow).find((s) => s >= raw);
  return step * TICKS;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

export function createBarChart(root, config) {
  let state = { ...config };
  root.classList.add('bar-chart');
  root.innerHTML = '';

  // Header: title + subtitle, legend
  const header = el('div', 'bar-chart__header');
  const heading = el('div', 'bar-chart__heading');
  const title = el('h2', 'bar-chart__title h16', state.title);
  const subtitle = el('p', 'bar-chart__subtitle b12', state.subtitle);
  heading.append(title, subtitle);
  const legend = el('ul', 'bar-chart__legend');
  legend.setAttribute('aria-label', 'Legend');
  state.series.forEach((s, i) => {
    const item = el('li', `bar-chart__legend-item bar-chart__legend-item--s${i + 1} b12`);
    item.append(el('span', 'bar-chart__swatch'), document.createTextNode(s.name));
    legend.append(item);
  });
  header.append(heading, legend);

  // Chart: y-axis + plot (gridlines, bar groups)
  const chart = el('div', 'bar-chart__chart');
  const yAxis = el('div', 'bar-chart__y-axis b12');
  yAxis.setAttribute('aria-hidden', 'true');
  const plot = el('div', 'bar-chart__plot');
  plot.style.setProperty('--groups', state.categories.length);
  const grid = el('div', 'bar-chart__grid');
  grid.setAttribute('aria-hidden', 'true');
  const groups = el('div', 'bar-chart__groups');
  groups.setAttribute('role', 'list');

  const bars = []; // [{ col, label, bar, ci, si }]
  state.categories.forEach((cat, ci) => {
    const group = el('div', 'bar-chart__group');
    group.setAttribute('role', 'listitem');
    const barsRow = el('div', 'bar-chart__bars');
    state.series.forEach((s, si) => {
      const col = el('div', `bar-chart__col bar-chart__col--s${si + 1}`);
      col.tabIndex = 0;
      const label = el('span', 'bar-chart__value l12');
      const bar = el('span', 'bar-chart__bar');
      col.append(label, bar);
      barsRow.append(col);
      bars.push({ col, label, bar, ci, si });
    });
    group.append(barsRow, el('span', 'bar-chart__category b12', cat));
    groups.append(group);
  });
  plot.append(grid, groups);
  chart.append(yAxis, plot);

  // Tooltip
  const tip = el('div', 'bar-chart__tooltip');
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  const tipCat = el('p', 'bar-chart__tooltip-category b12');
  const tipRow = el('p', 'bar-chart__tooltip-row');
  const tipKey = el('span', 'bar-chart__tooltip-key');
  const tipValue = el('span', 'bar-chart__tooltip-value l14');
  const tipName = el('span', 'bar-chart__tooltip-name b12');
  tipRow.append(tipKey, tipValue, tipName);
  tip.append(tipCat, tipRow);

  root.append(header, chart, tip);

  function draw() {
    const all = state.series.flatMap((s) => s.values);
    const max = niceMax(Math.max(...all));
    const pxPerUnit = (BASELINE - SCALE_TOP) / max;

    title.textContent = state.title;
    subtitle.textContent = state.subtitle;
    subtitle.hidden = !state.subtitle;

    yAxis.innerHTML = '';
    grid.innerHTML = '';
    for (let i = 0; i <= TICKS; i++) {
      const v = (max / TICKS) * i;
      const y = BASELINE - v * pxPerUnit;
      const tick = el('span', 'bar-chart__tick', formatTick(v));
      tick.style.top = `${y - 8}px`;
      yAxis.append(tick);
      const line = el('span', `bar-chart__gridline${i === 0 ? ' bar-chart__gridline--baseline' : ''}`);
      line.style.top = `${y}px`;
      grid.append(line);
    }

    bars.forEach(({ col, label, bar, ci, si }) => {
      const v = state.series[si].values[ci] ?? 0;
      label.textContent = formatShort(v);
      bar.style.height = `${Math.max(v * pxPerUnit, v > 0 ? 2 : 0)}px`;
      col.dataset.value = v;
      col.setAttribute('aria-label', `${state.categories[ci]}, ${state.series[si].name}: ${formatFull(v)}`);
    });
  }

  function showTip(col) {
    const b = bars.find((x) => x.col === col);
    if (!b) return;
    const v = Number(col.dataset.value);
    tipCat.textContent = state.categories[b.ci];
    tipValue.textContent = formatFull(v);
    tipName.textContent = state.series[b.si].name;
    tip.className = `bar-chart__tooltip bar-chart__tooltip--s${b.si + 1}`;
    tip.hidden = false;
    bars.forEach((x) => x.col.classList.toggle('is-dimmed', x.col !== col));

    const rootBox = root.getBoundingClientRect();
    const barBox = b.bar.getBoundingClientRect();
    const labelBox = b.label.getBoundingClientRect();
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    let left = barBox.left + barBox.width / 2 - w / 2 - rootBox.left;
    left = Math.max(8, Math.min(left, rootBox.width - w - 8));
    let top = labelBox.top - rootBox.top - h - 8;
    if (top < 8) top = barBox.top - rootBox.top + 8; // no room above: sit inside the bar's column
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function hideTip() {
    tip.hidden = true;
    bars.forEach((x) => x.col.classList.remove('is-dimmed'));
  }

  groups.addEventListener('pointerover', (e) => { const c = e.target.closest('.bar-chart__col'); if (c) showTip(c); else hideTip(); });
  groups.addEventListener('pointerleave', hideTip);
  groups.addEventListener('focusin', (e) => { const c = e.target.closest('.bar-chart__col'); if (c) showTip(c); });
  groups.addEventListener('focusout', hideTip);
  chart.addEventListener('scroll', hideTip);

  draw();

  return {
    update(next) {
      state = { ...state, ...next };
      hideTip();
      draw();
    },
  };
}
