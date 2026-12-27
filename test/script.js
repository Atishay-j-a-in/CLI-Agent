document.addEventListener('DOMContentLoaded', () => {
  /* -------------------------------------------------------------
   * State
   * ------------------------------------------------------------- */
  const MASTER_PASSWORD = 'vault'; // demo master password (client-side only)
  const CATEGORIES = {
    all: 'All',
    work: 'Work',
    personal: 'Personal',
    social: 'Social',
    finance: 'Finance',
    other: 'Other',
  };
  const CATEGORY_COLORS = {
    work: '#3b82f6',      // blue
    personal: '#10b981',  // emerald
    social: '#f59e0b',    // amber
    finance: '#8b5cf6',   // violet
    other: '#6b7280',     // gray
  };

  let entries = [
    { id: 'e1', site: 'GitHub', username: 'jen.dev', password: 'K9#mP2@vLq!9', category: 'work', strength: 'strong', created: Date.now() - 86400000 * 12 },
    { id: 'e2', site: 'Spotify', username: 'jen.dev@email.com', password: 's3cr3t-tun3s', category: 'personal', strength: 'medium', created: Date.now() - 86400000 * 5 },
    { id: 'e3', site: 'Twitter', username: '@jen_dev', password: 'T!w2#xYz9@Q', category: 'social', strength: 'strong', created: Date.now() - 86400000 * 2 },
    { id: 'e4', site: 'Chase Bank', username: 'jennifer.d', password: 'B@nk-77-Vault', category: 'finance', strength: 'strong', created: Date.now() - 86400000 * 30 },
    { id: 'e5', site: 'Reddit', username: 'jen_dev', password: 'reddit-pw-2024', category: 'social', strength: 'weak', created: Date.now() - 86400000 * 40 },
  ];

  let activeFilter = 'all';
  let searchQuery = '';
  let copyTimeoutId = null;

  /* -------------------------------------------------------------
   * Elements
   * ------------------------------------------------------------- */
  const lockScreen = document.getElementById('lockScreen');
  const vault = document.getElementById('vault');
  const masterInput = document.getElementById('master-input');
  const unlockBtn = document.getElementById('unlock-btn');
  const lockError = document.getElementById('lock-error');

  const addBtn = document.getElementById('add-btn');
  const lockBtn = document.getElementById('lock-btn');

  const searchInput = document.getElementById('search');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const statTotal = document.getElementById('stat-total');
  const statWeak = document.getElementById('stat-weak');

  const emptyState = document.getElementById('emptyState');
  const passwordList = document.getElementById('passwordList');
  const emptyAddBtn = document.getElementById('emptyAddBtn');

  const modalBackdrop = document.getElementById('modalBackdrop');
  const modal = document.querySelector('.modal');
  const closeModal = document.getElementById('closeModal');
  const addForm = document.getElementById('addForm');
  const cancelAdd = document.getElementById('cancelAdd');
  const formSite = document.getElementById('form-site');
  const formUsername = document.getElementById('form-username');
  const formPassword = document.getElementById('form-password');
  const genBtn = document.getElementById('gen-btn');
  const toggleVisibility = document.getElementById('toggle-visibility');
  const strengthMeter = document.getElementById('strengthMeter');
  const strengthFill = document.querySelector('.strength-fill');
  const strengthText = document.getElementById('strengthText');
  const formCategory = document.getElementById('form-category');

  const toast = document.getElementById('toast');

  /* -------------------------------------------------------------
   * Helpers
   * ------------------------------------------------------------- */
  const toastMsg = (text, kind = 'info') => {
    toast.textContent = text;
    toast.className = `toast show ${kind}`;
    clearTimeout(copyTimeoutId);
    copyTimeoutId = setTimeout(() => {
      toast.classList.remove('show');
    }, 2600);
  };

  const generatePassword = (len = 16) => {
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lower = 'abcdefghijkmnopqrstuvwxyz';
    const digits = '23456789';
    const symbols = '!@#$%^&*_-+=';
    const all = upper + lower + digits + symbols;
    let pw = [upper[Math.floor(Math.random() * upper.length)],
              lower[Math.floor(Math.random() * lower.length)],
              digits[Math.floor(Math.random() * digits.length)],
              symbols[Math.floor(Math.random() * symbols.length)]];
    while (pw.length < len) pw.push(all[Math.floor(Math.random() * all.length)]);
    return pw.sort(() => Math.random() - 0.5).join('');
  };

  const assessStrength = (pw) => {
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    if (score <= 1) return 'weak';
    if (score <= 3) return 'medium';
    return 'strong';
  };

  const strengthLabel = (s) => ({ weak: 'Weak', medium: 'Medium', strong: 'Strong' }[s] || 'Weak');
  const strengthColor = (s) => ({ weak: '#ef4444', medium: '#f59e0b', strong: '#10b981' }[s] || '#ef4444');

  const idFromEl = (el) => el.closest('.entry').dataset.id;

  /* -------------------------------------------------------------
   * Rendering
   * ------------------------------------------------------------- */
  const render = () => {
    const now = Date.now();
    passwordList.innerHTML = '';

    const filtered = entries.filter((e) => {
      const matchFilter = activeFilter === 'all' || e.category === activeFilter;
      const matchSearch = e.site.toLowerCase().includes(searchQuery) ||
                          e.username.toLowerCase().includes(searchQuery);
      return matchFilter && matchSearch;
    }).sort((a, b) => b.created - a.created);

    // Stats
    const weakCount = entries.filter((e) => e.strength === 'weak').length;
    statTotal.textContent = entries.length;
    statWeak.textContent = weakCount;

    // Empty state
    if (filtered.length === 0) {
      emptyState.style.display = 'grid';
      return;
    }
    emptyState.style.display = 'none';

    filtered.forEach((entry, index) => {
      const el = document.createElement('div');
      el.className = 'entry';
      el.dataset.id = entry.id;
      el.style.animationDelay = `${index * 0.06}s`;

      const showPwd = entry.password.replace(/./g, '•');
      const color = CATEGORY_COLORS[entry.category] || CATEGORY_COLORS.other;

      el.innerHTML = `
        <div class="entry-left">
          <div class="entry-avatar" style="background:${color}">${entry.site.charAt(0).toUpperCase()}</div>
          <div class="entry-info">
            <div class="entry-site">${escapeHtml(entry.site)}</div>
            <div class="entry-username">${escapeHtml(entry.username)}</div>
          </div>
        </div>
        <div class="entry-meta">
          <span class="chip category-chip" style="--chip-color:${color}">${escapeHtml(CATEGORIES[entry.category] || entry.category)}</span>
          <span class="strength-chip strength-${entry.strength}">${strengthLabel(entry.strength)}</span>
        </div>
        <div class="entry-actions">
          <button class="icon-btn copy-btn" title="Copy password">📋</button>
          <button class="icon-btn reveal-btn" title="Show password">👁️</button>
          <button class="icon-btn delete-btn" title="Delete entry">🗑️</button>
        </div>
        <div class="entry-reveal" style="display:none;">
          <div class="reveal-field">
            <span class="reveal-label">Password</span>
            <input type="text" readonly value="${escapeHtml(entry.password)}">
            <button class="copy-reveal-btn">Copy</button>
          </div>
        </div>
      `;

      // Staggered entrance
      requestAnimationFrame(() => {
        el.classList.add('in');
      });

      // Copy password
      const copyBtn = el.querySelector('.copy-btn');
      copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(entry.password).then(() => {
          copyBtn.textContent = '✅';
          copyBtn.classList.add('copied');
          toastMsg('Password copied to clipboard', 'success');
          setTimeout(() => {
            copyBtn.textContent = '📋';
            copyBtn.classList.remove('copied');
          }, 1400);
        });
      });

      // Reveal / hide
      const revealBtn = el.querySelector('.reveal-btn');
      const revealPanel = el.querySelector('.entry-reveal');
      const revealInput = revealPanel.querySelector('input');
      let shown = false;
      revealBtn.addEventListener('click', () => {
        shown = !shown;
        if (shown) {
          revealBtn.textContent = '🙈';
          revealBtn.classList.add('active');
          revealPanel.style.display = 'block';
          revealPanel.classList.add('open');
          el.classList.add('revealed');
        } else {
          revealBtn.textContent = '👁️';
          revealBtn.classList.remove('active');
          revealPanel.classList.remove('open');
          el.classList.remove('revealed');
          setTimeout(() => { revealPanel.style.display = 'none'; }, 220);
        }
      });

      // Copy from reveal panel
      revealPanel.querySelector('.copy-reveal-btn').addEventListener('click', () => {
        revealInput.select();
        document.execCommand('copy');
        toastMsg('Password copied', 'success');
      });

      // Delete
      const deleteBtn = el.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', () => {
        deleteEntry(entry.id, el);
      });

      passwordList.appendChild(el);
    });
  };

  const escapeHtml = (str) => {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  };

  /* -------------------------------------------------------------
   * Entry lifecycle
   * ------------------------------------------------------------- */
  const addEntry = (entry) => {
    entries.unshift(entry);
    render();
    toastMsg('Entry saved to vault', 'success');
  };

  const updateEntry = (id, updates) => {
    entries = entries.map((e) => (e.id === id ? { ...e, ...updates } : e));
    render();
    toastMsg('Entry updated', 'success');
  };

  const deleteEntry = (id, el) => {
    if (!confirm('Delete this password entry?')) return;
    el.classList.add('deleting');
    el.addEventListener('animationend', () => {
      entries = entries.filter((e) => e.id !== id);
      render();
      toastMsg('Entry deleted', 'info');
    }, { once: true });
  };

  /* -------------------------------------------------------------
   * Lock / Unlock
   * ------------------------------------------------------------- */
  const unlock = () => {
    if (masterInput.value === MASTER_PASSWORD) {
      lockScreen.classList.remove('active');
      vault.style.display = 'flex';
      vault.classList.add('in');
      masterInput.value = '';
      lockError.textContent = '';
      render();
    } else {
      lockError.textContent = 'Incorrect master password';
      masterInput.value = '';
      masterInput.classList.add('shake');
      masterInput.addEventListener('animationend', () => masterInput.classList.remove('shake'), { once: true });
    }
  };

  const lock = () => {
    vault.classList.remove('in');
    setTimeout(() => {
      vault.style.display = 'none';
      lockScreen.classList.add('active');
    }, 300);
  };

  unlockBtn.addEventListener('click', unlock);
  masterInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') unlock(); });
  lockBtn.addEventListener('click', lock);

  /* -------------------------------------------------------------
   * Search & filters
   * ------------------------------------------------------------- */
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase();
    render();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      render();
    });
  });

  /* -------------------------------------------------------------
   * Add entry modal
   * ------------------------------------------------------------- */
  const openModal = () => {
    modalBackdrop.style.display = 'block';
    requestAnimationFrame(() => {
      modalBackdrop.classList.add('show');
      modal.classList.add('open');
    });
    formSite.focus();
  };

  const closeModalFn = () => {
    modalBackdrop.classList.remove('show');
    modal.classList.remove('open');
    setTimeout(() => {
      modalBackdrop.style.display = 'none';
      addForm.reset();
      strengthMeter.style.display = 'none';
      strengthFill.style.width = '0%';
      strengthText.textContent = strengthLabel('weak');
    }, 220);
  };

  addBtn.addEventListener('click', openModal);
  emptyAddBtn.addEventListener('click', openModal);
  closeModal.addEventListener('click', closeModalFn);
  cancelAdd.addEventListener('click', closeModalFn);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModalFn();
  });

  // Strength meter live feedback
  formPassword.addEventListener('input', () => {
    const pw = formPassword.value;
    if (!pw) {
      strengthMeter.style.display = 'none';
      strengthFill.style.width = '0%';
      strengthText.textContent = strengthLabel('weak');
      return;
    }
    strengthMeter.style.display = 'block';
    const s = assessStrength(pw);
    const pct = { weak: 33, medium: 66, strong: 100 }[s];
    strengthFill.style.width = `${pct}%`;
    strengthFill.style.background = strengthColor(s);
    strengthText.textContent = strengthLabel(s);
    strengthText.style.color = strengthColor(s);
  });

  // Generate
  genBtn.addEventListener('click', () => {
    const pw = generatePassword();
    formPassword.value = pw;
    formPassword.dispatchEvent(new Event('input')); // trigger strength meter
    formPassword.classList.add('generated');
    setTimeout(() => formPassword.classList.remove('generated'), 300);
    toastMsg('Password generated', 'success');
  });

  // Toggle visibility
  toggleVisibility.addEventListener('click', () => {
    const isPassword = formPassword.type === 'password';
    formPassword.type = isPassword ? 'text' : 'password';
    toggleVisibility.textContent = isPassword ? '🙈' : '👁️';
  });

  // Submit form
  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const site = formSite.value.trim();
    const username = formUsername.value.trim();
    const password = formPassword.value;
    const category = formCategory.value;
    if (!site || !username || !password) return;

    const entry = {
      id: 'e' + Date.now(),
      site,
      username,
      password,
      category,
      strength: assessStrength(password),
      created: Date.now(),
    };
    addEntry(entry);
    closeModalFn();
  });

  /* -------------------------------------------------------------
   * Init
   * ------------------------------------------------------------- */
  masterInput.focus();
});