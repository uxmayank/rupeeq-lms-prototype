// Text field behaviour: click-to-focus, password visibility toggle, error state.

/** Wire up every .tf inside root. */
export function initTextFields(root) {
  root.querySelectorAll('.tf').forEach((tf) => {
    const field = tf.querySelector('.tf__field');
    const input = tf.querySelector('.tf__input');

    // Clicking anywhere in the field (padding, leading icon) focuses the input.
    field.addEventListener('mousedown', (e) => {
      if (e.target.closest('button') || e.target === input) return;
      e.preventDefault();
      input.focus();
    });

    // Typing clears the error.
    input.addEventListener('input', () => setFieldError(tf, ''));

    // Show / hide password.
    const toggle = tf.querySelector('[data-toggle-password]');
    if (toggle) {
      toggle.addEventListener('click', () => {
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        toggle.setAttribute('aria-pressed', String(show));
        toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        toggle.querySelector('.tf__slash').hidden = !show;
      });
    }
  });
}

/** Set or clear the error message on a .tf element. */
export function setFieldError(tf, message) {
  const input = tf.querySelector('.tf__input');
  const footer = tf.querySelector('.tf__footer');
  const msg = tf.querySelector('.tf__message');
  tf.classList.toggle('is-error', Boolean(message));
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (msg) msg.textContent = message || '';
  // Hide the footer when it has nothing to show (no message and no action link).
  if (footer && !footer.querySelector('.tf__action')) footer.hidden = !message;
}
