/* ==========================================================================
   Trek Uganda Wildlife Safaris: Inner page renderers
   Uses helpers from js/site.js (window.TU) and content from js/data.js.
   ========================================================================== */
(function () {
  'use strict';
  var T = window.TU, D = T.data, S = T.settings;
  var $ = T.$, $$ = T.$$, esc = T.esc, pad = T.pad, icon = T.icon, fmtUsd = T.fmtUsd, fmtUgx = T.fmtUgx;
  var page = document.body.getAttribute('data-page');
  var PKGS = D.packages || [], DESTS = D.destinations || [], EXPS = D.experiences || [];
  var POSTS = D.blogPosts || [], GALLERY = D.gallery || [];
  var SHOW = T.showPrices;
  var UGX_RATE = 3700; // fallback rate used only when a package has no UGX price

  function h(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content; }
  function setTitle(t) { document.title = t + ' | Trek Uganda Wildlife Safaris'; }
  function setMeta(desc) { var m = $('meta[name="description"]'); if (m && desc) m.setAttribute('content', desc); }
  /* Per-item SEO for pages filled in by JavaScript (search engines run it):
     canonical URL, share tags and structured data. */
  var SITE_URL = (($('meta[name="site-url"]') || {}).content || location.origin).replace(/\/+$/, '');
  function setAttr(sel, attr, val) { var el = $(sel); if (el && val) el.setAttribute(attr, val); }
  function setSeo(o) {
    var url = SITE_URL + '/' + o.path;
    var title = o.title + ' | Trek Uganda Wildlife Safaris';
    var img = o.image ? SITE_URL + '/' + o.image.replace(/^\//, '') : '';
    setAttr('link[rel="canonical"]', 'href', url);
    setAttr('meta[property="og:url"]', 'content', url);
    setAttr('meta[property="og:title"]', 'content', title);
    setAttr('meta[name="twitter:title"]', 'content', title);
    setAttr('meta[property="og:description"]', 'content', o.description);
    setAttr('meta[name="twitter:description"]', 'content', o.description);
    if (o.type) setAttr('meta[property="og:type"]', 'content', o.type);
    (o.schema || []).forEach(function (s) {
      var tag = document.createElement('script');
      tag.type = 'application/ld+json';
      tag.text = JSON.stringify(s);
      document.head.appendChild(tag);
    });
  }
  function crumbsLd(list) {
    return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/']].concat(list).map(function (x, i) {
      return { '@type': 'ListItem', position: i + 1, name: x[0], item: SITE_URL + x[1] };
    }) };
  }
  function heroHtml(o) {
    return '<section class="page-hero' + (o.cls ? ' ' + o.cls : '') + '">' +
      '<img class="page-hero-bg" src="' + esc(o.img) + '" alt="" data-parallax />' +
      '<div class="wrap">' +
        '<nav class="crumbs reveal" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span>' +
          '<a href="' + o.parentHref + '">' + esc(o.parent) + '</a><span aria-hidden="true">/</span><span>' + esc(o.crumb) + '</span></nav>' +
        (o.kicker ? '<p class="kicker kicker-light reveal">' + esc(o.kicker) + '</p>' : '') +
        '<h1 class="page-title reveal">' + o.h1 + '</h1>' +
        (o.lede ? '<p class="page-lede reveal">' + esc(o.lede) + '</p>' : '') +
        (o.extra || '') +
      '</div></section>';
  }
  function ctaBand(title, text, primaryHref) {
    return '<section class="section-sm"><div class="wrap"><div class="cta-band reveal"><div><h2>' + title + '</h2><p>' + esc(text) + '</p></div>' +
      '<div class="actions"><a href="' + (primaryHref || 'book.html') + '" class="btn btn-sun">Plan my safari <i class="arrow"></i></a>' +
      '<a href="' + T.waLink() + '" target="_blank" rel="noopener noreferrer" class="btn btn-ghost-light">Chat on WhatsApp</a></div></div></div></section>';
  }
  function notFound(kind, href, label) {
    $('#page-root').innerHTML =
      '<section class="page-hero page-hero-plain"><span class="page-hero-word" aria-hidden="true">404</span><div class="wrap">' +
      '<p class="kicker kicker-light">Not found</p><h1 class="page-title">We couldn\'t find that <em>' + kind + '</em></h1>' +
      '<div class="hero-ctas"><a href="' + href + '" class="btn btn-sun">' + label + ' <i class="arrow"></i></a></div></div></section>';
  }
  function expBySlug(slug) { return EXPS.filter(function (e) { return e.slug === slug; })[0]; }
  function destBySlug(slug) { return DESTS.filter(function (d) { return d.slug === slug; })[0]; }
  function priceUgx(p) { return p.priceUgx || p.priceUsd * UGX_RATE; }

  /* Simple accessible form validation */
  function validate(form) {
    var first = null;
    $$('.field', form).forEach(function (f) { f.classList.remove('is-invalid'); var e = $('.err', f); if (e) e.remove(); });
    $$('input[required], textarea[required], select[required]', form).forEach(function (inp) {
      var ok = inp.value.trim() !== '' && (inp.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim()));
      if (!ok) {
        var f = inp.closest('.field');
        f.classList.add('is-invalid');
        f.insertAdjacentHTML('beforeend', '<span class="err" role="alert">' + (inp.value.trim() === '' ? 'This field is required' : 'Please enter a valid email') + '</span>');
        if (!first) first = inp;
      }
    });
    if (first) { first.focus(); first.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    return !first;
  }
  /* Sends an enquiry to the API (/api/inquiries).
     Resolves to { ok: true, reference } when saved, { ok: false, fields } when the
     server rejects a field, or { ok: false, offline: true } when it can't be reached. */
  var API_INQUIRIES = S.inquiriesEndpoint || '/api/inquiries';
  function prepareForm(form) {
    // Honeypot field (hidden from people) and the time the form was opened.
    if (!form.querySelector('[name="website"]')) {
      form.insertAdjacentHTML('beforeend', '<div class="hp" aria-hidden="true"><label>Leave this empty<input type="text" name="website" tabindex="-1" autocomplete="off" /></label></div>');
    }
    form.dataset.started = String(Date.now());
  }
  function showFieldErrors(form, fields, map) {
    var first = null;
    Object.keys(fields || {}).forEach(function (k) {
      var inp = map[k] && $('#' + map[k]);
      if (!inp) return;
      var f = inp.closest('.field');
      f.classList.add('is-invalid');
      f.insertAdjacentHTML('beforeend', '<span class="err" role="alert">' + esc(fields[k]) + '</span>');
      if (!first) first = inp;
    });
    if (first) { first.focus(); first.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }
  function submitInquiry(form, payload, map) {
    var btn = form.querySelector('[type="submit"]');
    var label = btn.innerHTML;
    var note = form.querySelector('.form-error');
    if (note) note.remove();
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" aria-hidden="true"></span>Sending…';
    payload.website = (form.querySelector('[name="website"]') || {}).value || '';
    payload.started_at = Number(form.dataset.started) || 0;
    payload.source_page = location.pathname;
    return fetch(API_INQUIRIES, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.ok && data.reference) return { ok: true, reference: data.reference };
        if (res.status === 422) { showFieldErrors(form, data.fields, map); return { ok: false, fields: data.fields }; }
        return { ok: false, offline: true };
      });
    }).catch(function () {
      return { ok: false, offline: true };
    }).then(function (r) {
      btn.disabled = false;
      btn.innerHTML = label;
      return r;
    });
  }
  function offlineNote(form, waHref, mailHref) {
    form.insertAdjacentHTML('beforeend',
      '<div class="form-error" role="alert"><strong>We couldn\'t send this right now.</strong> Please try again in a moment, or send it straight to our team:' +
      '<div class="hero-ctas" style="margin-top:14px"><a class="btn btn-wa" target="_blank" rel="noopener noreferrer" href="' + waHref + '">' + icon('chat') + 'Send via WhatsApp</a>' +
      (S.contactEmail ? '<a class="btn btn-outline" href="' + mailHref + '">' + icon('mail') + 'Send via email</a>' : '') + '</div></div>');
    form.querySelector('.form-error').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* ======================================================================
     SAFARIS LIST
     ====================================================================== */
  function safarisPage() {
    var grid = $('#pkg-grid'), q = $('#f-q'), exp = $('#f-exp'), dur = $('#f-dur'), sort = $('#f-sort');
    var parks = $('#f-parks'), count = $('#pkg-count'), empty = $('#pkg-empty');
    EXPS.forEach(function (e) { exp.add(new Option(e.title, e.title)); });
    if (!SHOW) $$('option[value^="price"]', sort).forEach(function (o) { o.remove(); });
    var activePark = '';
    var parkList = [{ key: '', label: 'All parks' }].concat(DESTS.map(function (d) { return { key: T.destKey(d), label: T.destKey(d), slug: d.slug }; }));
    parks.innerHTML = parkList.map(function (p) { return '<button type="button" class="fchip" data-park="' + esc(p.key) + '">' + esc(p.label) + '</button>'; }).join('');

    // Pre-fill from homepage search (?destination=slug&experience=slug&q=)
    var pd = T.param('destination'), pe = T.param('experience'), pq = T.param('q');
    if (pd && destBySlug(pd)) activePark = T.destKey(destBySlug(pd));
    if (pe && expBySlug(pe)) exp.value = expBySlug(pe).title;
    if (pq) q.value = pq;

    function render() {
      var term = q.value.trim().toLowerCase();
      var list = PKGS.filter(function (p) {
        var custom = p.slug === 'custom-uganda-safari';
        var hay = (p.title + ' ' + p.shortDescription + ' ' + p.destinationsSummary + ' ' + (p.experienceTags || []).join(' ')).toLowerCase();
        if (term && hay.indexOf(term) === -1) return false;
        if (exp.value && !custom && (p.experienceTags || []).indexOf(exp.value) === -1) return false;
        if (dur.value && !custom) {
          var d = p.durationDays;
          if (dur.value === '3-4' && (d < 3 || d > 4)) return false;
          if (dur.value === '5-7' && (d < 5 || d > 7)) return false;
          if (dur.value === '8+' && d < 8) return false;
        }
        if (activePark && !custom && (p.destinationsSummary + ' ' + p.title).toLowerCase().indexOf(activePark.toLowerCase()) === -1) return false;
        return true;
      });
      var by = sort.value;
      list.sort(function (a, b) {
        var ac = a.slug === 'custom-uganda-safari', bc = b.slug === 'custom-uganda-safari';
        if (ac !== bc) return ac ? 1 : -1; // custom always last
        if (by === 'price-asc') return a.priceUsd - b.priceUsd;
        if (by === 'price-desc') return b.priceUsd - a.priceUsd;
        if (by === 'days-asc') return a.durationDays - b.durationDays;
        if (by === 'days-desc') return b.durationDays - a.durationDays;
        return 0;
      });
      grid.innerHTML = list.map(function (p, i) { return '<div class="fade-up" style="--d:' + (i * 0.06) + 's;display:flex">' + T.packageCard(p) + '</div>'; }).join('');
      $$('.pkg-card', grid).forEach(function (c) { c.style.flex = '1'; });
      var real = list.filter(function (p) { return p.slug !== 'custom-uganda-safari'; }).length;
      count.innerHTML = '<strong>' + real + '</strong> sample ' + (real === 1 ? 'itinerary' : 'itineraries') + ' + custom option';
      empty.hidden = real > 0;
      if (!real) { grid.innerHTML = ''; count.innerHTML = '<strong>0</strong> itineraries'; }
      $$('.fchip', parks).forEach(function (b) { b.classList.toggle('is-active', b.dataset.park === activePark); b.setAttribute('aria-pressed', String(b.dataset.park === activePark)); });
    }
    parks.addEventListener('click', function (e) { var b = e.target.closest('.fchip'); if (!b) return; activePark = b.dataset.park; render(); });
    [q, exp, dur, sort].forEach(function (el) { el.addEventListener('input', render); el.addEventListener('change', render); });
    $('#pkg-reset').addEventListener('click', function () { q.value = ''; exp.value = ''; dur.value = ''; sort.value = 'featured'; activePark = ''; render(); });
    render();
  }

  /* ======================================================================
     SAFARI DETAIL
     ====================================================================== */
  function safariDetailPage() {
    var slug = T.param('slug');
    var p = PKGS.filter(function (x) { return x.slug === slug; })[0] || (slug ? null : PKGS[0]);
    if (!p) return notFound('safari', 'safaris.html', 'See all safaris');
    setTitle(p.title); setMeta(p.shortDescription);
    var tripPath = 'safari-detail.html?slug=' + encodeURIComponent(p.slug);
    setSeo({ path: tripPath, title: p.title, description: p.shortDescription, image: T.pkgImage(p), schema: [
      { '@context': 'https://schema.org', '@type': 'TouristTrip', name: p.title, description: p.shortDescription,
        url: SITE_URL + '/' + tripPath, image: SITE_URL + '/' + T.pkgImage(p), touristType: ['Wildlife lovers', 'Nature travellers'],
        provider: { '@id': SITE_URL + '/#organization' },
        itinerary: { '@type': 'ItemList', itemListElement: (p.days || []).map(function (d, i) {
          return { '@type': 'ListItem', position: i + 1, item: { '@type': 'TouristAttraction', name: d.title || ('Day ' + (i + 1)) } };
        }) } },
      crumbsLd([['Safaris', '/safaris.html'], [p.title, '/' + tripPath]])
    ] });
    var custom = !p.priceUsd;
    var tierNames = ['Luxury', 'Mid-range', 'Classic'];
    var tierIcons = ['sun', 'home', 'leaf'];

    var meta = '<div class="hero-meta reveal">' +
      '<span class="chip">' + icon('clock') + esc(T.pkgDays(p)) + '</span>' +
      '<span class="chip">' + icon('pin') + esc(p.destinationsSummary) + '</span>' +
      (SHOW ? '<span class="chip chip-solid">' + esc(T.pkgPrice(p)) + '</span>' : '') + '</div>';

    var days = (p.days || []).map(function (d, i) {
      return '<details class="day"' + (i === 0 ? ' open' : '') + '>' +
        '<summary><span class="day-n"><small>DAY</small>' + d.dayNumber + '</span>' + esc(d.title) + '</summary>' +
        '<div class="day-body"><p>' + esc(d.description) + '</p>' +
          ((d.activities || []).length ? '<div class="day-acts">' + d.activities.map(function (a) { return '<span class="tag">' + esc(a) + '</span>'; }).join('') + '</div>' : '') +
          '<div class="day-meta">' +
            (d.meals ? '<span>' + icon('meal') + esc(d.meals) + '</span>' : '') +
            (d.accommodation ? '<span>' + icon('bed') + esc(d.accommodation) + '</span>' : '') +
          '</div></div></details>';
    }).join('');
    // Move the number badge outside the card for the timeline look
    var list = function (arr, cls, ic) {
      return '<ul class="ilist ' + (cls || '') + '">' + (arr || []).map(function (x) { return '<li><span class="ic">' + icon(ic) + '</span><span>' + esc(x) + '</span></li>'; }).join('') + '</ul>';
    };
    var similar = PKGS.filter(function (x) {
      return x.slug !== p.slug && (x.experienceTags || []).some(function (t) { return (p.experienceTags || []).indexOf(t) !== -1; });
    }).slice(0, 3);
    if (similar.length < 3) similar = similar.concat(PKGS.filter(function (x) { return x.slug !== p.slug && similar.indexOf(x) === -1; })).slice(0, 3);

    var bookHref = 'book.html?package=' + encodeURIComponent(p.slug);
    var waMsg = 'Hello Trek Uganda, I am interested in the "' + p.title + '" safari. Could you share availability and a quote?';

    $('#page-root').innerHTML =
      heroHtml({ img: T.pkgImage(p), parent: 'Safaris', parentHref: 'safaris.html', crumb: T.shortTitle(p), kicker: (p.experienceTags || []).slice(0, 2).join(' · '), h1: esc(p.title), extra: meta }) +
      '<div class="subnav-wrap"><nav class="wrap subnav" id="subnav" aria-label="Sections">' +
        '<a href="#overview">Overview</a><a href="#itinerary">Itinerary</a><a href="#stays">Where you\'ll stay</a><a href="#included">What\'s included</a><a href="#info">Good to know</a><a href="#similar">Similar safaris</a>' +
      '</nav></div>' +
      '<section class="section-sm"><div class="wrap detail-grid">' +
        '<div class="detail-main">' +
          '<section id="overview"><h2 class="h-sub">Safari <em>overview</em></h2><p class="overview-text">' + esc(p.overview) + '</p>' +
            '<div class="facts">' +
              '<div class="fact">' + icon('clock') + '<span>Duration</span><strong>' + esc(T.pkgDays(p)) + '</strong></div>' +
              '<div class="fact">' + icon('car') + '<span>Transport</span><strong>Private 4x4 Land Cruiser</strong></div>' +
              '<div class="fact">' + icon('users') + '<span>Style</span><strong>Private, tailor-made</strong></div>' +
              '<div class="fact">' + icon('compass') + '<span>Start / end</span><strong>Entebbe or Kampala</strong></div>' +
            '</div></section>' +
          '<section id="itinerary"><div class="split-head" style="margin-bottom:24px"><h2 class="h-sub" style="margin:0">Day by <em>day</em></h2><button type="button" class="expand-all" id="expand-all">Expand all</button></div>' +
            '<div class="timeline">' + days + '</div></section>' +
          '<section id="stays"><h2 class="h-sub">Where you\'ll <em>stay</em></h2><div class="stays">' +
            (p.accommodationOptions || []).map(function (a, i) {
              return '<div class="stay">' + icon(tierIcons[i] || 'home') + '<span class="stay-tier">' + (tierNames[i] || 'Option') + '</span><h3>' + esc(a) + '</h3></div>';
            }).join('') + '</div></section>' +
          '<section id="included"><h2 class="h-sub">What\'s <em>included</em></h2><div class="incl-grid">' +
            '<div class="list-box"><h3>Included</h3>' + list(p.inclusions, '', 'check') + '</div>' +
            '<div class="list-box"><h3>Not included</h3>' + list(p.exclusions, 'is-x', 'x') + '</div></div></section>' +
          '<section id="info"><h2 class="h-sub">Good to <em>know</em></h2><div class="list-box">' + list(p.importantInfo, 'is-info', 'info') + '</div></section>' +
        '</div>' +
        '<aside class="detail-aside-desktop"><div class="price-card" id="price-card">' +
          '<div class="price-top"><span>' + (!SHOW ? 'Plan this safari' : custom ? 'Pricing' : 'Indicative rate') + '</span>' +
            (custom || !SHOW ? '' : '<div class="cur-switch" role="group" aria-label="Currency"><button type="button" class="is-active" data-cur="USD">USD</button><button type="button" data-cur="UGX">UGX</button></div>') + '</div>' +
          (SHOW ? '<div class="price-big" id="price-big">' + (custom ? 'Tailor-made' : fmtUsd(p.priceUsd)) + '</div>' +
          '<p class="price-sub">' + (custom ? 'Quoted around your route & dates' : 'per person sharing · private 4x4') + '</p>' +
          '<p class="price-note">' + esc(p.pricingNote || '') + '</p>'
          : '<div class="price-big price-big-text">' + esc(T.pkgDays(p)) + '</div><p class="price-sub">Private 4x4 safari, shaped around you</p>' +
            '<p class="price-note">Tell us your dates, group size and lodge style and we\'ll send a tailored quote within 24 hours.</p>') +
          '<a href="' + bookHref + '" class="btn btn-sun">Book this safari <i class="arrow"></i></a>' +
          '<a href="' + T.waLink(waMsg) + '" target="_blank" rel="noopener noreferrer" class="btn btn-ghost-light">' + icon('chat') + 'Ask on WhatsApp</a>' +
          '<ul class="price-list"><li>' + icon('check') + 'No payment taken online</li><li>' + icon('check') + 'Reply within 24 hours</li><li>' + icon('check') + 'Fully customisable route</li></ul>' +
        '</div></aside>' +
      '</div></section>' +
      '<section class="section-sm bg-white" id="similar"><div class="wrap"><div class="split-head"><h2 class="display reveal">Similar <em>safaris</em></h2>' +
        '<a href="safaris.html" class="text-link reveal">All safaris <i class="arrow"></i></a></div>' +
        '<div class="pkg-grid">' + similar.map(function (x, i) { return '<div class="reveal" style="--d:' + (i * 0.08) + 's;display:flex">' + T.packageCard(x) + '</div>'; }).join('') + '</div></div></section>' +
      '<div class="mobile-book"><div><span>' + (!SHOW ? 'Private safari' : custom ? 'Pricing' : 'From, per person') + '</span><strong>' + (!SHOW ? esc(T.pkgDays(p)) : custom ? 'Tailor-made' : fmtUsd(p.priceUsd)) + '</strong></div>' +
        '<a href="' + bookHref + '" class="btn btn-sun btn-sm">Book this safari</a></div>';
    $$('#similar .pkg-card').forEach(function (c) { c.style.flex = '1'; });

    // Currency switch
    $$('.cur-switch button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.cur-switch button').forEach(function (x) { x.classList.toggle('is-active', x === b); });
        $('#price-big').textContent = b.dataset.cur === 'UGX' ? fmtUgx(priceUgx(p)) : fmtUsd(p.priceUsd);
      });
    });
    // Expand / collapse all days
    var ex = $('#expand-all');
    ex.addEventListener('click', function () {
      var open = ex.textContent === 'Expand all';
      $$('.day').forEach(function (d) { d.open = open; });
      ex.textContent = open ? 'Collapse all' : 'Expand all';
    });
    scrollSpy('#subnav');
  }

  function scrollSpy(navSel) {
    var links = $$(navSel + ' a');
    var secs = links.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + e.target.id;
          a.classList.toggle('is-active', on);
          if (on && a.parentElement.scrollTo) a.parentElement.scrollTo({ left: a.offsetLeft - 20, behavior: 'smooth' });
        });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  }

  /* ======================================================================
     DESTINATIONS + MAP
     ====================================================================== */
  function pinIcon(active) {
    return window.L.divIcon({ className: '', html: '<div class="map-pin' + (active ? ' is-active' : '') + '"></div>', iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -30] });
  }
  function popupHtml(d) {
    return '<div class="pop"><img src="' + esc(d.heroImage) + '" alt="" /><div><strong>' + esc(d.name) + '</strong><p>' + esc(d.region) + '</p>' +
      '<a href="destination-detail.html?slug=' + encodeURIComponent(d.slug) + '">Explore park →</a></div></div>';
  }
  function makeMap(el, opts) {
    if (!window.L || !el) return null;
    el.innerHTML = '';
    var map = window.L.map(el, { scrollWheelZoom: false, zoomControl: true, attributionControl: true }).setView(opts.center || [1.3, 32.3], opts.zoom || 7);
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 13, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    return map;
  }

  function destinationsPage() {
    $('#dest-grid').innerHTML = DESTS.map(function (d, i) { return T.destCard(d, i).replace('class="dest-card"', 'class="dest-card reveal" style="--d:' + ((i % 3) * 0.06) + 's"'); }).join('');
    var listEl = $('#map-list');
    listEl.innerHTML = DESTS.map(function (d, i) {
      return '<button type="button" class="map-item" data-i="' + i + '"><img src="' + esc(d.heroImage) + '" alt="" loading="lazy" /><div><strong>' + esc(d.name.replace(' National Park', '')) + '</strong><span>' + esc(d.region) + '</span></div></button>';
    }).join('');
    var canvas = $('#map-canvas');
    var map = makeMap(canvas, { center: [1.2, 31.6], zoom: 7 });
    if (!map) { canvas.innerHTML = '<div class="map-fallback">The map could not load. Please check your connection.</div>'; return; }
    var markers = DESTS.map(function (d, i) {
      var m = window.L.marker([d.latitude, d.longitude], { icon: pinIcon(false), title: d.name }).addTo(map).bindPopup(popupHtml(d));
      m.on('click', function () { select(i, false); });
      return m;
    });
    map.fitBounds(window.L.latLngBounds(DESTS.map(function (d) { return [d.latitude, d.longitude]; })).pad(0.15));
    function select(i, fly) {
      $$('.map-item', listEl).forEach(function (b) { b.classList.toggle('is-active', +b.dataset.i === i); });
      markers.forEach(function (m, j) { m.setIcon(pinIcon(j === i)); });
      if (fly) { map.flyTo(markers[i].getLatLng(), 9, { duration: 0.8 }); setTimeout(function () { markers[i].openPopup(); }, 850); }
    }
    listEl.addEventListener('click', function (e) { var b = e.target.closest('.map-item'); if (b) select(+b.dataset.i, true); });
    setTimeout(function () { map.invalidateSize(); }, 400);
  }

  /* ======================================================================
     DESTINATION DETAIL
     ====================================================================== */
  function destinationDetailPage() {
    var slug = T.param('slug');
    var d = destBySlug(slug) || (slug ? null : DESTS[0]);
    if (!d) return notFound('destination', 'destinations.html', 'See all destinations');
    setTitle(d.name); setMeta(d.shortDescription);
    var destPath = 'destination-detail.html?slug=' + encodeURIComponent(d.slug);
    setSeo({ path: destPath, title: d.name, description: d.shortDescription, image: d.heroImage, schema: [
      { '@context': 'https://schema.org', '@type': 'TouristDestination', name: d.name, description: d.shortDescription,
        url: SITE_URL + '/' + destPath, image: SITE_URL + '/' + d.heroImage,
        geo: { '@type': 'GeoCoordinates', latitude: d.latitude, longitude: d.longitude },
        containedInPlace: { '@type': 'Country', name: 'Uganda' } },
      crumbsLd([['Destinations', '/destinations.html'], [d.name, '/' + destPath]])
    ] });
    var related = T.packagesForDestination(d);
    var idx = DESTS.indexOf(d);
    var others = DESTS.filter(function (x) { return x !== d; }).slice(idx % (DESTS.length - 3), idx % (DESTS.length - 3) + 3);
    var pills = function (arr, ic) { return '<ul class="chip-list" style="padding:0;margin:0">' + (arr || []).map(function (x) { return '<li class="pill">' + icon(ic) + esc(x) + '</li>'; }).join('') + '</ul>'; };
    var planHref = 'book.html?destination=' + encodeURIComponent(d.slug);
    var waMsg = 'Hello Trek Uganda, I would like to plan a trip that includes ' + d.name + '.';

    $('#page-root').innerHTML =
      heroHtml({ img: d.heroImage, parent: 'Destinations', parentHref: 'destinations.html', crumb: d.name.replace(' National Park', ''), kicker: d.region, h1: esc(d.name), lede: d.shortDescription }) +
      '<section class="section-sm"><div class="wrap detail-grid">' +
        '<div class="detail-main">' +
          '<section><h2 class="h-sub">About <em>the park</em></h2><p class="overview-text">' + esc(d.description) + '</p>' +
            '<div class="facts">' +
              '<div class="fact">' + icon('pin') + '<span>Region</span><strong>' + esc(d.region) + '</strong></div>' +
              '<div class="fact">' + icon('binoculars') + '<span>Wildlife</span><strong>' + (d.wildlifeHighlights || []).length + ' highlights</strong></div>' +
              '<div class="fact">' + icon('compass') + '<span>Activities</span><strong>' + (d.activities || []).length + ' experiences</strong></div>' +
              '<div class="fact">' + icon('globe') + '<span>Coordinates</span><strong>' + d.latitude.toFixed(2) + ', ' + d.longitude.toFixed(2) + '</strong></div>' +
            '</div></section>' +
          '<section><h2 class="h-sub">Wildlife <em>highlights</em></h2>' + pills(d.wildlifeHighlights, 'binoculars') + '</section>' +
          '<section><h2 class="h-sub">Things <em>to do</em></h2>' + pills(d.activities, 'check') + '</section>' +
          '<section><h2 class="h-sub">On the <em>map</em></h2><div class="mini-map" id="mini-map"></div></section>' +
        '</div>' +
        '<aside><div class="best-card">' + icon('sun').replace('<svg', '<svg class="big"') +
          '<span class="lbl">Best time to visit</span><p class="v">' + esc(d.bestTimeToVisit) + '</p>' +
          '<a href="' + planHref + '" class="btn btn-light">Plan a trip here <i class="arrow"></i></a>' +
          '<a href="' + T.waLink(waMsg) + '" target="_blank" rel="noopener noreferrer" class="btn btn-ghost-light">' + icon('chat') + 'Ask on WhatsApp</a>' +
        '</div></aside>' +
      '</div></section>' +
      (related.length ?
        '<section class="section-sm bg-white"><div class="wrap"><div class="split-head"><h2 class="display reveal">Safaris <em>visiting here</em></h2><a href="safaris.html?destination=' + encodeURIComponent(d.slug) + '" class="text-link reveal">See all <i class="arrow"></i></a></div>' +
        '<div class="pkg-grid">' + related.slice(0, 3).map(function (x, i) { return '<div class="reveal" style="--d:' + (i * 0.08) + 's;display:flex">' + T.packageCard(x) + '</div>'; }).join('') + '</div></div></section>' : '') +
      '<section class="section-sm"><div class="wrap"><div class="split-head"><h2 class="display reveal">More <em>destinations</em></h2><a href="destinations.html" class="text-link reveal">All destinations <i class="arrow"></i></a></div>' +
        '<div class="dest-grid dest-grid-even">' + others.map(function (x) { return T.destCard(x, DESTS.indexOf(x)); }).join('') + '</div></div></section>';
    $$('.pkg-grid .pkg-card').forEach(function (c) { c.style.flex = '1'; });

    var map = makeMap($('#mini-map'), { center: [d.latitude, d.longitude], zoom: 8 });
    if (map) {
      window.L.marker([d.latitude, d.longitude], { icon: pinIcon(true) }).addTo(map);
      setTimeout(function () { map.invalidateSize(); }, 400);
    } else { $('#mini-map').closest('section').remove(); }
  }

  /* ======================================================================
     EXPERIENCES
     ====================================================================== */
  function experiencesPage() {
    $('#xp-index').innerHTML = EXPS.map(function (e) { return '<a class="fchip" href="#' + esc(e.slug) + '">' + esc(e.title) + '</a>'; }).join('');
    $('#xp-list').innerHTML = EXPS.map(function (e, i) {
      var pk = PKGS.filter(function (p) { return (p.experienceTags || []).indexOf(e.title) !== -1 && p.priceUsd; }).slice(0, 3);
      return '<article class="xp" id="' + esc(e.slug) + '">' +
        '<div class="xp-media reveal"><img src="' + esc(e.image) + '" alt="' + esc(e.title) + '" loading="lazy" /><span class="xp-num">' + pad(i + 1) + '</span>' +
          (e.credit ? '<a class="xp-credit" href="' + esc(e.credit.url) + '" target="_blank" rel="noopener">Photo: ' + esc(e.credit.author) + ', ' + esc(e.credit.license) + '</a>' : '') + '</div>' +
        '<div>' +
          '<p class="kicker reveal">Experience ' + pad(i + 1) + '</p>' +
          '<h2 class="reveal">' + esc(e.title) + '</h2>' +
          '<p class="lead reveal">' + esc(e.shortDescription) + '</p>' +
          '<p class="desc reveal">' + esc(e.description) + '</p>' +
          '<ul class="xp-highlights reveal" style="padding:0">' + (e.highlights || []).map(function (x) { return '<li>' + icon('check') + esc(x) + '</li>'; }).join('') + '</ul>' +
          '<div class="xp-links reveal">' + (e.credit ? '<a href="book.html" class="btn btn-dark">Plan this into my safari <i class="arrow"></i></a>' : '<a href="safaris.html?experience=' + encodeURIComponent(e.slug) + '" class="btn btn-dark">Find ' + esc(e.title.split(' ')[0].toLowerCase()) + ' safaris <i class="arrow"></i></a>') +
            (e.credit ? '<a href="contact.html" class="text-link">Ask our team <i class="arrow"></i></a></div>' : '<a href="book.html" class="text-link">Add to my trip <i class="arrow"></i></a></div>') +
          (pk.length ? '<p class="xp-related reveal">Featured in: ' + pk.map(function (p) { return '<a href="safari-detail.html?slug=' + encodeURIComponent(p.slug) + '">' + esc(p.title) + '</a>'; }).join(', ') + '</p>' : '') +
        '</div></article>';
    }).join('');
  }

  /* ======================================================================
     GALLERY + LIGHTBOX
     ====================================================================== */
  function galleryPage() {
    var cats = (D.galleryCategories || ['All']).filter(function (c) { return c === 'All' || GALLERY.some(function (g) { return g.category === c; }); });
    var tabs = $('#g-tabs'), grid = $('#g-grid'), count = $('#g-count');
    var cur = 'All', shown = [];
    tabs.innerHTML = cats.map(function (c) { return '<button type="button" class="fchip" role="tab" data-cat="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
    function render() {
      shown = GALLERY.filter(function (g) { return cur === 'All' || g.category === cur; });
      grid.innerHTML = shown.map(function (g, i) {
        return '<button type="button" class="g-item fade-up" style="--d:' + (i * 0.05) + 's" data-i="' + i + '" aria-label="View photo: ' + esc(g.title) + '">' +
          '<img src="' + esc(g.mediaUrl) + '" alt="' + esc(g.caption || g.title) + '" loading="lazy" />' +
          '<span class="g-zoom">' + icon('expand') + '</span>' +
          '<span class="g-cap"><strong>' + esc(g.title) + '</strong><span>' + esc(g.location || g.category) + '</span></span></button>';
      }).join('');
      count.innerHTML = '<strong>' + shown.length + '</strong> photos';
      $$('.fchip', tabs).forEach(function (b) { var on = b.dataset.cat === cur; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', String(on)); });
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('.fchip'); if (!b) return; cur = b.dataset.cat; render(); });
    render();

    var lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML = '<div class="lb-top"><span id="lb-count"></span><button type="button" class="lb-btn" id="lb-close" aria-label="Close">' + icon('x') + '</button></div>' +
      '<div class="lb-stage"><button type="button" class="lb-btn lb-prev" aria-label="Previous photo"><i class="arrow arrow-left"></i></button><img id="lb-img" alt="" />' +
      '<button type="button" class="lb-btn lb-next" aria-label="Next photo"><i class="arrow"></i></button></div>' +
      '<div class="lb-cap"><strong id="lb-title"></strong><span id="lb-text"></span></div>';
    document.body.appendChild(lb);
    var idx = 0, lastFocus = null;
    function show(i) {
      idx = (i + shown.length) % shown.length;
      var g = shown[idx], img = $('#lb-img');
      img.src = g.mediaUrl; img.alt = g.caption || g.title;
      img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
      $('#lb-title').textContent = g.title;
      $('#lb-text').textContent = (g.caption || '') + (g.location ? '. ' + g.location : '');
      $('#lb-count').textContent = pad(idx + 1) + ' / ' + pad(shown.length);
    }
    function open(i) { lastFocus = document.activeElement; show(i); lb.classList.add('is-open'); document.body.style.overflow = 'hidden'; $('#lb-close').focus(); }
    function close() { lb.classList.remove('is-open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
    grid.addEventListener('click', function (e) { var b = e.target.closest('.g-item'); if (b) open(+b.dataset.i); });
    $('#lb-close').addEventListener('click', close);
    $('.lb-prev', lb).addEventListener('click', function () { show(idx - 1); });
    $('.lb-next', lb).addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-stage')) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); sx = null; });
  }

  /* ======================================================================
     BLOG LIST
     ====================================================================== */
  function blogPage() {
    var cats = ['All'].concat(POSTS.map(function (p) { return p.category; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
    var tabs = $('#b-tabs'), feat = $('#b-feature'), grid = $('#b-grid'), cur = 'All';
    tabs.innerHTML = cats.map(function (c) { return '<button type="button" class="fchip" role="tab" data-cat="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
    function render() {
      var list = POSTS.filter(function (p) { return cur === 'All' || p.category === cur; });
      var f = list[0];
      feat.innerHTML = f ? '<a class="blog-feature fade-up" href="blog-detail.html?slug=' + encodeURIComponent(f.slug) + '"><div class="bf-img"><img src="' + esc(f.featuredImage) + '" alt="" /></div>' +
        '<div class="bf-body"><div class="post-meta"><span class="cat">' + esc(f.category) + '</span><span>' + f.readTimeMinutes + ' min read</span></div><h2>' + esc(f.title) + '</h2><p>' + esc(f.excerpt) + '</p>' +
        '<span class="text-link">Read the guide <i class="arrow"></i></span></div></a>' : '';
      grid.innerHTML = list.slice(1).map(function (p, i) { return '<div class="fade-up" style="--d:' + (i * 0.06) + 's;display:flex">' + T.postCard(p) + '</div>'; }).join('');
      $$('.post', grid).forEach(function (c) { c.style.flex = '1'; });
      $$('.fchip', tabs).forEach(function (b) { var on = b.dataset.cat === cur; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', String(on)); });
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('.fchip'); if (!b) return; cur = b.dataset.cat; render(); });
    render();
  }

  /* ======================================================================
     BLOG ARTICLE
     ====================================================================== */
  function blogDetailPage() {
    var slug = T.param('slug');
    var p = POSTS.filter(function (x) { return x.slug === slug; })[0] || (slug ? null : POSTS[0]);
    if (!p) return notFound('article', 'blog.html', 'See all guides');
    setTitle(p.title); setMeta(p.excerpt);
    var postPath = 'blog-detail.html?slug=' + encodeURIComponent(p.slug);
    setSeo({ path: postPath, title: p.title, description: p.excerpt, image: p.featuredImage, type: 'article', schema: [
      { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.excerpt,
        url: SITE_URL + '/' + postPath, mainEntityOfPage: SITE_URL + '/' + postPath, image: SITE_URL + '/' + p.featuredImage,
        author: { '@type': 'Person', name: p.authorName || 'Trek Uganda team' }, publisher: { '@id': SITE_URL + '/#organization' },
        articleSection: p.category },
      crumbsLd([['Journal', '/blog.html'], [p.title, '/' + postPath]])
    ] });
    // Content: paragraphs split by blank lines; a first line ending in ":" becomes a heading.
    var body = (p.content || '').split(/\n\s*\n/).map(function (block, i) {
      var lines = block.split('\n');
      var out = '';
      if (lines.length > 1 && /:\s*$/.test(lines[0])) { out += '<h2>' + esc(lines.shift().replace(/:\s*$/, '')) + '</h2>'; }
      out += '<p' + (i === 0 ? ' class="dropcap"' : '') + '>' + esc(lines.join(' ')) + '</p>';
      return out;
    }).join('');
    var url = window.location.href;
    var related = POSTS.filter(function (x) { return x !== p; }).slice(0, 3);
    var extra = '<div class="byline reveal"><img src="' + esc(S.logoUrl || 'assets/brand/trek-uganda-logo.jpeg') + '" alt="" /><div><strong>' + esc(p.authorName || 'Trek Uganda Editorial Desk') + '</strong>' +
      esc(p.category) + ' · ' + p.readTimeMinutes + ' min read</div></div>';

    $('#page-root').innerHTML = '<div class="read-progress" id="read-progress"></div>' +
      heroHtml({ cls: 'article-hero', img: p.featuredImage, parent: 'Journal', parentHref: 'blog.html', crumb: p.category, kicker: p.category, h1: esc(p.title), extra: extra }) +
      '<section class="section-sm"><div class="wrap article-wrap">' +
        '<div class="share" aria-label="Share this article">' +
          '<a href="https://wa.me/?text=' + encodeURIComponent(p.title + ' ' + url) + '" target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp">' + icon('chat') + '</a>' +
          '<a href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '" target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook"><svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8Z"/></svg></a>' +
          '<button type="button" id="copy-link" aria-label="Copy link"><svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg></button>' +
        '</div>' +
        '<article class="prose"><p class="lead" style="font-size:1.25rem;color:var(--ink);font-weight:500">' + esc(p.excerpt) + '</p>' + body + '</article>' +
      '</div></section>' +
      ctaBand('Turn this guide into <em>your</em> safari', 'Our Kampala team can build an itinerary around everything you just read.') +
      '<section class="section-sm bg-white"><div class="wrap"><div class="split-head"><h2 class="display reveal">Keep <em>reading</em></h2><a href="blog.html" class="text-link reveal">All guides <i class="arrow"></i></a></div>' +
        '<div class="blog-grid">' + related.map(function (x, i) { return '<div class="reveal" style="--d:' + (i * 0.08) + 's;display:flex">' + T.postCard(x) + '</div>'; }).join('') + '</div></div></section>';
    $$('.blog-grid .post').forEach(function (c) { c.style.flex = '1'; });

    var bar = $('#read-progress'), art = $('.prose');
    window.addEventListener('scroll', function () {
      var r = art.getBoundingClientRect();
      var pr = Math.min(Math.max((window.innerHeight * 0.4 - r.top) / r.height, 0), 1);
      bar.style.width = (pr * 100) + '%';
    }, { passive: true });
    $('#copy-link').addEventListener('click', function () {
      var btn = this;
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () {
        btn.innerHTML = icon('check'); setTimeout(function () { btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>'; }, 1600);
      }).catch(function () { window.prompt('Copy this link:', url); });
    });
  }

  /* ======================================================================
     ABOUT
     ====================================================================== */
  function aboutPage() {
    var el = $('#why-cards');
    el.innerHTML = (D.whyChoose || []).map(function (w, i) {
      return '<div class="why-card reveal" style="--d:' + ((i % 4) * 0.06) + 's"><span class="why-ico">' + icon(w.icon) + '</span><h3>' + esc(w.title) + '</h3><p>' + esc(w.description) + '</p></div>';
    }).join('') +
    '<a href="book.html" class="why-card reveal" style="background:var(--ink);color:#fff;display:flex;flex-direction:column;justify-content:space-between">' +
      '<h3 style="font-family:var(--f-display);font-weight:400;text-transform:uppercase;font-size:2rem;line-height:1;margin:0">Ready when <em style="font-family:var(--f-serif);text-transform:none;color:var(--amber)">you are</em></h3>' +
      '<span class="text-link" style="color:#fff;align-self:flex-start;margin-top:30px">Plan my safari <i class="arrow"></i></span></a>';
  }

  /* ======================================================================
     CONTACT
     ====================================================================== */
  function contactPage() {
    var email = S.contactEmail || '';
    if (email) {
      $('#c-mail-text').textContent = email;
      $('#c-mail-card').href = 'mailto:' + email;
    } else {
      $('#c-mail-text').textContent = 'Coming soon';
      var card = $('#c-mail-card');
      card.removeAttribute('href');
      card.classList.add('is-soon');
      card.setAttribute('aria-disabled', 'true');
    }
    var form = $('#contact-form'), done = $('#contact-success');
    prepareForm(form);
    var map = { name: 'c-name', email: 'c-email', phone: 'c-phone', country: 'c-country', subject: 'c-subject', message: 'c-msg' };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var v = function (id) { return $('#' + id).value.trim(); };
      var rec = { type: 'contact', name: v('c-name'), email: v('c-email'), phone: v('c-phone'), country: v('c-country'), subject: v('c-subject'), message: v('c-msg') };
      var text = 'Hello Trek Uganda,\n\n' + rec.message + '\n\n' + rec.name + (rec.country ? ' (' + rec.country + ')' : '') + '\n' + rec.email + ' · ' + rec.phone;
      submitInquiry(form, rec, map).then(function (r) {
        if (!r.ok) {
          if (r.offline) offlineNote(form, T.waLink(rec.subject + '\n\n' + text), 'mailto:' + esc(email) + '?subject=' + encodeURIComponent(rec.subject) + '&body=' + encodeURIComponent(text));
          return;
        }
        form.hidden = true;
        done.hidden = false;
        done.innerHTML = '<div style="text-align:center;padding:20px 0"><div class="success-ico">' + icon('check') + '</div>' +
          '<h2 class="h-sub">Thank you, <em>' + esc(rec.name.split(' ')[0]) + '</em></h2>' +
          '<p class="lead" style="margin:14px auto 0;max-width:30rem">Your message has reached our Kampala team. We usually reply within 24 hours.</p>' +
          '<div class="ref-box" style="margin:22px auto 0"><span>Your reference</span><strong>' + esc(r.reference) + '</strong></div>' +
          '<p style="margin-top:18px">Need an answer sooner? <a class="text-link" target="_blank" rel="noopener noreferrer" href="' + T.waLink('Hello Trek Uganda, following up on my enquiry ' + r.reference + '.') + '">Message us on WhatsApp</a></p>' +
          '<button type="button" class="text-link" id="c-again" style="margin-top:20px">Write another message</button></div>';
        $('#c-again').addEventListener('click', function () { form.reset(); prepareForm(form); form.hidden = false; done.hidden = true; });
        done.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }


  /* ======================================================================
     BOOKING + LIVE QUOTE
     ====================================================================== */
  function bookPage() {
    var opts = D.bookingOptions || { tiers: [], addons: [] };
    var pkgSel = $('#b-package'), cur = $('#b-currency'), adults = $('#b-adults'), kids = $('#b-children'), date = $('#b-date');
    PKGS.forEach(function (p) { pkgSel.add(new Option(p.title + (SHOW && p.priceUsd ? ' (from ' + fmtUsd(p.priceUsd) + ')' : ''), p.slug)); });
    var want = T.param('package');
    if (want && PKGS.some(function (p) { return p.slug === want; })) pkgSel.value = want;
    else if (T.param('destination')) pkgSel.value = 'custom-uganda-safari';
    var today = new Date(); today.setDate(today.getDate() + 7);
    date.min = today.toISOString().slice(0, 10);

    function tierMult(t) {
      var l = (t || '').toLowerCase();
      if (l.indexOf('luxury') !== -1 || l.indexOf('premier') !== -1) return 1.25;
      if (l.indexOf('banda') !== -1 || l.indexOf('eco-camps') !== -1) return 0.85;
      return 1;
    }
    var tierDesc = function (m) { return m > 1 ? '+25% on base rate' : m < 1 ? '−15% on base rate' : 'Base rate'; };
    $('#b-tiers').innerHTML = opts.tiers.map(function (t, i) {
      return '<label class="opt"><input type="radio" name="tier" value="' + esc(t) + '"' + (i === 1 ? ' checked' : '') + ' />' +
        '<span class="opt-box"><span class="tick">' + icon('check') + '</span><strong>' + esc(t) + '</strong><span>' + (SHOW ? tierDesc(tierMult(t)) : ['Top-tier lodges & suites', 'Characterful boutique stays', 'Simple, authentic & great value'][opts.tiers.indexOf(t)] || '') + '</span></span></label>';
    }).join('');
    $('#b-addons').innerHTML = opts.addons.map(function (a) {
      return '<label class="opt"><input type="checkbox" name="addon" value="' + esc(a.label) + '" />' +
        '<span class="opt-box"><span class="tick">' + icon('check') + '</span><strong>' + esc(a.label) + '</strong>' + (SHOW ? '<span class="opt-price">+' + fmtUsd(a.usd) + ' per traveller</span>' : '<span>Quoted with your trip</span>') + '</span></label>';
    }).join('');

    $$('.stepper button').forEach(function (b) {
      b.addEventListener('click', function () {
        var inp = $('#' + b.dataset.for);
        var v = (parseInt(inp.value, 10) || 0) + (+b.dataset.step);
        inp.value = Math.min(+inp.max, Math.max(+inp.min, v));
        update();
      });
    });

    function compute() {
      var p = PKGS.filter(function (x) { return x.slug === pkgSel.value; })[0] || PKGS[0];
      var a = Math.max(1, parseInt(adults.value, 10) || 1), c = Math.max(0, parseInt(kids.value, 10) || 0);
      var tierEl = $('input[name="tier"]:checked'), tier = tierEl ? tierEl.value : '';
      var addons = $$('input[name="addon"]:checked').map(function (x) { return x.value; });
      var ugx = cur.value === 'UGX';
      var total = 0;
      if (p && p.priceUsd > 0) {
        var units = a + c * 0.65, m = tierMult(tier);
        var addUsd = addons.reduce(function (s, l) { var f = opts.addons.filter(function (x) { return x.label === l; })[0]; return s + (f ? f.usd : 0) * (a + c); }, 0);
        total = ugx ? Math.round(priceUgx(p) * units * m + addUsd * UGX_RATE) : Math.round(p.priceUsd * units * m + addUsd);
      }
      return { p: p, a: a, c: c, tier: tier, addons: addons, ugx: ugx, total: total,
        totalText: SHOW && total > 0 ? (ugx ? fmtUgx(total) : fmtUsd(total) + ' USD') : 'Tailored quote' };
    }
    function update() {
      var r = compute();
      $('#q-img').src = T.pkgImage(r.p);
      $('#q-title').textContent = r.p.title;
      $('#q-days').textContent = T.pkgDays(r.p);
      $('#q-trav').textContent = r.a + (r.a === 1 ? ' adult' : ' adults') + (r.c ? ', ' + r.c + (r.c === 1 ? ' child' : ' children') : '');
      $('#q-tier').textContent = r.tier.split('/')[0].trim();
      $('#q-extras').textContent = r.addons.length ? r.addons.length + ' selected' : 'None';
      $('#q-total').textContent = r.totalText;
      var q = $('#q-wa');
      q.href = T.waLink('Hello Trek Uganda, I would like a quote for "' + r.p.title + '"' + (date.value ? ' starting ' + date.value : '') + ' for ' + $('#q-trav').textContent + ', ' + r.tier + '.' + (SHOW ? ' Indicative total shown: ' + r.totalText + '.' : ''));
      q.target = '_blank'; q.rel = 'noopener noreferrer';
    }
    if (!SHOW) { var qt = $('.q-total'); qt.querySelector('span').textContent = 'Your quote'; $('.q-note').textContent = 'Our Kampala team will send a tailored quote within 24 hours, after checking permit and lodge availability. No payment is taken on this website.'; cur.closest('.field').hidden = true; }
    $('#book-form').addEventListener('input', update);
    $('#book-form').addEventListener('change', update);
    update();

    var bookForm = $('#book-form');
    prepareForm(bookForm);
    var bookMap = { name: 'b-name', email: 'b-email', phone: 'b-phone', country: 'b-country', package_title: 'b-package', travel_date: 'b-date', adults: 'b-adults' };
    bookForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(this)) return;
      var r = compute(), v = function (id) { return $('#' + id).value.trim(); };
      var rec = { type: 'booking', name: v('b-name'), email: v('b-email'), phone: v('b-phone'), country: v('b-country'),
        package_slug: r.p.slug, package_title: r.p.title, travel_date: date.value, adults: r.a, children: r.c,
        lodge_style: r.tier, extras: r.addons, message: v('b-special') };
      var summary = 'Package: ' + rec.package_title + '\nStart date: ' + rec.travel_date + '\nTravellers: ' + rec.adults + ' adults, ' + rec.children + ' children' +
        '\nLodge style: ' + rec.lodge_style + '\nExtras: ' + (rec.extras.join(', ') || 'None') +
        (rec.message ? '\nRequests: ' + rec.message : '') + '\n\n' + rec.name + (rec.country ? ' (' + rec.country + ')' : '') + '\n' + rec.email + ' · ' + rec.phone;
      submitInquiry(bookForm, rec, bookMap).then(function (res) {
        if (!res.ok) {
          if (res.offline) offlineNote(bookForm, T.waLink('Safari enquiry\n' + summary), 'mailto:' + esc(S.contactEmail || '') + '?subject=' + encodeURIComponent('Safari enquiry: ' + rec.package_title) + '&body=' + encodeURIComponent(summary));
          return;
        }
        var ref = res.reference;
        $('#book-layout').hidden = true;
        var s = $('#book-success');
        s.hidden = false;
        s.innerHTML = '<div class="success fade-up"><div class="success-ico">' + icon('check') + '</div>' +
          '<h2>Your safari is <em style="font-family:var(--f-serif);text-transform:none;color:var(--sun)">taking shape</em></h2>' +
          '<p>Thank you, ' + esc(rec.name.split(' ')[0]) + '. Our Kampala team has your enquiry for <strong>' + esc(rec.package_title) + '</strong> and will check permits and lodges, then send a tailored quote within 24 hours.</p>' +
          '<div class="ref-box"><span>Your reference</span><strong>' + esc(ref) + '</strong></div>' +
          '<div class="hero-ctas"><a class="btn btn-wa" target="_blank" rel="noopener noreferrer" href="' + T.waLink('Hello Trek Uganda, following up on my safari enquiry ' + ref + ' (' + rec.package_title + ').') + '">' + icon('chat') + 'Follow up on WhatsApp</a>' +
          '<a class="btn btn-outline" href="index.html">Back to home</a></div></div>';
        window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
      });
    });

  }

  var routes = {
    'safaris': safarisPage, 'safari-detail': safariDetailPage, 'destinations': destinationsPage,
    'destination-detail': destinationDetailPage, 'experiences': experiencesPage, 'gallery': galleryPage,
    'blog': blogPage, 'blog-detail': blogDetailPage, 'about': aboutPage, 'contact': contactPage, 'book': bookPage
  };
  if (routes[page]) routes[page]();
})();
