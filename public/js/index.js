document.addEventListener('DOMContentLoaded', () => {
  const filterForm = document.getElementById('filter-form');
  const clearButton = document.getElementById('clear-filters');
  const grid = document.getElementById('items-grid');
  const resultsNote = document.getElementById('results-note');
  const alertBox = document.getElementById('page-alert');

  const makeItemCard = (item) => {
    const card = App.createElement('article', 'item-card');
    card.appendChild(App.createImageBox(item.image, 'item-image'));

    const body = App.createElement('div', 'item-card-body');
    const topLine = App.createElement('div', 'card-topline');
    topLine.append(
      App.createBadge(item.reportType),
      App.createBadge(item.status),
    );
    body.appendChild(topLine);
    body.appendChild(App.createElement('h3', '', item.title));
    body.appendChild(App.createElement('p', 'item-location', item.location));

    const meta = App.createElement('div', 'item-meta');
    meta.append(
      App.createElement('span', '', item.category),
      App.createElement('span', '', App.formatDate(item.date)),
    );
    body.appendChild(meta);

    const link = App.createElement('a', 'button button-primary card-link', 'View details');
    link.href = `/item-details.html?id=${encodeURIComponent(item._id)}`;
    body.appendChild(link);
    card.appendChild(body);
    return card;
  };

  const loadItems = async () => {
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(filterForm).entries()) {
      if (String(value).trim()) {
        params.set(key, String(value).trim());
      }
    }

    grid.replaceChildren();
    resultsNote.textContent = 'Loading items…';
    App.showMessage(alertBox, '');

    try {
      const query = params.toString();
      const data = await App.apiRequest(`/api/items${query ? `?${query}` : ''}`);
      const items = data.items || [];
      resultsNote.textContent = `${data.count} ${data.count === 1 ? 'item' : 'items'} found`;

      if (!items.length) {
        grid.appendChild(App.createElement('div', 'empty-state', 'No items match those filters yet. Try changing your search.'));
        return;
      }

      items.forEach((item) => grid.appendChild(makeItemCard(item)));
    } catch (error) {
      resultsNote.textContent = '';
      App.showMessage(alertBox, error.message, 'error');
      grid.appendChild(App.createElement('div', 'empty-state', 'Items could not be loaded right now.'));
    }
  };

  filterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    loadItems();
  });

  clearButton.addEventListener('click', () => {
    filterForm.reset();
    loadItems();
  });

  loadItems();
});
