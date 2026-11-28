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

  // menu fold-outs: on phones start with only the first group open; bubbles open their group
  const groups = [...document.querySelectorAll('[data-group]')];
  if (groups.length && matchMedia('(max-width: 899px)').matches) groups.forEach((g, i) => { if (i > 0) g.open = false; });
  const openGroup = (id) => { const g = document.getElementById(id); if (g && g.tagName === 'DETAILS') g.open = true; };
  document.querySelectorAll('.bubble-row a[href^="#m-"]').forEach((a) => a.addEventListener('click', () => openGroup(a.getAttribute('href').slice(1))));
  if (location.hash.startsWith('#m-')) openGroup(location.hash.slice(1));

  // Plan your visit: Add buttons build a receipt with a from-total and rough time
  const receipt = document.querySelector('[data-receipt]');
  const list = document.querySelector('[data-receipt-items]'), total = document.querySelector('[data-receipt-total]');
  const clear = document.querySelector('[data-clear]');
  const buttons = [...document.querySelectorAll('[data-add]')];
  if (receipt && list && total && buttons.length) {
    buttons.forEach((b) => { b.hidden = false; });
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
      if (picked.has(name)) { picked.delete(name); b.setAttribute('aria-pressed', 'false'); }
      else { picked.set(name, { min: +li.dataset.min, price: +li.dataset.price }); b.setAttribute('aria-pressed', 'true'); }
      render();
    }));
    clear?.addEventListener('click', () => { picked.clear(); buttons.forEach((b) => b.setAttribute('aria-pressed', 'false')); render(); buttons[0]?.focus(); });
    render();
  }
})();
