// Screen: Login — validation, loading state and sign-in.
// Demo rules: any username + a password of 6+ characters signs in; the password "wrong" shows the error banner.
import { initTextFields, setFieldError } from '../components/text-field.js';
import { showToast } from '../components/toast.js';
import { navigate } from '../app.js';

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
    else if (pass.value.length < 6) { setFieldError(tfPass, 'Password must be at least 6 characters'); valid = false; }
    if (!valid) { root.querySelector('.tf.is-error input').focus(); return; }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (pass.value === 'wrong') {
        alertEl.textContent = 'Incorrect username or password. Check both and try again.';
        alertEl.hidden = false;
        return;
      }
      navigate('dashboard');
      showToast(`Signed in as ${user.value.trim()}`);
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
