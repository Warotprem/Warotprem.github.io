// Welcome Tattoo: open-now line (Melbourne time), the get-what-you-get machine, flash zoom. Menu lives in main.js.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // hours (Google Maps, 29 Nov 2026): day 0 = Sunday, [open, close] in minutes
  const H = { 0: [660, 1020], 1: null, 2: [630, 1110], 3: [630, 1110], 4: [630, 1110], 5: [630, 1110], 6: [630, 1110] };
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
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
      const t = H[n.day]; let msg, open = false;
      if (t && n.min >= t[0] && n.min < t[1]) { open = true; msg = `Open now till ${fmt(t[1])}. Walk-ins welcome.`; }
      else if (t && n.min < t[0]) msg = `Opens today at ${fmt(t[0])}. Walk-ins welcome.`;
      else { let d = n.day, k = 0; do { d = (d + 1) % 7; k++; } while (!H[d] && k < 7); msg = `Closed now, opens ${k === 1 ? 'tomorrow' : DAYS[d]} at ${fmt(H[d][0])}.`; }
      text.textContent = msg; status.classList.toggle('is-open', open);
    }
    document.querySelectorAll('.hours [data-day]').forEach((r) => r.classList.toggle('today', +r.dataset.day === n.day));
  };
  update();
  const tick = () => { update(); setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };
  setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });

  // the get-what-you-get machine
  const machine = document.querySelector('[data-machine]'), btn = document.querySelector('[data-turn]');
  const picks = [...document.querySelectorAll('[data-pick]')];
  if (machine && btn && picks.length > 1) {
    let current = Math.max(0, picks.findIndex((p) => !p.hidden)), busy = false;
    const show = (i) => {
      picks.forEach((p, k) => { p.hidden = k !== i; p.classList.toggle('pop', k === i && !reduce); });
      current = i;
    };
    btn.addEventListener('click', () => {
      if (busy) return; busy = true;
      let next; do { next = Math.floor(Math.random() * picks.length); } while (next === current);
      const done = () => { show(next); machine.classList.remove('turning'); btn.textContent = 'Turn it again'; busy = false; };
      if (reduce) return done();
      machine.classList.remove('turning'); void machine.offsetWidth; machine.classList.add('turning');
      setTimeout(done, 1100);
    });
  }

  // flash wall: open a framed sheet larger in a native dialog
  const dlg = document.querySelector('[data-zoom-dialog]'), big = document.querySelector('[data-zoom-img]');
  if (dlg && big && typeof dlg.showModal === 'function') {
    let opener = null;
    document.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => {
      const img = b.querySelector('img');
      const srcs = (img.getAttribute('srcset') || '').split(',').map((s) => s.trim().split(' ')[0]).filter(Boolean);
      big.src = srcs[srcs.length - 1] || img.currentSrc || img.src;
      big.alt = img.alt; opener = b; dlg.showModal();
    }));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { big.removeAttribute('src'); opener?.focus(); });
  }
})();
