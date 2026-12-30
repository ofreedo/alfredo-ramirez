/* dated notes (the winter special) take themselves down once their data-until time has passed */
document.querySelectorAll('[data-until]').forEach(function (el) {
  if (Date.now() >= Date.parse(el.getAttribute('data-until'))) el.remove();
});

/* a link to a FAQ answer (#faq-own) opens that <details> as well as scrolling to it */
(function () {
  function openTarget(hash) {
    var id = (hash || location.hash).slice(1), el = id && document.getElementById(id);
    if (el && el.tagName === 'DETAILS') el.open = true;
  }
  window.addEventListener('hashchange', function () { openTarget(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) openTarget(a.getAttribute('href'));
  });
  openTarget();
})();

/* Visit statistics. The Google tag (GA4 G-JCCFCRH0HW) in each page's <head> defines window.gtag only on the live
   domain, and not for browsers opted out with ?ga=off, so previews send nothing. Page views, scrolls and outbound
   clicks are counted by Google itself; this adds what it can't see: an inquiry sent (generate_lead), an email link
   tapped (click_to_email) and the buttons that offer something (cta_click: the free review, the winter special,
   an app). Email addresses and what visitors type never go to Google. privacy/index.html describes all of this;
   keep the two in step. */
var track = function (name, params) {
  if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
};
(function () {
  var where = function (el) {
    return el.closest('.bar') ? 'header' : el.closest('.menu') ? 'menu' : el.closest('.foot') ? 'footer'
      : (el.closest('section[id]') || {}).id || 'page';
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    if (/^mailto:/i.test(a.getAttribute('href'))) track('click_to_email', { link_location: where(a), link_text: 'email' });
    else if (a.hasAttribute('data-pick')) track('cta_click', {
      link_location: where(a),
      link_text: a.textContent.replace(/\s+/g, ' ').trim().slice(0, 80),
      offer: a.closest('.promo') ? 'winter_special' : a.getAttribute('data-pick')
    });
  }, true);
})();

(function () {
  var items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var status = btn.parentNode.querySelector('.copied');
      navigator.clipboard.writeText(btn.dataset.copy).then(function () {
        status.textContent = btn.getAttribute('data-copied') || 'Copied';
        setTimeout(function () { status.textContent = ''; }, 2000);
      });
    });
  });

  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();

  // Address pill: shows the path of the section in the middle of the screen (sections carry data-path).
  var where = document.querySelector('[data-where]');
  var pathed = document.querySelectorAll('main section[data-path]');
  var setWhere = null;
  if (where && pathed.length) {
    var pill = where.closest('.where');
    var spyLinks = document.querySelectorAll('.nav a[data-spy]');
    setWhere = function (section) {
      var path = section.getAttribute('data-path');
      where.textContent = path;
      pill.classList.toggle('root', !path);
      pill.setAttribute('href', '#' + section.id);
      spyLinks.forEach(function (a) {
        if (a.getAttribute('data-spy') === section.id) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    };
    if ('IntersectionObserver' in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) setWhere(e.target); });
      }, { rootMargin: '-40% 0px -55% 0px' });
      pathed.forEach(function (s) { spy.observe(s); });
    }
  }

  // Sticky bar: a hairline appears once the page has scrolled. At the very bottom, the last section
  // wins even if it's too short to reach the middle of a tall screen.
  var bar = document.getElementById('bar');
  if (bar) {
    var onScroll = function () {
      bar.classList.toggle('scrolled', window.scrollY > 4);
      if (setWhere && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        setWhere(pathed[pathed.length - 1]);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Menu sheet (phones and tablets).
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  if (menuBtn && menu) {
    var menuLabel = menuBtn.textContent, closeLabel = menuBtn.getAttribute('data-close') || 'Close';
    var setMenu = function (open) {
      menu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? closeLabel : menuLabel;
      document.body.classList.toggle('menu-open', open);
      if (open) { var first = menu.querySelector('a'); if (first) first.focus(); }
    };
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
    });
    var wide = window.matchMedia('(min-width: 1200px)');
    if (wide.addEventListener) wide.addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  // Inquiry form. With a Formspree address as its action it sends in the page and shows the thank-you
  // note; with a mailto: action it opens the visitor's email app with the message written out. Without
  // JavaScript the browser's own required/email checks and the plain action do the job. Messages come
  // from data- attributes, so the English and Spanish forms share this code.
  var form = document.querySelector('[data-inquiry]');
  if (form) {
    form.setAttribute('novalidate', '');
    var statusEl = form.querySelector('.form-status');
    var done = document.getElementById(form.id + '-done');
    var submit = form.querySelector('[type="submit"]');
    var needed = form.querySelectorAll('[data-required]');
    var looksLikeEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); };
    var check = function (el) {
      var v = el.value.trim(), msg = '';
      if (!v) msg = el.getAttribute('data-required');
      else if (el.type === 'email' && !looksLikeEmail(v)) msg = el.getAttribute('data-format');
      var err = document.getElementById(el.id + '-err');
      if (err) err.textContent = msg;
      if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
      return !msg;
    };
    needed.forEach(function (el) {
      el.addEventListener('input', function () { if (el.hasAttribute('aria-invalid')) check(el); });
      el.addEventListener('blur', function () { if (el.value.trim()) check(el); });
    });
    var say = function (text, bad) {
      statusEl.textContent = text || '';
      statusEl.classList.toggle('bad', !!bad);
    };
    var labelOf = function (el) {
      var l = el.closest('fieldset') ? el.closest('fieldset').querySelector('legend') : form.querySelector('label[for="' + el.id + '"]');
      if (!l) return el.name;
      var c = l.cloneNode(true), o = c.querySelector('.opt');
      if (o) o.remove();
      return c.textContent.trim();
    };
    // [name, label, value] for each filled field, in form order; the service boxes become one line
    var filled = function () {
      var out = [], picks = [], at = -1, first = null;
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.type === 'submit' || el.type === 'hidden' || el.name === '_gotcha') return;
        if (el.type === 'checkbox') {
          if (at < 0) { at = out.length; out.push(null); first = el; }
          if (el.checked) picks.push(el.value);
          return;
        }
        var v = el.value.trim();
        if (v) out.push([el.name, labelOf(el), v]);
      });
      if (at >= 0) out[at] = picks.length ? [first.name, labelOf(first), picks.join(', ')] : null;
      return out.filter(Boolean);
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [];
      needed.forEach(function (el) { if (!check(el)) bad.push(el); });
      if (bad.length) { say(''); bad[0].focus(); return; }
      var action = form.getAttribute('action') || '';
      var subject = form.querySelector('[name="_subject"]').value;
      var list = filled();
      // which service boxes were ticked (their short keys), never the visitor's words or contact details
      var lead = {
        form_language: document.documentElement.lang || 'en',
        services: Array.prototype.map.call(form.querySelectorAll('[data-key]:checked'), function (b) { return b.getAttribute('data-key'); }).join(',') || 'none',
        method: /^mailto:/i.test(action) ? 'email_app' : 'form'
      };
      if (/^mailto:/i.test(action)) {
        track('generate_lead', lead);
        var to = action.slice(7).split('?')[0];
        var body = list.map(function (f) { return f[1] + ': ' + f[2]; }).join('\n');
        window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        say(form.getAttribute('data-mailto'));
        return;
      }
      var data = new FormData();
      list.forEach(function (f) { data.append(f[0], f[2]); });
      form.querySelectorAll('input[type="hidden"], [name="_gotcha"]').forEach(function (h) { if (h.value) data.append(h.name, h.value); });
      submit.disabled = true;
      form.setAttribute('aria-busy', 'true');
      say(form.getAttribute('data-sending'));
      fetch(action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          track('generate_lead', lead);
          say('');
          form.hidden = true;
          if (done) { done.hidden = false; done.focus(); }
        })
        .catch(function () {
          say(form.getAttribute('data-failed'), true);
          statusEl.focus();
        })
        .then(function () {
          submit.disabled = false;
          form.removeAttribute('aria-busy');
        });
    });
  }

  // Links that offer a service (a free review, a move) tick its box in the form they lead to. A
  // data-note (the winter special) also starts the message, if the visitor hasn't written one yet.
  document.querySelectorAll('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () {
      var box = document.querySelector('[data-inquiry] [data-key="' + a.getAttribute('data-pick') + '"]');
      if (box) box.checked = true;
      var note = a.getAttribute('data-note'), msg = document.querySelector('[data-inquiry] textarea');
      if (note && msg && !msg.value.trim()) msg.value = note;
    });
  });
})();
