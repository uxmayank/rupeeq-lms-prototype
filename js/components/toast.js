// Toast — shows a short status message at the bottom of the screen.
let timer;

export function showToast(message, duration = 2800) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => { el.hidden = true; }, duration);
}
