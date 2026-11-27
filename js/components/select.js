// Select — a field button that opens a role="menu" popover of options (see css/components/select.css).
// Picking an option updates the field text and fires `select:change` (bubbles) on the .select with { value, label }.
// The popover closes itself after the pick (role="menu" + role="menuitemradio").

function listFor(select) {
  return document.getElementById(select.querySelector('.select__field').dataset.popover);
}

/** Set the selected value ('' clears it back to the placeholder). */
export function setSelectValue(select, value) {
  const list = listFor(select);
  const valueEl = select.querySelector('.select__value');
  let label = '';
  list?.querySelectorAll('[data-value]').forEach((opt) => {
    const on = opt.dataset.value === value;
    opt.setAttribute('aria-checked', String(on));
    if (on) label = opt.dataset.label || opt.textContent.trim();
  });
  select.dataset.value = label ? value : '';
  valueEl.textContent = label || select.dataset.placeholder || '';
  valueEl.classList.toggle('is-placeholder', !label);
  return label;
}

export function getSelectValue(select) {
  return select.dataset.value || '';
}

export function setSelectDisabled(select, disabled) {
  select.querySelector('.select__field').disabled = disabled;
}

/** Wire every .select inside root. */
export function initSelects(root) {
  root.querySelectorAll('.select').forEach((select) => {
    const valueEl = select.querySelector('.select__value');
    if (!select.dataset.placeholder && valueEl.classList.contains('is-placeholder')) select.dataset.placeholder = valueEl.textContent.trim();
    const list = listFor(select);
    if (!list) return;
    list.addEventListener('click', (e) => {
      const opt = e.target.closest('[data-value]');
      if (!opt) return;
      const label = setSelectValue(select, opt.dataset.value);
      select.dispatchEvent(new CustomEvent('select:change', { bubbles: true, detail: { value: opt.dataset.value, label } }));
    });
  });
}
