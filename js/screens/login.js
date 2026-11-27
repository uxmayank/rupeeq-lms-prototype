// Screen: Login — validation, loading state and sign-in.
// Prototype credentials: username rpq_tl_3, password Anurag@123 (anything else shows the error banner).
// Note: this is a front-end prototype — the check runs in the browser and is not real security.
import { initTextFields, setFieldError } from '../components/text-field.js';
import { showToast } from '../components/toast.js';
import { navigate, signIn } from '../app.js';

const CREDENTIALS = { username: 'rpq_tl_3', password: 'Anurag@123' };

export default function initLogin(root) {
  initTextFields(root);

  const form = root.querySelector('#login-form');
  const alertEl = root.querySelector('#login-alert');
  const submit = root.querySelector('#login-submit');
  const tfUser = root.querySelector('[data-field="username"]');
  const tfPass = root.querySelector('[data-field="password"]');
  const user = tfUser.querySelector('input');
  const pass = tfPass.querySelector('input');

  [user, pass].forEach((input) => input.addEventListener('input', () => { alertEl.hidden = true; }));

  root.querySelector('#forgot-password').addEventListener('click', () => {
    showToast('Password reset screen comes in a later step.');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    alertEl.hidden = true;

    let valid = true;
    if (!user.value.trim()) { setFieldError(tfUser, 'Enter your username'); valid = false; }
    if (!pass.value) { setFieldError(tfPass, 'Enter your password'); valid = false; }
    if (!valid) { root.querySelector('.tf.is-error input').focus(); return; }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (user.value.trim() !== CREDENTIALS.username || pass.value !== CREDENTIALS.password) {
        alertEl.textContent = 'Incorrect username or password. Check both and try again.';
        alertEl.hidden = false;
        return;
      }
      signIn(document.getElementById('remember')?.checked);
      navigate('dashboard');
      showToast('Signed in as Anurag Mandal');
    }, 900);
  });

  function setLoading(on) {
    submit.disabled = on;
    if (on) {
      submit.setAttribute('aria-busy', 'true');
      submit.innerHTML = '<span class="btn__spinner" aria-hidden="true"></span>Signing in';
    } else {
      submit.removeAttribute('aria-busy');
      submit.textContent = 'Continue';
    }
  }
}
