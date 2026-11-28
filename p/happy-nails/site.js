// HAPPY Beauty & Nailspa: open-now line (Melbourne time) and the Plan-your-visit receipt. Menu lives in main.js.
(() => {
  // hours (Google Maps, 29 Nov 2026): every day 9 am – 7 pm
  const OPEN = 540, CLOSE = 1140;
  const fmt = (m) => { const h = Math.floor(m / 60), mm = m % 60, h12 = ((h + 11) % 12) + 1; return `${h12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
  const melb = () => {
    try {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
      const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
      return day < 0 ? null : { day, min: (+p.hour % 24) * 60 + +p.minute };
    } catch { return null; }
  };
  const status = document.querySelector('[data-status]'), text = document.querySelector('[data-status-text]');
  const update = () => {
    const n = melb(); if (!n) return;
    if (status && text) {
      const open = n.min >= OPEN && n.min < CLOSE;
      text.textContent = open ? `Open now till ${fmt(CLOSE)}.` : n.min < OPEN ? `Opens today at ${fmt(OPEN)}.` : `Closed now, opens tomorrow at ${fmt(OPEN)}.`;
      status.classList.toggle('is-open', open);
    }
    document.querySelectorAll('.hours [data-day]').forEach((r) => r.classList.toggle('today', +r.dataset.day === n.day));
  };
  update();
  const tick = () => { update(); setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };
  setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });

  // menu groups: the h3 text becomes a disclosure button (JS only); phones start with only the first open
  const groups = [...document.querySelectorAll('[data-group]')];
  const setGroup = (g, open) => { const b = g.querySelector('.group-toggle'), body = g.querySelector('.group-body'); if (!b || !body) return; b.setAttribute('aria-expanded', open); body.hidden = !open; };
  groups.forEach((g) => {
    const h = g.querySelector('.group-h'), body = g.querySelector('.group-body'); if (!h || !body) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'group-toggle'; b.setAttribute('aria-controls', body.id);
    b.append(...h.childNodes); h.append(b);
    b.addEventListener('click', () => setGroup(g, b.getAttribute('aria-expanded') !== 'true'));
    setGroup(g, true);
  });
  if (matchMedia('(max-width: 899px)').matches) groups.forEach((g, i) => { if (i > 0) setGroup(g, false); });
  const openGroup = (id) => { const g = document.getElementById(id); if (g && g.matches('[data-group]')) setGroup(g, true); };
  document.querySelectorAll('.bubble-row a[href^="#m-"]').forEach((a) => a.addEventListener('click', () => (a.dataset.open || a.getAttribute('href').slice(1)).split(' ').forEach(openGroup)));
  if (location.hash.startsWith('#m-')) openGroup(location.hash.slice(1));

  // Plan your visit: Add buttons build a receipt with a from-total and rough time
  const receipt = document.querySelector('[data-receipt]');
  const list = document.querySelector('[data-receipt-items]'), total = document.querySelector('[data-receipt-total]');
  const clear = document.querySelector('[data-clear]');
  const buttons = [...document.querySelectorAll('[data-add]')];
  if (receipt && list && total && buttons.length) {
    buttons.forEach((b) => { b.hidden = false; });
    receipt.hidden = false; document.querySelectorAll('[data-js-only]').forEach((e) => { e.hidden = false; });
    const say = document.querySelector('[data-say]'), review = document.querySelector('[data-review]');
    const announce = (msg) => { if (say) { say.textContent = ''; setTimeout(() => { say.textContent = msg; }, 30); } };
    review?.addEventListener('click', () => { const on = review.getAttribute('aria-expanded') !== 'true'; review.setAttribute('aria-expanded', on); receipt.classList.toggle('show-items', on); review.textContent = on ? 'Hide selections' : 'Review selections'; });
    if ('ResizeObserver' in window) new ResizeObserver(([e]) => document.documentElement.style.setProperty('--receipt-h', Math.ceil(e.target.getBoundingClientRect().height) + 'px')).observe(receipt);
    const picked = new Map(); // name -> {min, price}
    const fmtTime = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`);
    const render = () => {
      list.replaceChildren();
      if (!picked.size) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = 'Nothing added yet.'; list.append(li); }
      let sum = 0, mins = 0;
      picked.forEach((v, name) => {
        sum += v.price; mins += v.min;
        const li = document.createElement('li'); const a = document.createElement('span'); const p = document.createElement('span');
        a.textContent = name; p.textContent = `$${v.price}`; p.className = 'num'; li.append(a, p); list.append(li);
      });
      total.textContent = `From $${sum} · about ${fmtTime(mins)}`;
      receipt.classList.toggle('has-items', picked.size > 0);
      if (clear) clear.hidden = picked.size === 0;
    };
    buttons.forEach((b) => b.addEventListener('click', () => {
      const li = b.closest('li'); const name = li.dataset.name;
      const removing = picked.has(name);
      if (removing) { picked.delete(name); b.setAttribute('aria-pressed', 'false'); }
      else { picked.set(name, { min: +li.dataset.min, price: +li.dataset.price }); b.setAttribute('aria-pressed', 'true'); }
      render(); announce(`${removing ? 'Removed' : 'Added'} ${name}. ${picked.size ? total.textContent + '.' : 'Nothing in your visit.'}`);
    }));
    clear?.addEventListener('click', () => { picked.clear(); buttons.forEach((b) => b.setAttribute('aria-pressed', 'false')); render(); announce('Visit cleared.'); buttons[0]?.focus(); });
    render();
  }
})();
