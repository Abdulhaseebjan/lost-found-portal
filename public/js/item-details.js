document.addEventListener('DOMContentLoaded', () => {
  const itemId = new URLSearchParams(window.location.search).get('id');
  const details = document.getElementById('item-details');
  const loading = document.getElementById('item-loading');
  const alertBox = document.getElementById('page-alert');
  const ownerActions = document.getElementById('owner-actions');
  const claimSection = document.getElementById('claim-section');
  const claimsSection = document.getElementById('claims-section');
  const editForm = document.getElementById('edit-form');
  const claimForm = document.getElementById('claim-form');
  const claimsList = document.getElementById('claims-list');
  const claimsLoading = document.getElementById('claims-loading');
  const user = App.getUser();
  let currentItem;

  const addFact = (list, label, value) => {
    const wrapper = App.createElement('div');
    wrapper.append(
      App.createElement('dt', '', label),
      App.createElement('dd', '', value || 'Not provided'),
    );
    list.appendChild(wrapper);
  };

  const renderItem = (item) => {
    details.replaceChildren();
    const layout = App.createElement('article', 'detail-layout');
    layout.appendChild(App.createImageBox(item.image, 'detail-image'));

    const copy = App.createElement('div', 'detail-copy');
    const badges = App.createElement('div', 'badge-row');
    badges.append(App.createBadge(item.reportType), App.createBadge(item.status));
    copy.appendChild(badges);
    copy.appendChild(App.createElement('h1', '', item.title));
    copy.appendChild(App.createElement('p', 'detail-description', item.description));

    const reporterName = item.reportedBy ? item.reportedBy.name : 'Unknown reporter';
    const facts = App.createElement('dl', 'detail-facts');
    addFact(facts, 'Category', item.category);
    addFact(facts, 'Location', item.location);
    addFact(facts, 'Item date', App.formatDate(item.date));
    addFact(facts, 'Reported by', reporterName);
    addFact(facts, 'Created', App.formatDate(item.createdAt));
    copy.appendChild(facts);
    layout.appendChild(copy);
    details.appendChild(layout);
  };

  const fillEditForm = (item) => {
    editForm.elements.namedItem('title').value = item.title || '';
    editForm.elements.namedItem('description').value = item.description || '';
    editForm.elements.namedItem('category').value = item.category || 'Other';
    editForm.elements.namedItem('reportType').value = item.reportType || 'lost';
    editForm.elements.namedItem('location').value = item.location || '';
    editForm.elements.namedItem('date').value = item.date
      ? new Date(item.date).toISOString().slice(0, 10)
      : '';
    editForm.elements.namedItem('status').value = item.status || 'open';
  };

  const addClaimCard = (claim) => {
    const card = App.createElement('article', 'claim-card');
    const heading = App.createElement('div', 'card-topline');
    heading.append(
      App.createElement('strong', '', claim.claimant ? claim.claimant.name : 'Unknown claimant'),
      App.createBadge(claim.status),
    );
    card.appendChild(heading);
    if (claim.claimant && claim.claimant.email) {
      card.appendChild(App.createElement('div', 'muted', claim.claimant.email));
    }
    card.appendChild(App.createElement('p', '', claim.message));
    card.appendChild(App.createElement('small', 'muted', `Submitted ${App.formatDate(claim.createdAt)}`));

    if (claim.status === 'pending') {
      const actions = App.createElement('div', 'button-row');
      ['approved', 'rejected'].forEach((status) => {
        const button = App.createElement(
          'button',
          status === 'approved' ? 'button button-primary' : 'button button-danger',
          status === 'approved' ? 'Approve' : 'Reject',
        );
        button.type = 'button';
        button.addEventListener('click', () => updateClaim(claim._id, status, button));
        actions.appendChild(button);
      });
      card.appendChild(actions);
    }

    return card;
  };

  const loadClaims = async () => {
    claimsList.replaceChildren();
    claimsLoading.textContent = 'Loading claims…';
    try {
      const data = await App.apiRequest(`/api/claims/item/${encodeURIComponent(itemId)}`, {
        headers: App.getAuthHeaders(),
      });
      claimsLoading.textContent = data.count
        ? `${data.count} ${data.count === 1 ? 'claim' : 'claims'}`
        : '';
      if (!data.claims.length) {
        claimsList.appendChild(App.createElement('div', 'empty-state', 'No claims have been submitted yet.'));
        return;
      }
      data.claims.forEach((claim) => claimsList.appendChild(addClaimCard(claim)));
    } catch (error) {
      claimsLoading.textContent = '';
      App.showMessage(alertBox, error.message, 'error');
    }
  };

  const updateClaim = async (claimId, status, button) => {
    App.setBusy(button, true, 'Saving…');
    try {
      const data = await App.apiRequest(`/api/claims/${encodeURIComponent(claimId)}/status`, {
        method: 'PATCH',
        headers: {
          ...App.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      App.showMessage(alertBox, data.message, 'success');
      await loadItem();
    } catch (error) {
      App.showMessage(alertBox, error.message, 'error');
      App.setBusy(button, false);
    }
  };

  const loadItem = async () => {
    try {
      const data = await App.apiRequest(`/api/items/${encodeURIComponent(itemId)}`);
      currentItem = data.item;
      renderItem(currentItem);
      loading.textContent = '';

      const isReporter = Boolean(
        user
        && currentItem.reportedBy
        && String(currentItem.reportedBy._id) === String(user._id),
      );

      ownerActions.classList.toggle('hidden', !isReporter);
      claimSection.classList.toggle(
        'hidden',
        !(
          currentItem.reportType === 'found'
          && currentItem.status === 'open'
          && App.getToken()
          && !isReporter
        ),
      );
      claimsSection.classList.toggle('hidden', !isReporter);

      if (isReporter) {
        fillEditForm(currentItem);
        await loadClaims();
      }
    } catch (error) {
      loading.textContent = '';
      App.showMessage(alertBox, error.message, 'error');
      details.appendChild(App.createElement('div', 'empty-state', 'This item could not be loaded.'));
    }
  };

  if (!itemId) {
    loading.textContent = '';
    App.showMessage(alertBox, 'No item was selected.', 'error');
    return;
  }

  document.getElementById('edit-toggle').addEventListener('click', () => {
    editForm.classList.toggle('hidden');
  });

  editForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = editForm.querySelector('button[type="submit"]');
    const formData = new FormData(editForm);
    if (!editForm.elements.namedItem('image').files.length) {
      formData.delete('image');
    }
    App.setBusy(button, true, 'Saving…');
    App.showMessage(alertBox, '');

    try {
      const data = await App.apiRequest(`/api/items/${encodeURIComponent(itemId)}`, {
        method: 'PUT',
        headers: App.getAuthHeaders(),
        body: formData,
      });
      App.showMessage(alertBox, data.message, 'success');
      editForm.classList.add('hidden');
      await loadItem();
      App.setBusy(button, false);
    } catch (error) {
      App.showMessage(alertBox, error.message, 'error');
      App.setBusy(button, false);
    }
  });

  document.getElementById('delete-item').addEventListener('click', async () => {
    if (!window.confirm('Delete this item? This cannot be undone.')) {
      return;
    }
    try {
      const data = await App.apiRequest(`/api/items/${encodeURIComponent(itemId)}`, {
        method: 'DELETE',
        headers: App.getAuthHeaders(),
      });
      App.showMessage(alertBox, data.message, 'success');
      window.setTimeout(() => {
        window.location.href = '/index.html';
      }, 650);
    } catch (error) {
      App.showMessage(alertBox, error.message, 'error');
    }
  });

  claimForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = claimForm.querySelector('button[type="submit"]');
    const message = new FormData(claimForm).get('message');
    App.setBusy(button, true, 'Submitting…');
    App.showMessage(alertBox, '');

    try {
      const data = await App.apiRequest('/api/claims', {
        method: 'POST',
        headers: {
          ...App.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ itemId, message }),
      });
      claimForm.reset();
      App.showMessage(alertBox, data.message, 'success');
    } catch (error) {
      App.showMessage(alertBox, error.message, 'error');
    } finally {
      App.setBusy(button, false);
    }
  });

  loadItem();
});
