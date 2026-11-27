// Toast card — titled confirmation / error card, stacked top-right under the top bar.
//   showToastCard({ title: 'Submitted Successfully', message: 'Changes saved successfully', tone: 'positive' })
// tone: positive (default) · negative · information · notice. Auto-dismisses; the × closes it early.
const ICONS = {
  positive: 'check-circle',
  negative: 'alert-triangle',
  information: 'help-circle',
  notice: 'alert-triangle',
};

function stack() {
  let el = document.getElementById('toast-card-stack');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast-card-stack';
    el.className = 'toast-card-stack';
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  return el;
}

export function showToastCard({ title = '', message = '', tone = 'positive', duration = 4000 } = {}) {
  const card = document.createElement('div');
  card.className = `toast-card toast-card--${ICONS[tone] ? tone : 'positive'}`;
  card.setAttribute('role', tone === 'negative' ? 'alert' : 'status');
  card.innerHTML = `
    <span class="icon toast-card__icon" data-icon="${ICONS[tone] || ICONS.positive}"></span>
    <div class="toast-card__content">
      <p class="toast-card__title l14"></p>
      <p class="toast-card__message b14"></p>
    </div>
    <button class="toast-card__dismiss" type="button" aria-label="Dismiss"><span class="icon icon--16" data-icon="close"></span></button>`;
  card.querySelector('.toast-card__title').textContent = title;
  const msg = card.querySelector('.toast-card__message');
  if (message) msg.textContent = message; else msg.remove();

  let timer;
  const dismiss = () => {
    clearTimeout(timer);
    if (!card.isConnected || card.classList.contains('is-leaving')) return;
    card.classList.add('is-leaving');
    const remove = () => card.remove();
    card.addEventListener('animationend', remove, { once: true });
    setTimeout(remove, 250); // reduced-motion fallback
  };
  card.querySelector('.toast-card__dismiss').addEventListener('click', dismiss);
  card.addEventListener('mouseenter', () => clearTimeout(timer));
  card.addEventListener('mouseleave', () => { timer = setTimeout(dismiss, duration); });

  const host = stack();
  host.prepend(card);
  while (host.children.length > 3) host.lastElementChild.remove();
  timer = setTimeout(dismiss, duration);
  return { dismiss };
}
