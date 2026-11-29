// Young Kingz Tattoo: menu, live open-now stamp (Melbourne time), flash wall reveal, artist scroller.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // mobile menu: focus moves into the menu, page behind is inert, Escape closes and returns focus
  const toggle = document.querySelector('[data-nav-toggle]'), nav = document.querySelector('[data-nav]');
  const behind = [...document.querySelectorAll('main, .site-footer, .skip, .brand, .header-cta')];
  if (toggle && nav) {
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
    const set = (open, refocus) => {
      toggle.setAttribute('aria-expanded', open); nav.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      behind.forEach((el) => (open ? el.setAttribute('inert', '') : el.removeAttribute('inert')));
      if (matchMedia('(max-width: 860px)').matches) nav.toggleAttribute('inert', !open);
      toggle.querySelector('.sr').textContent = open ? 'Close menu' : 'Menu';
      if (open) nav.querySelector('a')?.focus(); else if (refocus) toggle.focus();
    };
    toggle.addEventListener('click', () => set(!isOpen()));
    nav.addEventListener('click', (e) => {
      const a = e.target.closest('a'); if (!a || !isOpen()) return;
      set(false);
      const href = a.getAttribute('href'); const target = href && href.startsWith('#') && href.length > 1 ? document.querySelector(href) : null;
      const h = target?.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); setTimeout(() => h.focus({ preventScroll: true }), 50); }
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) set(false, true); });
    matchMedia('(min-width: 861px)').addEventListener('change', (m) => { if (m.matches) { if (isOpen()) set(false); nav.removeAttribute('inert'); } });
  }

  // opening hours (Google Maps listing, 29 Nov 2026). day: 0 = Sunday. [open, close] in minutes; close 1440 = midnight
  const HOURS = { 0: [660, 1080], 1: null, 2: [600, 1080], 3: [600, 1080], 4: [600, 1080], 5: [600, 1080], 6: [660, 1440] };
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const fmt = (m) => { if (m >= 1440) return 'midnight'; const h = Math.floor(m / 60), mm = m % 60, h12 = ((h + 11) % 12) + 1; return `${h12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
  const melbourneNow = () => {
    try {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
      const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
      return day < 0 ? null : { day, min: (+p.hour % 24) * 60 + +p.minute };
    } catch { return null; } // no Melbourne time available: keep the static schedule
  };
  const status = document.querySelector('[data-status]'), text = document.querySelector('[data-status-text]');
  const update = () => {
    const now = melbourneNow(); if (!now) return;
    if (status && text) {
      const t = HOURS[now.day]; let msg, open = false;
      if (t && now.min >= t[0] && now.min < t[1]) { open = true; msg = `Open now till ${fmt(t[1])}`; }
      else if (t && now.min < t[0]) msg = `Opens today at ${fmt(t[0])}`;
      else { let d = now.day, n = 0; do { d = (d + 1) % 7; n++; } while (!HOURS[d] && n < 7); msg = `Closed now, opens ${n === 1 ? 'tomorrow' : DAYS[d]} at ${fmt(HOURS[d][0])}`; }
      text.textContent = msg; status.classList.toggle('is-open', open);
    }
    document.querySelectorAll('.hours [data-day]').forEach((r) => r.classList.toggle('today', +r.dataset.day === now.day));
  };
  update();
  const tick = () => { update(); setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };
  setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });

  // flash wall: one clip-path wipe, fired once (DESIGN-RULES §6). Revealed on view, on keyboard focus, or by fallback.
  const wall = document.querySelector('[data-reveal-wall]');
  if (wall && !reduce && 'IntersectionObserver' in window) {
    [...wall.children].forEach((li, i) => li.style.setProperty('--i', i % 5));
    wall.classList.add('wall-ready');
    let done = false, seen = false;
    const reveal = () => { if (done) return; done = true; wall.classList.add('in'); io.disconnect(); };
    const io = new IntersectionObserver((es) => { seen = true; if (es.some((e) => e.isIntersecting)) reveal(); }, { rootMargin: '0px 0px -15% 0px' });
    io.observe(wall);
    wall.addEventListener('focusin', reveal);
    setTimeout(() => { if (!seen) reveal(); }, 700); // observer never reported: show everything
  }

  // artist row on phones/tablets: prev/next buttons (WCAG 2.5.7), measured steps, disabled at the ends
  const row = document.querySelector('[data-scroller]'), btns = document.querySelector('[data-scroller-btns]');
  if (row && btns) {
    btns.hidden = false;
    const [prev, next] = btns.querySelectorAll('[data-dir]');
    const sync = () => { prev.disabled = row.scrollLeft <= 4; next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4; };
    btns.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dir]'); if (!b || b.disabled) return;
      const cards = [...row.querySelectorAll('.artist')], x = row.scrollLeft, pad = parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
      const lefts = cards.map((c) => c.offsetLeft - row.firstElementChild.offsetLeft);
      const target = +b.dataset.dir > 0 ? lefts.find((l) => l > x + 4) : [...lefts].reverse().find((l) => l < x - 4);
      if (target !== undefined) row.scrollTo({ left: Math.max(0, target - (pad ? 0 : 0)), behavior: reduce ? 'auto' : 'smooth' });
    });
    row.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
  }
})();
