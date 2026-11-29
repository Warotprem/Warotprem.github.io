// Pinup Pooch: live open/closed line (Melbourne time) and "Book by text" (they book by phone/text only).
(() => {
  // Google Maps hours, 29 Nov 2026: Tue–Sat 9 am–5 pm. day 0 = Sunday
  const HOURS = { 0: null, 1: null, 2: [540, 1020], 3: [540, 1020], 4: [540, 1020], 5: [540, 1020], 6: [540, 1020] };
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

  // Book by text: the form writes the text; the button opens Messages with it (test on real phones, LESSONS #2).
  const form = document.querySelector('[data-builder]'), out = document.querySelector('[data-out]');
  if (form && out) {
    document.documentElement.classList.add('js-builder');
    form.hidden = false; out.hidden = false;
    const msgEl = out.querySelector('[data-msg]'), sms = out.querySelector('[data-sms]');
    const val = (n) => (form.elements[n]?.value || '').trim();
    const build = () => {
      const days = [...form.querySelectorAll('input[name="day"]:checked')].map((d) => d.value);
      const dog = val('dog');
      const lines = [`Hi Amanda! I'd like to book ${dog ? dog + ' (a ' + val('size') + ' dog)' : 'my ' + val('size') + ' dog'} in for ${val('svc')}.`];
      if (days.length) lines.push(`Days that suit me: ${days.join(', ')}.`);
      if (form.elements.nervous.checked) lines.push('Just so you know, they get nervous at the groomer.');
      lines.push(val('name') ? `Thanks, ${val('name')}` : 'Thanks!');
      const msg = lines.join('\n');
      msgEl.textContent = msg;
      sms.href = `sms:+61421804547?&body=${encodeURIComponent(msg)}`;
    };
    form.addEventListener('input', build); form.addEventListener('change', build);
    form.addEventListener('submit', (e) => e.preventDefault());
    build();
  }
})();
