// Lygon Street Tattoo Co: live open-now line (Melbourne time) and the "Choose your artist" picker.
(() => {
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // opening hours (Google Maps, 29 Nov 2026): every day 11 am to 5 pm. day 0 = Sunday, minutes from midnight
  const HOURS = { 0: [660, 1020], 1: [660, 1020], 2: [660, 1020], 3: [660, 1020], 4: [660, 1020], 5: [660, 1020], 6: [660, 1020] };
  const fmt = (m) => { const h = Math.floor(m / 60), mm = m % 60, h12 = ((h + 11) % 12) + 1; return `${h12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
  const melbourneNow = () => {
    try {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
      const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
      return day < 0 ? null : { day, min: (+p.hour % 24) * 60 + +p.minute };
    } catch { return null; } // no Melbourne time: keep the static line
  };
  const status = document.querySelector('[data-status]'), text = document.querySelector('[data-status-text]');
  const update = () => {
    const now = melbourneNow(); if (!now) return;
    if (status && text) {
      const t = HOURS[now.day]; let msg, open = false;
      if (now.min >= t[0] && now.min < t[1]) { open = true; msg = `Open now till ${fmt(t[1])}, walk-ins welcome`; }
      else if (now.min < t[0]) msg = `Opens today at ${fmt(t[0])}`;
      else msg = `Closed now, opens tomorrow at ${fmt(HOURS[(now.day + 1) % 7][0])}`;
      text.textContent = msg; status.classList.toggle('is-open', open);
    }
    document.querySelectorAll('.hours [data-day]').forEach((r) => r.classList.toggle('today', +r.dataset.day === now.day));
  };
  update();
  const tick = () => { update(); setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };
  setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });

  // Choose your artist: a tablist built on the plain stacked cards (without JS every card shows).
  const roster = document.querySelector('[data-roster]'), panels = document.querySelector('[data-panels]');
  if (roster && panels) {
    const tabs = [...roster.querySelectorAll('[role="tab"]')];
    const cards = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    cards.forEach((c, i) => { c.setAttribute('role', 'tabpanel'); c.setAttribute('aria-labelledby', tabs[i].id); c.tabIndex = 0; });
    document.documentElement.classList.add('js-tabs');
    roster.hidden = false;
    const select = (i, focus) => {
      tabs.forEach((t, j) => { const on = j === i; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; cards[j].hidden = !on; });
      const c = cards[i]; c.classList.remove('swap'); if (!reduce()) { void c.offsetWidth; c.classList.add('swap'); }
      if (focus) tabs[i].focus();
    };
    select(0);
    roster.addEventListener('click', (e) => {
      const t = e.target.closest('[role="tab"]'); if (!t) return;
      const i = tabs.indexOf(t); select(i);
      // on phones the card sits below the grid: bring its top into view if it's off screen
      const r = cards[i].getBoundingClientRect();
      if (r.top > innerHeight * 0.8) cards[i].scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
    });
    roster.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement); if (i < 0) return;
      const cols = getComputedStyle(roster).gridTemplateColumns.split(' ').length;
      const map = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + cols, ArrowUp: i - cols, Home: 0, End: tabs.length - 1 };
      if (!(e.key in map)) return;
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && cols >= tabs.length) return; // one row: let the page scroll
      e.preventDefault();
      let n = map[e.key]; if (n < 0) n = (n + tabs.length) % tabs.length; if (n >= tabs.length) n = n % tabs.length;
      select(n, true);
    });
  }
})();
