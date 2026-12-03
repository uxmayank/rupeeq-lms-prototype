// My profile modal (Figma: Profile, 360:33318) — upload a photo (preview only, this page load),
// show/hide passwords, and a front-end-only "Update Password". Markup: partials/top-bar.html.
import { closeModal } from './modal.js';
import { setIcon } from './icons.js';
import { showToastCard } from './toast-card.js';

export function initProfile(shell) {
  const form = shell.querySelector('#profile-form');
  if (!form) return;
  const upload = form.querySelector('[data-profile-upload]');
  const [pw, confirm] = form.querySelectorAll('[data-pw-field]');

  form.querySelector('[data-profile-upload-btn]').addEventListener('click', () => upload.click());
  upload.addEventListener('change', () => {
    const file = upload.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    // Photo also updates the top bar and menu
    shell.querySelectorAll('[data-profile-photo], .profile-menu .avatar img').forEach((img) => { img.src = url; });
    showToastCard({ title: 'Photo updated', message: 'Your new profile photo is set.', tone: 'positive' });
  });

  form.querySelectorAll('[data-pw-toggle]').forEach((btn) => btn.addEventListener('click', () => {
    const input = btn.parentElement.querySelector('input');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    setIcon(btn.querySelector('.icon'), show ? 'eye' : 'eye-off');
  }));

  const setError = (field, msg) => {
    field.classList.toggle('is-error', Boolean(msg));
    const m = field.querySelector('.tf__message');
    m.textContent = msg || '';
    m.hidden = !msg;
  };
  [pw, confirm].forEach((f) => f.querySelector('input').addEventListener('input', () => setError(f, '')));

  function reset() {
    form.querySelectorAll('[data-pw-field] input').forEach((i) => { i.value = ''; i.type = 'password'; });
    form.querySelectorAll('[data-pw-toggle]').forEach((b) => { b.setAttribute('aria-label', 'Show password'); setIcon(b.querySelector('.icon'), 'eye-off'); });
    [pw, confirm].forEach((f) => setError(f, ''));
  }
  form.closest('.modal').addEventListener('modal:close', reset);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const a = pw.querySelector('input').value;
    const b = confirm.querySelector('input').value;
    const errA = !a ? 'Enter a new password.' : a.length < 8 ? 'Use at least 8 characters.' : '';
    const errB = !errA && a !== b ? 'Passwords don’t match.' : '';
    setError(pw, errA);
    setError(confirm, errB);
    if (errA || errB) { (errA ? pw : confirm).querySelector('input').focus(); return; }
    closeModal('profile-modal');
    showToastCard({ title: 'Password updated', message: 'Use your new password next time you sign in.', tone: 'positive' });
  });
}
