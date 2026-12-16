/* ==========================================================================
   Trek Uganda Wildlife Safaris: Homepage modules
   Uses helpers from js/site.js (window.TU).
   ========================================================================== */
(function () {
  'use strict';
  var T = window.TU, D = T.data, $ = T.$, $$ = T.$$, esc = T.esc, pad = T.pad, fmtUsd = T.fmtUsd, icon = T.icon;
  var reduceMotion = T.reduceMotion;

  /* ---------- Hero slider ---------- */
  (function hero() {
    var slides = $$('.hero-slide');
    if (!slides.length) return;
    var word = $('#hero-word');
    var thumbs = $('#hero-thumbs');
    var cur = $('#hero-index-cur');
    var fill = $('#hero-index-fill');
    var place = $('#hero-place');
    var caption = $('#hero-caption');
    var DURATION = 7000;
    var idx = 0, timer = null, start = 0, raf = null;

    slides.forEach(function (s, i) {
      if (s.dataset.pos) s.querySelector('img').style.objectPosition = s.dataset.pos;
      var b = document.createElement('button');
      b.className = 'hero-thumb' + (i === 0 ? ' is-active' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', s.dataset.place);
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      b.innerHTML = '<img src="' + s.querySelector('img').getAttribute('src') + '" alt="" loading="lazy" />';
      b.addEventListener('click', function () { go(i); });
      thumbs.appendChild(b);
    });
    var thumbBtns = $$('.hero-thumb', thumbs);

    function fitWord() {
      // Scale the giant word to ~94% of the viewport width, but never let it
      // reach down into the kicker / headline below it.
      word.style.fontSize = '';
      word.parentNode.classList.remove('is-cramped');
      var w = word.getBoundingClientRect().width;
      var fs = parseFloat(getComputedStyle(word).fontSize);
      if (!w) return;
      var size = fs * (window.innerWidth * 0.94 / w);
      var copy = document.querySelector('.hero-content .kicker') || document.querySelector('.hero-title');
      if (copy) {
        var top = word.parentNode.getBoundingClientRect().top;
        var room = copy.getBoundingClientRect().top - top - 20;
        size = Math.min(size, room / 0.86);
        if (size < 72) { word.parentNode.classList.add('is-cramped'); return; }
      }
      word.style.fontSize = size + 'px';
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWord);

    function go(n) {
      if (n === idx) return;
      slides[idx].classList.remove('is-active');
      thumbBtns[idx].classList.remove('is-active');
      thumbBtns[idx].setAttribute('aria-selected', 'false');
      idx = (n + slides.length) % slides.length;
      var s = slides[idx];
      s.classList.add('is-active');
      thumbBtns[idx].classList.add('is-active');
      thumbBtns[idx].setAttribute('aria-selected', 'true');
      cur.textContent = pad(idx + 1);
      place.textContent = s.dataset.place;
      caption.textContent = s.dataset.caption;
      word.classList.add('is-out');
      setTimeout(function () {
        word.textContent = s.dataset.word;
        fitWord();
        word.classList.remove('is-out');
      }, 450);
      restart();
    }

    function tick(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / DURATION, 1);
      fill.style.height = (p * 100) + '%';
      if (p >= 1) { go(idx + 1); return; }
      raf = requestAnimationFrame(tick);
    }
    function restart() {
      cancelAnimationFrame(raf);
      start = 0;
      if (!reduceMotion) raf = requestAnimationFrame(tick);
    }

    document.fonts && document.fonts.ready.then(fitWord);
    fitWord();
    window.addEventListener('resize', fitWord);
    // Pause when hero is offscreen or tab hidden.
    var heroEl = $('#hero');
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) restart(); else cancelAnimationFrame(raf);
    }).observe(heroEl);
    document.addEventListener('visibilitychange', function () { if (document.hidden) cancelAnimationFrame(raf); else restart(); });
  })();

  /* ---------- Search ---------- */
  (function search() {
    var dest = $('#s-dest'), exp = $('#s-exp'), form = $('#search-form');
    if (!form) return;
    (D.destinations || []).forEach(function (d) { dest.add(new Option(d.name, d.slug)); });
    (D.experiences || []).forEach(function (e) { exp.add(new Option(e.title, e.slug)); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = new URLSearchParams();
      if (dest.value) q.set('destination', dest.value);
      if (exp.value) q.set('experience', exp.value);
      if ($('#s-month').value) q.set('month', $('#s-month').value);
      q.set('travellers', $('#s-trav').value);
      window.location.href = 'safaris.html?' + q.toString();
    });
  })();

  /* ---------- Marquee ---------- */
  (function marquee() {
    var track = $('#marquee-track');
    if (!track) return;
    var words = (D.experiences || []).map(function (e) { return e.title.replace('Cultural & Community Experiences', 'Culture & Community'); });
    if (!words.length) words = ['Gorilla Trekking', 'Wildlife Safaris', 'Chimpanzee Tracking'];
    var html = words.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('');
    track.innerHTML = html + html;
  })();

  /* ---------- Tours coverflow ---------- */
  (function coverflow() {
    var stage = $('#coverflow-stage');
    if (!stage) return;
    var pkgs = (D.packages || []).slice();
    // Order so the flagship 7-day safari sits in the centre on load.
    var order = ['3-day-bwindi-gorilla-trekking-safari', '4-day-kibale-chimpanzee-tracking-safari', '7-day-uganda-wildlife-and-gorilla-safari', '10-day-ultimate-uganda-safari', '5-day-murchison-falls-wildlife-safari', 'custom-uganda-safari'];
    pkgs.sort(function (a, b) {
      var ia = order.indexOf(a.slug), ib = order.indexOf(b.slug);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    var fallbackImg = { 'custom-uganda-safari': 'assets/images/lake-bunyonyi-sunrise.jpg' };

    stage.innerHTML = pkgs.map(function (p, i) {
      var price = p.priceUsd ? 'From ' + fmtUsd(p.priceUsd) : 'Tailor-made';
      var days = p.slug === 'custom-uganda-safari' ? '3–21+ days' : p.durationDays + ' days';
      var img = (p.slug === 'custom-uganda-safari' && fallbackImg[p.slug]) || p.heroImage;
      var title = p.title.replace(/^\d+-Day\s+/, '');
      var tags = (p.experienceTags || []).slice(0, 2).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('');
      return '<article class="tour-card" data-i="' + i + '" aria-roledescription="slide" aria-label="' + esc(p.title) + '">' +
        '<img src="' + esc(img) + '" alt="" loading="lazy" draggable="false" />' +
        '<div class="tour-top"><span class="chip">' + esc(days) + '</span>' + (T.showPrices ? '<span class="chip chip-solid">' + esc(price) + '</span>' : '<span class="chip chip-solid">Private</span>') + '</div>' +
        '<div class="tour-body">' +
          '<h3>' + esc(title) + '</h3>' +
          '<p>' + esc(p.shortDescription) + '</p>' +
          '<div class="tour-meta">' + tags + '</div>' +
          '<a class="tour-cta" href="safari-detail.html?slug=' + encodeURIComponent(p.slug) + '">View itinerary<span class="go"><i class="arrow"></i></span></a>' +
        '</div></article>';
    }).join('');

    var cards = $$('.tour-card', stage);
    var dots = $('#cf-dots');
    dots.innerHTML = cards.map(function (_, i) { return '<button aria-label="Show safari ' + (i + 1) + '"></button>'; }).join('');
    var dotBtns = $$('button', dots);
    var active = Math.min(2, cards.length - 1);

    function layout() {
      var w = window.innerWidth;
      var spread = w < 640 ? 0.62 : w < 1000 ? 0.7 : 0.78;
      var cw = cards[0].offsetWidth;
      cards.forEach(function (c, i) {
        var o = i - active;
        var a = Math.abs(o);
        var x = o * cw * spread;
        var s = 1 - Math.min(a, 3) * 0.12;
        var r = o === 0 ? 0 : (o > 0 ? -1 : 1) * 10;
        c.style.transform = 'translateX(' + x + 'px) translateZ(' + (-a * 60) + 'px) rotateY(' + r + 'deg) scale(' + s + ')';
        c.style.zIndex = String(50 - a);
        c.style.opacity = a > 2 ? '0' : '1';
        c.style.pointerEvents = a > 2 ? 'none' : '';
        c.classList.toggle('is-active', o === 0);
        c.setAttribute('aria-hidden', o === 0 ? 'false' : 'true');
        $$('a', c).forEach(function (l) { l.tabIndex = o === 0 ? 0 : -1; });
      });
      dotBtns.forEach(function (d, i) { d.classList.toggle('is-active', i === active); });
      $('#cf-prev').disabled = active === 0;
      $('#cf-next').disabled = active === cards.length - 1;
    }
    function go(n) { active = Math.max(0, Math.min(cards.length - 1, n)); layout(); }

    cards.forEach(function (c, i) {
      c.addEventListener('click', function (e) {
        if (i !== active) { e.preventDefault(); go(i); }
      });
    });
    dotBtns.forEach(function (d, i) { d.addEventListener('click', function () { go(i); }); });
    // Hovering a side card brings it to the centre (mouse / trackpad only).
    // After each move the pointer must travel a little before the next one,
    // so a card sliding under a still cursor does not trigger a chain of moves.
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var hoverTimer = null, lockX = null, lockY = null;
      cards.forEach(function (c, i) {
        c.addEventListener('mouseenter', function (e) {
          clearTimeout(hoverTimer);
          if (i === active || lockX !== null) return;
          hoverTimer = setTimeout(function () { go(i); lockX = e.clientX; lockY = e.clientY; }, 220);
        });
        c.addEventListener('mouseleave', function () { clearTimeout(hoverTimer); });
      });
      stage.addEventListener('mousemove', function (e) {
        if (lockX === null) return;
        if (Math.abs(e.clientX - lockX) + Math.abs(e.clientY - lockY) > 60) {
          lockX = lockY = null;
          var el = document.elementFromPoint(e.clientX, e.clientY);
          var card = el && el.closest('.tour-card');
          if (card && +card.dataset.i !== active) card.dispatchEvent(new MouseEvent('mouseenter', { clientX: e.clientX, clientY: e.clientY }));
        }
      });
      stage.addEventListener('mouseleave', function () { clearTimeout(hoverTimer); lockX = lockY = null; });
    }
    $('#cf-prev').addEventListener('click', function () { go(active - 1); });
    $('#cf-next').addEventListener('click', function () { go(active + 1); });
    var cf = $('#coverflow');
    cf.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(active - 1);
      if (e.key === 'ArrowRight') go(active + 1);
    });
    // Swipe / drag
    var sx = null, moved = false;
    cf.addEventListener('pointerdown', function (e) { sx = e.clientX; moved = false; });
    window.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 50) { moved = true; go(active + (dx < 0 ? 1 : -1)); }
      sx = null;
    });
    cf.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    window.addEventListener('resize', layout);
    layout();
  })();

  /* ---------- Experiences list + floating image ---------- */
  (function experiences() {
    var list = $('#exp-list');
    if (!list) return;
    var all = D.experiences || [];
    var pick = ['nile-adventures-jinja', 'rhino-tracking-ziwa', 'shoebill-canoe-safari', 'kampala-heritage-art'];
    var exps = all.slice(0, 6).concat(all.filter(function (e) { return pick.indexOf(e.slug) !== -1; }));
    var more = document.getElementById('exp-more');
    if (more) more.textContent = 'See all ' + all.length + ' experiences';
    list.innerHTML = exps.map(function (e, i) {
      return '<li class="exp-row reveal" style="--d:' + (i * 0.04) + 's"><a href="experiences.html#' + esc(e.slug) + '" data-img="' + esc(e.image) + '">' +
        '<span class="exp-n">' + pad(i + 1) + '</span>' +
        '<span class="exp-title">' + esc(e.title.replace('Cultural & Community Experiences', 'Culture & Community')) + '</span>' +
        '<span class="exp-desc">' + esc(e.shortDescription) + '</span>' +
        '<span class="exp-arrow"><i class="arrow"></i></span>' +
        '</a></li>';
    }).join('');

    var float = $('#exp-float');
    var img = $('img', float);
    var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;
    // Preload images used in the hover preview.
    exps.forEach(function (e) { var i = new Image(); i.src = e.image; });
    var tx = 0, ty = 0, x = 0, y = 0, raf = null;
    function loop() {
      x += (tx - x) * 0.16; y += (ty - y) * 0.16;
      float.style.left = x + 'px'; float.style.top = y + 'px';
      raf = requestAnimationFrame(loop);
    }
    $$('a', list).forEach(function (a) {
      a.addEventListener('mouseenter', function (e) {
        img.src = a.dataset.img;
        if (!float.classList.contains('is-visible')) { x = tx = e.clientX; y = ty = e.clientY; }
        float.classList.add('is-visible');
        if (!raf) raf = requestAnimationFrame(loop);
      });
      a.addEventListener('mousemove', function (e) { tx = e.clientX + 170; ty = e.clientY; });
    });
    list.addEventListener('mouseleave', function () {
      float.classList.remove('is-visible');
      setTimeout(function () { if (!float.classList.contains('is-visible')) { cancelAnimationFrame(raf); raf = null; } }, 400);
    });
  })();

  /* ---------- Destinations rail ---------- */
  (function rail() {
    var r = $('#dest-rail');
    if (!r) return;
    r.innerHTML = (D.destinations || []).map(T.destCard).join('');

    var step = function () { var c = $('.dest-card', r); return c ? c.offsetWidth + 18 : 300; };
    var prev = $('#rail-prev'), next = $('#rail-next');
    prev.addEventListener('click', function () { r.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { r.scrollBy({ left: step(), behavior: 'smooth' }); });
    function upd() {
      prev.disabled = r.scrollLeft < 8;
      next.disabled = r.scrollLeft + r.clientWidth >= r.scrollWidth - 8;
    }
    r.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();

    // Mouse drag to scroll (touch uses native scrolling).
    var down = false, sx = 0, sl = 0, dragged = false;
    r.addEventListener('mousedown', function (e) { down = true; dragged = false; sx = e.pageX; sl = r.scrollLeft; });
    window.addEventListener('mousemove', function (e) {
      if (!down) return;
      var dx = e.pageX - sx;
      if (Math.abs(dx) > 5) { dragged = true; r.classList.add('is-dragging'); }
      r.scrollLeft = sl - dx;
    });
    window.addEventListener('mouseup', function () {
      if (!down) return;
      down = false;
      setTimeout(function () { r.classList.remove('is-dragging'); }, 0);
    });
    r.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); dragged = false; } }, true);
  })();

  /* ---------- Why list ---------- */
  (function why() {
    var el = $('#why-list');
    if (!el) return;
    el.innerHTML = (D.whyChoose || []).slice(0, 5).map(function (w, i) {
      return '<div class="why-item reveal" style="--d:' + (i * 0.05) + 's"><span class="why-ico">' + icon(w.icon) + '</span>' +
        '<div><h3>' + esc(w.title) + '</h3><p>' + esc(w.description) + '</p></div></div>';
    }).join('');
  })();

  /* ---------- Journal ---------- */
  (function journal() {
    var el = $('#journal-grid');
    if (!el) return;
    var posts = (D.blogPosts || []).slice(0, 3);
    if (!posts.length) return;
    var card = T.postCard;
    el.innerHTML = '<div class="reveal">' + card(posts[0], 'post-feature') + '</div>' +
      '<div class="journal-side">' + posts.slice(1).map(function (p, i) { return '<div class="reveal" style="--d:' + ((i + 1) * 0.08) + 's">' + card(p, 'post-small') + '</div>'; }).join('') + '</div>';
    $$('.journal-grid > .reveal, .journal-side > .reveal').forEach(function (w) { w.style.display = 'flex'; w.firstChild.style.flex = '1'; });
  })();

})();
