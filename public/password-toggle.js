document.querySelectorAll('input[type="password"]').forEach((input) => {
  const label = input.closest('label');
  const control = label || input;

  const field = document.createElement('div');
  field.className = 'password-field';
  if (label && label.classList.contains('full')) field.classList.add('full');
  control.parentNode.insertBefore(field, control);
  field.appendChild(control);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'password-toggle';
  button.textContent = 'Show';
  button.setAttribute('aria-label', 'Show password');
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    const showPassword = input.type === 'password';
    input.type = showPassword ? 'text' : 'password';
    button.textContent = showPassword ? 'Hide' : 'Show';
    button.setAttribute('aria-label', `${showPassword ? 'Hide' : 'Show'} password`);
    button.setAttribute('aria-pressed', String(showPassword));
    input.focus();
  });
  field.appendChild(button);
});
