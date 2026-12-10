/* Shalom Hellas — site behavior. Settings live in site-config.js. */
(function () {
  'use strict';
  var C = window.SH_CONFIG || {};
  var TZ = 'America/New_York';

  // ---------- helpers ----------
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') n.className = attrs[k]; else n.setAttribute(k, attrs[k]);
    });
    if (text != null) n.textContent = text;
    return n;
  }
  function safeUrl(u) { return /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : ''; }
  function notice(container, message, linkText, linkHref) {
    container.innerHTML = '';
    var box = el('div', { class: 'notice' });
    box.appendChild(document.createTextNode(message + ' '));
    if (linkText && linkHref) box.appendChild(el('a', { href: linkHref }, linkText));
    container.appendChild(box);
  }
  function parseCsv(text) {
    var rows = [], row = [], field = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (c === '"') q = false;
        else field += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else if (c !== '\r') field += c;
    }
    if (field || row.length) { row.push(field); rows.push(row); }
    var head = (rows.shift() || []).map(function (h) { return h.trim().toLowerCase(); });
    return rows.filter(function (r) { return r.join('').trim(); }).map(function (r) {
      var o = {}; head.forEach(function (h, j) { o[h] = (r[j] || '').trim(); }); return o;
    });
  }
  function fmtDate(d, opts) { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: TZ }, opts)).format(d); }
  function parseDay(s) { var d = new Date(s + 'T12:00:00'); return isNaN(d) ? null : d; }

  // ---------- navigation ----------
  var btn = $('.menu-button'), nav = $('#site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // ---------- calendar links and embed ----------
  var calId = (C.calendarId || '').trim();
  $all('[data-cal-google]').forEach(function (a) {
    if (calId) a.href = 'https://calendar.google.com/calendar/u/0/r?cid=' + encodeURIComponent(calId);
    else a.href = 'events.html#subscribe';
  });
  $all('[data-cal-ical]').forEach(function (a) {
    if (calId) a.href = 'webcal://calendar.google.com/calendar/ical/' + encodeURIComponent(calId) + '/public/basic.ics';
    else a.href = 'events.html#subscribe';
  });
  $all('[data-cal-embed]').forEach(function (holder) {
    if (!calId) { notice(holder, 'The program calendar will appear here once its Google Calendar ID is added to site-config.js.'); return; }
    var mobile = window.matchMedia('(max-width: 759px)').matches;
    var src = 'https://calendar.google.com/calendar/embed?src=' + encodeURIComponent(calId) +
      '&ctz=' + encodeURIComponent(TZ) + '&mode=' + (mobile ? 'AGENDA' : 'MONTH') +
      '&showPrint=0&showTitle=0&showTabs=1&showCalendars=0&color=%230E3A75';
    holder.innerHTML = '';
    holder.appendChild(el('iframe', { class: 'calendar-frame', src: src, title: 'Shalom Hellas events calendar', loading: 'lazy' }));
  });

  // ---------- Eventbrite ----------
  var eb = safeUrl(C.eventbriteOrganizerUrl);
  $all('[data-eventbrite]').forEach(function (a) {
    if (eb) { a.href = eb; return; }
    var wrap = a.closest('[data-eventbrite-wrap]');
    (wrap || a).hidden = true;
  });

  // ---------- upcoming events (needs calendarId + googleApiKey) ----------
  $all('[data-upcoming]').forEach(function (list) {
    var max = parseInt(list.getAttribute('data-upcoming'), 10) || 3;
    var key = (C.googleApiKey || '').trim();
    if (!calId || !key) { notice(list, 'Upcoming events will be listed here.', 'See the full calendar', 'events.html'); return; }
    var url = 'https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(calId) +
      '/events?singleEvents=true&orderBy=startTime&maxResults=' + max +
      '&timeMin=' + encodeURIComponent(new Date().toISOString()) + '&key=' + encodeURIComponent(key);
    fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
      var items = data.items || [];
      list.innerHTML = '';
      if (!items.length) { notice(list, 'New events are being scheduled. Subscribe to the calendar to hear first.', 'Subscribe', 'events.html#subscribe'); return; }
      items.forEach(function (ev) {
        var allDay = !!(ev.start && ev.start.date);
        var start = allDay ? parseDay(ev.start.date) : new Date(ev.start.dateTime);
        var card = el('article', { class: 'event' });
        var date = el('div', { class: 'event-date', 'aria-hidden': 'true' });
        date.appendChild(el('span', { class: 'm' }, fmtDate(start, { month: 'short' })));
        date.appendChild(el('span', { class: 'd' }, fmtDate(start, { day: 'numeric' })));
        var body = el('div', { class: 'event-body' });
        body.appendChild(el('h3', { class: 'event-title' }, ev.summary || 'Shalom Hellas event'));
        var when = fmtDate(start, { weekday: 'long', month: 'long', day: 'numeric' }) + (allDay ? '' : ', ' + fmtDate(start, { hour: 'numeric', minute: '2-digit' }));
        body.appendChild(el('span', { class: 'event-meta' }, when + (ev.location ? ' · ' + ev.location : '')));
        var m = String(ev.description || '').match(/https?:\/\/[^\s"'<>]+/);
        var link = m ? safeUrl(m[0].replace(/&amp;/g, '&')) : safeUrl(ev.htmlLink);
        if (link) body.appendChild(el('a', { href: link }, m ? 'Tickets and RSVP' : 'Event details'));
        card.appendChild(date); card.appendChild(body); list.appendChild(card);
      });
    }).catch(function () { notice(list, 'Upcoming events could not be loaded right now.', 'See the full calendar', 'events.html'); });
  });

  // ---------- press (Google Sheet CSV) ----------
  $all('[data-press]').forEach(function (list) {
    var limit = parseInt(list.getAttribute('data-press'), 10) || 0;
    var src = safeUrl(C.pressCsvUrl);
    if (!src) { notice(list, 'Press coverage will be collected here as it appears.'); return; }
    fetch(src).then(function (r) { return r.text(); }).then(function (t) {
      var rows = parseCsv(t).filter(function (r) { return safeUrl(r.link) && r.headline; });
      rows.sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); });
      if (limit) rows = rows.slice(0, limit);
      list.innerHTML = '';
      if (!rows.length) { notice(list, 'Press coverage will be collected here as it appears.'); return; }
      var ul = el('ul', { class: 'press-list' });
      rows.forEach(function (r) {
        var li = el('li', { class: 'press-item' });
        var d = parseDay(r.date);
        li.appendChild(el('div', { class: 'meta' }, [r.outlet, d ? fmtDate(d, { month: 'long', day: 'numeric', year: 'numeric' }) : ''].filter(Boolean).join(' · ')));
        li.appendChild(el('a', { href: safeUrl(r.link) }, r.headline));
        ul.appendChild(li);
      });
      list.appendChild(ul);
    }).catch(function () { notice(list, 'Press coverage could not be loaded right now.'); });
  });

  // ---------- photo albums (Google Sheet CSV) ----------
  $all('[data-photos]').forEach(function (grid) {
    var src = safeUrl(C.photosCsvUrl);
    if (!src) { notice(grid, 'Photo albums from each event will be posted here.'); return; }
    fetch(src).then(function (r) { return r.text(); }).then(function (t) {
      var rows = parseCsv(t).filter(function (r) { return safeUrl(r.album_link) && r.event; });
      rows.sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); });
      grid.innerHTML = '';
      if (!rows.length) { notice(grid, 'Photo albums from each event will be posted here.'); return; }
      rows.forEach(function (r) {
        var a = el('a', { class: 'album', href: safeUrl(r.album_link) });
        var cover = el('div', { class: 'cover' });
        var img = safeUrl(r.cover_image);
        if (img) cover.appendChild(el('img', { src: img, alt: 'Photo from ' + r.event, loading: 'lazy' }));
        else cover.appendChild(el('img', { class: 'placeholder', src: 'assets/mark-reversed.svg', alt: '' }));
        var info = el('div', { class: 'info' });
        info.appendChild(el('strong', null, r.event));
        var d = parseDay(r.date);
        info.appendChild(el('span', null, (d ? fmtDate(d, { month: 'long', day: 'numeric', year: 'numeric' }) + ' · ' : '') + 'View album'));
        a.appendChild(cover); a.appendChild(info); grid.appendChild(a);
      });
    }).catch(function () { notice(grid, 'Photo albums could not be loaded right now.'); });
  });

  // ---------- newsletter ----------
  $all('form[data-newsletter]').forEach(function (form) {
    var action = safeUrl(C.newsletterActionUrl);
    var input = $('input[type="email"]', form);
    var msg = $('.form-message', form);
    if (action) { form.action = action; form.method = 'post'; form.target = '_blank'; input.name = C.newsletterEmailFieldName || 'EMAIL'; }
    form.addEventListener('submit', function (e) {
      if (!action) { e.preventDefault(); if (msg) msg.textContent = 'Newsletter signup opens soon. Thank you for your interest!'; }
    });
  });

  // ---------- footer links from settings ----------
  $all('[data-footer-links]').forEach(function (ul) {
    var links = [{ name: 'Sephardic Brotherhood', url: C.brotherhoodUrl }].concat(C.social || []);
    if (eb) links.push({ name: 'Eventbrite', url: eb });
    links.forEach(function (l) {
      var u = safeUrl(l.url); if (!u) return;
      var li = el('li'); li.appendChild(el('a', { href: u }, l.name)); ul.appendChild(li);
    });
  });
  $all('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
})();
