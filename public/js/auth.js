document.addEventListener('DOMContentLoaded', () => {
  const alertBox = document.getElementById('page-alert');
  const registerForm = document.getElementById('register-form');
  const loginForm = document.getElementById('login-form');

  if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const button = registerForm.querySelector('button[type="submit"]');
      const formData = new FormData(registerForm);
      const password = formData.get('password');
      const confirmPassword = formData.get('confirmPassword');

      if (password !== confirmPassword) {
        App.showMessage(alertBox, 'Your passwords do not match.', 'error');
        return;
      }

      App.setBusy(button, true, 'Creating account…');
      App.showMessage(alertBox, '');

      try {
        const data = await App.apiRequest('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.get('name'),
            email: formData.get('email'),
            password,
          }),
        });
        App.saveLoginData(data);
        window.location.href = '/index.html';
      } catch (error) {
        App.showMessage(alertBox, error.message, 'error');
        App.setBusy(button, false);
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const button = loginForm.querySelector('button[type="submit"]');
      const formData = new FormData(loginForm);
      App.setBusy(button, true, 'Logging in…');
      App.showMessage(alertBox, '');

      try {
        const data = await App.apiRequest('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.get('email'),
            password: formData.get('password'),
          }),
        });
        App.saveLoginData(data);
        window.location.href = '/index.html';
      } catch (error) {
        App.showMessage(alertBox, error.message, 'error');
        App.setBusy(button, false);
      }
    });
  }
});
