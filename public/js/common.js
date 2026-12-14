(() => {
  const getToken = () => localStorage.getItem('token');

  const getUser = () => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch (error) {
      return null;
    }
  };

  const saveLoginData = (data) => {
    if (!data || !data.token || !data.user) {
      throw new Error('The server did not return valid login details');
    }

    const user = {
      _id: data.user._id,
      name: data.user.name,
      email: data.user.email,
      role: data.user.role,
    };

    if (data.user.createdAt) {
      user.createdAt = data.user.createdAt;
    }

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(user));
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/index.html';
  };

  const getAuthHeaders = () => {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const showMessage = (target, message, type) => {
    if (!target) {
      return;
    }

    target.textContent = message || '';
    target.className = message ? `alert alert-${type || 'error'}` : 'alert';
  };

  const updateNavigation = () => {
    const nav = document.getElementById('site-nav');
    if (!nav) {
      return;
    }

    nav.replaceChildren();
    const user = getUser();
    const links = [{ label: 'Home', href: '/index.html' }];

    if (getToken() && user) {
      links.push(
        { label: 'Report Item', href: '/report-item.html', highlight: true },
        { label: 'My Claims', href: '/my-claims.html' },
        { label: 'Profile', href: '/profile.html' },
      );

      if (user.role === 'admin') {
        links.push({ label: 'Admin', href: '/admin.html' });
      }

      links.forEach((link) => {
        nav.appendChild(createNavLink(link));
      });

      const logoutButton = document.createElement('button');
      logoutButton.type = 'button';
      logoutButton.className = 'nav-button';
      logoutButton.textContent = 'Log out';
      logoutButton.addEventListener('click', logout);
      nav.appendChild(logoutButton);
    } else {
      links.push(
        { label: 'Login', href: '/login.html' },
        { label: 'Register', href: '/register.html', highlight: true },
      );
      links.forEach((link) => {
        nav.appendChild(createNavLink(link));
      });
    }

    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) {
      menuToggle.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('is-open');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
      });
    }
  };

  const createNavLink = (link) => {
    const anchor = document.createElement('a');
    anchor.href = link.href;
    anchor.className = `nav-link${link.highlight ? ' nav-highlight' : ''}`;
    anchor.textContent = link.label;
    if (window.location.pathname === link.href) {
      anchor.classList.add('active');
      anchor.setAttribute('aria-current', 'page');
    }
    return anchor;
  };

  const requireLogin = () => {
    if (!getToken()) {
      window.location.replace('/login.html');
      return false;
    }
    return true;
  };

  const requireAdmin = () => {
    const user = getUser();
    if (!getToken() || !user || user.role !== 'admin') {
      window.location.replace('/index.html');
      return false;
    }
    return true;
  };

  const apiRequest = async (url, options) => {
    const response = await fetch(url, options || {});
    let data = {};

    try {
      data = await response.json();
    } catch (error) {
      data = {};
    }

    if (!response.ok) {
      throw new Error(data.message || 'The request could not be completed');
    }

    return data;
  };

  const createElement = (tagName, className, text) => {
    const element = document.createElement(tagName);
    if (className) {
      element.className = className;
    }
    if (text !== undefined && text !== null) {
      element.textContent = text;
    }
    return element;
  };

  const createBadge = (value) => {
    const badge = createElement('span', `badge badge-${String(value || '').toLowerCase()}`, value || 'unknown');
    return badge;
  };

  const createImageBox = (source, className) => {
    const box = createElement('div', className);
    const placeholder = createElement('span', 'image-placeholder', 'L&F');
    box.appendChild(placeholder);

    if (source) {
      const image = document.createElement('img');
      image.src = source;
      image.alt = 'Reported item';
      image.addEventListener('load', () => {
        placeholder.hidden = true;
      });
      image.addEventListener('error', () => {
        image.remove();
      });
      box.appendChild(image);
    }

    return box;
  };

  const formatDate = (value) => {
    if (!value) {
      return 'Not provided';
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Not provided' : date.toLocaleDateString();
  };

  const setBusy = (button, busy, busyText) => {
    if (!button) {
      return;
    }
    if (busy) {
      button.dataset.originalText = button.textContent;
      button.disabled = true;
      button.textContent = busyText || 'Please wait…';
    } else {
      button.disabled = false;
      if (button.dataset.originalText) {
        button.textContent = button.dataset.originalText;
        delete button.dataset.originalText;
      }
    }
  };

  document.addEventListener('DOMContentLoaded', updateNavigation);

  window.App = {
    getToken,
    getUser,
    saveLoginData,
    logout,
    getAuthHeaders,
    showMessage,
    requireLogin,
    requireAdmin,
    apiRequest,
    createElement,
    createBadge,
    createImageBox,
    formatDate,
    setBusy,
  };
})();
