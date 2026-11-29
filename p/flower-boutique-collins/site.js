// Flower Boutique on Collins: live open/closed line (Melbourne time) and the "Order by text" builder.
(() => {
  // Google Maps hours, 29 Nov 2026. day 0 = Sunday. [open, close] minutes from midnight
  const HOURS = { 0: null, 1: [450, 1110], 2: [450, 1260], 3: [450, 1230], 4: [420, 1260], 5: [450, 1200], 6: [480, 1050] };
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

  // Order by text: the form writes the message; the link opens the phone's messages app with it.
  const form = document.querySelector('[data-builder]'), out = document.querySelector('[data-out]');
  if (form && out) {
    document.documentElement.classList.add('js-builder');
    form.hidden = false; out.hidden = false;
    const copy = out.querySelector('[data-copy]'), note = out.querySelector('[data-copy-note]');
    const msgEl = out.querySelector('[data-msg]'), sms = out.querySelector('[data-sms]'), suburb = form.querySelector('[data-suburb]');
    const val = (n) => (form.elements[n]?.value || '').trim();
    const build = () => {
      const delivery = val('how') === 'delivery';
      suburb.hidden = !delivery;
      const lines = [`Hi! I'd like to order flowers for ${val('occ')}.`, `Colours: ${val('col')}.`];
      if (val('budget')) lines.push(`Budget: ${val('budget')}.`);
      lines.push(delivery ? `Delivery${val('suburb') ? ' to ' + val('suburb') : ''}${val('when') ? ', ' + val('when') : ''}.` : `Pick-up${val('when') ? ' ' + val('when') : ''}.`);
      lines.push(val('name') ? `Thanks, ${val('name')}` : 'Thanks!');
      const msg = lines.join('\n');
      msgEl.textContent = msg;
      sms.href = `sms:+61423569377?&body=${encodeURIComponent(msg)}`; // ?&body= works on iOS and Android (LESSONS #2: test on real phones)
      return msg;
    };
    const live = document.querySelector('[data-live]');
    const say = (t) => { if (!live) return; live.textContent = ''; setTimeout(() => (live.textContent = t), 60); };
    form.addEventListener('input', () => { build(); note.textContent = ''; }); form.addEventListener('change', () => { build(); note.textContent = ''; });
    form.addEventListener('submit', (e) => e.preventDefault());
    build();
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(build()); note.textContent = 'Copied. Paste it into a text message.'; say('Message copied'); }
      catch { note.textContent = 'Copying isn’t available here. Select the message above and copy it.'; say('Copying is not available. Select the message and copy it.'); }
    });
  }
})();
