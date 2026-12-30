/**
 * Interactive behaviors for Home (Howl form), Words (Prose reader),
 * Gallery (Filter + Lightbox), Apps (Filter + Changelogs), Music, Paintings, and Private (Local notes preview).
 * Fully bilingual (English / Español) via window.NO_ANCHORS_I18N.
 */
(function () {
  const DATA = window.NO_ANCHORS_DATA || { site: {}, prose: [], gallery: [], apps: [] };
  const I18N = window.NO_ANCHORS_I18N;
  const t = (key, vars) => (I18N ? I18N.t(key, vars) : key);
  const plural = (count, sKey, pKey) => (I18N ? I18N.plural(count, sKey, pKey) : '');

  /* ===========================
     0. ACTIVE SECTION DOTS & IPAD/TOUCH GPU PARALLAX
     =========================== */
  const parallaxSections = Array.from(document.querySelectorAll('.parallax-section'));
  const dots = Array.from(document.querySelectorAll('.p-dot'));

  if (parallaxSections.length) {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOrIOS =
      (window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches) ||
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    const touchLayers = [];
    if (isTouchOrIOS) {
      document.documentElement.classList.add('touch-parallax');
      parallaxSections.forEach((sec) => {
        const bgClass = Array.from(sec.classList).find((c) => c.startsWith('bg-'));
        if (!bgClass) return;
        const layer = document.createElement('div');
        layer.className = `touch-parallax-bg ${bgClass}`;
        layer.setAttribute('aria-hidden', 'true');
        sec.insertBefore(layer, sec.firstChild);
        touchLayers.push({ sec, layer });
      });
    }

    let ticking = false;

    const updateOnScroll = () => {
      const vh = window.innerHeight || 1;
      const viewCenter = vh / 2;
      let closestId = parallaxSections[0].id;
      let closestDist = Infinity;

      parallaxSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        const dist = Math.abs(rect.top + rect.height / 2 - viewCenter);
        if (dist < closestDist) {
          closestDist = dist;
          closestId = sec.id;
        }
      });

      if (dots.length) {
        dots.forEach((d) => d.classList.toggle('active', d.dataset.section === closestId));
      }

      if (touchLayers.length && !prefersReduced) {
        touchLayers.forEach(({ sec, layer }) => {
          const rect = sec.getBoundingClientRect();
          if (rect.bottom < -120 || rect.top > vh + 120) return;
          const progress = (rect.top + rect.height / 2 - viewCenter) / (vh + rect.height);
          const maxShift = rect.height * 0.125;
          const shift = Math.max(-maxShift, Math.min(maxShift, -progress * maxShift * 1.9));
          layer.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
        });
      }

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateOnScroll();
  }

  /* ===========================
     1. HOWL CONTACT FORM (WITH ZERO-COOKIE SPAM SHIELD)
     =========================== */
  const howlForm = document.getElementById('howl-form');
  if (howlForm) {
    const status = document.getElementById('howl-status');
    const formLoadedAt = Date.now();
    const spamPattern =
      /\b(seo\s+services?|buy\s+backlinks?|guest\s+post|crypto\s+invest|forex\s+trading|online\s+casino|viagra|cialis|whatsapp\s+me|telegram\s*@|rank\s+your\s+website|first\s+page\s+of\s+google)\b/i;

    howlForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = howlForm.elements.name.value.trim();
      const email = howlForm.elements.email.value.trim();
      const topic = howlForm.elements.topic.value;
      const message = howlForm.elements.message.value.trim();
      const trapWebsite = howlForm.elements.website ? howlForm.elements.website.value.trim() : '';
      const trapBotcheck = howlForm.elements.botcheck ? howlForm.elements.botcheck.checked : false;

      const showStatus = (msg, type) => {
        status.textContent = msg;
        status.className = `form-status show ${type}`;
      };

      // Layer 1: Invisible honeypot traps
      if (trapWebsite || trapBotcheck) {
        showStatus(t('howl.sent'), 'success');
        howlForm.reset();
        return;
      }

      // Layer 2: Speed-trap timer
      if (Date.now() - formLoadedAt < 3000) {
        showStatus(t('howl.slowDown'), 'error');
        return;
      }

      if (!name || !email || !message) {
        showStatus(t('howl.required'), 'error');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showStatus(t('howl.invalidEmail'), 'error');
        return;
      }
      if (message.length < 6 || message.length > 4000) {
        showStatus(t('howl.msgLength'), 'error');
        return;
      }

      // Layer 3: Multi-link & spam-solicitation guard
      const urlMatches = message.match(/https?:\/\/|www\./gi) || [];
      if (urlMatches.length >= 2 || spamPattern.test(`${name} ${message}`)) {
        showStatus(t('howl.sent'), 'success');
        howlForm.reset();
        return;
      }

      const endpoint = (DATA.site && DATA.site.contactFormEndpoint) || '';
      const web3Key = (DATA.site && DATA.site.web3formsKey) || '';
      if (!endpoint) {
        showStatus(t('howl.previewMode', { name, topic }), 'success');
        howlForm.reset();
        return;
      }

      const submitBtn = howlForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = t('howl.sending');
      }

      const payload = web3Key
        ? {
            access_key: web3Key,
            subject: `No Anchors Howl — ${topic}`,
            from_name: 'No Anchors Website',
            name,
            email,
            topic,
            message,
            botcheck: ''
          }
        : { name, email, topic, message };

      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json.success !== false) {
          showStatus(t('howl.sent'), 'success');
          howlForm.reset();
        } else {
          showStatus(json.message || t('howl.errorGeneric'), 'error');
        }
      } catch {
        showStatus(t('howl.networkError'), 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = t('howl.sendBtn');
        }
      }
    });
  }

  /* ===========================
     2. WORDS (PROSE) PAGE
     =========================== */
  const proseGrid = document.getElementById('prose-grid');
  if (proseGrid) {
    const filterHost = document.getElementById('prose-filters');
    const searchInput = document.getElementById('prose-search');
    const modal = document.getElementById('reader-modal');
    const modalClose = document.getElementById('reader-close');
    const readerTitle = document.getElementById('reader-title');
    const readerMeta = document.getElementById('reader-meta');
    const readerBody = document.getElementById('reader-body');

    let activeCat = 'All';
    let query = '';
    let openArticleId = null;

    const rawCategories = ['All', ...new Set(DATA.prose.map((p) => p.category))];

    const renderProseFilters = () => {
      filterHost.innerHTML = rawCategories
        .map((c) => {
          const label = I18N ? I18N.translateProseCategory(c) : c;
          return `<button type="button" class="pill-btn${c === activeCat ? ' active' : ''}" data-cat="${c}">${label}</button>`;
        })
        .join('');
    };

    const openArticle = (rawArticle) => {
      const article = I18N ? I18N.translateProse(rawArticle) : rawArticle;
      openArticleId = rawArticle.id;
      readerTitle.textContent = article.title;
      readerMeta.textContent = `${article.category}  •  ${article.date}  •  ${article.readTime}`;
      readerBody.innerHTML = article.body.map((p) => `<p>${p}</p>`).join('');
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    };

    const closeArticle = () => {
      openArticleId = null;
      modal.classList.remove('open');
      document.body.style.overflow = '';
    };

    const renderProse = () => {
      const items = DATA.prose
        .filter((p) => activeCat === 'All' || p.category === activeCat)
        .map((raw) => ({ raw, tr: I18N ? I18N.translateProse(raw) : raw }))
        .filter(({ raw, tr }) => {
          const q = query.toLowerCase();
          if (!q) return true;
          return (
            tr.title.toLowerCase().includes(q) ||
            tr.excerpt.toLowerCase().includes(q) ||
            tr.body.join(' ').toLowerCase().includes(q) ||
            raw.title.toLowerCase().includes(q)
          );
        });

      if (!items.length) {
        proseGrid.innerHTML = `<p style="color:var(--text-muted)">${t('prose.empty')}</p>`;
        return;
      }

      proseGrid.innerHTML = items
        .map(
          ({ tr }) => `
          <article class="prose-card" tabindex="0" data-id="${tr.id}">
            <div class="prose-meta">
              <span class="prose-tag">${tr.category}</span>
              <span>${tr.date} &bull; ${tr.readTime}</span>
            </div>
            <h2>${tr.title}</h2>
            <p>${tr.excerpt}</p>
            <div class="prose-read-more">${t('prose.readMore')}</div>
          </article>`
        )
        .join('');

      proseGrid.querySelectorAll('.prose-card').forEach((card) => {
        const open = () => {
          const found = DATA.prose.find((x) => x.id === card.dataset.id);
          if (found) openArticle(found);
        };
        card.addEventListener('click', open);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
          }
        });
      });
    };

    filterHost.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cat]');
      if (!btn) return;
      activeCat = btn.dataset.cat;
      filterHost.querySelectorAll('.pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderProse();
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        query = searchInput.value.trim();
        renderProse();
      });
    }

    modalClose.addEventListener('click', closeArticle);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeArticle();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeArticle();
    });

    renderProseFilters();
    renderProse();

    window.addEventListener('noanchors:langchange', () => {
      renderProseFilters();
      renderProse();
      if (openArticleId && modal.classList.contains('open')) {
        const found = DATA.prose.find((x) => x.id === openArticleId);
        if (found) openArticle(found);
      }
    });
  }

  /* ===========================
     3. GALLERY & LIGHTBOX (WITH TRAVEL BY COUNTRY)
     =========================== */
  const galleryGrid = document.getElementById('gallery-grid');
  if (galleryGrid) {
    const filterHost = document.getElementById('gallery-filters');
    const countryHost = document.getElementById('travel-country-filters');
    const themeHost = document.getElementById('travel-theme-filters');
    const tripHost = document.getElementById('travel-trip-filters');
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lb-img');
    const lbTitle = document.getElementById('lb-title');
    const lbCaption = document.getElementById('lb-caption');
    const lbClose = document.getElementById('lb-close');
    const lbPrev = document.getElementById('lb-prev');
    const lbNext = document.getElementById('lb-next');

    const catKeys = ['all', 'travel', 'windsurf', 'food', 'wine', 'beer', 'videos'];
    const countryOrder = ['spain', 'usa', 'dominican-republic'];
    const countryKeys = ['all', 'spain', 'usa', 'dominican-republic'];
    const themeOrder = ['towns', 'nature', 'food'];

    const getCatLabel = (key) => t(`gal.cat.${key}`);
    const getCountryLabel = (key) => t(`gal.country.${key}`);
    const getThemeLabel = (key) => t(`gal.theme.${key}`);
    const trItem = (item) => (I18N ? I18N.translateGalleryItem(item) : item);
    const trTripDate = (lbl) => (I18N ? I18N.translateTripDate(lbl) : lbl || 'Archive');

    const countryCovers = {
      spain: 'assets/img/travel/spain/spain-02.jpg',
      usa: 'assets/img/travel/usa/usa-07.jpg',
      'dominican-republic': 'assets/img/travel/dominican-republic/dr-01.jpg'
    };

    const catCovers = {
      windsurf: 'assets/img/windsurf/bogue-sound.jpg',
      food: 'assets/img/food/paella-pan.jpg',
      wine: 'https://i.ytimg.com/vi/oNG3QnK_dUk/hqdefault.jpg',
      beer: 'https://i.ytimg.com/vi/ubU0A3zxbqk/hqdefault.jpg',
      videos: 'assets/img/windsurf/obx-carving.jpg'
    };

    const initialHash = (window.location.hash || '').replace('#', '').toLowerCase();
    if (initialHash === 'music') {
      window.location.replace('music.html');
      return;
    }
    if (initialHash === 'painting') {
      window.location.replace('paintings.html');
      return;
    }

    let activeCat = 'all';
    let activeCountry = 'all';
    let activeTheme = 'all';
    let activeTrip = 'all';

    if (initialHash.startsWith('travel-')) {
      const maybeCountry = initialHash.slice('travel-'.length);
      activeCat = 'travel';
      if (countryKeys.includes(maybeCountry)) activeCountry = maybeCountry;
    } else if (catKeys.includes(initialHash)) {
      activeCat = initialHash;
    }

    let currentImages = [];
    let currentIdx = 0;

    const renderFilterPills = () => {
      filterHost.innerHTML = catKeys
        .map(
          (key) =>
            `<button type="button" class="pill-btn${key === activeCat ? ' active' : ''}" data-cat="${key}">${getCatLabel(key)}</button>`
        )
        .join('');

      if (countryHost) {
        countryHost.innerHTML = countryKeys
          .map(
            (key) =>
              `<button type="button" class="pill-btn sub-pill${key === activeCountry ? ' active' : ''}" data-country="${key}">${getCountryLabel(key)}</button>`
          )
          .join('');
      }
    };
    renderFilterPills();

    const getThemesForCountry = (countryKey) => {
      const present = new Set();
      DATA.gallery.forEach((item) => {
        if (item.category === 'travel' && item.country === countryKey && item.theme) {
          present.add(item.theme);
        }
      });
      return themeOrder.filter((th) => present.has(th));
    };

    const compareTripKeysDesc = (a, b) => {
      if (a === b) return 0;
      if (a === 'archive') return 1;
      if (b === 'archive') return -1;
      return b.localeCompare(a);
    };

    const getTripsForCountry = (countryKey, themeKey = 'all') => {
      const seen = new Map();
      DATA.gallery.forEach((item) => {
        if (item.category !== 'travel') return;
        if (countryKey !== 'all' && item.country !== countryKey) return;
        if (themeKey !== 'all' && item.theme !== themeKey) return;
        const key = item.tripDate || 'archive';
        if (!seen.has(key)) {
          seen.set(key, {
            key,
            dateLabel: trTripDate(item.tripDateLabel)
          });
        }
      });
      return Array.from(seen.values()).sort((a, b) => compareTripKeysDesc(a.key, b.key));
    };

    const syncSubBars = () => {
      filterHost.querySelectorAll('button[data-cat]').forEach((b) =>
        b.classList.toggle('active', b.dataset.cat === activeCat)
      );
      if (countryHost) {
        countryHost.style.display = activeCat === 'travel' ? 'flex' : 'none';
        countryHost.querySelectorAll('.pill-btn').forEach((b) =>
          b.classList.toggle('active', b.dataset.country === activeCountry)
        );
      }
      if (themeHost) {
        if (activeCat === 'travel' && activeCountry !== 'all') {
          const themes = getThemesForCountry(activeCountry);
          if (themes.length > 1) {
            themeHost.style.display = 'flex';
            themeHost.innerHTML = [
              `<button type="button" class="pill-btn sub-pill${activeTheme === 'all' ? ' active' : ''}" data-theme="all">${getThemeLabel('all')}</button>`,
              ...themes.map(
                (th) =>
                  `<button type="button" class="pill-btn sub-pill${activeTheme === th ? ' active' : ''}" data-theme="${th}">${getThemeLabel(th)}</button>`
              )
            ].join('');
          } else {
            themeHost.style.display = 'none';
            activeTheme = 'all';
          }
        } else {
          themeHost.style.display = 'none';
          activeTheme = 'all';
        }
      }
      if (tripHost) {
        if (activeCat === 'travel' && activeCountry !== 'all') {
          const trips = getTripsForCountry(activeCountry, activeTheme);
          if (trips.length > 1) {
            tripHost.style.display = 'flex';
            tripHost.innerHTML = [
              `<button type="button" class="pill-btn sub-pill${activeTrip === 'all' ? ' active' : ''}" data-trip="all">${t('gal.allTrips')}</button>`,
              ...trips.map(
                (tr) =>
                  `<button type="button" class="pill-btn sub-pill${activeTrip === tr.key ? ' active' : ''}" data-trip="${tr.key}">${tr.dateLabel}</button>`
              )
            ].join('');
          } else {
            tripHost.style.display = 'none';
            activeTrip = 'all';
          }
        } else {
          tripHost.style.display = 'none';
          activeTrip = 'all';
        }
      }
    };

    const showLightboxAt = (idx) => {
      if (!currentImages.length) return;
      currentIdx = (idx + currentImages.length) % currentImages.length;
      const item = trItem(currentImages[currentIdx]);
      lbImg.src = item.src;
      lbImg.alt = item.title;
      lbTitle.textContent = item.title;
      lbCaption.textContent = item.caption;
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    };

    const renderCard = (rawItem) => {
      const item = trItem(rawItem);
      const badge =
        item.category === 'travel' && item.tripDateLabel
          ? item.tripDateLabel
          : item.category === 'travel' && item.country && countryKeys.includes(item.country)
            ? getCountryLabel(item.country)
            : getCatLabel(item.category);

      if (item.type === 'video') {
        if (item.youtubeUrl) {
          const ytMatch = item.youtubeUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([A-Za-z0-9_-]{11})/);
          const ytId = ytMatch ? ytMatch[1] : '';
          const thumb = item.poster || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '');
          return `
            <a href="${item.youtubeUrl}" target="_blank" rel="noopener noreferrer" class="media-card" style="text-decoration:none;color:inherit;">
              <div class="media-thumb" style="aspect-ratio:16/9;background:#000;">
                ${thumb ? `<img src="${thumb}" alt="${item.title}" loading="lazy" />` : ''}
                <span class="media-badge">YouTube &nearr;</span>
                <div class="play-ring" aria-hidden="true" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);">&#9654;</div>
              </div>
              <div class="media-caption">
                <h3>${item.title}</h3>
                <p>${item.caption}</p>
              </div>
            </a>`;
        }
        if (item.videoUrl) {
          return `
            <div class="media-card" style="cursor:default;">
              <div class="media-thumb" style="aspect-ratio:16/9;background:#000;">
                <video controls playsinline preload="metadata"${item.poster ? ` poster="${item.poster}"` : ''} style="width:100%;height:100%;object-fit:cover;display:block;background:#000;">
                  <source src="${item.videoUrl}" type="video/mp4" />
                  ${t('gal.videoUnsupported')}
                </video>
                <span class="media-badge">${t('gal.video')}</span>
              </div>
              <div class="media-caption">
                <h3>${item.title}</h3>
                <p>${item.caption}</p>
              </div>
            </div>`;
        }
        return `
          <div class="media-card" style="cursor:default;">
            <div class="video-placeholder">
              <div class="play-ring" aria-hidden="true">&#9654;</div>
              <strong style="color:#fff;font-family:var(--font-display);">${t('gal.videoSoon')}</strong>
              <span style="font-size:0.82rem;">${t('gal.videoSoonSub')}</span>
            </div>
            <div class="media-caption">
              <h3>${item.title}</h3>
              <p>${item.caption}</p>
            </div>
          </div>`;
      }
      if (item.type === 'placeholder') {
        return `
          <div class="media-card" style="cursor:default;">
            <div class="media-thumb" style="padding:0.85rem;display:flex;">
              <div class="canvas-placeholder">
                <strong style="font-size:1rem;">${badge}</strong>
                <span style="font-size:0.82rem;">${t('gal.readyPhotos')}</span>
              </div>
            </div>
            <div class="media-caption">
              <h3>${item.title}</h3>
              <p>${item.caption}</p>
            </div>
          </div>`;
      }
      return `
        <figure class="media-card" style="margin:0;" tabindex="0" data-id="${item.id}">
          <div class="media-thumb">
            <img src="${item.src}" alt="${item.title}" loading="lazy" />
            <span class="media-badge">${badge}</span>
          </div>
          <figcaption class="media-caption">
            <h3>${item.title}</h3>
            <p>${item.caption}</p>
          </figcaption>
        </figure>`;
    };

    const renderCountryCoverCard = (cKey) => {
      const cItems = DATA.gallery.filter((i) => i.category === 'travel' && i.country === cKey);
      if (!cItems.length) return '';
      const trips = getTripsForCountry(cKey);
      const cover = countryCovers[cKey] || cItems[0].src;
      const vidCount = cItems.filter((i) => i.type === 'video').length;
      const imgCount = cItems.length - vidCount;
      const mediaText =
        vidCount > 0 && imgCount > 0
          ? `${imgCount} ${plural(imgCount, 'gal.photo1', 'gal.photoN')} &bull; ${vidCount} ${plural(vidCount, 'gal.video1', 'gal.videoN')}`
          : vidCount > 0
            ? `${vidCount} ${plural(vidCount, 'gal.video1', 'gal.videoN')}`
            : `${cItems.length} ${plural(cItems.length, 'gal.photo1', 'gal.photoN')}`;
      const countText = `${mediaText} &bull; ${trips.length} ${plural(trips.length, 'gal.trip1', 'gal.tripN')}`;
      const cName = getCountryLabel(cKey);
      return `
        <button type="button" class="album-card" data-open-country="${cKey}">
          <img src="${cover}" alt="${t('gal.travelCoverAlt', { name: cName })}" loading="lazy" />
          <span class="album-kicker">${t('gal.travelAlbum')}</span>
          <h3>${cName}</h3>
          <div class="album-meta">
            <span>${countText}</span>
            <span class="album-open-cue">${t('gal.open')}</span>
          </div>
        </button>`;
    };

    const getCategoryItems = (catKey) => {
      if (catKey === 'food') {
        return DATA.gallery.filter((i) => i.theme === 'food' || i.category === 'food');
      }
      if (catKey === 'windsurf') {
        return DATA.gallery.filter((i) => i.category === 'windsurf' || i.subCategory === 'windsurf');
      }
      if (catKey === 'videos') {
        return DATA.gallery.filter((i) => i.type === 'video');
      }
      return DATA.gallery.filter((i) => i.category === catKey);
    };

    const renderCategoryCoverCard = (catKey) => {
      const cItems = getCategoryItems(catKey);
      if (!cItems.length) return '';
      const cover = catCovers[catKey] || cItems[0].poster || cItems[0].src;
      const vidCount = cItems.filter((i) => i.type === 'video').length;
      const imgCount = cItems.length - vidCount;
      const countText =
        catKey === 'videos' || catKey === 'wine' || catKey === 'beer'
          ? `${cItems.length} ${plural(cItems.length, 'gal.clip1', 'gal.clipN')}`
          : vidCount > 0
            ? `${imgCount} ${plural(imgCount, 'gal.photo1', 'gal.photoN')} &bull; ${vidCount} ${plural(vidCount, 'gal.video1', 'gal.videoN')}`
            : `${cItems.length} ${plural(cItems.length, 'gal.photo1', 'gal.photoN')}`;
      const catName = getCatLabel(catKey);
      return `
        <button type="button" class="album-card" data-open-cat="${catKey}">
          <img src="${cover}" alt="${t('gal.albumCoverAlt', { name: catName })}" loading="lazy" />
          <span class="album-kicker">${t('gal.collection')}</span>
          <h3>${catName}</h3>
          <div class="album-meta">
            <span>${countText}</span>
            <span class="album-open-cue">${t('gal.open')}</span>
          </div>
        </button>`;
    };

    const renderCountryDetail = (cKey) => {
      const cItems = DATA.gallery.filter((item) => {
        if (item.category !== 'travel' || item.country !== cKey) return false;
        if (activeTheme !== 'all' && item.theme !== activeTheme) return false;
        if (activeTrip !== 'all' && (item.tripDate || 'archive') !== activeTrip) return false;
        return true;
      });

      const activeThemesList = themeOrder.filter((th) => cItems.some((i) => i.theme === th));
      const themesHtml = activeThemesList
        .map((tKey) => {
          const tItems = cItems.filter((i) => i.theme === tKey);
          const tripMap = new Map();
          tItems.forEach((item) => {
            const dKey = item.tripDate || 'archive';
            if (!tripMap.has(dKey)) {
              tripMap.set(dKey, {
                dateLabel: trTripDate(item.tripDateLabel),
                items: []
              });
            }
            tripMap.get(dKey).items.push(item);
          });

          const tripsHtml = Array.from(tripMap.entries())
            .sort(([keyA], [keyB]) => compareTripKeysDesc(keyA, keyB))
            .map(([, grp]) => {
              grp.items.forEach((it) => {
                if (it.type === 'image') currentImages.push(it);
              });
              const countText = `${grp.items.length} ${plural(grp.items.length, 'gal.item1', 'gal.itemN')}`;
              return `
                <div class="gallery-trip-group">
                  <div class="gallery-trip-header">
                    <span class="gallery-trip-pill">${grp.dateLabel}</span>
                    <h3>${getThemeLabel(tKey)}</h3>
                    <span class="gallery-trip-count">${countText}</span>
                  </div>
                  <div class="media-grid">
                    ${grp.items.map(renderCard).join('')}
                  </div>
                </div>`;
            })
            .join('');

          return tripsHtml;
        })
        .join('');

      const uniqueTrips = new Set(cItems.map((i) => i.tripDate || 'archive')).size;
      return `
        <div class="album-back-bar">
          <button type="button" class="btn btn-ghost" data-back-albums="travel">${t('gal.backCountries')}</button>
        </div>
        <section class="gallery-country-group">
          <div class="gallery-country-header">
            <h2>${getCountryLabel(cKey)}</h2>
            <span>${cItems.length} ${plural(cItems.length, 'gal.item1', 'gal.itemN')} &bull; ${activeThemesList.length} ${plural(activeThemesList.length, 'gal.category1', 'gal.categoryN')} &bull; ${uniqueTrips} ${plural(uniqueTrips, 'gal.trip1', 'gal.tripN')}</span>
          </div>
          ${themesHtml}
        </section>`;
    };

    const renderGallery = () => {
      syncSubBars();
      currentImages = [];

      if (activeCat === 'all') {
        const countryCards = countryOrder.map(renderCountryCoverCard).join('');
        const otherCards = ['windsurf', 'food', 'wine', 'beer', 'videos'].map(renderCategoryCoverCard).join('');
        galleryGrid.className = 'album-grid';
        galleryGrid.innerHTML = countryCards + otherCards;
      } else if (activeCat === 'travel' && activeCountry === 'all') {
        galleryGrid.className = 'album-grid';
        galleryGrid.innerHTML = countryOrder.map(renderCountryCoverCard).join('');
      } else if (activeCat === 'travel' && activeCountry !== 'all') {
        galleryGrid.className = 'gallery-sections';
        galleryGrid.innerHTML = renderCountryDetail(activeCountry);
      } else {
        const items = getCategoryItems(activeCat);
        currentImages = items.filter((item) => item.type === 'image');
        const vidCount = items.filter((i) => i.type === 'video').length;
        const imgCount = items.length - vidCount;
        const countSummary =
          activeCat === 'videos' || activeCat === 'wine' || activeCat === 'beer'
            ? `${items.length} ${plural(items.length, 'gal.clip1', 'gal.clipN')}`
            : vidCount > 0
              ? `${imgCount} ${plural(imgCount, 'gal.photo1', 'gal.photoN')} &bull; ${vidCount} ${plural(vidCount, 'gal.video1', 'gal.videoN')}`
              : `${items.length} ${plural(items.length, 'gal.photo1', 'gal.photoN')}`;
        galleryGrid.className = 'gallery-sections';
        galleryGrid.innerHTML = `
          <div class="album-back-bar">
            <button type="button" class="btn btn-ghost" data-back-albums="all">${t('gal.backAll')}</button>
          </div>
          <section class="gallery-country-group">
            <div class="gallery-country-header">
              <h2>${getCatLabel(activeCat)}</h2>
              <span>${countSummary}</span>
            </div>
            <div class="media-grid">
              ${items.map(renderCard).join('')}
            </div>
          </section>`;
      }

      galleryGrid.querySelectorAll('button[data-open-country]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = 'travel';
          activeCountry = btn.dataset.openCountry;
          activeTheme = 'all';
          activeTrip = 'all';
          renderGallery();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });

      galleryGrid.querySelectorAll('button[data-open-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.openCat;
          activeCountry = 'all';
          activeTheme = 'all';
          activeTrip = 'all';
          renderGallery();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });

      galleryGrid.querySelectorAll('button[data-back-albums]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.dataset.backAlbums === 'travel') {
            activeCat = 'travel';
            activeCountry = 'all';
            activeTheme = 'all';
            activeTrip = 'all';
          } else {
            activeCat = 'all';
            activeCountry = 'all';
            activeTheme = 'all';
            activeTrip = 'all';
          }
          renderGallery();
        });
      });

      galleryGrid.querySelectorAll('figure.media-card').forEach((card) => {
        const open = () => {
          const idx = currentImages.findIndex((x) => x.id === card.dataset.id);
          if (idx >= 0) showLightboxAt(idx);
        };
        card.addEventListener('click', open);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
          }
        });
      });
    };

    filterHost.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cat]');
      if (!btn) return;
      activeCat = btn.dataset.cat;
      if (activeCat !== 'travel') {
        activeCountry = 'all';
        activeTheme = 'all';
        activeTrip = 'all';
      }
      filterHost.querySelectorAll('.pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderGallery();
    });

    if (countryHost) {
      countryHost.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-country]');
        if (!btn) return;
        activeCountry = btn.dataset.country;
        activeTheme = 'all';
        activeTrip = 'all';
        renderGallery();
      });
    }

    if (themeHost) {
      themeHost.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-theme]');
        if (!btn) return;
        activeTheme = btn.dataset.theme;
        activeTrip = 'all';
        renderGallery();
      });
    }

    if (tripHost) {
      tripHost.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-trip]');
        if (!btn) return;
        activeTrip = btn.dataset.trip;
        renderGallery();
      });
    }

    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => showLightboxAt(currentIdx - 1));
    lbNext.addEventListener('click', () => showLightboxAt(currentIdx + 1));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showLightboxAt(currentIdx - 1);
      if (e.key === 'ArrowRight') showLightboxAt(currentIdx + 1);
    });

    renderGallery();

    window.addEventListener('noanchors:langchange', () => {
      renderFilterPills();
      renderGallery();
      if (lightbox.classList.contains('open') && currentImages[currentIdx]) {
        showLightboxAt(currentIdx);
      }
    });
  }

  /* ===========================
     4. APPS & UTILITIES STOREFRONT
     =========================== */
  const appsGrid = document.getElementById('apps-grid');
  if (appsGrid) {
    const filterHost = document.getElementById('apps-filters');
    const filterKeys = ['all', 'backup', 'utilities'];
    let activeCat = 'all';

    const renderAppsFilters = () => {
      filterHost.innerHTML = filterKeys
        .map(
          (key) =>
            `<button type="button" class="pill-btn tech-pill${key === activeCat ? ' active' : ''}" data-cat="${key}">${t(`apps.filter.${key}`)}</button>`
        )
        .join('');
    };

    const renderApps = () => {
      const items = DATA.apps.filter((a) => !a.hidden && (activeCat === 'all' || a.category === activeCat));
      if (!items.length) {
        appsGrid.innerHTML = `<p style="color:var(--text-muted)">${t('apps.empty')}</p>`;
        return;
      }
      appsGrid.innerHTML = items
        .map((rawApp) => {
          const app = I18N ? I18N.translateApp(rawApp) : rawApp;
          const bullets = app.highlights && app.highlights.length ? app.highlights : (app.features || []).slice(0, 3);
          const verClean = String(app.version || '').replace(/^v/i, '');
          const isEs = (I18N && typeof I18N.getLang === 'function' && I18N.getLang() === 'es');
          const verLbl = isEs ? 'Versión:' : 'Version:';
          const updLbl = isEs ? 'Última actualización:' : 'Last Updated:';
          return `
          <article class="app-card app-directory-card">
            <div class="app-top">
              <div class="app-icon" aria-hidden="true">${app.monogram}</div>
              <div class="app-badges">
                <span class="chip chip-free">${app.license}</span>
                <span class="chip chip-ver">${verLbl} ${verClean}</span>
              </div>
            </div>
            <div>
              <h2>${app.name}</h2>
              <p class="app-tagline">${app.tagline}</p>
            </div>
            ${
              bullets.length
                ? `<ul class="app-features">${bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`
                : ''
            }
            <div class="app-specs">
              <span><strong>${t('apps.runsOn')}</strong> ${app.platform}</span>
              ${app.lastUpdated ? `<span><strong>${updLbl}</strong> ${app.lastUpdated}</span>` : ''}
            </div>
            <div class="app-actions">
              <a href="${app.pageUrl || app.downloadUrl}" class="btn btn-tech">${t('apps.learnMore')}</a>
            </div>
          </article>`;
        })
        .join('');
    };

    filterHost.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cat]');
      if (!btn) return;
      activeCat = btn.dataset.cat;
      filterHost.querySelectorAll('.pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderApps();
    });

    renderAppsFilters();
    renderApps();

    window.addEventListener('noanchors:langchange', () => {
      renderAppsFilters();
      renderApps();
    });

    const coffeeBtn = document.getElementById('btn-coffee');
    if (coffeeBtn) {
      const coffeeUrl = (DATA.site && DATA.site.coffeeUrl) || '';
      if (coffeeUrl) {
        coffeeBtn.href = coffeeUrl;
      } else {
        coffeeBtn.removeAttribute('target');
        coffeeBtn.addEventListener('click', (e) => {
          e.preventDefault();
          alert(t('apps.coffeeAlert'));
        });
      }
    }
  }

  /* ===========================
     5. PRIVATE PORTAL (LOCAL NOTES DEMO)
     =========================== */
  const noteForm = document.getElementById('private-note-form');
  if (noteForm) {
    const STORAGE_KEY = 'no_anchors_local_notes_v1';
    const noteInput = document.getElementById('private-note-input');
    const noteList = document.getElementById('private-note-list');
    const cloudBtn = document.getElementById('open-private-cloud');

    const syncCloudBtn = () => {
      if (cloudBtn && DATA.site && DATA.site.privateCloudUrl) {
        cloudBtn.href = DATA.site.privateCloudUrl;
        cloudBtn.textContent = t('private.openCloud');
      }
    };
    syncCloudBtn();

    if (cloudBtn) {
      cloudBtn.addEventListener('click', (e) => {
        if (cloudBtn.getAttribute('href') === 'README.md') {
          e.preventDefault();
          alert(t('private.connectAlert'));
        }
      });
    }

    const loadNotes = () => {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      } catch {
        return [];
      }
    };

    const saveNotes = (notes) => localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));

    const renderNotes = () => {
      const notes = loadNotes();
      if (!notes.length) {
        noteList.innerHTML = `<p style="color:var(--text-dim);margin:0;">${t('private.noNotes')}</p>`;
        return;
      }
      noteList.innerHTML = notes
        .map(
          (n, idx) => `
          <div class="note-item">
            <div>
              <div>${n.text.replace(/</g, '&lt;')}</div>
              <small style="color:var(--text-dim);">${n.created}</small>
            </div>
            <button type="button" data-del="${idx}" title="${t('private.deleteNote')}">&times;</button>
          </div>`
        )
        .join('');

      noteList.querySelectorAll('[data-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = loadNotes();
          next.splice(Number(btn.dataset.del), 1);
          saveNotes(next);
          renderNotes();
        });
      });
    };

    noteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = noteInput.value.trim();
      if (!text) return;
      const notes = loadNotes();
      notes.unshift({ text, created: new Date().toLocaleString() });
      saveNotes(notes);
      noteInput.value = '';
      renderNotes();
    });

    renderNotes();
    window.addEventListener('noanchors:langchange', () => {
      syncCloudBtn();
      renderNotes();
    });
  }

  /* ===========================
     6. MUSIC PLAYER PAGE
     =========================== */
  const trackListEl = document.getElementById('track-list');
  if (trackListEl) {
    const audio = document.getElementById('audio-player');
    const titleEl = document.getElementById('now-playing-title');
    const counterEl = document.getElementById('track-counter');
    const countLabel = document.getElementById('music-count-label');
    const searchEl = document.getElementById('music-search');
    const eqEl = document.getElementById('eq-bars');
    const btnPlay = document.getElementById('btn-play');
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');
    const btnShuffle = document.getElementById('btn-shuffle');
    const btnDownload = document.getElementById('btn-download');

    const baseUrl = (DATA.site && DATA.site.audioBaseUrl) || 'assets/audio/';
    const allTracks = (DATA.music || []).map((tr, idx) => ({ ...tr, index: idx }));
    let filtered = [...allTracks];
    let currentIndex = -1;
    let shuffle = false;

    const getFormat = (file) => (file.split('.').pop() || 'MP3').toUpperCase();
    const getNote = (tr) => {
      if (!tr || (!tr.note && !tr.noteEs)) return '';
      const lang = (I18N && typeof I18N.getLang === 'function' ? I18N.getLang() : document.documentElement.lang) || 'en';
      return lang.startsWith('es') ? (tr.noteEs || tr.note || '') : (tr.note || tr.noteEs || '');
    };
    const noteEl = document.getElementById('now-playing-note');

    const syncDeckLabels = () => {
      btnPlay.textContent = currentIndex >= 0 && !audio.paused ? t('music.pause') : t('music.play');
      btnShuffle.textContent = shuffle ? t('music.shuffleOn') : t('music.shuffleOff');
      if (currentIndex < 0) {
        titleEl.textContent = t('music.selectTrack');
        if (noteEl) { noteEl.textContent = ''; noteEl.style.display = 'none'; }
        counterEl.textContent = t('music.tracksReady', { count: allTracks.length });
      } else {
        const track = allTracks[currentIndex];
        const fmt = getFormat(track.file);
        const noteText = getNote(track);
        if (noteEl) {
          noteEl.textContent = noteText;
          noteEl.style.display = noteText ? 'block' : 'none';
        }
        counterEl.textContent = t('music.trackCounter', {
          num: currentIndex + 1,
          total: allTracks.length,
          fmt,
          size: track.size
        });
        btnDownload.textContent = t('music.downloadFmt', { fmt });
      }
    };

    const loadAndPlay = (trackIdx, autoPlay = true) => {
      const track = allTracks[trackIdx];
      if (!track) return;
      currentIndex = trackIdx;
      const src = baseUrl + track.file;
      const fmt = getFormat(track.file);
      audio.src = src;
      titleEl.textContent = track.title;
      const noteText = getNote(track);
      if (noteEl) {
        noteEl.textContent = noteText;
        noteEl.style.display = noteText ? 'block' : 'none';
      }
      counterEl.textContent = t('music.trackCounter', {
        num: trackIdx + 1,
        total: allTracks.length,
        fmt,
        size: track.size
      });
      btnDownload.href = src;
      btnDownload.setAttribute('download', track.file);
      btnDownload.textContent = t('music.downloadFmt', { fmt });
      btnDownload.style.display = 'inline-flex';
      highlightPlaying();
      if (autoPlay) {
        audio.play().catch(() => {});
      }
    };

    const highlightPlaying = () => {
      trackListEl.querySelectorAll('.track-row').forEach((row) => {
        const isCurrent = Number(row.dataset.index) === currentIndex;
        row.classList.toggle('playing', isCurrent);
        const num = row.querySelector('.track-num');
        if (num) {
          num.innerHTML = isCurrent && !audio.paused ? '&#9654;' : String(Number(row.dataset.index) + 1);
        }
      });
    };

    const nextTrack = () => {
      if (!allTracks.length) return;
      if (shuffle) {
        let pick = Math.floor(Math.random() * allTracks.length);
        if (allTracks.length > 1 && pick === currentIndex) pick = (pick + 1) % allTracks.length;
        loadAndPlay(pick, true);
      } else {
        loadAndPlay((currentIndex + 1) % allTracks.length, true);
      }
    };

    const prevTrack = () => {
      if (!allTracks.length) return;
      const idx = currentIndex <= 0 ? allTracks.length - 1 : currentIndex - 1;
      loadAndPlay(idx, true);
    };

    const renderTracks = () => {
      const q = (searchEl && searchEl.value.trim().toLowerCase()) || '';
      filtered = allTracks.filter((tr) => !q || tr.title.toLowerCase().includes(q));
      countLabel.textContent = q
        ? t('music.showingFiltered', { shown: filtered.length, total: allTracks.length })
        : t('music.showingAll', { total: allTracks.length });

      if (!filtered.length) {
        trackListEl.innerHTML = `<p style="color:var(--text-muted)">${t('music.noMatches')}</p>`;
        return;
      }

      trackListEl.innerHTML = filtered
        .map((tr) => {
          const fmt = getFormat(tr.file);
          const noteText = getNote(tr);
          return `
          <div class="track-row${tr.index === currentIndex ? ' playing' : ''}" data-index="${tr.index}" role="listitem" tabindex="0">
            <span class="track-num">${tr.index + 1}</span>
            <span class="track-info">
              <span class="track-title" style="display:block;">${tr.title}</span>
              ${noteText ? `<span class="track-note" style="display:block;font-size:0.82rem;color:var(--text-muted);margin:2px 0;">${noteText}</span>` : ''}
              <span class="track-size">${fmt} &bull; ${tr.size}</span>
            </span>
            <a href="${baseUrl + tr.file}" download="${tr.file}" target="_blank" rel="noopener" class="track-dl" title="${t('music.downloadTitle', { title: tr.title, fmt })}" aria-label="${t('music.downloadAria', { title: tr.title })}">&#8595;</a>
          </div>`;
        })
        .join('');

      trackListEl.querySelectorAll('.track-row').forEach((row) => {
        const triggerPlay = () => {
          const idx = Number(row.dataset.index);
          if (idx === currentIndex && !audio.paused) {
            audio.pause();
          } else if (idx === currentIndex && audio.paused) {
            audio.play().catch(() => {});
          } else {
            loadAndPlay(idx, true);
          }
        };
        row.addEventListener('click', (e) => {
          if (e.target.closest('.track-dl')) return;
          triggerPlay();
        });
        row.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerPlay();
          }
        });
      });
      highlightPlaying();
    };

    btnPlay.addEventListener('click', () => {
      if (currentIndex < 0) {
        loadAndPlay(0, true);
      } else if (audio.paused) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    });

    btnNext.addEventListener('click', nextTrack);
    btnPrev.addEventListener('click', prevTrack);

    btnShuffle.addEventListener('click', () => {
      shuffle = !shuffle;
      btnShuffle.textContent = shuffle ? t('music.shuffleOn') : t('music.shuffleOff');
      btnShuffle.classList.toggle('shuffle-on', shuffle);
      btnShuffle.setAttribute('aria-pressed', String(shuffle));
    });

    audio.addEventListener('play', () => {
      btnPlay.textContent = t('music.pause');
      eqEl.classList.add('active');
      highlightPlaying();
    });

    audio.addEventListener('pause', () => {
      btnPlay.textContent = t('music.play');
      eqEl.classList.remove('active');
      highlightPlaying();
    });

    audio.addEventListener('ended', nextTrack);

    audio.addEventListener('error', () => {
      btnPlay.textContent = t('music.play');
      eqEl.classList.remove('active');
      highlightPlaying();
      if (currentIndex >= 0 && allTracks[currentIndex]) {
        counterEl.textContent = t('music.loadError', { file: allTracks[currentIndex].file });
      }
    });

    if (searchEl) {
      searchEl.addEventListener('input', renderTracks);
    }

    syncDeckLabels();
    renderTracks();

    window.addEventListener('noanchors:langchange', () => {
      syncDeckLabels();
      renderTracks();
    });
  }

  /* ===========================
     7. OIL PAINTINGS PAGE & LIGHTBOX
     =========================== */
  const paintingsGrid = document.getElementById('paintings-grid');
  if (paintingsGrid) {
    const lightbox = document.getElementById('painting-lightbox');
    const plbImg = document.getElementById('plb-img');
    const plbTitle = document.getElementById('plb-title');
    const plbMeta = document.getElementById('plb-meta');
    const plbNotes = document.getElementById('plb-notes');
    const plbClose = document.getElementById('plb-close');
    const plbPrev = document.getElementById('plb-prev');
    const plbNext = document.getElementById('plb-next');

    const allPaintings = DATA.paintings || [];
    const viewable = allPaintings.filter((p) => Boolean(p.src));
    let currentIdx = 0;

    const trPainting = (p) => (I18N ? I18N.translatePainting(p) : p);

    const showPainting = (idx) => {
      if (!viewable.length) return;
      currentIdx = (idx + viewable.length) % viewable.length;
      const item = trPainting(viewable[currentIdx]);
      plbImg.src = item.src;
      plbImg.alt = item.title;
      plbTitle.textContent = item.title;
      plbMeta.textContent = `${item.medium}  •  ${item.dimensions}  •  ${item.year}`;
      plbNotes.textContent = item.notes || '';
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    };

    const closePainting = () => {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    };

    const renderPaintings = () => {
      paintingsGrid.innerHTML = allPaintings
        .map((raw) => {
          const p = trPainting(raw);
          if (p.src) {
            return `
              <article class="painting-card clickable" tabindex="0" data-id="${p.id}">
                <div class="painting-frame">
                  <img src="${p.src}" alt="${p.title} — ${p.medium}" loading="lazy" />
                </div>
                <div class="painting-plaque">
                  <div class="painting-specs">${p.medium} &bull; ${p.dimensions} &bull; ${p.year}</div>
                  <h2>${p.title}</h2>
                  <p>${p.notes || ''}</p>
                </div>
              </article>`;
          }
          return `
            <article class="painting-card">
              <div class="painting-frame">
                <div class="canvas-placeholder">
                  <span style="font-size:1.8rem;" aria-hidden="true">&#127912;</span>
                  <strong>${p.title}</strong>
                  <span style="font-size:0.82rem;">${t('paintings.dropPhoto')} <code>assets/img/paintings/</code></span>
                </div>
              </div>
              <div class="painting-plaque">
                <div class="painting-specs">${p.medium} &bull; ${p.year}</div>
                <h2>${p.title}</h2>
                <p>${p.notes || ''}</p>
              </div>
            </article>`;
        })
        .join('');

      paintingsGrid.querySelectorAll('.painting-card.clickable').forEach((card) => {
        const open = () => {
          const idx = viewable.findIndex((x) => x.id === card.dataset.id);
          if (idx >= 0) showPainting(idx);
        };
        card.addEventListener('click', open);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
          }
        });
      });
    };

    plbClose.addEventListener('click', closePainting);
    plbPrev.addEventListener('click', () => showPainting(currentIdx - 1));
    plbNext.addEventListener('click', () => showPainting(currentIdx + 1));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closePainting();
    });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closePainting();
      if (e.key === 'ArrowLeft') showPainting(currentIdx - 1);
      if (e.key === 'ArrowRight') showPainting(currentIdx + 1);
    });

    renderPaintings();

    window.addEventListener('noanchors:langchange', () => {
      renderPaintings();
      if (lightbox.classList.contains('open')) {
        showPainting(currentIdx);
      }
    });
  }
})();
