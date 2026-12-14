document.addEventListener('DOMContentLoaded', async () => {
  if (!App.requireLogin()) {
    return;
  }

  const grid = document.getElementById('my-claims-grid');
  const loading = document.getElementById('claims-loading');
  const alertBox = document.getElementById('page-alert');

  try {
    const data = await App.apiRequest('/api/claims/my', {
      headers: App.getAuthHeaders(),
    });
    loading.textContent = '';

    if (!data.claims.length) {
      grid.appendChild(App.createElement('div', 'empty-state', 'You have not submitted any claims yet.'));
      return;
    }

    data.claims.forEach((claim) => {
      const card = App.createElement('article', 'item-card');
      const item = claim.item;
      card.appendChild(App.createImageBox(item ? item.image : '', 'item-image'));
      const body = App.createElement('div', 'item-card-body');
      const topLine = App.createElement('div', 'card-topline');
      topLine.appendChild(App.createBadge(claim.status));
      if (item) {
        topLine.appendChild(App.createBadge(item.status));
      }
      body.appendChild(topLine);
      body.appendChild(App.createElement('h3', '', item ? item.title : 'Item unavailable'));
      body.appendChild(App.createElement('p', 'item-location', claim.message));
      body.appendChild(App.createElement('p', 'muted', `Claim submitted ${App.formatDate(claim.createdAt)}`));

      if (item && claim.item._id) {
        const link = App.createElement('a', 'button button-primary card-link', 'View item');
        link.href = `/item-details.html?id=${encodeURIComponent(claim.item._id)}`;
        body.appendChild(link);
      }
      card.appendChild(body);
      grid.appendChild(card);
    });
  } catch (error) {
    loading.textContent = '';
    App.showMessage(alertBox, error.message, 'error');
    grid.appendChild(App.createElement('div', 'empty-state', 'Your claims could not be loaded right now.'));
  }
});
