document.addEventListener('DOMContentLoaded', () => {
  if (!App.requireAdmin()) {
    return;
  }

  const alertBox = document.getElementById('page-alert');
  const currentUser = App.getUser();

  const addEmptyRow = (body, columns, message) => {
    const row = document.createElement('tr');
    const cell = App.createElement('td', 'table-empty', message);
    cell.colSpan = columns;
    row.appendChild(cell);
    body.appendChild(row);
  };

  const loadStats = async () => {
    const loading = document.getElementById('stats-loading');
    const grid = document.getElementById('stats-grid');
    loading.textContent = 'Loading statistics…';
    grid.replaceChildren();

    try {
      const data = await App.apiRequest('/api/admin/stats', {
        headers: App.getAuthHeaders(),
      });
      const labels = [
        ['totalUsers', 'Total users'],
        ['totalItems', 'Total items'],
        ['lostItems', 'Lost items'],
        ['foundItems', 'Found items'],
        ['openItems', 'Open items'],
        ['totalClaims', 'Total claims'],
        ['pendingClaims', 'Pending claims'],
      ];
      labels.forEach(([key, label]) => {
        const card = App.createElement('article', 'stat-card');
        card.append(
          App.createElement('span', '', label),
          App.createElement('strong', '', String(data.stats[key])),
        );
        grid.appendChild(card);
      });
      loading.textContent = '';
    } catch (error) {
      loading.textContent = error.message;
    }
  };

  const loadUsers = async () => {
    const loading = document.getElementById('users-loading');
    const body = document.getElementById('users-table');
    loading.textContent = 'Loading users…';
    body.replaceChildren();

    try {
      const data = await App.apiRequest('/api/admin/users', {
        headers: App.getAuthHeaders(),
      });
      loading.textContent = '';

      if (!data.users.length) {
        addEmptyRow(body, 5, 'No users to display.');
        return;
      }

      data.users.forEach((user) => {
        const row = document.createElement('tr');
        row.append(
          App.createElement('td', '', user.name),
          App.createElement('td', '', user.email),
          App.createElement('td', '', user.role),
          App.createElement('td', '', App.formatDate(user.createdAt)),
        );

        const actions = App.createElement('td');
        const actionGroup = App.createElement('div', 'table-actions');
        const isCurrentAdmin = String(user._id) === String(currentUser._id);
        const roleButton = App.createElement(
          'button',
          'button button-secondary',
          isCurrentAdmin ? 'Your admin role' : user.role === 'admin' ? 'Make user' : 'Make admin',
        );
        roleButton.type = 'button';
        roleButton.disabled = isCurrentAdmin;
        if (!isCurrentAdmin) {
          roleButton.addEventListener('click', () => changeRole(user));
        }
        actionGroup.appendChild(roleButton);

        if (!isCurrentAdmin) {
          const deleteButton = App.createElement('button', 'button button-danger', 'Delete');
          deleteButton.type = 'button';
          deleteButton.addEventListener('click', () => removeUser(user, deleteButton));
          actionGroup.appendChild(deleteButton);
        }

        actions.appendChild(actionGroup);
        row.appendChild(actions);
        body.appendChild(row);
      });
    } catch (error) {
      loading.textContent = error.message;
    }
  };

  const changeRole = async (user) => {
    const role = user.role === 'admin' ? 'user' : 'admin';
    try {
      const data = await App.apiRequest(`/api/admin/users/${encodeURIComponent(user._id)}/role`, {
        method: 'PATCH',
        headers: {
          ...App.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role }),
      });
      App.showMessage(alertBox, data.message, 'success');
      await loadUsers();
    } catch (error) {
      App.showMessage(alertBox, error.message, 'error');
    }
  };

  const removeUser = async (user, button) => {
    if (!window.confirm(`Delete the account for ${user.name}?`)) {
      return;
    }
    App.setBusy(button, true, 'Deleting…');
    try {
      const data = await App.apiRequest(`/api/admin/users/${encodeURIComponent(user._id)}`, {
        method: 'DELETE',
        headers: App.getAuthHeaders(),
      });
      App.showMessage(alertBox, data.message, 'success');
      await Promise.all([loadUsers(), loadStats()]);
    } catch (error) {
      App.showMessage(alertBox, error.message, 'error');
      App.setBusy(button, false);
    }
  };

  const loadClaims = async () => {
    const loading = document.getElementById('admin-claims-loading');
    const body = document.getElementById('admin-claims-table');
    loading.textContent = 'Loading claims…';
    body.replaceChildren();

    try {
      const data = await App.apiRequest('/api/admin/claims', {
        headers: App.getAuthHeaders(),
      });
      loading.textContent = '';
      if (!data.claims.length) {
        addEmptyRow(body, 5, 'No claims to display.');
        return;
      }

      data.claims.forEach((claim) => {
        const row = document.createElement('tr');
        row.append(
          App.createElement('td', '', claim.item ? claim.item.title : 'Item unavailable'),
          App.createElement('td', '', claim.claimant ? `${claim.claimant.name} · ${claim.claimant.email}` : 'User unavailable'),
          App.createElement('td', '', claim.message),
        );
        const statusCell = App.createElement('td');
        statusCell.appendChild(App.createBadge(claim.status));
        row.appendChild(statusCell);
        row.appendChild(App.createElement('td', '', App.formatDate(claim.createdAt)));
        body.appendChild(row);
      });
    } catch (error) {
      loading.textContent = error.message;
    }
  };

  const loadItems = async () => {
    const loading = document.getElementById('admin-items-loading');
    const body = document.getElementById('admin-items-table');
    loading.textContent = 'Loading items…';
    body.replaceChildren();

    try {
      const data = await App.apiRequest('/api/items');
      loading.textContent = '';
      if (!data.items.length) {
        addEmptyRow(body, 5, 'No items to display.');
        return;
      }

      data.items.forEach((item) => {
        const row = document.createElement('tr');
        row.append(
          App.createElement('td', '', item.title),
          App.createElement('td', '', item.reportType),
        );
        const statusCell = App.createElement('td');
        statusCell.appendChild(App.createBadge(item.status));
        row.appendChild(statusCell);
        row.appendChild(App.createElement('td', '', item.reportedBy ? item.reportedBy.name : 'User unavailable'));

        const actionCell = App.createElement('td');
        const deleteButton = App.createElement('button', 'button button-danger', 'Delete');
        deleteButton.type = 'button';
        deleteButton.addEventListener('click', () => removeItem(item, deleteButton));
        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        body.appendChild(row);
      });
    } catch (error) {
      loading.textContent = error.message;
    }
  };

  const removeItem = async (item, button) => {
    if (!window.confirm(`Delete “${item.title}” and its related claims?`)) {
      return;
    }
    App.setBusy(button, true, 'Deleting…');
    try {
      const data = await App.apiRequest(`/api/admin/items/${encodeURIComponent(item._id)}`, {
        method: 'DELETE',
        headers: App.getAuthHeaders(),
      });
      App.showMessage(alertBox, data.message, 'success');
      await Promise.all([loadItems(), loadClaims(), loadStats()]);
    } catch (error) {
      App.showMessage(alertBox, error.message, 'error');
      App.setBusy(button, false);
    }
  };

  loadStats();
  loadUsers();
  loadClaims();
  loadItems();
});
