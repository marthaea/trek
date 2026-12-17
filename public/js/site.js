/* ==========================================================================
   Trek Uganda Wildlife Safaris: Core (every page)
   - Renders the shared header, mobile menu, footer and WhatsApp button
   - Shared helpers + card builders exposed as window.TU
   - Scroll reveal, count-up numbers, parallax
   Content comes from js/data.js (window.TREK_UGANDA_DATA).
   ========================================================================== */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var D = window.TREK_UGANDA_DATA || {};
  var S = D.settings || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var fmtUsd = function (n) { return '$' + Number(n).toLocaleString('en-US'); };
  var fmtUgx = function (n) { return 'UGX ' + Number(n).toLocaleString('en-US'); };
  var param = function (name) { return new URLSearchParams(window.location.search).get(name); };
  var SHOW_PRICES = S.showPrices === true;
  var LOGO = S.logoUrl || 'assets/brand/trek-uganda-logo.jpeg';

  var ICONS = {
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    binoculars: '<circle cx="6.5" cy="15.5" r="3.5"/><circle cx="17.5" cy="15.5" r="3.5"/><path d="M10 15.5h4M5 12l2-7h3l1 7M19 12l-2-7h-3l-1 7"/>',
    car: '<path d="M3 16V11l2-5h14l2 5v5"/><path d="M3 16h18M3 11h18"/><circle cx="7" cy="16.5" r="2"/><circle cx="17" cy="16.5" r="2"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    shield: '<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 13 11"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    chat: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8a5 5 0 0 1-2.8-2.8l.8-1-1-2Z"/>',
    bed: '<path d="M3 18V7M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>',
    meal: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 2-3 6h3v12"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'
  };
  var icon = function (name) {
    // pathLength=1 lets CSS 'draw' every stroke on, whatever its real length.
    var body = (ICONS[name] || ICONS.leaf).replace(/<(path|circle|rect|line|polyline|ellipse)\b/g, '<$1 pathLength="1"');
    return '<svg class="ico-draw" viewBox="0 0 24 24" aria-hidden="true">' + body + '</svg>';
  };

  var waNumber = S.whatsappNumber || '256779026325';
  function waLink(message) {
    return 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(message || 'Hello Trek Uganda, I would like help planning a safari.');
  }

  /* ---------- Shared shell (header / menu / footer / WhatsApp) ---------- */
  var NAV = [
    ['safaris', 'safaris.html', 'Safaris'],
    ['destinations', 'destinations.html', 'Destinations'],
    ['experiences', 'experiences.html', 'Experiences'],
    ['gallery', 'gallery.html', 'Gallery'],
    ['blog', 'blog.html', 'Journal'],
    ['about', 'about.html', 'About']
  ];
  var page = document.body.getAttribute('data-page') || '';
  var activeKey = { 'safari-detail': 'safaris', 'destination-detail': 'destinations', 'blog-detail': 'blog' }[page] || page;
  var phone = S.contactPhone || '+256 779 026325';
  var tel = 'tel:' + phone.replace(/[^\d+]/g, '');

  function renderShell() {
    var header = $('#site-header');
    if (header) {
      header.className = 'site-header';
      header.innerHTML =
        '<div class="wrap header-inner">' +
          '<a href="index.html" class="brand" aria-label="' + esc(S.companyName || 'Trek Uganda Wildlife Safaris') + ' home">' +
            '<img class="brand-logo" src="' + esc(LOGO) + '" alt="' + esc(S.companyName || 'Trek Uganda Wildlife Safaris') + ' logo" width="64" height="64" />' +
          '</a>' +
          '<nav class="main-nav" aria-label="Main">' +
            NAV.map(function (n) {
              return '<a href="' + n[1] + '"' + (n[0] === activeKey ? ' class="is-active" aria-current="page"' : '') + '>' + n[2] + '</a>';
            }).join('') +
          '</nav>' +
          '<div class="header-actions">' +
            '<a class="header-phone" href="' + tel + '">' + icon('phone') + '<span>' + esc(phone) + '</span></a>' +
            '<a href="book.html" class="btn btn-sun btn-sm">Plan my safari</a>' +
            '<button class="menu-toggle" id="menu-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu"><span></span><span></span></button>' +
          '</div>' +
        '</div>';

      var menu = document.createElement('div');
      menu.className = 'mobile-menu';
      menu.id = 'mobile-menu';
      menu.setAttribute('aria-hidden', 'true');
      var mnav = NAV.concat([['contact', 'contact.html', 'Contact']]);
      menu.innerHTML =
        '<nav class="mobile-nav" aria-label="Mobile">' +
          mnav.map(function (n, i) { return '<a href="' + n[1] + '"><span>' + pad(i + 1) + '</span>' + n[2] + '</a>'; }).join('') +
        '</nav>' +
        '<div class="mobile-menu-foot">' +
          '<a href="book.html" class="btn btn-sun">Plan my safari</a>' +
          '<a href="' + waLink() + '" target="_blank" rel="noopener noreferrer" class="btn btn-ghost-light">WhatsApp us</a>' +
        '</div>';
      header.insertAdjacentElement('afterend', menu);
    }

    var footer = $('#site-footer');
    if (footer) {
      footer.className = 'footer';
      footer.innerHTML =
        '<div class="wrap">' +
          '<div class="footer-top">' +
            '<div class="footer-brand">' +
              '<img src="' + esc(LOGO) + '" alt="' + esc(S.companyName || 'Trek Uganda Wildlife Safaris') + ' logo" class="footer-logo" loading="lazy" />' +
              '<p>' + esc(S.footerAbout || '') + '</p>' +
            '</div>' +
            '<div class="footer-col"><h4>Explore</h4>' +
              '<a href="safaris.html">Safari packages</a><a href="destinations.html">Destinations</a><a href="experiences.html">Experiences</a><a href="gallery.html">Gallery</a><a href="blog.html">Journal</a>' +
            '</div>' +
            '<div class="footer-col"><h4>Company</h4>' +
              '<a href="about.html">About us</a><a href="contact.html">Contact</a><a href="book.html">Book a safari</a><a href="privacy-policy.html">Privacy policy</a><a href="terms.html">Terms &amp; conditions</a>' +
            '</div>' +
            '<div class="footer-col"><h4>Talk to us</h4>' +
              '<a href="' + tel + '">' + esc(phone) + '</a>' +
              (S.contactEmail ? '<a href="mailto:' + esc(S.contactEmail) + '">' + esc(S.contactEmail) + '</a>' : '<span class="footer-addr">Email coming soon</span>') +
              '<a href="' + waLink() + '" target="_blank" rel="noopener noreferrer">WhatsApp</a>' +
              '<span class="footer-addr">' + esc(S.physicalAddress || 'Kampala, Uganda') + '</span>' +
              '<div class="socials">' +
                '<a href="' + esc(S.socialInstagram || '#') + '" aria-label="Instagram" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/></svg></a>' +
                '<a href="' + esc(S.socialFacebook || '#') + '" aria-label="Facebook" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8Z"/></svg></a>' +
                '<a href="' + esc(S.socialYoutube || '#') + '" aria-label="YouTube" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9 5 3-5 3Z"/></svg></a>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="footer-word" aria-hidden="true">TREK UGANDA</div>' +
          '<div class="footer-bottom">' +
            '<span>© ' + new Date().getFullYear() + ' ' + esc(S.companyName || 'Trek Uganda Wildlife Safaris') + '. All rights reserved.</span>' +
            (SHOW_PRICES ? '<span>Prices shown are indicative, per person sharing.</span>' : '<span class="credit">Designed by <a href="https://marthakp.netlify.app" target="_blank" rel="noopener">Martha</a></span>') +
          '</div>' +
        '</div>';
    }

    var wa = document.createElement('a');
    wa.className = 'wa-float';
    wa.href = waLink();
    wa.target = '_blank';
    wa.rel = 'noopener noreferrer';
    wa.setAttribute('aria-label', 'Chat with us on WhatsApp');
    wa.innerHTML = icon('chat');
    document.body.appendChild(wa);
  }
  renderShell();

  /* Fill any in-page contact placeholders */
  $$('[data-wa-link]').forEach(function (a) { a.href = waLink(); a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  $$('[data-phone-link]').forEach(function (a) { a.href = tel; });
  $$('[data-phone-text]').forEach(function (el) { el.textContent = phone; });
  if (S.contactEmail) $$('[data-email-link]').forEach(function (a) { a.href = 'mailto:' + S.contactEmail; a.textContent = S.contactEmail; });
  if (S.physicalAddress) $$('[data-address]').forEach(function (el) { el.textContent = S.physicalAddress; });

  /* ---------- Header: solid on scroll, hide on scroll-down ---------- */
  var header = $('#site-header');
  var waFloat = $('.wa-float');
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 40);
      header.classList.toggle('is-hidden', y > 500 && y > lastY && !document.body.classList.contains('menu-open'));
    }
    if (waFloat) waFloat.classList.toggle('is-visible', y > window.innerHeight * 0.5);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = $('#menu-toggle');
  var menu = $('#mobile-menu');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- Shared card builders ---------- */
  function shortTitle(p) { return p.title.replace(/^\d+-Day\s+/, ''); }
  function pkgDays(p) { return p.slug === 'custom-uganda-safari' ? '3–21+ days' : p.durationDays + ' days'; }
  function pkgPrice(p) { return SHOW_PRICES && p.priceUsd ? 'From ' + fmtUsd(p.priceUsd) : 'Tailor-made'; }
  function pkgImage(p) { return p.slug === 'custom-uganda-safari' ? 'assets/images/lake-bunyonyi-sunrise.jpg' : p.heroImage; }

  function packageCard(p) {
    var tags = (p.experienceTags || []).slice(0, 2).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('');
    return '<a class="pkg-card" href="safari-detail.html?slug=' + encodeURIComponent(p.slug) + '">' +
      '<div class="pkg-media"><img src="' + esc(pkgImage(p)) + '" alt="" loading="lazy" />' +
        '<div class="pkg-chips"><span class="chip">' + icon('clock') + esc(pkgDays(p)) + '</span></div></div>' +
      '<div class="pkg-body">' +
        '<p class="pkg-route">' + icon('pin') + '<span>' + esc(p.destinationsSummary) + '</span></p>' +
        '<h3>' + esc(p.title) + '</h3>' +
        '<p class="pkg-desc">' + esc(p.shortDescription) + '</p>' +
        '<div class="pkg-tags">' + tags + '</div>' +
        '<div class="pkg-foot"><div>' + (SHOW_PRICES ? '<span class="pkg-from">' + (p.priceUsd ? 'From, per person' : 'Pricing') + '</span>' +
          '<strong>' + (p.priceUsd ? fmtUsd(p.priceUsd) : 'Tailor-made') + '</strong>' : '<span class="pkg-from">Private safari</span><strong class="pkg-cta">View itinerary</strong>') + '</div>' +
          '<span class="pkg-go" aria-hidden="true"><i class="arrow"></i></span></div>' +
      '</div></a>';
  }

  function destKey(d) {
    var parts = d.name.split(' ');
    return parts[0] === 'Lake' ? parts.slice(0, 2).join(' ') : parts[0];
  }
  function packagesForDestination(d) {
    var k = destKey(d).toLowerCase();
    return (D.packages || []).filter(function (p) { return (p.destinationsSummary + ' ' + p.title).toLowerCase().indexOf(k) !== -1; });
  }

  function destCard(d, i) {
    var name = d.name.replace(' National Park', '');
    return '<a class="dest-card" href="destination-detail.html?slug=' + encodeURIComponent(d.slug) + '">' +
      '<img src="' + esc(d.heroImage) + '" alt="' + esc(d.name) + '" loading="lazy" draggable="false" />' +
      '<span class="dest-n">' + pad(i + 1) + '</span>' +
      '<span class="chip dest-region">' + esc(d.region) + '</span>' +
      '<div class="dest-body"><h3>' + esc(name) + '</h3><p>' + esc(d.shortDescription) + '</p>' +
      '<span class="dest-best">' + icon('calendar') + 'Best: ' + esc((d.bestTimeToVisit || '').split('(')[0].trim()) + '</span></div>' +
      '</a>';
  }

  function postCard(p, cls) {
    return '<a class="post ' + (cls || '') + '" href="blog-detail.html?slug=' + encodeURIComponent(p.slug) + '">' +
      '<div class="post-img"><img src="' + esc(p.featuredImage) + '" alt="" loading="lazy" /></div>' +
      '<div class="post-body"><div class="post-meta"><span class="cat">' + esc(p.category) + '</span><span>' + esc(p.readTimeMinutes) + ' min read</span></div>' +
      '<h3>' + esc(p.title) + '</h3><p>' + esc(p.excerpt) + '</p></div></a>';
  }

  /* ---------- Reveal on scroll (runs after all page scripts) ---------- */
  var io = null;
  function reveal(root) {
    var els = $$('.reveal:not(.is-in)', root);
    if (!('IntersectionObserver' in window) || reduceMotion) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    }
    els.forEach(function (e) { io.observe(e); });
    drawIcons(root);
  }

  // Icons draw themselves on (stroke by stroke) the first time they scroll into view.
  var drawIo = null;
  function drawIcons(root) {
    // Hand-written icons in page markup get the same treatment.
    $$('.why-ico svg:not(.ico-draw), .ci svg:not(.ico-draw)', root).forEach(function (s) {
      s.classList.add('ico-draw');
      $$('path, circle, rect, line, polyline, ellipse', s).forEach(function (p) { p.setAttribute('pathLength', '1'); });
    });
    var svgs = $$('svg.ico-draw:not(.is-drawn):not(.is-pending)', root);
    if (!('IntersectionObserver' in window) || reduceMotion) { svgs.forEach(function (s) { s.classList.add('is-drawn'); }); return; }
    if (!drawIo) {
      drawIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.remove('is-pending'); en.target.classList.add('is-drawn'); drawIo.unobserve(en.target); }
        });
      }, { threshold: 0.4 });
    }
    svgs.forEach(function (s) { s.classList.add('is-pending'); drawIo.observe(s); });
  }

  function counters() {
    var els = $$('[data-count]');
    if (!els.length || reduceMotion || !('IntersectionObserver' in window)) return;
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target, end = +el.dataset.count, t0 = null;
        function f(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 1600, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
          if (p < 1) requestAnimationFrame(f);
        }
        el.textContent = '0';
        requestAnimationFrame(f);
      });
    }, { threshold: 0.6 });
    els.forEach(function (e) { cio.observe(e); });
  }

  function parallax() {
    var bgs = $$('[data-parallax]');
    if (!bgs.length || reduceMotion) return;
    window.addEventListener('scroll', function () {
      bgs.forEach(function (bg) {
        var sec = bg.parentElement, r = sec.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        bg.style.transform = 'translateY(' + (p * -8) + '%)';
      });
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', function () {
    $$('.hero .reveal, .page-hero .reveal').forEach(function (e, i) { e.style.setProperty('--d', (0.1 + i * 0.1) + 's'); });
    reveal();
    counters();
    parallax();
  });

  window.TU = {
    data: D, settings: S, showPrices: SHOW_PRICES, $: $, $$: $$, esc: esc, pad: pad, fmtUsd: fmtUsd, fmtUgx: fmtUgx, param: param,
    icon: icon, waLink: waLink, reduceMotion: reduceMotion, reveal: reveal,
    packageCard: packageCard, destCard: destCard, postCard: postCard,
    pkgDays: pkgDays, pkgPrice: pkgPrice, pkgImage: pkgImage, shortTitle: shortTitle,
    destKey: destKey, packagesForDestination: packagesForDestination
  };
})();
