document.addEventListener('DOMContentLoaded', async () => {
  if (!App.requireLogin()) {
    return;
  }

  const loading = document.getElementById('profile-loading');
  const details = document.getElementById('profile-details');
  const alertBox = document.getElementById('page-alert');
  document.getElementById('profile-logout').addEventListener('click', App.logout);

  try {
    const data = await App.apiRequest('/api/auth/profile', {
      headers: App.getAuthHeaders(),
    });
    document.getElementById('profile-name').textContent = data.user.name;
    document.getElementById('profile-email').textContent = data.user.email;
    document.getElementById('profile-role').textContent = data.user.role;
    document.getElementById('profile-created').textContent = App.formatDate(data.user.createdAt);
    details.classList.remove('hidden');
    loading.textContent = '';
  } catch (error) {
    loading.textContent = '';
    App.showMessage(alertBox, error.message, 'error');
  }
});
