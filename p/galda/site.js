// Galda Smash Repairs: live open/closed line (Melbourne time) and the "What's the damage?" job-card tabs.
(() => {
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Google Maps hours, 29 Nov 2026: Mon–Fri 8:30 am–5 pm. day 0 = Sunday
  const HOURS = { 0: null, 1: [510, 1020], 2: [510, 1020], 3: [510, 1020], 4: [510, 1020], 5: [510, 1020], 6: null };
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const fmt = (m) => { const h = Math.floor(m / 60), mm = m % 60, h12 = ((h + 11) % 12) + 1; return `${h12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
  const now = () => {
    try {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
      const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
      return day < 0 ? null : { day, min: (+p.hour % 24) * 60 + +p.minute };
    } catch { return null; }
  };
  const status = document.querySelector('[data-status]'), text = document.querySelector('[data-status-text]');
  const update = () => {
    const n = now(); if (!n) return;
    if (status && text) {
      const t = HOURS[n.day]; let msg, open = false;
      if (t && n.min >= t[0] && n.min < t[1]) { open = true; msg = `Open now till ${fmt(t[1])}`; }
      else if (t && n.min < t[0]) msg = `Opens today at ${fmt(t[0])}`;
      else { let d = n.day, k = 0; do { d = (d + 1) % 7; k++; } while (!HOURS[d] && k < 7); msg = `Closed now, opens ${k === 1 ? 'tomorrow' : DAYS[d]} at ${fmt(HOURS[d][0])}`; }
      text.textContent = msg; status.classList.toggle('is-open', open);
    }
    document.querySelectorAll('.hours [data-day]').forEach((r) => r.classList.toggle('today', +r.dataset.day === n.day));
  };
  update();
  const tick = () => { update(); setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };
  setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });

  // What's the damage? tablist over plain cards (without JS every card shows).
  const list = document.querySelector('[data-jobs]');
  if (list) {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const cards = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    cards.forEach((c, i) => { c.setAttribute('role', 'tabpanel'); c.setAttribute('aria-labelledby', tabs[i].id); c.tabIndex = 0; });
    document.documentElement.classList.add('js-tabs');
    list.hidden = false;
    const select = (i, focus) => {
      tabs.forEach((t, j) => { const on = j === i; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; cards[j].hidden = !on; });
      const c = cards[i]; c.classList.remove('swap'); if (!reduce()) { void c.offsetWidth; c.classList.add('swap'); }
      if (focus) tabs[i].focus();
    };
    select(0);
    list.addEventListener('click', (e) => { const t = e.target.closest('[role="tab"]'); if (t) select(tabs.indexOf(t), true); });
    list.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement); if (i < 0) return;
      const map = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 };
      if (!(e.key in map)) return;
      e.preventDefault(); select(map[e.key], true);
    });
  }
})();
