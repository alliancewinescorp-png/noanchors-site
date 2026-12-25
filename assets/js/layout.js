/**
 * Shared Header (Desktop + Spinning Earth Mobile Drawer + EN/ES Switcher) & Footer
 * Includes subtle privacy-first per-page hit counter (zero cookies, zero third-party tracking).
 */
(function () {
  const page = document.body.dataset.page || 'home';
  const I18N = window.NO_ANCHORS_I18N;
  const t = (key, vars) => (I18N ? I18N.t(key, vars) : key);
  const getLang = () => (I18N ? I18N.getLang() : 'en');

  const HITS_API_URL =
    (window.NO_ANCHORS_DATA && window.NO_ANCHORS_DATA.site && window.NO_ANCHORS_DATA.site.hitsApiUrl) ||
    'https://noanchors-hits.alliancewinescorp.workers.dev';

  let cachedHits = null;

  function resolveHitPageKey() {
    const raw = (document.body && document.body.dataset.i18nPage) || '';
    if (raw && /^[a-z0-9-]{1,40}$/.test(raw)) return raw;
    const file = (window.location.pathname.split('/').pop() || 'index.html')
      .replace(/\.html?$/i, '')
      .toLowerCase();
    if (!file || file === 'index') return 'home';
    return file.replace(/[^a-z0-9-]/g, '-').slice(0, 40) || 'home';
  }

  function formatHitsHtml() {
    if (cachedHits === null) return '';
    const lang = getLang();
    const formatted = Number(cachedHits).toLocaleString(lang === 'es' ? 'es-ES' : 'en-US');
    return `<span class="footer-hits" id="site-page-hits" aria-live="polite">&middot; ${t('footer.hits', { count: formatted })}</span>`;
  }

  function updateHitsBadge() {
    const host = document.getElementById('site-page-hits-wrap');
    if (host) host.innerHTML = formatHitsHtml();
  }

  function recordPageHit() {
    if (window.location.protocol === 'file:') return;
    const hitKey = resolveHitPageKey();
    if (!hitKey || hitKey === 'private' || hitKey === 'setup') return;

    fetch(`${HITS_API_URL}/hit?page=${encodeURIComponent(hitKey)}`, {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit'
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.hits === 'number') {
          cachedHits = data.hits;
          updateHitsBadge();
        }
      })
      .catch(() => {
        // Silently stay hidden if offline or blocked
      });
  }

  function renderLayout() {
    const lang = getLang();

    const navItems = [
      { id: 'words', label: t('nav.words'), href: 'words.html' },
      { id: 'gallery', label: t('nav.gallery'), href: 'gallery.html' },
      { id: 'music', label: t('nav.music'), href: 'music.html' },
      { id: 'paintings', label: t('nav.paintings'), href: 'paintings.html' },
      { id: 'apps', label: t('nav.apps'), href: 'apps.html', className: 'nav-apps' },
      { id: 'about', label: t('nav.about'), href: page === 'home' ? '#about' : 'index.html#about' },
      { id: 'howl', label: t('nav.howl'), href: page === 'home' ? '#howl' : 'index.html#howl' }
    ];

    const desktopLinks = navItems
      .map((item) => {
        const classes = [item.className || '', page === item.id ? 'active' : ''].filter(Boolean).join(' ');
        return `<li><a href="${item.href}"${classes ? ` class="${classes}"` : ''}>${item.label}</a></li>`;
      })
      .join('');

    const mobileLinks = [
      `<a href="index.html" class="${page === 'home' ? 'active' : ''}">${t('nav.home')}</a>`,
      ...navItems.map((item) => {
        const classes = [item.className || '', page === item.id ? 'active' : ''].filter(Boolean).join(' ');
        return `<a href="${item.href}"${classes ? ` class="${classes}"` : ''}>${item.label}</a>`;
      }),
      `<a href="private.html" class="${page === 'private' ? 'active' : ''}">${t('nav.privateFull')}</a>`
    ].join('');

    const headerHost = document.getElementById('site-header');
    if (headerHost) {
      headerHost.innerHTML = `
        <header class="site-header">
          <div class="container nav-inner">
            <div style="display:flex;align-items:center;gap:0.65rem;">
              <button class="earth-toggle" id="earthMenuBtn" type="button" aria-label="${t('nav.menuToggle')}" aria-expanded="false">
                <span class="earth-globe" aria-hidden="true"></span>
              </button>
              <a href="index.html" class="brand-pill">No Anchors</a>
            </div>

            <nav aria-label="${t('nav.primaryAria')}">
              <ul class="nav-links">${desktopLinks}</ul>
            </nav>

            <div class="nav-right">
              <div class="lang-switcher" role="group" aria-label="${t('nav.langSwitchAria')}">
                <button type="button" class="lang-btn${lang === 'en' ? ' active' : ''}" data-set-lang="en" aria-pressed="${lang === 'en'}">EN</button>
                <button type="button" class="lang-btn${lang === 'es' ? ' active' : ''}" data-set-lang="es" aria-pressed="${lang === 'es'}">ES</button>
              </div>
              <a href="private.html" class="nav-private-btn${page === 'private' ? ' active' : ''}" title="${t('nav.privateTitle')}">
                <span aria-hidden="true">&#128274;</span> ${t('nav.private')}
              </a>
            </div>
          </div>
        </header>
        <div class="mobile-drawer" id="mobileDrawer" aria-label="${t('nav.mobileAria')}">
          ${mobileLinks}
        </div>
      `;

      const btn = document.getElementById('earthMenuBtn');
      const drawer = document.getElementById('mobileDrawer');
      if (btn && drawer) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const isOpen = drawer.classList.toggle('open');
          btn.setAttribute('aria-expanded', String(isOpen));
        });
        drawer.querySelectorAll('a').forEach((link) => {
          link.addEventListener('click', () => {
            drawer.classList.remove('open');
            btn.setAttribute('aria-expanded', 'false');
          });
        });
      }

      headerHost.querySelectorAll('[data-set-lang]').forEach((langBtn) => {
        langBtn.addEventListener('click', () => {
          if (I18N) I18N.setLang(langBtn.dataset.setLang);
        });
      });
    }

    const footerHost = document.getElementById('site-footer');
    if (footerHost) {
      const year = new Date().getFullYear();
      footerHost.innerHTML = `
        <footer class="site-footer">
          <div class="container footer-inner">
            <div class="footer-meta">
              <span>${t('footer.copy', { year })}</span>
              <span id="site-page-hits-wrap">${formatHitsHtml()}</span>
            </div>
            <div class="footer-links">
              <a href="words.html">${t('nav.words')}</a>
              <a href="gallery.html">${t('nav.gallery')}</a>
              <a href="music.html">${t('nav.music')}</a>
              <a href="paintings.html">${t('nav.paintings')}</a>
              <a href="apps.html">${t('nav.apps')}</a>
              <a href="private.html">${t('nav.private')}</a>
              <a href="privacy.html">${t('nav.privacy')}</a>
            </div>
          </div>
        </footer>
      `;
    }
  }

  document.addEventListener('click', (e) => {
    const btn = document.getElementById('earthMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    if (btn && drawer && drawer.classList.contains('open')) {
      if (!drawer.contains(e.target) && !btn.contains(e.target)) {
        drawer.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    }
  });

  renderLayout();
  recordPageHit();
  window.addEventListener('noanchors:langchange', renderLayout);
})();
