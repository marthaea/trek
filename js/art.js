/* ==========================================================================
   Trek Uganda Wildlife Safaris: earth-painting art layer
   Inspired by Ugandan barkcloth, earth pigments and woven basket motifs.
   Markup hooks (all optional):
     data-paint-edge="top|bottom|both"  ragged, hand-painted section edges
     data-brush-swirl                   a big ochre brush stroke that paints itself in
     .paint-em em                       brush-stroke underline under an <em>
     data-weave                         a hand-painted zig-zag basket motif
   ========================================================================== */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Shared SVG filters: rough brush edges + dry-brush texture.
  var defs = document.createElement('div');
  defs.setAttribute('aria-hidden', 'true');
  defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  defs.innerHTML =
    '<svg width="0" height="0"><defs>' +
      '<filter id="earth-rough" x="-5%" y="-30%" width="110%" height="160%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="n"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter>' +
      '<filter id="earth-brush" x="-10%" y="-40%" width="120%" height="180%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.9 0.04" numOctaves="2" seed="3" result="streak"/>' +
        '<feColorMatrix in="streak" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.45" result="dry"/>' +
        '<feComposite in="SourceGraphic" in2="dry" operator="in" result="textured"/>' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="11" result="edge"/>' +
        '<feDisplacementMap in="textured" in2="edge" scale="7" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter>' +
    '</defs></svg>';
  document.body.appendChild(defs);

  function svg(viewBox, cls, inner, aspect) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', viewBox);
    s.setAttribute('class', cls);
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    if (aspect) s.setAttribute('preserveAspectRatio', aspect);
    s.innerHTML = inner;
    return s;
  }

  // Animate when visible.
  var io = ('IntersectionObserver' in window && !reduce) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-painted'); io.unobserve(e.target); } });
  }, { threshold: 0.25 }) : null;
  function watch(el) { if (io) io.observe(el); else el.classList.add('is-painted'); }

  // 1. Ragged painted edges.
  var edgePath = 'M0 60 L0 28 C60 18 110 34 170 26 C240 16 290 30 360 22 C430 14 470 32 540 27 C610 22 650 10 730 18 C800 25 850 36 930 28 C1000 20 1050 12 1120 20 C1190 28 1240 36 1310 26 C1360 19 1400 24 1440 22 L1440 60 Z';
  document.querySelectorAll('[data-paint-edge]').forEach(function (sec) {
    var mode = sec.getAttribute('data-paint-edge');
    ['top', 'bottom'].forEach(function (side) {
      if (mode !== side && mode !== 'both') return;
      sec.appendChild(svg('0 0 1440 60', 'paint-edge paint-edge-' + side,
        '<path d="' + edgePath + '" filter="url(#earth-rough)"/>', 'none'));
    });
  });

  // 2. Brush swirl that paints itself in.
  document.querySelectorAll('[data-brush-swirl]').forEach(function (host) {
    var s = svg('0 0 800 400', 'brush-swirl',
      '<path pathLength="1" filter="url(#earth-brush)" d="M40 300 C 140 120, 300 60, 430 140 S 640 330, 760 110"/>' +
      '<path pathLength="1" class="b2" filter="url(#earth-brush)" d="M90 350 C 230 260, 380 250, 520 300 S 700 330, 780 260"/>');
    host.appendChild(s);
    watch(s);
  });

  // 3. Brush underline under emphasised words.
  document.querySelectorAll('.paint-em em').forEach(function (em) {
    em.classList.add('has-paint');
    var s = svg('0 0 300 30', 'brush-line',
      '<path pathLength="1" filter="url(#earth-brush)" d="M6 19 C 70 10, 150 8, 210 13 S 280 20, 294 14"/>', 'none');
    em.appendChild(s);
    watch(s);
  });

  // 4. Woven basket zig-zag motif.
  document.querySelectorAll('[data-weave]').forEach(function (host) {
    var d = 'M0 20';
    for (var x = 0; x <= 600; x += 30) d += ' L' + (x + 15) + ' ' + (x % 60 ? 34 : 6) + ' L' + (x + 30) + ' 20';
    var s = svg('0 0 630 40', 'weave',
      '<path pathLength="1" filter="url(#earth-rough)" d="' + d + '"/>' +
      '<path pathLength="1" class="w2" filter="url(#earth-rough)" d="' + d + '" transform="translate(15 0)"/>', 'none');
    host.appendChild(s);
    watch(s);
  });
})();
