document.addEventListener('DOMContentLoaded', () => {
  if (!App.requireLogin()) {
    return;
  }

  const form = document.getElementById('report-form');
  const alertBox = document.getElementById('page-alert');
  const dateInput = form.elements.namedItem('date');
  const today = new Date();
  dateInput.value = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);
    if (!form.elements.namedItem('image').files.length) {
      formData.delete('image');
    }

    App.setBusy(button, true, 'Publishing…');
    App.showMessage(alertBox, '');

    try {
      const data = await App.apiRequest('/api/items', {
        method: 'POST',
        headers: App.getAuthHeaders(),
        body: formData,
      });
      form.reset();
      App.showMessage(alertBox, data.message || 'Item reported successfully.', 'success');
      window.setTimeout(() => {
        window.location.href = '/index.html';
      }, 1100);
    } catch (error) {
      App.showMessage(alertBox, error.message, 'error');
      App.setBusy(button, false);
    }
  });
});
