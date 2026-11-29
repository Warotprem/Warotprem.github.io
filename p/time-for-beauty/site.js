// Time for Beauty Fitzroy: live open/closed line (Melbourne time) and "Build your set" (Setmore prices).
(() => {
  // Google Maps hours, 29 Nov 2026. day 0 = Sunday. [open, close] minutes from midnight
  const HOURS = { 0: [600, 1050], 1: [600, 1200], 2: [600, 1200], 3: [600, 1200], 4: [600, 1200], 5: [600, 1200], 6: [600, 1050] };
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
      if (n.min >= t[0] && n.min < t[1]) { open = true; msg = `Open now till ${fmt(t[1])}`; }
      else if (n.min < t[0]) msg = `Opens today at ${fmt(t[0])}`;
      else msg = `Closed now, opens tomorrow at ${fmt(HOURS[(n.day + 1) % 7][0])}`;
      text.textContent = msg; status.classList.toggle('is-open', open);
    }
    document.querySelectorAll('.hours [data-day]').forEach((r) => r.classList.toggle('today', +r.dataset.day === n.day));
  };
  update();
  const tick = () => { update(); setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };
  setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });

  // Build your set: one base (radio) + any finishes (checkboxes) + optional express manicure for gel/SNS/acrylic.
  const form = document.querySelector('[data-builder]'), tally = document.querySelector('[data-tally]');
  if (form && tally) {
    document.documentElement.classList.add('js-builder');
    form.hidden = false; tally.hidden = false;
    const list = tally.querySelector('[data-list]'), total = tally.querySelector('[data-total]');
    const maniRow = form.querySelector('[data-mani-row]'), mani = form.elements.mani;
    const live = document.querySelector('[data-live]');
    let lastTotal = null, t;
    const render = () => {
      const base = form.querySelector('input[name="base"]:checked');
      const canMani = base.dataset.mani === '1';
      maniRow.hidden = !canMani; let dropped = false; if (!canMani && mani.checked) { mani.checked = false; dropped = true; }
      const items = [[base.dataset.name, +base.value]];
      const fin = form.querySelector('input[name="fin"]:checked'); if (fin && +fin.value) items.push([fin.dataset.name, +fin.value]);
      form.querySelectorAll('input[name="ext"]:checked').forEach((f) => items.push([f.dataset.name, +f.value]));
      if (mani.checked) items.push(['Express manicure', 10]);
      list.replaceChildren(...items.map(([n, p], i) => { const li = document.createElement('li'); const a = document.createElement('span'); a.textContent = n; const b = document.createElement('span'); b.className = 'num'; b.textContent = (i ? '+$' : '$') + p; li.append(a, b); return li; }));
      const sum = items.reduce((s, [, p]) => s + p, 0);
      total.textContent = '$' + sum;
      if (live && lastTotal !== null && sum !== lastTotal) { clearTimeout(t); live.textContent = ''; const note = dropped ? ' (express manicure removed: not offered with shellac)' : ''; t = setTimeout(() => { live.textContent = `Estimated total ${total.textContent}${note}`; }, 400); }
      lastTotal = sum;
    };
    form.addEventListener('change', render);
    form.addEventListener('submit', (e) => e.preventDefault());
    render();
  }
})();
