// main.js: shared behaviour for every client site. Design-specific motion goes in site.js.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // mobile nav: focus moves into the menu, page behind is inert, Escape closes and returns focus (LESSONS)
  const toggle = document.querySelector('[data-nav-toggle]'), nav = document.querySelector('[data-nav]');
  if (toggle && nav) {
    const behind = [...document.querySelectorAll('main, footer, .skip, .brand, .header-cta')].filter((el) => !nav.contains(el)); // everything except the open menu + its toggle (LESSONS #10)
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
    const mobile = matchMedia('(max-width: 860px)');
    const set = (open, refocus) => {
      toggle.setAttribute('aria-expanded', open); nav.classList.toggle('open', open); document.body.style.overflow = open ? 'hidden' : '';
      if (mobile.matches) nav.toggleAttribute('inert', !open); // closing links leave the tab order at once, not after the 350 ms fade (LESSONS #10)
      behind.forEach((el) => (open ? el.setAttribute('inert', '') : el.removeAttribute('inert')));
      if (open) nav.querySelector('a')?.focus(); else if (refocus) toggle.focus();
    };
    toggle.addEventListener('click', () => set(!isOpen()));
    nav.addEventListener('click', (e) => {
      const a = e.target.closest('a'); if (!a || !isOpen()) return;
      set(false);
      const href = a.getAttribute('href'); const h = href && href.startsWith('#') && href.length > 1 ? document.querySelector(href)?.querySelector('h1, h2') : null; // external links (e.g. booking) just navigate // land focus on the destination heading
      if (h) { h.setAttribute('tabindex', '-1'); setTimeout(() => h.focus({ preventScroll: true }), 50); }
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) set(false, true); });
    matchMedia('(min-width: 861px)').addEventListener('change', (m) => { if (m.matches) { if (isOpen()) set(false); nav.removeAttribute('inert'); } }); // desktop nav is never inert
  }

  // reveal on scroll: use data-reveal on ONE or two signature moments only (DESIGN-RULES §6 bans fade-up on every section).
  // Content is visible without JS; only hidden when we can animate it in.
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal');
    document.querySelectorAll('[data-reveal]').forEach((s) => [...s.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 6))));
    let fired = false;
    const io = new IntersectionObserver((es) => { fired = true; es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('[data-reveal]').forEach((s) => io.observe(s));
    // DESIGN-RULES §6 fallback: if the observer never reports (broken/hidden context), show everything after 700 ms
    setTimeout(() => { if (!fired) document.querySelectorAll('[data-reveal]').forEach((s) => s.classList.add('in')); }, 700);
  }

  // highlight today's opening hours (rows: <tr data-day="1"> Monday=1 … Sunday=0)
  const today = new Date().getDay();
  document.querySelectorAll(`.hours tr[data-day="${today}"]`).forEach((r) => r.classList.add('today'));

  // preview: forms don't send anything
  document.querySelectorAll('form[data-preview-form]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = f.querySelector('[data-form-note]'); if (n) n.textContent = 'This is a preview: the form goes live with the real site.';
  }));

  document.querySelectorAll('[data-year]').forEach((y) => (y.textContent = new Date().getFullYear()));
})();
