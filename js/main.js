/* Immaculate Pool Services: site scripts (no dependencies) */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var setNav = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', function () {
      setNav(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setNav(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') === 'true' && !nav.contains(e.target) && !toggle.contains(e.target)) {
        setNav(false);
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1100) setNav(false);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Reviews slider ---------- */
  var track = document.querySelector('.review-track');
  if (track) {
    var prev = document.querySelector('[data-slide="prev"]');
    var next = document.querySelector('[data-slide="next"]');
    var step = function () {
      var card = track.querySelector('.review');
      return card ? card.getBoundingClientRect().width + 14 : 300;
    };
    var update = function () {
      if (!prev || !next) return;
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- Gallery lightbox ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
  if (items.length) {
    var lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML =
      '<span class="lb-count" aria-live="polite"></span>' +
      '<button type="button" class="lb-btn lb-close" aria-label="Close photo viewer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
      '<button type="button" class="lb-btn lb-prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button type="button" class="lb-btn lb-next" aria-label="Next photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
    document.body.appendChild(lb);

    var lbImg = lb.querySelector('img');
    var lbCap = lb.querySelector('figcaption');
    var lbCount = lb.querySelector('.lb-count');
    var closeBtn = lb.querySelector('.lb-close');
    var current = 0;
    var opener = null;
    var all = items;

    var show = function (i) {
      current = (i + items.length) % items.length;
      var el = items[current];
      var thumb = el.querySelector('img');
      lbImg.src = el.getAttribute('data-lightbox');
      lbImg.alt = thumb ? thumb.alt : '';
      lbCap.textContent = el.getAttribute('data-caption') || '';
      lbCount.textContent = (current + 1) + ' / ' + items.length;
    };
    var open = function (el) {
      opener = document.activeElement;
      /* only step through photos the current filter is showing */
      items = all.filter(function (x) { var li = x.closest('li'); return !li || !li.hidden; });
      show(Math.max(0, items.indexOf(el)));
      lb.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    };
    var close = function () {
      lb.classList.remove('is-open');
      document.body.style.overflow = '';
      if (opener && opener.focus) opener.focus();
    };

    all.forEach(function (el) {
      el.addEventListener('click', function () { open(el); });
    });

    /* gallery filters */
    var filters = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var applyFilter = function (key) {
      filters.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-filter') === key ? 'true' : 'false'); });
      document.querySelectorAll('.gallery li').forEach(function (li) {
        li.hidden = key !== 'all' && (' ' + li.getAttribute('data-tags') + ' ').indexOf(' ' + key + ' ') === -1;
      });
    };
    filters.forEach(function (b) {
      b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
    });
    var brand = new URLSearchParams(window.location.search).get('brand');
    if (brand && filters.some(function (b) { return b.getAttribute('data-filter') === brand; })) applyFilter(brand);
    closeBtn.addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(current - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(current + 1); });

    /* click outside the photo closes */
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.tagName === 'FIGURE') close();
    });

    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(current - 1);
      else if (e.key === 'ArrowRight') show(current + 1);
      else if (e.key === 'Tab') {
        /* keep focus inside the viewer */
        var f = lb.querySelectorAll('button');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    /* swipe */
    var startX = 0, startY = 0;
    lb.addEventListener('touchstart', function (e) {
      startX = e.changedTouches[0].clientX;
      startY = e.changedTouches[0].clientY;
    }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(current + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* ---------- Quote forms (home + contact) ---------- */
  var rules = {
    name: function (v) { return v.trim().length >= 2 ? '' : 'Please enter your name.'; },
    phone: function (v) { return v.replace(/\D/g, '').length >= 8 ? '' : 'Please enter a phone number we can reach you on.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'; },
    suburb: function (v) { return v.trim().length >= 2 ? '' : 'Please enter your suburb.'; },
    service: function (v) { return v ? '' : 'Please choose the service you need.'; }
  };

  Array.prototype.forEach.call(document.querySelectorAll('form[data-quote]'), function (form) {
    var card = form.parentNode;
    var status = card.querySelector('.form-status');
    var success = card.querySelector('.form-success');
    var submit = form.querySelector('button[type="submit"]');

    /* preselect the service when arriving from a "quote" button, e.g. contact?service=heaters */
    var wanted = new URLSearchParams(window.location.search).get('service');
    var select = form.elements.service;
    if (wanted && select) {
      Array.prototype.forEach.call(select.options, function (o) {
        if (o.getAttribute('data-key') === wanted) select.value = o.value;
      });
    }

    var check = function (input) {
      var rule = rules[input.name];
      if (!rule) return true;
      var msg = rule(input.value);
      var field = input.closest('.field');
      var err = field.querySelector('.err');
      field.classList.toggle('has-error', !!msg);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg;
      return !msg;
    };

    Object.keys(rules).forEach(function (name) {
      var input = form.elements[name];
      if (!input) return;
      input.addEventListener('blur', function () { check(input); });
      input.addEventListener('input', function () {
        if (input.closest('.field').classList.contains('has-error')) check(input);
      });
      input.addEventListener('change', function () { check(input); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.className = 'form-status';
      status.textContent = '';

      var firstBad = null;
      Object.keys(rules).forEach(function (name) {
        var input = form.elements[name];
        if (input && !check(input) && !firstBad) firstBad = input;
      });
      if (firstBad) { firstBad.focus(); return; }

      var val = function (n) { var el = form.elements[n]; return el ? el.value.trim() : ''; };
      var lines = [
        'Hi Kyle, I would like a quote.',
        '',
        'Name: ' + val('name'),
        'Phone: ' + val('phone'),
        'Email: ' + val('email'),
        'Suburb: ' + val('suburb'),
        'Service: ' + val('service')
      ];
      if (val('message')) lines.push('', val('message'));
      var url = 'https://wa.me/61467667676?text=' + encodeURIComponent(lines.join('\n'));

      if (typeof window.IPS_TRACK_QUOTE_SUBMIT === 'function') {
        window.IPS_TRACK_QUOTE_SUBMIT(form);
      }

      var again = success.querySelector('.wa-again');
      if (again) again.href = url;
      var win = window.open(url, '_blank');
      if (!win) window.location.href = url;

      form.hidden = true;
      success.classList.add('is-shown');
      success.focus();
    });
  });

  /* ---------- Google reviews (live when configured) ---------- */
  (function () {
    var cfg = window.SITE_CONFIG || {};
    var id = (cfg.googlePlaceId || '').trim();
    if (!id) return;
    var enc = encodeURIComponent(id);
    document.querySelectorAll('[data-g-write]').forEach(function (a) {
      a.href = 'https://search.google.com/local/writereview?placeid=' + enc;
    });
    document.querySelectorAll('[data-g-all]').forEach(function (a) {
      a.href = 'https://search.google.com/local/reviews?placeid=' + enc;
    });
    var key = (cfg.googleApiKey || '').trim();
    var list = document.querySelector('[data-g-reviews]');
    if (!key || !window.fetch) return;
    fetch('https://places.googleapis.com/v1/places/' + enc + '?languageCode=en', {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,reviews' }
    }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        if (d.rating) document.querySelectorAll('[data-g-rating]').forEach(function (el) { el.textContent = d.rating.toFixed(1); });
        if (d.userRatingCount) document.querySelectorAll('[data-g-count]').forEach(function (el) { el.textContent = d.userRatingCount; });
        if (!list || !d.reviews) return;
        var good = d.reviews.filter(function (rv) { return rv.rating >= 4 && rv.text && rv.text.text; });
        if (!good.length) return;
        var tpl = list.querySelector('.review-li');
        var stars = tpl ? tpl.querySelector('.stars') : null;
        var frag = document.createDocumentFragment();
        good.forEach(function (rv) {
          var li = document.createElement('li'); li.className = 'review-li';
          var fig = document.createElement('figure'); fig.className = 'review';
          if (stars) {
            var st = stars.cloneNode(true), n = Math.round(rv.rating);
            st.setAttribute('aria-label', n + ' out of 5 stars');
            Array.prototype.slice.call(st.children, n).forEach(function (x) { x.remove(); });
            fig.appendChild(st);
          }
          var bq = document.createElement('blockquote');
          rv.text.text.split(/\n+/).forEach(function (t) { var p = document.createElement('p'); p.textContent = t; bq.appendChild(p); });
          var cap = document.createElement('figcaption');
          var who = ((rv.authorAttribution && rv.authorAttribution.displayName) || 'Google user').split(' ')[0];
          cap.appendChild(document.createTextNode(who));
          var sp = document.createElement('span'); sp.textContent = rv.relativePublishTimeDescription || 'Google review';
          cap.appendChild(sp);
          fig.appendChild(bq); fig.appendChild(cap); li.appendChild(fig); frag.appendChild(li);
        });
        /* keep the hand-copied reviews after the live ones, skipping any duplicates */
        var seen = good.map(function (rv) { return rv.text.text.slice(0, 40); });
        Array.prototype.forEach.call(list.querySelectorAll('.review-li'), function (li) {
          var t = li.querySelector('blockquote').textContent.trim().slice(0, 40);
          if (seen.some(function (x) { return x.trim() === t; })) li.remove();
        });
        list.insertBefore(frag, list.firstChild);
        list.scrollLeft = 0;
      }).catch(function () { /* keep the reviews already on the page */ });
  })();

  /* ---------- Footer year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
