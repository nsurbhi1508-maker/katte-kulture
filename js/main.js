/* ==========================================================
   Katte Kulture – student concept draft
   main.js: shared behaviour for every page (vanilla JS).
   Uses one pinned library: Lenis (smooth scroll), loaded by each page.
   Sections: 1 theme · 2 smooth scroll · 3 overlay nav + header ·
   4 page transitions · 5 reveals · 6 photos (lazy + blur-up) ·
   7 open/closed badge · 8 carousels · 9 menu data + filter ·
   10 mood picker · 11 photo viewer · 12 forms · 13 misc
   Every block only runs if its elements exist on the page.
   ========================================================== */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches; // reduced motion?
  const root = document.documentElement;
  const body = document.body;

  /* ---------- 1. Dark mode toggle (remembers choice) ---------- */
  const themeBtn = $('#theme-toggle');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    if (!themeBtn) return;
    themeBtn.setAttribute('aria-pressed', String(t === 'dark'));
    themeBtn.textContent = t === 'dark' ? '☀ Light mode' : '☾ Dark mode';
  }
  let saved = null;
  try { saved = localStorage.getItem('kk-theme'); } catch (e) { /* storage blocked */ }
  setTheme(saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  if (themeBtn) themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('kk-theme', next); } catch (e) { /* ignore */ }
  });

  /* ---------- 2. Smooth scrolling (Lenis) + anchor links ---------- */
  let lenis = null;
  if (window.Lenis && !RM) {
    lenis = new window.Lenis({ lerp: 0.1 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const lockScroll = on => { if (lenis) on ? lenis.stop() : lenis.start(); };
  function scrollToEl(el) {
    const y = el.getBoundingClientRect().top + window.scrollY - 80;
    if (lenis) lenis.scrollTo(y); else window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    const target = document.getElementById(a.getAttribute('href').slice(1));
    if (!target) return;
    e.preventDefault();
    scrollToEl(target);
    history.replaceState(null, '', a.getAttribute('href'));
  });

  /* ---------- 3. Full-screen overlay nav + hide-on-scroll header ---------- */
  const header = $('.site-header');
  const mbtn = $('#menu-btn');
  const ov = $('#overlay');
  const inertTargets = ['main', '.site-footer', '.plan-cta'].map(s => $(s)).filter(Boolean);
  function setNav(open, returnFocus) {
    body.classList.toggle('nav-open', open);
    ov.classList.toggle('open', open);
    mbtn.setAttribute('aria-expanded', String(open));
    mbtn.textContent = open ? 'Close' : 'Menu';
    inertTargets.forEach(el => { el.inert = open; });   // keeps focus inside the overlay
    lockScroll(open);
    header.classList.remove('hide');
    // wait a frame: the overlay only becomes focusable once its visibility change has applied
    if (open) setTimeout(() => $('a', ov).focus(), 60); else if (returnFocus) mbtn.focus();
  }
  if (mbtn && ov) {
    mbtn.addEventListener('click', () => setNav(!ov.classList.contains('open'), true));
    document.addEventListener('keydown', e => {
      if (!ov.classList.contains('open')) return;
      if (e.key === 'Escape') { setNav(false, true); return; }
      if (e.key !== 'Tab') return;
      // focus trap: wrap Tab / Shift+Tab inside header + overlay
      const f = $$('a, button', header).concat($$('a, button', ov));
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (!body.classList.contains('nav-open')) {
      header.classList.toggle('hide', y > lastY && y > 140);
    }
    lastY = y;
  }, { passive: true });
  if (header) header.addEventListener('focusin', () => header.classList.remove('hide'));   // keyboard users always reach it

  /* ---------- 4. Page transitions: quick fade-out before navigating ---------- */
  // The fade-in is pure CSS (see "main" in style.css), so content is visible even if this script fails.
  if (!RM) {
    document.addEventListener('click', e => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href]');
      if (!a || a.target || a.hasAttribute('download')) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || !/\.html$|\/$/.test(u.pathname)) return;
      if (u.pathname === location.pathname && u.hash) return;
      e.preventDefault();
      body.classList.add('leaving');
      setTimeout(() => { location.href = u.href; }, 260);
    });
    window.addEventListener('pageshow', e => { if (e.persisted) body.classList.remove('leaving'); });
  }

  /* ---------- 5. Scroll-triggered reveals (IntersectionObserver) ---------- */
  if ('IntersectionObserver' in window && !RM) {
    const sel = 'main h2, main .lead, main .card, main .cat-card, main .quote, main .pillar, main .two-col > *, main .label-block > *, main .faq details, main .ambience li, main .insta a, main .strip, main .quote-card, main .tall-grid li, main .press';
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      io.unobserve(el);
      el.classList.add('in');
      setTimeout(() => el.classList.remove('reveal', 'in'), 1300); // hand back to normal hover transitions
    }), { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    $$(sel).filter(el => !el.closest('.hero, .page-banner, .rail')).forEach(el => {
      el.classList.add('reveal');
      el.style.setProperty('--d', ([...el.parentNode.children].indexOf(el) % 5) * 90 + 'ms');
      io.observe(el);
    });
  }

  /* ---------- 6. Photos: lazy-load + blur-up ----------
     Placeholders stay until a real file is listed in js/photos.js (so there are no
     404 errors for photos you have not added yet). Optional blurred preview:
     images/tiny/<same file name> is shown blurred first, then the sharp photo fades in. */
  const HAVE = new Set(window.KK_PHOTOS || []);
  function fetchPhoto(ph) {
    const file = ph.dataset.img.replace('images/', '');
    const full = new Image();
    if (HAVE.has('tiny/' + file)) {
      const tiny = new Image();
      tiny.onload = () => { if (!ph.classList.contains('loaded')) { tiny.className = 'lqip'; tiny.alt = ''; ph.appendChild(tiny); ph.classList.add('has-tiny'); } };
      tiny.src = 'images/tiny/' + file;
    }
    full.onload = () => {
      full.alt = 'Stand-in photo from Wikimedia Commons for: ' + (ph.dataset.alt || '');
      full.width = full.naturalWidth; full.height = full.naturalHeight;   // intrinsic size; the frame already reserves space
      ph.appendChild(full);
      ph.classList.add('loaded');
      ph.removeAttribute('role'); ph.removeAttribute('aria-label');
      requestAnimationFrame(() => full.classList.add('ready'));
      setTimeout(() => { const t = $('.lqip', ph); if (t) t.remove(); }, 900);
    };
    full.decoding = 'async';
    full.src = 'images/' + file;
  }
  const lazy = 'IntersectionObserver' in window
    ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { lazy.unobserve(en.target); fetchPhoto(en.target); } }), { rootMargin: '400px' })
    : null;
  function loadPhotos(scope) {
    $$('.ph[data-img]', scope || document).forEach(ph => {
      if (!HAVE.has(ph.dataset.img.replace('images/', ''))) return;
      if (ph.hasAttribute('data-eager') || !lazy) fetchPhoto(ph); else lazy.observe(ph);
    });
  }

  /* ---------- 7. Open now / Closed now (8 AM – 10 PM India time) ---------- */
  function updateBadge() {
    const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false }).format(new Date())) % 24;
    const open = h >= 8 && h < 22;
    $$('.status-badge').forEach(b => {
      b.classList.toggle('open', open);
      b.classList.toggle('closed', !open);
      $('.status-text', b).textContent = open ? 'Open now · until 10 PM' : 'Closed now · opens 8 AM';
    });
  }
  if ($('.status-badge')) { updateBadge(); setInterval(updateBadge, 60000); }

  /* ---------- 8. Carousels ---------- */
  // 8a. Hero photo carousel: arrows, dots, autoplay (pauses on hover/focus, off for reduced motion)
  const hero = $('.hero[data-carousel]');
  if (hero) {
    const slides = $$('.slide', hero), dots = $('.car-dots', hero), pauseBtn = $('.car-pause', hero);
    let i = 0, timer = null, userPaused = false;
    slides.forEach((s, n) => {
      const d = document.createElement('button');
      d.type = 'button'; d.className = 'dot-btn'; d.setAttribute('aria-label', 'Show photo ' + (n + 1));
      d.addEventListener('click', () => go(n, true));
      dots.appendChild(d);
      s.setAttribute('aria-label', (n + 1) + ' of ' + slides.length);
    });
    function go(n, user) {
      const prev = slides[i];
      i = (n + slides.length) % slides.length;
      if (prev !== slides[i]) { prev.classList.add('leaving'); setTimeout(() => prev.classList.remove('leaving'), 1100); }
      slides.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', String(k !== i)); });
      $$('.dot-btn', dots).forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
      if (user) { stop(); start(); }
    }
    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => { if (!RM && !userPaused && !timer) timer = setInterval(() => go(i + 1), 6000); };
    $('.car-prev', hero).addEventListener('click', () => go(i - 1, true));
    $('.car-next', hero).addEventListener('click', () => go(i + 1, true));
    ['mouseenter', 'focusin'].forEach(ev => hero.addEventListener(ev, stop));
    ['mouseleave', 'focusout'].forEach(ev => hero.addEventListener(ev, start));
    if (RM) pauseBtn.hidden = true;
    pauseBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      pauseBtn.textContent = userPaused ? 'Play' : 'Pause';
      pauseBtn.setAttribute('aria-label', userPaused ? 'Play photo slideshow' : 'Pause photo slideshow');
      userPaused ? stop() : start();
    });
    let sx = 0;   // swipe on touch screens
    hero.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1), true); });
    go(0); start();
  }

  // 8b. Scroll-snap rail (breakfast & food): prev/next buttons + mouse drag
  $$('[data-rail]').forEach(wrap => {
    const rail = $('.rail', wrap);
    const step = () => rail.clientWidth * 0.8;
    $('.rail-prev', wrap).addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: RM ? 'auto' : 'smooth' }));
    $('.rail-next', wrap).addEventListener('click', () => rail.scrollBy({ left: step(), behavior: RM ? 'auto' : 'smooth' }));
    let down = false, sx = 0, sl = 0, moved = 0;
    rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = rail.scrollLeft; moved = 0; });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      moved = Math.abs(e.clientX - sx);
      if (moved > 4) rail.classList.add('dragging');
      rail.scrollLeft = sl - (e.clientX - sx);
    });
    window.addEventListener('pointerup', () => { down = false; rail.classList.remove('dragging'); });
    rail.addEventListener('click', e => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  });

  /* ---------- 9. Menu data (names from guest mentions; no prices invented) ---------- */
  const MENU = [
    { name: 'Americano', cat: 'Hot Drinks', img: 'menu-americano', desc: 'Espresso lengthened with water.' },
    { name: 'Matcha Latte', cat: 'Hot Drinks', img: 'menu-matcha-latte', desc: 'Matcha with milk.' },
    { name: 'Hot Chocolate', cat: 'Hot Drinks', img: 'menu-hot-chocolate', desc: 'A warm chocolate drink.' },
    { name: 'Vietnamese Shakerato', cat: 'Cold Drinks', img: 'menu-shakerato', desc: 'A chilled, shaken coffee drink.' },
    { name: 'Iced Matcha', cat: 'Cold Drinks', img: 'menu-iced-matcha', desc: 'Matcha served over ice.' },
    { name: 'Avocado Toast', cat: 'Food', img: 'menu-avocado-toast', desc: 'Avocado on toast.' },
    { name: 'Chicken Ghee Roast Sandwich', cat: 'Food', img: 'menu-ghee-roast-sandwich', desc: 'A sandwich inspired by the classic ghee roast.' },
    { name: 'Pesto Mushroom Sandwich', cat: 'Food', img: 'menu-pesto-mushroom-sandwich', desc: 'A vegetarian sandwich with pesto and mushroom.' },
    { name: 'Ragi Chips', cat: 'Food', img: 'menu-ragi-chips', desc: 'A crunchy snack made with ragi.' },
    { name: 'Korean Cream Cheese Bun', cat: 'Sweet', img: 'menu-cream-cheese-bun', desc: 'A soft bun with cream cheese.' },
    { name: 'Basque Cheesecake', cat: 'Sweet', img: 'menu-basque-cheesecake', desc: 'A Basque-style baked cheesecake.' },
    { name: 'Pain au Chocolat', cat: 'Sweet', img: 'menu-pain-au-chocolat', desc: 'A chocolate pastry.' },
    { name: 'Millet Laddoos', cat: 'Sweet', img: 'menu-millet-laddoos', desc: 'Laddoos made with millet.' }
  ];

  // 9a. Home page: category preview cards (one line per item)
  $$('[data-menu-cat]').forEach(card => {
    const ul = $('ul', card);
    MENU.filter(m => m.cat === card.dataset.menuCat).forEach(m => {
      const li = document.createElement('li');
      const s = document.createElement('strong'); s.textContent = m.name;
      const d = document.createElement('span'); d.textContent = m.desc;
      li.append(s, d); ul.appendChild(li);
    });
  });

  // 9b. Menu page: filterable grid with animated changes
  const grid = $('#menu-grid');
  if (grid) {
    MENU.forEach(item => {
      const li = document.createElement('li');
      li.className = 'menu-item'; li.dataset.cat = item.cat;
      li.innerHTML = '<figure class="ph" role="img"><span class="ph-label"></span></figure>' +
        '<div class="menu-body"><span class="tag"></span><h3></h3><p></p><span class="price-tbc">Price to be confirmed</span></div>';
      const ph = $('.ph', li), file = 'images/' + item.img + '.jpg';
      const alt = item.name + ' (' + item.cat.toLowerCase() + ' item at Katte Kulture)';
      ph.dataset.img = file; ph.dataset.alt = alt; ph.setAttribute('aria-label', 'Photo placeholder: ' + alt);
      $('.ph-label', li).textContent = file;
      $('.tag', li).textContent = item.cat; $('h3', li).textContent = item.name; $('p', li).textContent = item.desc;
      grid.appendChild(li);
    });
    loadPhotos(grid);
    const chips = $$('.chip[data-filter]'), count = $('#menu-count');
    function applyFilter(f) {
      chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.filter === f)));
      let n = 0;
      $$('.menu-item', grid).forEach(it => {
        const show = f === 'All' || it.dataset.cat === f;
        it.hidden = !show;
        it.classList.remove('anim');
        if (show) { it.style.setProperty('--i', n++); void it.offsetWidth; it.classList.add('anim'); }  // restart animation
      });
      count.textContent = 'Showing ' + n + ' item' + (n === 1 ? '' : 's') + (f === 'All' ? '' : ' in ' + f);
    }
    chips.forEach(c => c.addEventListener('click', () => applyFilter(c.dataset.filter)));
    const slug = s => s.toLowerCase().replace(/\s+/g, '-');
    const fromHash = chips.find(c => '#' + slug(c.dataset.filter) === location.hash);
    if (fromHash) applyFilter(fromHash.dataset.filter);
    $$('[data-jump]').forEach(a => a.addEventListener('click', () => applyFilter(a.dataset.jump)));
  }

  /* ---------- 10. "What should I try?" mood picker ---------- */
  // Picks are the student's own suggestions, not official recommendations.
  const MOODS = {
    focus: { label: 'I need to focus', picks: ['Americano', 'Vietnamese Shakerato'], why: 'Something coffee-forward for a work session.' },
    green: { label: 'Cool and green', picks: ['Iced Matcha', 'Matcha Latte'], why: 'Matcha, iced or as a latte.' },
    cosy: { label: 'Cosy and comforting', picks: ['Hot Chocolate', 'Pain au Chocolat'], why: 'Warm and chocolatey.' },
    hungry: { label: 'Properly hungry', picks: ['Chicken Ghee Roast Sandwich', 'Pesto Mushroom Sandwich', 'Avocado Toast'], why: 'Something filling to sit down with.' },
    snack: { label: 'Just a light snack', picks: ['Ragi Chips', 'Millet Laddoos'], why: 'Small bites with a local feel.' },
    treat: { label: 'Treat the table', picks: ['Basque Cheesecake', 'Korean Cream Cheese Bun'], why: 'Sweet things to share.' }
  };
  const moodForm = $('#mood-form');
  if (moodForm) {
    const out = $('#mood-result'), sel = $('#mood-select');
    Object.entries(MOODS).forEach(([k, m]) => sel.add(new Option(m.label, k)));
    const showMood = () => {
      const m = MOODS[sel.value];
      out.textContent = '';
      if (!m) { out.textContent = 'Pick a mood above and we will suggest something from the menu.'; return; }
      const h = document.createElement('h3'); h.textContent = 'Try: ' + m.picks.join(' · ');
      const p = document.createElement('p'); p.textContent = m.why;
      const a = document.createElement('a'); a.href = 'menu.html'; a.textContent = 'See the full menu →';
      out.append(h, p, a);
    };
    moodForm.addEventListener('submit', e => { e.preventDefault(); showMood(); });
    sel.addEventListener('change', showMood);
    showMood();
  }

  /* ---------- 11. Photo viewer (native <dialog>: Esc closes, focus is trapped) ---------- */
  const dlg = $('#viewer');
  const items = $$('.g-item');
  if (dlg && items.length) {
    let idx = 0, sx = 0;
    const stage = $('.lb-stage', dlg), cap = $('.lb-caption', dlg), cnt = $('.lb-count', dlg);
    function show(n) {
      idx = (n + items.length) % items.length;
      stage.textContent = '';
      stage.appendChild($('.ph', items[idx]).cloneNode(true));
      cap.textContent = items[idx].dataset.caption;
      cnt.textContent = (idx + 1) + ' / ' + items.length;   // numbered indicator
    }
    items.forEach((b, n) => b.addEventListener('click', () => { show(n); dlg.showModal(); lockScroll(true); }));
    $('.lb-prev', dlg).addEventListener('click', () => show(idx - 1));
    $('.lb-next', dlg).addEventListener('click', () => show(idx + 1));
    $('.lb-close', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('close', () => lockScroll(false));
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });   // click the backdrop
    dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
    dlg.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); });  // swipe
  }

  /* ---------- 12. Forms (front-end only: nothing is ever sent) ---------- */
  // 12a. Table request: validates, then BUILDS text to copy. Does not book anything.
  const form = $('#table-form');
  if (form) {
    const todayIST = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
    form.elements.date.min = todayIST;
    const err = (name, msg) => {
      const field = form.elements[name], box = $('#err-' + name);
      if (box) box.textContent = msg || '';
      if (field && !field.length) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    };
    function validate() {
      const f = form.elements;
      let ok = true;
      ok = err('name', f.name.value.trim().length < 2 ? 'Please enter your name (at least 2 letters).' : '') && ok;
      const digits = f.phone.value.replace(/[\s\-()]/g, '').replace(/^(\+91|91|0)/, '');
      ok = err('phone', /^[6-9]\d{9}$/.test(digits) ? '' : 'Enter a valid 10-digit Indian mobile number.') && ok;
      const d = f.date.value;
      ok = err('date', !d ? 'Choose a date.' : d < todayIST ? 'The date cannot be in the past.' : '') && ok;
      const t = f.time.value;
      ok = err('time', !t ? 'Choose a time.' : (t < '08:00' || t > '21:30') ? 'Choose a time between 8:00 AM and 9:30 PM (the café is open 8 AM to 10 PM).' : '') && ok;
      const g = Number(f.guests.value);
      ok = err('guests', Number.isInteger(g) && g >= 1 && g <= 20 ? '' : 'Enter a group size between 1 and 20.') && ok;
      ok = err('seating', f.seating.value ? '' : 'Please pick a seating preference.') && ok;
      return ok;
    }
    const out = $('#output'), msgBox = $('#message');
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validate()) {
        const bad = $('[aria-invalid="true"]', form);
        if (bad) { bad.scrollIntoView({ block: 'center' }); bad.focus(); }
        out.hidden = true;
        return;
      }
      const f = form.elements;
      const dt = new Date(f.date.value + 'T' + f.time.value);
      const nice = dt.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) +
        ' at ' + dt.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
      msgBox.value = [
        'Hi Katte Kulture! I would like to request a table.', '',
        'Name: ' + f.name.value.trim(),
        'Phone: ' + f.phone.value.trim(),
        'Date & time: ' + nice,
        'Guests: ' + f.guests.value,
        'Seating: ' + f.seating.value + (f.pet.checked ? ' (bringing a pet)' : ''),
        f.notes.value.trim() ? 'Notes: ' + f.notes.value.trim() : null, '',
        'Please confirm if this works. Thank you!'
      ].filter(l => l !== null).join('\n');
      $('#wa-link').href = 'https://wa.me/?text=' + encodeURIComponent(msgBox.value);
      $('#copy-status').textContent = '';
      out.hidden = false;
      out.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' });
    });
    form.addEventListener('input', e => { const b = $('#err-' + e.target.name); if (b) b.textContent = ''; });
    $('#copy-btn').addEventListener('click', async () => {
      const status = $('#copy-status');
      try { await navigator.clipboard.writeText(msgBox.value); status.textContent = 'Copied. Paste it into WhatsApp, a text or a call note.'; }
      catch (e) { msgBox.select(); status.textContent = 'Text selected. Press Ctrl/Cmd + C to copy.'; }
    });
  }

  // 12b. Newsletter: validates the email, shows a thank-you, sends nothing.
  const nl = $('#news-form');
  if (nl) nl.addEventListener('submit', e => {
    e.preventDefault();
    const em = nl.elements.email, msg = $('#news-msg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())) {
      em.setAttribute('aria-invalid', 'true');
      msg.className = 'field-error';
      msg.textContent = 'Please enter a valid email address, like name@example.com.';
      em.focus();
      return;
    }
    em.setAttribute('aria-invalid', 'false');
    nl.reset();
    msg.className = 'news-ok';
    msg.textContent = 'Thank you for stopping by! This is a student concept, so your email was not sent or saved.';
  });

  /* ---------- 13. Misc ---------- */
  $$('[data-tbc]').forEach(a => a.addEventListener('click', e => e.preventDefault()));   // placeholder links go nowhere
  $$('.year').forEach(y => { y.textContent = new Date().getFullYear(); });
  /* ---------- 14. Button ripple + hero parallax (skipped for reduced motion) ---------- */
  if (!RM) {
    document.addEventListener('pointerdown', e => {
      const b = e.target.closest('.btn'); if (!b) return;
      const r = b.getBoundingClientRect(), s = document.createElement('span');
      s.className = 'ripple'; s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px';
      b.appendChild(s); setTimeout(() => s.remove(), 650);
    });
    const hs = $('.hero-slides');
    if (hs) {
      let tick = false;
      addEventListener('scroll', () => {
        if (tick) return; tick = true;
        requestAnimationFrame(() => { hs.style.transform = 'translate3d(0,' + Math.min(scrollY, 900) * 0.25 + 'px,0)'; tick = false; });
      }, { passive: true });
    }
  }
  loadPhotos();
})();
