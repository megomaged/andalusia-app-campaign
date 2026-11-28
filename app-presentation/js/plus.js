/* Andalusia app presentation — #plus: Andalusia Plus and Play & earn (ticket 004). Vanilla, classic script.

   Part 1, pinned (same phone and same wipe as #layers, so the two chapters read as one language):
   - the member card lifts off the glass and turns over twice: Basic (bronze) -> Gold -> Platinum; then the screen is wiped to dark;
   - Inside Andalusia | Outside the hospital | a partner;  a partner | Show my card | Points history.
   Part 2, in the flow of the page: Play & earn. A live wheel drawn like the app's (eight segments, rim, pointer, hub), which the visitor can
   spin once. It stops on 50 points (the account holder's first result in the prototype) and the balance counts up from 1,240 to 1,290.
   The spin runs on the engine's clock, and only while it turns; at rest the wheel costs nothing. Only transform and opacity change per frame.
*/
(function () {
  'use strict';
  var E = window.ENGINE, S = window.SITE, PL = S.plus, B = PL.beats, N = B.length;
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, parent) { var n = document.createElement(tag); if (cls) n.className = cls; if (parent) parent.appendChild(n); return n; };
  var css = E.css, c01 = E.c01, smooth = E.smooth;
  var f1 = function (v) { return v.toFixed(1); }, f2 = function (v) { return v.toFixed(2); }, f3 = function (v) { return v.toFixed(3); };
  var run = $('pl-run'), stage = $('pl-stage'), phone = $('pl-phone'), screen = $('pl-screen'), div = $('pl-div'), la = $('pl-la'), lb = $('pl-lb'), cap = $('pl-cap');
  var card = $('pl-card'), cardIn = $('pl-card-in'), cardSh = card.querySelector('.pl-card-sh');
  var arch = stage.querySelector('.arch');
  var items = [], index = [], all = [], imgs = [], faces = [];
  var P = { cx: 0, cy: 0, s: 0.7 }, total = 0, capKey = '', labKey = '', faceOn = -1;
  var R = PL.card;

  // ---------------------------------------------------------------- part 1: build
  B.forEach(function (L, i) {
    L.els = L.states.map(function (st) {
      var d = el('div', 'l-st', screen), im = el('img', '', d); im.alt = ''; im.draggable = false; im.setAttribute('data-src', S.screens + st[0] + '.webp'); imgs.push(im);
      d.__img = im; all.push(d); return d;
    });
    L.n = L.states.length - 1; L.flips = L.flips || 0;
    L.w = 0.7 + 0.44 * L.n;                                       // viewport heights of scroll
    L.at = total; total += L.w;
    L.fade = i > 0 && B[i - 1].states[B[i - 1].states.length - 1][0] !== L.states[0][0];

    var it = el('div', 'l-item' + (L.split ? ' has-split' : ''), $('pl-items'));
    var split = L.split ? '<div class="pl-split">' + L.split.map(function (c) { return '<div><b>' + c[0] + '</b>' + c[1].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>'; }).join('') + '</div>' : '';
    it.innerHTML = '<div class="in"><p class="k"><span>' + ('0' + (i + 1)).slice(-2) + ' / ' + ('0' + N).slice(-2) + ' · ' + L.name + '</span><span class="ar" lang="ar" dir="rtl">' + L.ar + '</span></p><h3>' + L.line + '</h3>' + split + '<p class="note">' + L.note + '</p></div>';
    items.push(it);
    var li = el('li', '', $('pl-index'));
    li.innerHTML = '<button type="button" aria-label="' + L.name + '"><span>' + L.short + '</span><i></i><b>' + ('0' + (i + 1)).slice(-2) + '</b></button>';
    li.firstChild.addEventListener('click', function () { E.scrollTo(E.sec('plus').top + (L.at + L.w * 0.5) * E.vh); });
    index.push(li);
  });
  // the faces of the lifted card: the card's rectangle cut out of the first three screens
  card.style.left = (12 + R[0]) + 'px'; card.style.top = (12 + R[1]) + 'px'; card.style.width = R[2] + 'px'; card.style.height = R[3] + 'px';
  cardIn.style.borderRadius = cardSh.style.borderRadius = R[4] + 'px';
  for (var k = 0; k <= B[0].flips; k++) { var fm = el('img', '', cardIn); fm.alt = ''; fm.draggable = false; fm.setAttribute('data-src', S.screens + B[0].states[k][0] + '.webp'); fm.style.left = -R[0] + 'px'; fm.style.top = -R[1] + 'px'; imgs.push(fm); faces.push(fm); }
  E.lazy('plus', imgs);

  E.onMeasure(function () {
    var vw = E.vw, vh = E.vh;
    run.style.height = Math.round(vh * (1 + total)) + 'px';
    if (E.mobile) {
      var top = 338, bottom = 112, avail = Math.max(240, vh - top - bottom);
      P.s = Math.min(avail / 868, vw * 0.6 / 414); P.cx = vw * 0.5; P.cy = top + avail / 2;
    } else {
      P.s = Math.min(vh * 0.74 / 868, vw * 0.26 / 414); P.cx = vw * (vw > 1100 ? 0.6 : 0.7); P.cy = vh * 0.5;
    }
    measurePlay();
  });

  function show(d, z, o) { css(d, 'visibility', 'visible'); css(d, 'zIndex', z); css(d, 'opacity', o === undefined ? '1' : f3(o)); css(d, 'transform', 'none'); css(d.__img, 'transform', 'none'); d.__seen = true; }
  function setLabels(a, b, dir) {
    var key = a[1] + '|' + b[1] + dir; if (key === labKey) return; labKey = key;
    la.textContent = a[1]; lb.textContent = b[1]; div.classList.toggle('flip', dir < 0);
  }

  E.onFrame(function () {
    var s = E.sec('plus'), vh = E.vh, y = E.y, h = (1 + total) * vh;
    if (y < s.top - vh * 1.1 || y > s.top + h + vh * 0.1) return;
    var pos = c01((y - s.top) / (total * vh)) * total; if (pos > total - 0.0001) pos = total - 0.0001;
    var i = 0; while (i < N - 1 && pos >= B[i + 1].at) i++;
    var L = B[i], u = (pos - L.at) / L.w;
    if (y < s.top) { i = 0; L = B[0]; u = 0; }
    var en = E.still ? 1 : E.out(c01((y - (s.top - vh * 0.75)) / (vh * 0.75)));

    for (var a = 0; a < all.length; a++) all[a].__seen = false;

    // ---- which states are on the glass. A change is either the card turning over (flip) or the bronze line crossing the phone (wipe).
    var from = L.els[0], to = null, p = 0, label = L.states[0], dir = L.dir, lift = 0, ang = 0, face = 0, flipping = false;
    if (L.fade && u < 0.1) { var prev = B[i - 1]; show(prev.els[prev.els.length - 1], '1'); show(from, '2', E.reduced ? 1 : smooth(u / 0.1)); }
    else show(from, '1');
    var span = 0.76 / L.n;
    for (var j = 0; j < L.n; j++) {
      var q = E.io(c01((u - (0.14 + j * span)) / (span * 0.8)));
      if (E.reduced) q = q < 0.5 ? 0 : 1;
      if (j < L.flips) {
        // the card turns about its long axis; edge-on in the middle, where the next metal takes over
        if (q >= 1) { from.__seen = false; show(L.els[j + 1], '1'); from = L.els[j + 1]; label = L.states[j + 1]; face = j + 1; }
        else if (q > 0) { flipping = true; if (q >= 0.5) { from.__seen = false; show(L.els[j + 1], '1'); from = L.els[j + 1]; label = L.states[j + 1]; face = j + 1; ang = (q - 1) * 180; } else { face = j; ang = q * 180; } break; }
      } else {
        if (q >= 1) { from.__seen = false; show(L.els[j + 1], '1'); from = L.els[j + 1]; label = L.states[j + 1]; }
        else if (q > 0) { to = L.els[j + 1]; p = q; label = q > 0.5 ? L.states[j + 1] : L.states[j]; setLabels(L.states[j], L.states[j + 1], dir); break; }
      }
    }
    if (to) {
      var kx = (1 - p) * 390 * -dir;
      css(to, 'visibility', 'visible'); css(to, 'zIndex', '3'); css(to, 'opacity', '1'); to.__seen = true;
      css(to, 'transform', 'translate3d(' + f1(kx) + 'px,0,0)'); css(to.__img, 'transform', 'translate3d(' + f1(-kx) + 'px,0,0)');
      css(div, 'transform', 'translate3d(' + f1(dir > 0 ? p * 390 : (1 - p) * 390) + 'px,0,0)');
      css(div, 'opacity', f3(smooth(p / 0.07) * (1 - smooth((p - 0.93) / 0.07))));
    } else css(div, 'opacity', '0');
    for (var b = 0; b < all.length; b++) if (!all[b].__seen) css(all[b], 'visibility', 'hidden');

    // ---- the lifted member card (first beat only): up before the first turn, back on the glass after the last
    if (L.flips && !E.reduced) {
      var endFlips = 0.14 + (L.flips - 1) * span + span * 0.8;
      lift = (y < s.top ? 0 : smooth((u - 0.02) / 0.1)) * (1 - smooth((u - endFlips - 0.015) / 0.06));
    }
    if (lift > 0.002) {
      css(card, 'visibility', 'visible');
      css(card, 'transform', 'perspective(1100px) translate3d(0,' + f1(-lift * 20) + 'px,0) scale(' + f3(1 + lift * 0.13) + ') rotateX(' + f2(ang) + 'deg)');
      css(cardSh, 'opacity', f3(lift * (1 - Math.abs(ang) / 90 * 0.7)));
      if (face !== faceOn) { faceOn = face; for (var fc = 0; fc < faces.length; fc++) faces[fc].style.display = fc === face ? 'block' : 'none'; }
    } else css(card, 'visibility', 'hidden');

    // ---- the phone
    var t = E.t / 1000, bob = E.still ? 0 : Math.sin(t * 0.9) * 5;
    var tilt = to ? (p - 0.5) * 8 * dir : 0;
    css(stage, 'transform', 'translate3d(' + f1(P.cx) + 'px,' + f1(P.cy + (1 - en) * vh * 0.4 + bob) + 'px,0)');
    css(phone, 'transform', 'perspective(1500px) rotateY(' + f2(tilt + E.mx * 4 + (1 - en) * -18) + 'deg) rotateX(' + f2(E.my * -3 + (1 - en) * 14) + 'deg) scale(' + f3(P.s) + ')');
    css(arch, 'transform', 'scale(' + f3(P.s * 1.06) + ')'); css(arch, 'opacity', f3(en));

    // ---- the name of the state under the phone
    if (label[1] !== capKey) { capKey = label[1]; cap.textContent = capKey; }
    css(cap, 'transform', 'translate3d(0,' + f1(868 * P.s * 0.5 + (E.mobile ? 18 : 30)) + 'px,0)');
    css(cap, 'opacity', f3(en * (to ? 1 - Math.sin(Math.PI * p) * 0.999 : flipping ? 1 - Math.sin(Math.PI * (ang < 0 ? 1 + ang / 180 : ang / 180)) * 0.999 : 1)));

    // ---- text and index
    for (var m = 0; m < N; m++) {
      var M = B[m], loc = (pos - M.at) / M.w;
      var inn = m === 0 ? 1 : smooth((loc + 0.02) / 0.1), ou = m === N - 1 ? 1 : 1 - smooth((loc - 0.92) / 0.08), o = (loc < -0.05 || loc > 1.05) ? 0 : inn * ou;
      if (y < s.top) o = m === 0 ? 1 : 0;
      css(items[m], 'opacity', f3(o)); css(items[m], 'transform', 'translate3d(0,' + f1(((1 - inn) - (1 - ou)) * (E.mobile ? 14 : 40)) + 'px,0)'); css(items[m], 'visibility', o < 0.004 ? 'hidden' : 'visible');
      if ((m === i) !== !!index[m].__on) { index[m].__on = m === i; index[m].classList.toggle('on', m === i); }
    }
  });

  // ---------------------------------------------------------------- part 2: Play & earn
  var W = PL.wheel, SEG = W.seg, NS = SEG.length, A = 360 / NS;
  var box = $('pp-box'), disc = $('pp-disc'), pointer = $('pp-pointer'), btn = $('pp-spin'), again = $('pp-again'), panel = $('pp-wheel'), bal = $('pp-bal'), title = $('pp-title'), sub = $('pp-sub'), won = $('pp-won'), games = $('pp-games');
  var ICON = {
    cup: '<path d="M5 9.5h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.5h1.5a2.25 2.25 0 0 1 0 4.5H16M8.5 4v2.5M12 4v2.5"/>',
    moon: '<path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z"/>'
  };
  var at = function (a, r) { return (r * Math.sin(a * Math.PI / 180)).toFixed(2) + ' ' + (-r * Math.cos(a * Math.PI / 180)).toFixed(2); };
  var SVG = '<svg viewBox="-100 -100 200 200" width="100%" height="100%" style="display:block" xmlns="http://www.w3.org/2000/svg">';
  // the same drawing as the app's wheel (../10_redesign_film/02_design/proto/games.js): colours, pegs, numerals
  function wheelSvg() {
    var s = SVG + '<defs>' +
      '<radialGradient id="ppa" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse"><stop offset="0.2" stop-color="#34573c"/><stop offset="1" stop-color="#1b3324"/></radialGradient>' +
      '<radialGradient id="ppb" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse"><stop offset="0.2" stop-color="#1f3a28"/><stop offset="1" stop-color="#0e1b13"/></radialGradient>' +
      '<radialGradient id="ppg" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse"><stop offset="0.25" stop-color="#a8802c"/><stop offset="0.7" stop-color="#e9c46a"/><stop offset="1" stop-color="#f8e6ad"/></radialGradient>' +
      '<radialGradient id="ppz" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse"><stop offset="0.25" stop-color="#7a4c27"/><stop offset="0.7" stop-color="#af7d48"/><stop offset="1" stop-color="#e2ba84"/></radialGradient>' +
      '<linearGradient id="ppr" x1="-100" y1="-100" x2="100" y2="100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f6dfae"/><stop offset="0.4" stop-color="#9c673b"/><stop offset="0.7" stop-color="#e9c891"/><stop offset="1" stop-color="#7a4c27"/></linearGradient></defs>';
    SEG.forEach(function (g, i) {
      var fill = g === 'moon' ? '#0a120d' : g === 'cup' ? 'url(#ppz)' : g === 100 ? 'url(#ppg)' : 'url(#pp' + (i % 2 ? 'b' : 'a') + ')';
      s += '<path d="M0 0L' + at(i * A - A / 2, 98) + 'A98 98 0 0 1 ' + at(i * A + A / 2, 98) + 'Z" fill="' + fill + '"/>';
    });
    for (var i = 0; i < NS; i++) s += '<path d="M' + at(i * A + A / 2, 22) + 'L' + at(i * A + A / 2, 98) + '" stroke="rgba(246,223,174,0.55)" stroke-width="0.7"/>';
    SEG.forEach(function (g, i) {
      var ink = g === 100 ? '#1a2a1e' : '#f8eeda';
      s += '<g transform="rotate(' + (i * A) + ')">';
      if (typeof g === 'number') s += '<text x="0" y="-55" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="600" letter-spacing="-0.5" font-size="' + (g >= 100 ? 22 : 25) + '" fill="' + ink + '">' + g + '</text><circle cx="0" cy="-81" r="1.6" fill="' + (g === 100 ? '#1a2a1e' : '#e9c46a') + '"/>';
      else s += '<g transform="translate(-13.2 -80) scale(1.1)" fill="none" stroke="' + ink + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICON[g] + '</g>';
      s += '</g>';
    });
    for (var k = 0; k < NS; k++) { var xy = at(k * A + A / 2, 91.5).split(' '); s += '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="2.5" fill="#f6dfae" stroke="rgba(0,0,0,0.4)" stroke-width="0.5"/>'; }
    return s + '<circle r="98.4" fill="none" stroke="url(#ppr)" stroke-width="2.4"/><circle r="27" fill="#0a120d" opacity="0.5"/></svg>';
  }
  function rimSvg() {
    var s = SVG + '<defs><linearGradient id="ppm" x1="-100" y1="-100" x2="100" y2="100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f0cf9c"/><stop offset="0.38" stop-color="#8c5a30"/><stop offset="0.68" stop-color="#e6be86"/><stop offset="1" stop-color="#6d4322"/></linearGradient></defs>' +
      '<circle r="99" fill="#0b130e"/><circle r="95.5" fill="none" stroke="url(#ppm)" stroke-width="7"/><circle r="91.6" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="1"/><circle r="99.3" fill="none" stroke="rgba(255,236,200,0.5)" stroke-width="0.6"/>';
    for (var i = 0; i < 24; i++) { var xy = at(i * 15 + 7.5, 95.5).split(' '); s += '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="1.25" fill="#fff6dc" opacity="' + (i % 2 ? 0.95 : 0.5) + '"/>'; }
    return s + '</svg>';
  }
  $('pp-rim').innerHTML = rimSvg(); disc.innerHTML = wheelSvg();
  pointer.innerHTML = '<svg viewBox="0 0 30 42" width="100%" height="100%" style="display:block;overflow:visible" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ppp" x1="0" y1="0" x2="30" y2="42" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fbeab8"/><stop offset="0.5" stop-color="#d9ae58"/><stop offset="1" stop-color="#8a6416"/></linearGradient></defs><path d="M15 41C15 41 3 23.5 3 14a12 12 0 1 1 24 0c0 9.5-12 27-12 27z" fill="url(#ppp)" stroke="#4a3210" stroke-width="1"/><circle cx="15" cy="14" r="4.6" fill="#16291d" stroke="rgba(255,255,255,0.45)" stroke-width="0.8"/></svg>';

  PL.games.forEach(function (g, i) {
    var li = el('li', 'pp-game', games); li.setAttribute('data-rise', '');
    li.innerHTML = '<div class="pp-shot"><div class="dev"><div class="dev-screen"><img data-src="' + S.screens + g.screen + '.webp" alt=""></div></div></div><div class="pp-tx"><p class="s-k on-dark">' + ('0' + (i + 1)).slice(-2) + ' / 03</p><h3>' + g.name + '</h3><p>' + g.line + '</p></div>';
  });
  function measurePlay() {
    var shot = games.querySelector('.pp-shot'); if (!shot) return;
    games.style.setProperty('--pp', (shot.offsetWidth / 414).toFixed(4));
  }

  // the spin: the app's own curve (ease-out with a long tail, 2.6 degrees past the mark, then a settle), six turns to the 50
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var prize = SEG[W.land], spin = null, angle = 0, shown = W.balance, count = null, knock = 0, lastB = 0, prevTh = 0;
  var TT = 4700, PW = 2.7, OVER = 2.6, SETTLE = 560;
  function setState(s) {
    panel.setAttribute('data-s', s);
    title.textContent = s === 'run' ? 'The wheel is turning.' : s === 'done' ? 'You won ' + prize + ' points' : 'Your free spin is ready';
    sub.textContent = s === 'run' ? ' ' : s === 'done' ? 'They are in your Andalusia Plus card now.' : 'Tap Spin to play.';
    btn.firstChild.textContent = s === 'done' ? 'Come back tomorrow' : 'Spin';
    btn.disabled = s !== 'ready'; again.hidden = s !== 'done';
  }
  function finish() {
    spin = null; setState('done');
    count = { t0: E.t, from: W.balance, to: W.balance + prize };
  }
  btn.addEventListener('click', function () {
    if (spin || panel.getAttribute('data-s') !== 'ready') return;
    var target = ((-(W.land * A) + 5) % 360 + 360) % 360, cur = ((angle % 360) + 360) % 360, d = ((target - cur) % 360 + 360) % 360;
    var quick = E.reduced;
    spin = { t0: E.t, cur: angle, D: d + (quick ? 0 : 360 * 6), over: quick ? 0 : OVER, T: quick ? 700 : TT, settle: quick ? 0 : SETTLE };
    lastB = Math.floor((angle + A / 2) / A); prevTh = angle; knock = 0;
    setState('run');
  });
  again.addEventListener('click', function () { spin = null; count = null; shown = W.balance; bal.textContent = fmt(shown); setState('ready'); });
  E.onFrame(function (_, dt) {
    if (spin) {
      var e = E.t - spin.t0, th;
      if (e < spin.T) th = spin.cur + (spin.D + spin.over) * (1 - Math.pow(1 - e / spin.T, PW));
      else if (e < spin.T + spin.settle) th = spin.cur + spin.D + spin.over * (1 - E.io((e - spin.T) / spin.settle));
      else th = spin.cur + spin.D;
      var bk = Math.floor((th + A / 2) / A);
      if (bk !== lastB && dt) { var sp = Math.abs(th - prevTh) / dt * 1000; knock = -E.clamp(9 + sp * 0.03, 9, 30); lastB = bk; }     // a peg passes: the pointer is knocked aside
      knock *= Math.exp(-(dt || 16) / 55); prevTh = th; angle = th;
      css(disc, 'transform', 'rotate(' + f2(th) + 'deg)'); css(pointer, 'transform', 'rotate(' + f2(knock) + 'deg)');
      if (e >= spin.T + spin.settle) { css(pointer, 'transform', 'rotate(0deg)'); finish(); }
    }
    if (count) {
      var kq = c01((E.t - count.t0 - 350) / 1100), v = count.from + (count.to - count.from) * E.out(kq), tx = fmt(v);
      if (tx !== bal.textContent) bal.textContent = tx;
      if (kq >= 1) count = null;
    }
  });
  setState('ready');

  // hooks for the checks in _ops/scripts
  window.__site.plus = { total: function () { return total; }, beats: function () { return B.map(function (x) { return { at: x.at, w: x.w, n: x.n }; }); }, wheel: function () { return { state: panel.getAttribute('data-s'), angle: angle, balance: bal.textContent }; } };
})();
