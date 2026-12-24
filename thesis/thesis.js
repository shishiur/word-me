(function () {
  'use strict';
  var IMG = { w: 2048, h: 1152 };
  // at: point on the photograph (px). tag: where the label sits, so it does not cover what it names.
  var SURFACES = [
    { id: 'water', name: 'Water', at: [215, 850], tag: [215, 900] },
    { id: 'hands', name: 'Handlers', at: [590, 600], tag: [385, 405] },
    { id: 'skin', name: 'Fish skin', at: [860, 650], tag: [850, 535], n: 9, pct: '40.9' },
    { id: 'flesh', name: 'Cut flesh', at: [1112, 680], tag: [1150, 560], n: 3, pct: '13.6' },
    { id: 'board', name: 'Processing surface', at: [880, 860], tag: [885, 890] },
    { id: 'tools', name: 'Tools', at: [1470, 520], tag: [1590, 330] },
    { id: 'basket', name: 'Viscera basket', full: 'Viscera-associated basket surface', at: [1850, 740], tag: [1850, 545], n: 8, pct: '36.4' }
  ];
  var root = document.documentElement, stage = document.getElementById('station');
  if (!stage || !stage.append) return;
  root.classList.add('js');
  var world = stage.querySelector('.world'), tags = stage.querySelector('.tags'), panel = stage.querySelector('.panel');
  var small = matchMedia('(max-width:1180px)'), current = null;

  // On small screens the photograph sits in its own frame, with the labels in a row below it.
  var frame = document.createElement('div'); frame.className = 'frame';
  stage.insertBefore(frame, world); frame.append(world);

  SURFACES.forEach(function (s) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'tag'; b.setAttribute('aria-pressed', 'false');
    var t = document.createElement('span'); t.textContent = s.name; b.append(t);
    b.addEventListener('click', function () { choose(current === s ? null : s); });
    s.el = b; tags.append(b);
  });

  function place() {
    var box = small.matches ? frame : stage, W = box.clientWidth, H = box.clientHeight;
    var fit = Math.max(W / IMG.w, H / IMG.h), zoom = 1, focus = [small.matches ? 900 : 1024, 640], to = [0.5, 0.56];
    if (current) { zoom = small.matches ? 1.35 : 1.7; focus = current.at; to = small.matches ? [0.5, 0.5] : [current.at[0] < 700 ? 0.34 : 0.64, 0.5]; }
    var s = fit * zoom;
    var x = Math.min(0, Math.max(W - IMG.w * s, W * to[0] - focus[0] * s));
    var y = Math.min(0, Math.max(H - IMG.h * s, H * to[1] - focus[1] * s));
    if (!current && !small.matches) y = 0; // keep the dark wall behind the headline on short screens
    world.style.width = IMG.w * fit + 'px'; world.style.height = IMG.h * fit + 'px';
    world.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + zoom + ')';
    SURFACES.forEach(function (q) {
      var half = q.el.firstChild.offsetWidth / 2 + 12;
      var px = q.tag[0] * s + x; if (!current) px = Math.min(W - half, Math.max(half, px));
      var py = Math.min(H - 34, q.tag[1] * s + y);
      q.el.style.transform = 'translate(' + px + 'px,' + py + 'px)';
    });
  }

  function choose(s, viaNav) {
    var last = current; current = s;
    SURFACES.forEach(function (q) { q.el.setAttribute('aria-pressed', String(q === s)); });
    stage.classList.toggle('on', !!s);
    panel.hidden = !s; panel.classList.toggle('right', !!s && s.at[0] < 700);
    if (s) {
      var i = SURFACES.indexOf(s), prev = SURFACES[(i + 6) % 7], next = SURFACES[(i + 1) % 7], marks = '';
      for (var k = 0; s.n && k < 22; k++) marks += '<i' + (k < s.n ? ' class="y"' : '') + '></i>';
      panel.innerHTML = '<h2>' + (s.full || s.name) + '</h2>' + (s.n
        ? '<p class="n"><b>' + s.n + '</b> of 22 processing events</p><div class="events" aria-hidden="true">' + marks + '</div><p>' + s.pct + '% of events gave a presumptive positive here, based on culture and biochemical tests.</p>'
        : '<p>Sampled at all 22 processing events. This page gives detection figures for fish skin, cut flesh and the viscera basket only.</p>')
        + '<div class="nav"><button type="button" data-go="prev" aria-label="Previous surface: ' + prev.name + '">Previous</button><button type="button" data-go="next" aria-label="Next surface: ' + next.name + '">Next</button><button type="button" data-go="close">Show whole station</button></div>';
      panel.querySelector('[data-go=prev]').onclick = function () { choose(prev, 'prev'); };
      panel.querySelector('[data-go=next]').onclick = function () { choose(next, 'next'); };
      panel.querySelector('[data-go=close]').onclick = function () { choose(null); };
      if (viaNav) panel.querySelector('[data-go=' + viaNav + ']').focus({ preventScroll: true });
      else panel.focus({ preventScroll: small.matches });
      if (small.matches && !viaNav) { var r = frame.getBoundingClientRect(); if (r.top < 0) frame.scrollIntoView({ block: 'start' }); }
    }
    place();
    if (!s && last) last.el.focus({ preventScroll: true });
  }
  stage.addEventListener('keydown', function (e) {
    if (!current) return;
    if (e.key === 'Escape') { choose(null); return; }
    var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? 6 : 0;
    if (d) { e.preventDefault(); choose(SURFACES[(SURFACES.indexOf(current) + d) % 7], d === 1 ? 'next' : 'prev'); }
  });
  function still() { root.style.setProperty('--move', '0s'); place(); world.offsetWidth; root.style.removeProperty('--move'); }
  still(); addEventListener('resize', still);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(still);

  function press(group, on) { group.forEach(function (b) { b.setAttribute('aria-pressed', String(b === on)); }); }
  function all(q) { return Array.prototype.slice.call(document.querySelectorAll(q)); }
  function dots(id, n) { var e = document.getElementById(id); e.innerHTML = new Array(n + 1).join('<i></i>'); return Array.prototype.slice.call(e.children); }
  function fill(list, n) { list.forEach(function (d, i) { d.classList.toggle('y', i < n); }); }

  // drawings become inline so their parts can respond; if that fails the images stay as they are
  function inline(id) {
    var img = document.getElementById(id);
    return fetch(img.src).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      var svg = new DOMParser().parseFromString(t, 'image/svg+xml').documentElement;
      if (svg.nodeName !== 'svg') throw 0;
      svg.removeAttribute('width'); svg.removeAttribute('height'); img.replaceWith(svg); return svg;
    }).catch(function () { return null; });
  }

  var COLONY = {
    h2s: 'The usual look of Salmonella on XLD. The black is iron sulphide, made from hydrogen sulphide. Some Citrobacter and Proteus look similar, which is why appearance alone is not enough.',
    yel: 'These bacteria fermented sugars in the agar and turned it acidic. Typical of E. coli and its relatives, and not the look expected of Salmonella.',
    red: 'No visible hydrogen sulphide. Shigella grows this way, and so do a minority of Salmonella strains.'
  };
  var xld = inline('xld'), keys = all('[data-colony].k, .keys [data-colony]'), seen = null;
  keys.forEach(function (b) {
    b.addEventListener('click', function () {
      seen = seen === b.dataset.colony ? null : b.dataset.colony; press(keys, seen ? b : null);
      document.getElementById('colony').textContent = seen ? COLONY[seen] : 'Pick a colony type to find it on the plate.';
      xld.then(function (svg) { if (svg) svg.querySelectorAll('[data-colony]').forEach(function (c) { c.style.opacity = !seen || c.getAttribute('data-colony') === seen ? 1 : 0.1; }); });
    });
  });

  var STEP = [
    [154, 'Seven surfaces, sampled at 22 processing events across 11 markets.'],
    [62, '62 initial candidates were picked from the XLD plates.'],
    [40, '40 were biochemically compatible with <em>Salmonella</em> and were kept for PCR and susceptibility testing.']
  ];
  var sieve = dots('sieve', 154), steps = all('[data-step]'); fill(sieve, 40);
  steps.forEach(function (b) { b.addEventListener('click', function () { var s = STEP[b.dataset.step]; press(steps, b); fill(sieve, s[0]); document.getElementById('sieve-note').innerHTML = s[1]; }); });

  var AST = { AMP: [24, 'of 40 isolates resisted ampicillin (60%).'], TE: [20, 'of 40 isolates resisted tetracycline (50%).'], MDR: [14, 'of 40 isolates had a MAR index of 0.333 or higher.'] };
  var mh = inline('mh'), ast = dots('ast', 40), pick = all('[data-ast]');
  function showAst(k) {
    fill(ast, AST[k][0]); document.getElementById('ast-n').innerHTML = '<b>' + AST[k][0] + '</b> ' + AST[k][1];
    mh.then(function (svg) { if (svg) svg.querySelectorAll('.disc').forEach(function (d) { d.style.opacity = k === 'MDR' || d.getAttribute('data-disc') === k ? 1 : 0.4; }); });
  }
  pick.forEach(function (b) { b.addEventListener('click', function () { press(pick, b); showAst(b.dataset.ast); }); });
  showAst('AMP');
})();
