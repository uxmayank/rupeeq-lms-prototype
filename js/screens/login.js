// Screen: Login — open sign-in for the prototype: whatever is typed in both fields gets in.
// Only checks that neither field is empty. Nothing is sent anywhere.
import { initTextFields, setFieldError } from '../components/text-field.js';
import { showToast } from '../components/toast.js';
import { navigate, signIn } from '../app.js';

export default function initLogin(root) {
  initTextFields(root);

  const form = root.querySelector('#login-form');
  const submit = root.querySelector('#login-submit');
  const tfEmail = root.querySelector('[data-field="email"]');
  const tfPass = root.querySelector('[data-field="password"]');
  const email = tfEmail.querySelector('input');
  const pass = tfPass.querySelector('input');

  root.querySelector('#forgot-password').addEventListener('click', () => showToast('Password reset isn’t designed yet.'));
  root.querySelector('#login-help').addEventListener('click', () => showToast('Ask your team leader to create your RupeeQ account.'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = email.value.trim();
    let valid = true;
    if (!value) { setFieldError(tfEmail, 'Enter your work email'); valid = false; }
    if (!pass.value) { setFieldError(tfPass, 'Enter your password'); valid = false; }
    if (!valid) { root.querySelector('.tf.is-error input').focus(); return; }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      signIn(root.querySelector('#remember')?.checked);
      navigate('dashboard');
      showToast(`Signed in as ${value}`);
    }, 700);
  });

  function setLoading(on) {
    submit.disabled = on;
    if (on) {
      submit.setAttribute('aria-busy', 'true');
      submit.innerHTML = '<span class="btn__spinner" aria-hidden="true"></span>Logging in';
    } else {
      submit.removeAttribute('aria-busy');
      submit.textContent = 'Login';
    }
  }
}
