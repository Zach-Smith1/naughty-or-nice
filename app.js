/* The Naughty or Nice Department. Plain JS, no build step, no network. All user text is rendered with textContent / canvas fillText, never as HTML. */
(function () {
  'use strict';
  var COPY = window.COPY, X = COPY.x, NOD = window.NOD, ART = NOD.art, AUD = NOD.audio;
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ================= LAYOUT: every tunable position in one place (1 unit = 10 design px) ================= */
  var LAYOUT = {
    cardH: 31,
    pip: { w: 17, bottom: 6.3 },
    desk: { h: 8.2 },
    det: { w: 10, right: 0.6, bottom: 5.4 },
    pile: { base: 5.6, cookie: 4, dx: 3.1, dy: 3.5, rows: [8, 7, 5, 4] },
    gerald: { w: 10, left: 0.2, bottom: 5.4 },
    bag: { left: 1.4, bottom: 5.2 },
    holdMs: 4800
  };

  /* ================= helpers ================= */
  function h(tag, props, kids) {
    var m = /^([a-z0-9]+)((?:[.#][\w-]+)*)$/i.exec(tag), e = document.createElement(m[1]);
    (m[2].match(/[.#][\w-]+/g) || []).forEach(function (s) { if (s[0] === '.') e.classList.add(s.slice(1)); else e.id = s.slice(1); });
    if (props) Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (k === 'text') e.textContent = v;
      else if (k === 'svg') e.innerHTML = v; /* static art strings from art.js only */
      else if (k === 'on') Object.keys(v).forEach(function (ev) { e.addEventListener(ev, v[ev]); });
      else if (k === 'style') Object.keys(v).forEach(function (s) { if (s.indexOf('--') === 0) e.style.setProperty(s, v[s]); else e.style[s] = v[s]; });
      else if (v !== false && v != null) e.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function $(id) { return document.getElementById(id); }
  function empty(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, RM ? Math.min(ms, 150) : ms); }); }
  function fmt(s, v) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] != null ? v[k] : m; }).replace(/\b1 cookies\b/g, '1 cookie');
  }
  function hash32(s) { var x = 2166136261; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  function remPx() { return parseFloat(getComputedStyle(document.documentElement).fontSize) || 10; }
  function trunc(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '\u2026' : s; }

  /* ================= personalization data ================= */
  var MOODS = ['serious', 'shocked', 'suspicious', 'delighted'];
  function str(v, max) { return typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, max) : ''; }
  function firstIcon(v) { var s = str(v, 24).trim(); if (!s) return '\uD83D\uDD0E'; return Array.from(s).slice(0, 8).join(''); }
  function cleanCfg(raw) {
    var c = { v: 1, name: '', alias: '', note: '', signoff: '', questions: [], theme: '', skip: [], copy: null, orders: [] };
    if (!raw || typeof raw !== 'object') return c;
    c.name = str(raw.name, 40).trim(); c.alias = str(raw.alias, 30).trim();
    c.note = str(raw.note, 1200).replace(/\s+$/, ''); c.signoff = str(raw.signoff, 80).trim();
    c.theme = ['dusk', 'ember'].indexOf(raw.theme) >= 0 ? raw.theme : '';
    if (Array.isArray(raw.orders)) c.orders = raw.orders.slice(0, 14).map(function (o) { return str(o, 220).trim(); }).filter(Boolean);
    if (Array.isArray(raw.skip)) c.skip = raw.skip.filter(function (k) { return ['fiveMinutes', 'cookies', 'lieDetector', 'blanket', 'gerald', 'promise'].indexOf(k) >= 0; });
    if (raw.copy && typeof raw.copy === 'object') c.copy = raw.copy;
    if (Array.isArray(raw.questions)) raw.questions.slice(0, 3).forEach(function (q) {
      if (!q || typeof q !== 'object') return;
      var qq = str(q.q, 140).trim(), ans = [];
      if (Array.isArray(q.answers)) q.answers.slice(0, 4).forEach(function (a) {
        if (!a || typeof a !== 'object') return;
        var l = str(a.label, 60).trim(); if (!l) return;
        ans.push({ label: l, mood: MOODS.indexOf(a.mood) >= 0 ? a.mood : 'serious', reaction: str(a.reaction, 200).trim(), finding: str(a.finding, 160).trim() });
      });
      if (qq && ans.length >= 2) c.questions.push({ q: qq, icon: firstIcon(q.icon), answers: ans });
    });
    return c;
  }
  function enc(obj) {
    var bytes = new TextEncoder().encode(JSON.stringify(obj)), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function dec(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  /* Script overrides from a personal link: only replaces text that already exists in copy.js, never adds keys or changes types. */
  function mergeCopy(base, over) {
    if (!over || typeof over !== 'object') return;
    Object.keys(base).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(over, k)) return;
      if (typeof base[k] === 'string') { if (typeof over[k] === 'string') base[k] = str(over[k], 400); }
      else if (base[k] && typeof base[k] === 'object') mergeCopy(base[k], over[k]);
    });
  }
  var EDIT = /[?&]edit(?:[&=]|$)/.test(location.search) || /(?:^#|&)edit(?:&|$)/.test(location.hash);
  function readHash() {
    var hs = location.hash.replace(/^#/, '').replace(/(^|&)edit(?=&|$)/g, '').replace(/^&/, '').replace(/^(?:c|d|p|data)=/, '');
    if (!hs) return null;
    try { return cleanCfg(dec(hs)); } catch (e) { return null; }
  }
  function readStore() { try { var s = localStorage.getItem('nod-config'); return s ? cleanCfg(JSON.parse(s)) : null; } catch (e) { return null; } }
  var hashCfg = readHash();
  var CFG = hashCfg || readStore() || cleanCfg(null);
  mergeCopy(COPY, CFG.copy);
  var EMBER = CFG.theme === 'ember', DUSK = EMBER || CFG.theme === 'dusk'; document.body.classList.toggle('dusk', DUSK); document.body.classList.toggle('ember', EMBER);
  var SKIN = EMBER ? 'assets/ember-' : 'assets/';
  if (EMBER) AUD.slowCarol();
  var PRESET = !!(hashCfg && hashCfg.name);
  var SHOW_SETUP = !(PRESET && !EDIT);

  /* ================= state ================= */
  var S = { name: '', ans: {}, custom: [] };
  var stage = $('stage'), world = $('world'), scene = $('scene'), pipBox = $('pip'), bubble = $('bubble'), bubbleText = $('bubbleText'),
    fx = $('fx'), card = $('card'), cardTag = $('cardTag'), cardCount = $('cardCount'), cardQ = $('cardQ'), cardBody = $('cardBody'), cardFoot = $('cardFoot'),
    live = $('live'), detSmall = $('detSmall'), pile = $('pile'), papers = $('papers'), bag = $('bag'), geraldSide = $('geraldSide');
  var curFace = 'serious';

  function dispName() {
    var n = S.name || COPY.summons.nameDefault;
    return CFG.alias ? n + ', ' + X.aliasWord + ' \u201c' + CFG.alias + '\u201d' : n;
  }
  function caseNo() { return fmt(COPY.summons.caseNumber, { yy: String(new Date().getFullYear() % 100) }); }

  /* ================= fit to screen ================= */
  function fit() {
    var iw = window.innerWidth, ih = window.innerHeight;
    var W = Math.max(200, Math.min(iw, ih * 0.5625));
    document.documentElement.style.fontSize = (W / 36) + 'px';
    stage.style.height = ih + 'px';
    sizeConfetti();
  }
  function applyLayout() {
    var L = LAYOUT, st = stage.style;
    st.setProperty('--card-h', L.cardH + 'rem'); st.setProperty('--pip-w', L.pip.w + 'rem'); st.setProperty('--pip-bottom', L.pip.bottom + 'rem'); st.setProperty('--desk-h', L.desk.h + 'rem');
    detSmall.style.width = L.det.w + 'rem'; detSmall.style.right = L.det.right + 'rem'; detSmall.style.bottom = L.det.bottom + 'rem';
    geraldSide.style.width = L.gerald.w + 'rem'; geraldSide.style.left = L.gerald.left + 'rem'; geraldSide.style.bottom = L.gerald.bottom + 'rem';
    bag.style.left = L.bag.left + 'rem'; bag.style.bottom = L.bag.bottom + 'rem';
  }

  /* ================= scene art ================= */
  var FACES = MOODS;
  function buildBackdrop() {
    var bg = $('bg'); bg.insertAdjacentHTML('beforeend', ART.office());
    var img = new Image(); img.alt = ''; img.onerror = function () { img.remove(); }; img.src = SKIN + 'office.webp'; bg.appendChild(img);
  }
  function spriteLayer(src, svgStr, cls) {
    var wrap = h('div.' + cls), img = new Image(); img.alt = ''; img.decoding = 'async';
    img.onerror = function () { wrap.classList.add('noimg'); };
    img.src = src; wrap.appendChild(img); wrap.insertAdjacentHTML('beforeend', svgStr);
    return wrap;
  }
  function buildPip() {
    FACES.forEach(function (f) { var w = EMBER ? spriteLayer('assets/ember-noelle-' + f + '.webp', '', 'pip-x') : spriteLayer('assets/pip-' + f + '.webp', ART.pip(f), 'pip-x'); w.dataset.x = f; pipBox.appendChild(w); });
    setFace('serious');
  }
  function setFace(f) {
    if (FACES.indexOf(f) < 0) f = 'serious'; curFace = f;
    Array.prototype.forEach.call(pipBox.children, function (c) { c.classList.toggle('on', c.dataset.x === f); });
  }
  function makeGerald() {
    var box = h('div.gbox'), a = spriteLayer('assets/gerald.webp', ART.gerald(false), 'gx'), b = spriteLayer('assets/gerald-happy.webp', ART.gerald(true), 'gx');
    a.classList.add('on'); box.appendChild(a); box.appendChild(b);
    return { el: box, set: function (happy) { a.classList.toggle('on', !happy); b.classList.toggle('on', happy); } };
  }
  var sideGerald;
  function buildScene() {
    buildBackdrop(); buildPip();
    if (X.nameplate) { scene.querySelector('.nameplate').textContent = X.nameplate; scene.setAttribute('aria-label', X.nameplate); }
    detSmall.insertAdjacentHTML('beforeend', ART.detector());
    sideGerald = makeGerald(); geraldSide.appendChild(sideGerald.el);
    buildPile();
    if (DUSK) [3, 27.5, 31.5].forEach(function (x, i) { scene.appendChild(h('div.candle', { 'aria-hidden': 'true', style: { left: x + 'rem', height: [5, 6.4, 4.2][i] + 'rem', '--d': (i * -0.7) + 's' } }, [h('i')])); });
  }

  /* detector */
  var needleVal = 0;
  function setNeedle(v) {
    needleVal = v; var deg = -62 + 124 * clamp(v, 0, 1);
    Array.prototype.forEach.call(document.querySelectorAll('.needle'), function (n) { n.style.transform = 'rotate(' + deg + 'deg)'; });
  }
  function setLamps(v, flash) {
    Array.prototype.forEach.call(document.querySelectorAll('.art-det'), function (svg) {
      var g = svg.querySelector('.lg'), y = svg.querySelector('.ly'), r = svg.querySelector('.lr');
      if (flash) { g.classList.toggle('on', flash === 1); y.classList.toggle('on', flash === 2); r.classList.toggle('on', flash === 3); return; }
      g.classList.toggle('on', v != null && v < 0.4); y.classList.toggle('on', v != null && v >= 0.4 && v < 0.7); r.classList.toggle('on', v != null && v >= 0.7);
    });
  }

  /* cookie pile */
  var cks = [];
  function buildPile() {
    var P = LAYOUT.pile;
    P.rows.forEach(function (n, r) {
      var order = []; for (var i = 0; i < n; i++) order.push(i);
      order.sort(function (a, b) { return Math.abs(a - (n - 1) / 2) - Math.abs(b - (n - 1) / 2) || a - b; });
      order.forEach(function (i) {
        var x = (i - (n - 1) / 2) * P.dx;
        var e = h('div.ck', { style: { left: 'calc(50% + ' + (x - P.cookie / 2).toFixed(2) + 'rem)', bottom: (P.base + r * P.dy).toFixed(2) + 'rem', '--rot': Math.round(rnd(-40, 40)) + 'deg' } });
        pile.appendChild(e); cks.push(e);
      });
    });
  }
  var lastPop = 0, lastShown = 0;
  function showPile(n) {
    cks.forEach(function (c, i) { c.classList.toggle('on', i < n); });
    var now = performance.now(); if (n !== lastShown && now - lastPop > 45) { AUD.pop(n); lastPop = now; }
    lastShown = n; pipBox.classList.toggle('buried', n >= 18);
  }
  function clearPile() {
    var any = false; cks.forEach(function (c) { if (c.classList.contains('on')) { any = true; c.classList.add('out'); } });
    if (any) AUD.thump();
    setTimeout(function () { cks.forEach(function (c) { c.classList.remove('on', 'out'); }); }, RM ? 20 : 600);
    pipBox.classList.remove('buried'); lastShown = 0;
  }

  /* ================= speech ================= */
  var sayTok = 0;
  function sizeBubble(len) { bubble.style.fontSize = len <= 100 ? '' : len <= 140 ? '1.2rem' : '1.05rem'; }
  function say(text, face, o) {
    o = o || {}; var tok = ++sayTok; text = String(text);
    if (face) setFace(face);
    bubble.hidden = false; bubble.classList.toggle('whisper', !!o.whisper); bubble.classList.toggle('gerald', !!o.gerald);
    sizeBubble(text.length); bubbleText.textContent = '';
    var chars = Array.from(text), i = 0, mood = o.gerald ? 'gerald' : (o.whisper ? 'whisper' : curFace);
    return new Promise(function (res) {
      function finish() { bubbleText.textContent = text; live.textContent = text; res(); }
      if (RM) { AUD.mumble(mood, !!o.whisper); finish(); return; }
      bubble.onclick = function () { if (tok === sayTok && i < chars.length) { i = chars.length; finish(); sayTok++; } };
      (function step() {
        if (tok !== sayTok) { res(); return; }
        if (i >= chars.length) { finish(); return; }
        if (document.hidden) { setTimeout(step, 300); return; }
        var c = chars[i++]; bubbleText.textContent += c;
        if (i % 3 === 0 && /\S/.test(c)) AUD.mumble(mood, !!o.whisper);
        setTimeout(step, (o.speed || 24) + (/[.,!?]/.test(c) ? 90 : 0));
      })();
    });
  }
  /* speak several lines in a row; stops if something else spoke meanwhile */
  async function sayAll(lines, faces, o) {
    for (var i = 0; i < lines.length; i++) {
      var p = say(lines[i], faces ? faces[i % faces.length] : null, o), t = sayTok;
      await p; if (sayTok !== t && sayTok !== t + 1) return; if (i < lines.length - 1) { await sleep(650); if (sayTok > t + 1) return; }
    }
  }
  function typeInto(node, text, speed) {
    return new Promise(function (res) {
      node.textContent = ''; if (RM) { node.textContent = text; res(); return; }
      var ch = Array.from(text), i = 0;
      (function s() { if (document.hidden) { setTimeout(s, 300); return; } node.textContent += ch[i++]; if (i % 2 === 0) AUD.typeKey(); if (i >= ch.length) res(); else setTimeout(s, speed || 22); })();
    });
  }

  /* ================= gags / fx ================= */
  function cls(node, c, ms) { if (RM) return; node.classList.remove(c); void node.offsetWidth; node.classList.add(c); setTimeout(function () { node.classList.remove(c); }, ms || 900); }
  function fxText(t, left, bottom, c) {
    while (fx.children.length > 9) fx.removeChild(fx.firstChild);
    var s = h('span.fxt' + (c ? '.' + c : ''), { text: t, style: { left: left + 'rem', bottom: bottom + 'rem' } });
    fx.appendChild(s); setTimeout(function () { if (s.parentNode) s.remove(); }, 1200);
  }
  function puffs() {
    if (RM) return;
    for (var i = 0; i < 3; i++) { var p = h('div.puff', { style: { right: (2 + i * 2.4) + 'rem', bottom: '12.5rem', '--dx': rnd(-2, 2) + 'rem', animationDelay: (i * 0.12) + 's' } }); fx.appendChild(p); setTimeout(function (q) { return function () { q.remove(); }; }(p), 1500); }
  }
  function sheets(n) {
    if (RM) return; AUD.paper();
    while (papers.children.length > 20) papers.removeChild(papers.firstChild);
    for (var i = 0; i < n; i++) {
      var s = h('div.sheet', { style: { left: rnd(10, 22) + 'rem', bottom: rnd(8, 12) + 'rem', '--dx': rnd(-17, 17) + 'rem', '--dy': -rnd(8, 26) + 'rem', '--r': rnd(-540, 540) + 'deg', animationDelay: (i * 0.06) + 's' } });
      papers.appendChild(s); setTimeout(function (q) { return function () { q.remove(); }; }(s), 2100);
    }
  }
  function thump() { AUD.thump(); cls(world, 'thump', 500); }
  function gag(n) {
    switch (n) {
      case 'recoil': cls(pipBox, 'g-recoil'); fxText('!', 19, 18, 'red'); AUD.boing(); break;
      case 'hop': cls(pipBox, 'g-hop'); fxText('?', 19, 18, 'gold'); AUD.pop(6); break;
      case 'lean': cls(pipBox, 'g-lean', 1000); fxText('\u2026', 18.5, 18.5, 'sm'); break;
      case 'smoke': cls(detSmall, 'det-hop'); puffs(); fxText('BZZT', 22, 15, 'red'); AUD.buzz(); break;
      case 'sparkle': fxText('\u2726', 12, 17, 'gold'); fxText('\u2726', 25, 19, 'gold'); fxText('\u2726', 20, 21, 'gold'); AUD.ding(); break;
      case 'slide': cls(pipBox, 'g-slide', 1400); AUD.whoosh(); break;
      case 'wobble': cls(pipBox, 'g-wobble'); AUD.boing(); break;
      case 'spin': cls(pipBox, 'g-spin', 900); AUD.whoosh(); break;
      case 'bang': thump(); sheets(6); break;
    }
  }
  var MOOD_GAG = { shocked: 'recoil', delighted: 'sparkle', suspicious: 'lean', serious: 'hop' };

  /* ================= HUD ================= */
  var dotsEl = $('dots'), muteBtn = $('muteBtn'), gearBtn = $('gearBtn');
  function setProg(i, total) {
    empty(dotsEl);
    for (var k = 0; k < total; k++) dotsEl.appendChild(h('span.dot' + (k < i ? '.done' : k === i ? '.cur' : '')));
    dotsEl.setAttribute('aria-label', total ? fmt(COPY.aria.progress, { n: i + 1, total: total }) : '');
  }
  function paintMute() {
    var m = AUD.isMuted(); empty(muteBtn); muteBtn.insertAdjacentHTML('beforeend', ART.mute(m));
    muteBtn.setAttribute('aria-pressed', m ? 'true' : 'false'); muteBtn.setAttribute('aria-label', m ? X.unmute : X.mute); muteBtn.title = m ? X.unmute : X.mute;
  }
  muteBtn.addEventListener('click', function () { AUD.unlock(); AUD.setMuted(!AUD.isMuted()); paintMute(); });
  gearBtn.insertAdjacentHTML('beforeend', ART.gear()); gearBtn.setAttribute('aria-label', X.settingsOpen); gearBtn.title = X.settingsOpen;
  gearBtn.hidden = !SHOW_SETUP;

  /* ================= card ================= */
  function openCard(tag, q, count) {
    card.hidden = false; card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    cardTag.textContent = tag || ''; cardCount.textContent = count || ''; setQ(q || ''); empty(cardBody); empty(cardFoot);
  }
  function setQ(q) { cardQ.textContent = q; cardQ.style.fontSize = q.length > 80 ? '1.35rem' : ''; }
  function waitFoot(label, o) {
    o = o || {};
    return new Promise(function (res) {
      var b = h('button.btn.primary' + (o.pulse === false ? '' : '.pulse'), { type: 'button', text: label, on: { click: function () { b.disabled = true; AUD.pop(4); res(); } } });
      empty(cardFoot); cardFoot.appendChild(b);
      if (!o.nofocus) { try { b.focus({ preventScroll: true }); } catch (e) {} }
    });
  }
  function pickList(labels) {
    return new Promise(function (res) {
      var g = h('div.choices'), btns = [];
      labels.forEach(function (l, i) {
        var b = h('button.ans', { type: 'button', text: l, 'aria-label': fmt(COPY.aria.answerOption, { label: l }), on: { click: function () { btns.forEach(function (x) { x.disabled = true; }); b.classList.add('picked'); AUD.pop(3); res(i); } } });
        btns.push(b); g.appendChild(b);
      });
      cardBody.appendChild(g);
    });
  }
  function bucketOf(list, v) { for (var i = 0; i < list.length; i++) if (v >= list[i].min && v <= list[i].max) return i; return list.length - 1; }

  /* ================= confetti ================= */
  var cv = $('confetti'), cx = cv.getContext('2d'), parts = [], cfRaf = 0, cfW = 0, cfH = 0;
  function sizeConfetti() { var d = Math.min(window.devicePixelRatio || 1, 1.5); cfW = stage.clientWidth; cfH = stage.clientHeight; cv.width = Math.round(cfW * d); cv.height = Math.round(cfH * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function confetti(n) {
    n = RM ? Math.min(n, 24) : n; var cols = DUSK ? ['#8e1230', '#c2274b', '#e8a0a8', '#d9a441', '#5e0c22'] : ['#e53935', '#43a047', '#fdd835', '#ffffff', '#1e88e5'];
    n = Math.min(n, 90 - parts.length);
    for (var i = 0; i < n; i++) parts.push({ x: rnd(0, cfW), y: rnd(-60, -10), vx: rnd(-1.2, 1.2), vy: rnd(1.5, 4.2), r: rnd(0, 6.28), vr: rnd(-.2, .2), w: rnd(5, 10), hh: rnd(4, 8), c: cols[i % 5] });
    if (!cfRaf) cfRaf = requestAnimationFrame(cfLoop);
  }
  function cfLoop() {
    if (document.hidden) { cfRaf = requestAnimationFrame(cfLoop); return; }
    cx.clearRect(0, 0, cfW, cfH);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.r += p.vr;
      if (p.y > cfH + 20) { parts.splice(i, 1); continue; }
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.hh / 2, p.w, p.hh); cx.restore();
    }
    cfRaf = parts.length ? requestAnimationFrame(cfLoop) : 0;
    if (!parts.length) cx.clearRect(0, 0, cfW, cfH);
  }

  /* ================= SUMMONS ================= */
  async function summons() {
    var el = $('summons'); empty(el); el.hidden = false;
    var env = h('button.env', { type: 'button', 'aria-label': X.envelopeAria }, [
      h('div.env-body'), h('div.env-flap'), h('div.seal', { text: 'NP' }),
      h('div.env-text', null, [h('span.env-stamp', { text: COPY.summons.stamp }), h('div.env-line', { text: X.envelopeLine })])
    ]);
    var tap = h('div.env-tap', { text: X.tapToOpen });
    el.appendChild(env); el.appendChild(tap);
    setTimeout(function () { try { env.focus({ preventScroll: true }); } catch (e) {} }, 400);
    AUD.whoosh();
    await new Promise(function (res) { env.addEventListener('click', res, { once: true }); });
    AUD.unlock(); AUD.carolStart(); AUD.whoosh();
    env.classList.add('open'); tap.hidden = true; await sleep(750);
    empty(el);
    var letter = h('div.letter', { role: 'dialog', 'aria-label': COPY.summons.title });
    var head = [h('div.env-stamp', { text: COPY.summons.stamp }), h('div.case', { text: caseNo() }), h('h1', { text: COPY.summons.title })];
    head.forEach(function (n) { letter.appendChild(n); }); el.appendChild(letter);
    if (!(PRESET || S.name)) {
      await new Promise(function (res) {
        var input = h('input', { type: 'text', id: 'nameIn', maxlength: '40', autocomplete: 'off', placeholder: COPY.summons.namePlaceholder, 'aria-label': COPY.aria.nameInput });
        var err = h('div.err', { role: 'alert' });
        var form = h('form.nameform', { novalidate: 'novalidate', on: { submit: function (e) {
          e.preventDefault(); var v = input.value.trim();
          if (!v) { err.textContent = COPY.summons.nameRequired; AUD.buzz(); input.focus(); return; }
          S.name = v.slice(0, 40); AUD.pop(5); res();
        } } }, [h('label', { 'for': 'nameIn', text: COPY.summons.namePrompt }), input, err, h('button.btn.primary', { type: 'submit', text: X.next })]);
        letter.appendChild(form); setTimeout(function () { try { input.focus(); } catch (e) {} }, 300);
      });
      empty(letter); head.forEach(function (n) { letter.appendChild(n); });
    } else if (!S.name) S.name = CFG.name;
    var ps = COPY.summons.lines.map(function (l) { var p = h('p'); letter.appendChild(p); return { p: p, t: fmt(l, { name: dispName() }) }; });
    var btn = h('button.btn.primary.pulse', { type: 'button', text: COPY.summons.button, 'aria-label': COPY.aria.startButton });
    letter.appendChild(btn); try { btn.focus({ preventScroll: true }); } catch (e) {}
    var go = new Promise(function (res) { btn.addEventListener('click', function () { AUD.pop(5); res(); }); });
    var typing = (async function () { for (var i = 0; i < ps.length; i++) { await typeInto(ps[i].p, ps[i].t, 16); await sleep(200); } })();
    await go;
    el.hidden = true; empty(el);
  }

  /* ================= INTERVIEW ================= */
  var plan = [];
  function buildPlan() {
    var base = [{ k: 'fiveMinutes', f: beatFive }, { k: 'cookies', f: beatCookies }, { k: 'lieDetector', f: beatLie }, { k: 'blanket', f: beatBlanket }, { k: 'gerald', f: beatGerald }, { k: 'promise', f: beatPromise }];
    var after = ['cookies', 'blanket', 'gerald'], out = [];
    base.forEach(function (b) {
      if (CFG.skip.indexOf(b.k) < 0) out.push(b);
      var ix = after.indexOf(b.k);
      if (ix >= 0 && CFG.questions[ix]) out.push({ k: 'custom' + ix, f: function (n, t) { return beatCustom(CFG.questions[ix], ix, n, t); } });
    });
    return out;
  }
  async function interview() {
    plan = buildPlan(); S.ans = {}; S.custom = [];
    setProg(-1, plan.length);
    openCard(COPY.meta.title, '', '');
    var intro = COPY.intro.lines.slice(), faces = ['serious', 'suspicious', 'serious'];
    if (CFG.alias) { intro.splice(1, 0, fmt(X.aliasRemark, { alias: CFG.alias })); faces.splice(1, 0, 'suspicious'); }
    sayAll(intro, faces);
    await waitFoot(COPY.intro.next);
    sayTok++; // stop any intro line still being typed
    for (var i = 0; i < plan.length; i++) {
      setProg(i, plan.length); setFace('serious');
      await plan[i].f(i + 1, plan.length);
    }
    setProg(plan.length, plan.length);
  }

  async function beatFive(n, t) {
    var B = COPY.beats.fiveMinutes; openCard(B.label, B.question, n + '/' + t); say(B.question, 'serious');
    var i = await pickList(B.answers.map(function (a) { return a.label; })), a = B.answers[i];
    S.ans.five = a; var nv = [0.95, 0.3, 0.6, 0.5][i] || 0.5;
    AUD.needle(nv); setNeedle(nv); setLamps(nv);
    gag(['recoil', 'hop', 'lean', 'smoke'][i] || 'hop');
    await say(a.reaction, ['suspicious', 'serious', 'suspicious', 'shocked'][i] || 'serious');
    await waitFoot(X.next); setNeedle(0); setLamps(null);
  }

  async function beatCookies(n, t) {
    var B = COPY.beats.cookies; openCard(B.label, B.question, n + '/' + t); say(B.question, 'suspicious');
    var out = h('div.readout', { 'aria-live': 'polite' });
    var slider = h('input', { type: 'range', min: B.sliderMin, max: B.sliderMax, step: 1, value: B.sliderDefault, 'aria-label': COPY.aria.cookieSlider });
    var minus = h('button.step', { type: 'button', text: '\u2212', 'aria-label': '\u2212' }), plus = h('button.step', { type: 'button', text: '+', 'aria-label': '+' });
    var moods = ['suspicious', 'serious', 'shocked', 'shocked', 'delighted'], gags = ['hop', 'wobble', 'lean', 'recoil', 'sparkle'];
    function set(v) {
      v = clamp(Math.round(v), B.sliderMin, B.sliderMax); slider.value = v;
      out.textContent = fmt(B.readout, { cookies: v }); showPile(v); setFace(moods[bucketOf(B.reactions, v)]);
    }
    slider.addEventListener('input', function () { set(+slider.value); });
    minus.addEventListener('click', function () { set(+slider.value - 1); }); plus.addEventListener('click', function () { set(+slider.value + 1); });
    cardBody.appendChild(h('div.cbox', null, [out, h('div.srow', null, [minus, slider, plus])]));
    set(B.sliderDefault);
    await waitFoot(B.confirm, { pulse: false });
    var v = +slider.value, bi = bucketOf(B.reactions, v); S.ans.cookies = v;
    slider.disabled = minus.disabled = plus.disabled = true; gag(gags[bi]);
    await say(B.reactions[bi].line, moods[bi], { whisper: v >= 18 });
    await waitFoot(X.next); clearPile(); setFace('serious');
  }

  async function beatLie(n, t) {
    var B = COPY.beats.lieDetector; openCard(B.label, B.instructions, n + '/' + t); say(B.intro, 'serious');
    var det = h('div.det-big', { svg: ART.detector() }), bar = h('div.bar', null, [h('i')]);
    var pad = h('button.pad', { type: 'button', 'aria-label': COPY.aria.thumbPad, on: { contextmenu: function (e) { e.preventDefault(); } } }, [h('span', { text: B.holdLabel }), bar]);
    var auto = h('button.linkbtn', { type: 'button', text: X.autoRun });
    var slip = h('div.slip', { text: '' }), fill = bar.firstChild;
    cardBody.appendChild(h('div.crow', null, [det, pad])); cardBody.appendChild(slip); cardBody.appendChild(h('div', { style: { textAlign: 'center' } }, [auto]));
    var st = { on: false, t0: 0, raf: 0, alarm: null, done: false, early: 0, lampT: 0, needleT: 0, line: -1 };
    var detEl = det;
    function lampTick(now) {
      if (now - st.lampT > 260) { st.lampT = now; setLamps(null, 1 + ((now / 260) | 0) % 3); }
      if (now - st.needleT > 110) { st.needleT = now; setNeedle(rnd(0.05, 1)); }
    }
    function loop() {
      if (!st.on) return;
      if (document.hidden) { st.raf = requestAnimationFrame(loop); return; }
      var now = performance.now(), p = (now - st.t0) / LAYOUT.holdMs;
      fill.style.transform = 'scaleX(' + Math.min(p, 1) + ')';
      if (!RM) lampTick(now); else { setLamps(0.9); }
      var li = Math.min(B.escalating.length - 1, Math.floor(p * B.escalating.length));
      if (li !== st.line) { st.line = li; say(B.escalating[li], 'shocked', { speed: 11 }); }
      if (p >= 1) finish(); else st.raf = requestAnimationFrame(loop);
    }
    function begin(isAuto) {
      if (st.on || st.done) return; AUD.unlock(); st.on = true; st.t0 = performance.now(); st.line = -1;
      st.alarm = EMBER ? AUD.heartStart() : AUD.alarmStart(); pad.classList.add('down'); world.classList.add('wild'); document.body.classList.add('wild');
      detSmall.parentNode.classList.add('wild'); document.documentElement.classList.add('wildmode');
      setLamps(null, 1); slip.textContent = ''; st.raf = requestAnimationFrame(loop);
    }
    function stopFx() {
      st.on = false; cancelAnimationFrame(st.raf); if (EMBER) AUD.heartStop(st.alarm); else AUD.alarmStop(st.alarm); st.alarm = null; pad.classList.remove('down');
      document.documentElement.classList.remove('wildmode'); detSmall.parentNode.classList.remove('wild'); fill.style.transform = 'scaleX(0)'; setLamps(null);
    }
    function release() {
      if (!st.on || st.auto) return; var p = (performance.now() - st.t0) / LAYOUT.holdMs; stopFx(); setNeedle(0.15);
      st.early++; say(B.releasedEarly, 'suspicious'); slip.textContent = X.padHint;
      if (st.early >= 3) setTimeout(function () { st.auto = true; begin(true); }, 1400);
    }
    async function finish() {
      st.done = true; st.auto = false; stopFx();
      var k = hash32(S.name + 'x'), reading = B.readings[k % B.readings.length]; S.ans.reading = reading;
      setNeedle(0.97); setLamps(0.95); AUD.needle(1); AUD.ding(); gag('smoke');
      pad.disabled = true; auto.hidden = true;
      slip.classList.add('print'); AUD.paper();
      var sp = say(reading, 'shocked', { speed: 20 });
      await typeInto(slip, X.readingLabel + ': ' + reading, 18); await sp;
      await waitFoot(X.next); setNeedle(0); setLamps(null);
      fin();
    }
    var fin; var done = new Promise(function (r) { fin = r; });
    pad.addEventListener('pointerdown', function (e) { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) {} begin(false); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { pad.addEventListener(ev, release); });
    pad.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!st.on) { st.auto = true; begin(true); } } });
    pad.addEventListener('click', function (e) { /* assistive tech activation without a held pointer */ if (e.detail === 0 && !st.on && !st.done) { st.auto = true; begin(true); } });
    auto.addEventListener('click', function () { st.auto = true; begin(true); });
    slip.textContent = X.padHint;
    await done;
  }

  async function beatBlanket(n, t) {
    var B = COPY.beats.blanket; openCard(B.label + ' \u00b7 ' + B.title, B.question, n + '/' + t); say(B.question, 'serious');
    var pct = 50, locked = false;
    var yours = h('div.b-yours'), handle = h('div.handle', { role: 'slider', tabindex: '0', 'aria-label': COPY.aria.blanketSlider, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '50', 'aria-valuetext': '50%' });
    var blanket = h('div.blanket', null, [yours, h('span.b-lab', { text: X.blanketYours, style: { left: '.8rem' } }), h('span.b-lab', { text: X.blanketTheirs, style: { right: '.8rem' } }), handle]);
    var ruler = h('div.ruler'), out = h('div.readout', { 'aria-live': 'polite' });
    var minus = h('button.step', { type: 'button', text: '\u2212', 'aria-label': '\u2212 5%' }), plus = h('button.step', { type: 'button', text: '+', 'aria-label': '+ 5%' });
    cardBody.appendChild(blanket); cardBody.appendChild(ruler); cardBody.appendChild(h('div.brow', null, [minus, out, plus]));
    var lastTick = 0;
    function set(v, quiet) {
      pct = clamp(Math.round(v), 0, 100); yours.style.width = pct + '%'; handle.style.left = pct + '%';
      handle.setAttribute('aria-valuenow', pct); handle.setAttribute('aria-valuetext', pct + '%'); out.textContent = fmt(B.readout, { blanket: pct });
      var now = performance.now(); if (!quiet && now - lastTick > 70) { AUD.pop(pct / 8); lastTick = now; }
    }
    function fromX(cx) { var r = blanket.getBoundingClientRect(); set(((cx - r.left) / r.width) * 100); }
    blanket.addEventListener('pointerdown', function (e) { if (locked) return; e.preventDefault(); try { blanket.setPointerCapture(e.pointerId); } catch (x) {} blanket._d = true; fromX(e.clientX); });
    blanket.addEventListener('pointermove', function (e) { if (blanket._d && !locked) fromX(e.clientX); });
    ['pointerup', 'pointercancel'].forEach(function (ev) { blanket.addEventListener(ev, function () { blanket._d = false; }); });
    handle.addEventListener('keydown', function (e) {
      if (locked) return; var d = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2, PageDown: -10, PageUp: 10 }[e.key];
      if (e.key === 'Home') set(0); else if (e.key === 'End') set(100); else if (d) set(pct + d); else return; e.preventDefault();
    });
    minus.addEventListener('click', function () { if (!locked) set(pct - 5); }); plus.addEventListener('click', function () { if (!locked) set(pct + 5); });
    set(50, true);
    await waitFoot(B.confirm, { pulse: false });
    locked = true; minus.disabled = plus.disabled = true; handle.setAttribute('aria-disabled', 'true'); S.ans.blanket = pct;
    say(X.measuring, 'lean'); ruler.style.setProperty('--pct', pct / 100); void ruler.offsetWidth; ruler.classList.add('go');
    var cmTotal = 200, steps = RM ? 1 : 12;
    for (var s = 1; s <= steps; s++) { await sleep(110); out.textContent = EMBER ? fmt(B.readout, { blanket: Math.round(pct * s / steps) }) : Math.round(pct * 2 * s / steps) + ' cm of ' + cmTotal; AUD.typeKey(); }
    var bi = bucketOf(B.reactions, pct), moods = ['delighted', 'serious', 'suspicious', 'shocked'], gags = ['sparkle', 'hop', 'lean', 'bang'];
    gag(gags[bi]); await say(B.reactions[bi].line, moods[bi]);
    await waitFoot(X.next);
  }

  async function beatGerald(n, t) {
    var B = COPY.beats.gerald; openCard(B.label, B.instructions, n + '/' + t);
    var g = makeGerald(), gwrap = h('div.gwrap', null, [g.el]);
    var gsay = h('div.gsay', { text: B.testimony[0].says, 'aria-live': 'polite' });
    var counter = h('div.counter', { text: fmt(B.counter, { n: 0 }) });
    var cookieBtn = h('button.cookiebtn', { type: 'button', 'aria-label': COPY.aria.feedGerald }, [h('span.ck')]);
    var plate = h('div.plate', null, [cookieBtn]);
    var feedBtn = h('button.btn.feedbtn', { type: 'button', text: B.button, 'aria-label': COPY.aria.feedGerald });
    cardBody.appendChild(h('div.grow', null, [gwrap, gsay]));
    cardBody.appendChild(h('div.tray', null, [plate, h('div', { style: { flex: '1', display: 'flex', flexDirection: 'column', gap: '.3rem' } }, [feedBtn, counter])]));
    sayAll(B.intro, ['serious', 'suspicious']);
    var given = 0, busy = false, moods = ['serious', 'suspicious', 'suspicious', 'shocked', 'shocked', 'delighted'];
    async function eat() {
      if (given >= 5) { say(B.tooMany, 'shocked'); AUD.buzz(); cls(gwrap, 'g-wobble'); return; }
      given++; AUD.munch(); g.set(true); gwrap.style.transformOrigin = '50% 100%'; gwrap.style.transform = 'scale(' + (1 + given * 0.03) + ')';
      var tt = B.testimony[given]; gsay.textContent = tt.says; counter.textContent = fmt(B.counter, { n: given });
      for (var k = 0; k < 3; k++) setTimeout(function () { AUD.mumble('gerald'); }, 120 * k);
      await sleep(250); gag(given >= 4 ? 'sparkle' : 'wobble'); await say(tt.aside, moods[given]);
    }
    function fly(fromRect) {
      if (busy) return; busy = true;
      var gr = gwrap.getBoundingClientRect(), cr = cookieBtn.getBoundingClientRect();
      var dx = gr.left + gr.width / 2 - (cr.left + cr.width / 2), dy = gr.top + gr.height / 2 - (cr.top + cr.height / 2);
      if (given >= 5) { eat(); busy = false; return; }
      cookieBtn.classList.add('fly'); cookieBtn.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(.5)'; AUD.whoosh();
      setTimeout(function () { cookieBtn.classList.remove('fly'); cookieBtn.style.transform = ''; eat(); busy = false; }, RM ? 30 : 420);
    }
    var drag = null, suppress = false;
    cookieBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); try { cookieBtn.setPointerCapture(e.pointerId); } catch (x) {} drag = { x: e.clientX, y: e.clientY, moved: false }; });
    cookieBtn.addEventListener('pointermove', function (e) {
      if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 8) drag.moved = true;
      if (drag.moved) cookieBtn.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    });
    function drop(e) {
      if (!drag) return; var d = drag; drag = null;
      if (!d.moved) return; suppress = true; setTimeout(function () { suppress = false; }, 60);
      var gr = gwrap.getBoundingClientRect(), pad = 24;
      if (e.clientX > gr.left - pad && e.clientX < gr.right + pad && e.clientY > gr.top - pad && e.clientY < gr.bottom + pad && e.type === 'pointerup') {
        cookieBtn.style.transform = ''; eat();
      } else { cookieBtn.classList.add('back'); cookieBtn.style.transform = ''; setTimeout(function () { cookieBtn.classList.remove('back'); }, 300); }
    }
    cookieBtn.addEventListener('pointerup', drop); cookieBtn.addEventListener('pointercancel', drop);
    cookieBtn.addEventListener('click', function () { if (suppress) return; fly(); });
    feedBtn.addEventListener('click', function () { fly(); });
    await waitFoot(B.done, { pulse: false });
    S.ans.gerald = given;
    if (given === 0) { await say(B.testimony[0].aside, 'suspicious'); await waitFoot(X.next); }
  }

  async function beatPromise(n, t) {
    var B = COPY.beats.promise, N = B.no; openCard(B.label, B.question, n + '/' + t); say(B.question, 'serious');
    var arena = h('div.arena');
    var yes = h('button.btn.yesbtn', { type: 'button', text: B.yes.label, 'aria-label': COPY.aria.yesButton });
    var nolabel = h('span.nolabel', { text: N.dodges[0].label });
    var no = h('button.nobtn', { type: 'button', 'aria-label': COPY.aria.noButton }, [nolabel, h('span.disg', { svg: ART.disguise() })]);
    arena.appendChild(yes); arena.appendChild(no); cardBody.appendChild(arena);
    var att = 0, disguised = false, last = 0, px = null, cur = { x: 0, y: 0 }, resolved = false;
    function place(x, y) { cur.x = x; cur.y = y; no.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
    function initPos() { var W = arena.clientWidth, H = arena.clientHeight; place(W - no.offsetWidth - 10, 6); }
    requestAnimationFrame(initPos);
    function dodge() {
      var now = performance.now(); if (disguised || resolved || now - last < 380) return; last = now; att++; AUD.boing();
      var W = arena.clientWidth, H = arena.clientHeight, bw = no.offsetWidth, bh = no.offsetHeight, yr = { l: yes.offsetLeft - 8, r: yes.offsetLeft + yes.offsetWidth + 8, t: yes.offsetTop - 8, b: yes.offsetTop + yes.offsetHeight + 8 };
      var best = null, bestD = -1;
      for (var i = 0; i < 14; i++) {
        var x = rnd(0, W - bw), y = rnd(0, Math.max(1, H - bh - 2.6 * remPx()));
        if (x < yr.r && x + bw > yr.l && y < yr.b && y + bh > yr.t) continue;
        var d = Math.hypot(x - cur.x, y - cur.y); if (px) d += Math.hypot(x + bw / 2 - px.x, y + bh / 2 - px.y);
        if (d > bestD) { bestD = d; best = { x: x, y: y }; }
      }
      if (!best) best = { x: W - bw, y: 0 };
      place(best.x, best.y); var sc = Math.max(0.55, 1 - 0.14 * att); nolabel.style.transform = 'scale(' + sc + ')';
      var D = N.dodges, nextLabel = D[Math.min(att, D.length - 1)].label; nolabel.textContent = nextLabel;
      if (att >= 4) {
        disguised = true; no.classList.add('disguised'); nolabel.style.transform = 'scale(1)'; no.setAttribute('aria-label', COPY.aria.noButton + ' (' + nextLabel + ')');
        say(D[3].line, 'suspicious').then(function () { return sleep(500); }).then(function () { if (!resolved) say(D[4].line, 'suspicious'); });
        no.focus && document.activeElement === no && 0;
      } else say(D[att - 1].line, att > 2 ? 'shocked' : 'suspicious');
    }
    arena.addEventListener('pointermove', function (e) {
      var r = arena.getBoundingClientRect(); px = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (e.pointerType === 'mouse' && !disguised) { var c = { x: cur.x + no.offsetWidth / 2, y: cur.y + no.offsetHeight / 2 }; if (Math.hypot(px.x - c.x, px.y - c.y) < 7 * remPx() + 10) dodge(); }
    });
    no.addEventListener('pointerdown', function (e) { if (!disguised && !resolved) { e.preventDefault(); var r = arena.getBoundingClientRect(); px = { x: e.clientX - r.left, y: e.clientY - r.top }; dodge(); } });
    no.addEventListener('click', function () { if (resolved) return; if (!disguised) { dodge(); return; } choose('no'); });
    yes.addEventListener('click', function () { if (!resolved) choose('yes'); });
    var fin; var done = new Promise(function (r) { fin = r; });
    async function choose(w) {
      resolved = true; yes.disabled = true; no.disabled = true;
      if (w === 'yes') { S.ans.promise = B.yes.promiseValue; gag('sparkle'); await say(B.yes.reaction, 'delighted'); }
      else { S.ans.promise = N.promiseValue; S.ans.caught = true; gag('spin'); await say(N.caught, 'suspicious'); }
      await waitFoot(X.next); fin();
    }
    await done;
  }

  async function beatCustom(q, idx, n, t) {
    var label = X.customLabel + ' ' + ['B', 'C', 'D'][idx];
    openCard(label, '', n + '/' + t);
    bag.hidden = false; empty(bag);
    bag.appendChild(h('div.bag-in', null, [h('div.bag-emoji', { text: q.icon }), h('div.bag-tag', { text: X.bagLabel + ' ' + ['B', 'C', 'D'][idx] })]));
    bag.classList.remove('dropin'); void bag.offsetWidth; bag.classList.add('dropin'); AUD.whoosh();
    setTimeout(function () { thump(); gag('recoil'); }, RM ? 0 : 450);
    await sleep(900);
    setQ(q.q); say(q.q, 'suspicious');
    var i = await pickList(q.answers.map(function (a) { return a.label; })), a = q.answers[i];
    S.custom.push(a.finding || ('\u201c' + trunc(q.q, 70) + '\u201d \u2014 \u201c' + trunc(a.label, 50) + '.\u201d'));
    gag(MOOD_GAG[a.mood] || 'hop');
    await say(a.reaction || X.customDefaultReaction, a.mood);
    await waitFoot(X.next); bag.hidden = true;
  }

  /* ================= DELIBERATION + STAMP ================= */
  async function deliberation() {
    var D = COPY.deliberation; openCard(D.title, '', '');
    var bar = h('div.bar', null, [h('i')]), tx = h('div.delib-t', { text: X.deliberateBar + '\u2026' });
    cardBody.appendChild(h('div.delib', null, [tx, bar]));
    var fill = bar.firstChild, L = D.lines;
    for (var i = 0; i < L.length; i++) {
      fill.style.transform = 'scaleX(' + ((i + 1) / L.length) + ')'; fill.style.transitionDuration = '2.6s';
      if (i === 0) { sheets(9); gag('lean'); }
      if (i === 1) { sheets(9); }
      if (i === 2 && !EMBER) { geraldSide.classList.add('in'); AUD.whoosh(); }
      if (i === 3 && !EMBER) { sideGerald.set(true); AUD.munch(); }
      var o = i === 2 ? { whisper: true } : {};
      await say(L[i], ['serious', 'suspicious', 'suspicious', 'suspicious', 'serious'][i], Object.assign({ speed: 20 }, o));
      await sleep(i === 2 ? 900 : 650);
    }
    empty(cardBody); cardBody.appendChild(h('div.delib', null, [h('div.drum', { text: 'DRRRRR\u2026' })]));
    setFace('serious'); AUD.drumroll(2.6); await sleep(2700);
  }

  async function stampStage() {
    var V = COPY.verdict; openCard(COPY.deliberation.title, V.stampPrompt, '');
    var sbtn = h('button.stampbtn.idle', { type: 'button', 'aria-label': COPY.aria.stampButton }, [h('span', { svg: ART.stamp() }), h('span.lbl', { text: V.stampButton })]);
    var nice = h('div.nice', { text: V.result }), qual = h('div.qual', { 'aria-live': 'polite' });
    var paper = h('div.verdict-paper', null, [nice, qual]);
    cardBody.appendChild(h('div.stampzone', null, [paper, sbtn]));
    try { sbtn.focus({ preventScroll: true }); } catch (e) {}
    await new Promise(function (res) { sbtn.addEventListener('click', res, { once: true }); });
    sbtn.classList.remove('idle'); sbtn.classList.add('slam'); sbtn.disabled = true; await sleep(150);
    thump(); AUD.stampHit(); AUD.crash(); AUD.bells(); confetti(80); nice.classList.add('in');
    sbtn.classList.remove('slam'); sbtn.classList.add('lift'); setFace('delighted'); gag('sparkle');
    var ql = pickQualifier(); S.qualifier = ql;
    await sleep(400); say(V.subtitle, 'delighted'); await typeInto(qual, ql, 20); setTimeout(function () { confetti(30); }, 600);
    await waitFoot(X.stampDone);
  }

  /* ================= findings / certificate ================= */
  function builtInFindings() {
    var F = COPY.certificate.findings, a = S.ans, g = a.gerald || 0;
    var geraldTxt = fmt(F.gerald, { geraldCookies: g });
    if (g === 0) geraldTxt = geraldTxt.replace('and gave a glowing review', 'and still gave a cautious review');
    return [
      { k: 'fiveMinutes', s: 1 + (a.five && a.five.id === 'never' ? 1 : 0), t: fmt(F.fiveMinutes, { fiveAnswer: a.five ? a.five.finding : '' }) },
      { k: 'cookies', s: 1 + (a.cookies || 0) / 10, t: fmt(F.cookies, { cookies: a.cookies }) },
      { k: 'lieDetector', s: 1.2, t: fmt(F.lieDetector, { reading: a.reading || '' }) },
      { k: 'blanket', s: 1 + Math.abs((a.blanket == null ? 50 : a.blanket) - 50) / 35, t: fmt(F.blanket, { blanket: a.blanket }) },
      { k: 'gerald', s: 1 + g / 3, t: geraldTxt },
      { k: 'promise', s: a.caught ? 3 : 1, t: fmt(F.promise, { promise: a.promise }) }
    ].filter(function (f) { return CFG.skip.indexOf(f.k) < 0; });
  }
  function pickQualifier() {
    var b = builtInFindings().sort(function (x, y) { return y.s - x.s; })[0];
    return COPY.verdict.qualifiers[b.k] || COPY.verdict.qualifiers.promise;
  }
  function finalFindings() {
    var all = builtInFindings(), nb = S.custom.length ? Math.max(0, 5 - S.custom.length) : 4;
    var pick = all.slice().sort(function (x, y) { return y.s - x.s; }).slice(0, nb);
    var ordered = all.filter(function (f) { return pick.indexOf(f) >= 0; }).map(function (f) { return f.t; });
    return S.custom.slice(0, 3).concat(ordered).slice(0, 5);
  }
  function fitName(node, maxPx) {
    node.style.fontSize = ''; var fs = parseFloat(getComputedStyle(node).fontSize), guard = 0;
    while (node.scrollWidth > node.clientWidth && fs > 14 && guard++ < 30) { fs -= 2; node.style.fontSize = fs + 'px'; }
  }
  async function certificate() {
    var C = COPY.certificate, el = $('cert'); empty(el); el.hidden = false; document.body.classList.add('cert-on'); setProg(0, 0);
    var findings = finalFindings(); S.findings = findings;
    var parts = C.body.split('{name}'), before = parts[0], after = parts.slice(1).join('{name}');
    var nameEl = h('div.c-name', { text: S.name || COPY.summons.nameDefault }), aliasEl = CFG.alias ? h('div.c-body', { text: X.aliasWord + ' \u201c' + CFG.alias + '\u201d' }) : null;
    var nice = h('div.c-nice', { text: COPY.verdict.result });
    var list = h('ul.c-list'); var lis = findings.map(function (f) { var li = h('li', { text: f }); list.appendChild(li); return li; });
    var paper = h('div.cpaper', { role: 'img', 'aria-label': COPY.aria.certificate }, [
      h('div.c-title', { text: C.title }), h('div.c-issuer', { text: C.issuer }),
      h('div.c-body', { text: before.trim() }), nameEl, aliasEl || '', h('div.c-body', { text: after.trim() }), nice,
      h('div.c-ft', { text: C.findingsTitle }), list,
      h('div', null, [h('span.c-sig', { text: C.signature })]), h('div.c-fine', { text: C.finePrint }), h('div.c-case', { text: caseNo() })
    ]);
    paper.setAttribute('role', 'group'); paper.removeAttribute('aria-label'); paper.setAttribute('aria-label', COPY.aria.certificate);
    var save = h('button.btn.primary', { type: 'button', text: C.save, on: { click: saveCertificate } });
    var sealed = h('button.sealed', { type: 'button' }, [h('span.seal', { text: 'NP' }), COPY.note.label, h('small', { text: X.noteSealed })]);
    var slot = h('div', { style: { flex: '1', display: 'flex' } }, [sealed]); sealed.style.flex = '1';
    var wrap = h('div.cwrap', null, [paper]), row = h('div.crow2', null, [save, slot]);
    el.appendChild(wrap); el.appendChild(row);
    fitName(nameEl);
    (function fitCert() {
      var cs = getComputedStyle(el), avail = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - row.offsetHeight - parseFloat(cs.rowGap || cs.gap || 0) - 2;
      var ph = paper.offsetHeight; if (ph > avail && avail > 100) { var k = avail / ph; wrap.style.transform = 'scale(' + k.toFixed(3) + ')'; wrap.style.marginBottom = (-(ph * (1 - k))).toFixed(1) + 'px'; }
    })();
    var resolveFn; var done = new Promise(function (r) { resolveFn = r; });
    AUD.whoosh(); await sleep(700); nice.classList.add('in'); thump(); AUD.stampHit(); confetti(40);
    for (var i = 0; i < lis.length; i++) { lis[i].classList.add('in'); AUD.typeKey(); AUD.typeKey(); await sleep(380); }
    sealed.addEventListener('click', async function () {
      AUD.paper(); sealed.classList.add('opened');
      await openNote();
      if (CFG.orders.length) await openOrders();
      var appeal = h('button.btn.red', { type: 'button', text: COPY.appeal.button, 'aria-label': COPY.aria.appealButton, on: { click: function () { doAppeal(resolveFn); } } });
      empty(slot); slot.appendChild(appeal); try { appeal.focus({ preventScroll: true }); } catch (e) {}
    }, { once: true });
    await done;
    el.hidden = true; empty(el); document.body.classList.remove('cert-on'); $('denied').hidden = true; empty($('denied'));
  }

  /* canvas export */
  function wrapLines(c, text, maxW) {
    var words = String(text).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function drawCertificate(cvs) {
    var C = COPY.certificate, W = 1080, H = 1440, c = cvs.getContext('2d'); cvs.width = W; cvs.height = H;
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#f1dfae'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#b8862d'; c.lineWidth = 12; c.strokeRect(34, 34, W - 68, H - 68); c.lineWidth = 3; c.strokeRect(58, 58, W - 116, H - 116);
    var SERIF = 'Georgia,"Times New Roman",serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    var y = 138;
    c.fillStyle = '#7a2018'; c.font = '800 58px ' + SERIF;
    wrapLines(c, C.title.toUpperCase(), 860).forEach(function (l) { c.fillText(l, W / 2, y); y += 64; });
    c.fillStyle = '#7a5a2a'; c.font = 'italic 34px ' + SERIF; c.fillText(C.issuer, W / 2, y); y += 58;
    var parts = C.body.split('{name}'), before = parts[0].trim(), after = parts.slice(1).join('{name}').trim();
    c.fillStyle = '#2a1f1a'; c.font = '600 36px ' + SERIF; c.fillText(before, W / 2, y); y += 84;
    var nm = S.name || COPY.summons.nameDefault, fs = 100; c.font = 'italic 800 ' + fs + 'px ' + SERIF;
    while (c.measureText(nm).width > 880 && fs > 40) { fs -= 4; c.font = 'italic 800 ' + fs + 'px ' + SERIF; }
    c.fillText(nm, W / 2, y); y += 22;
    c.strokeStyle = '#7a5a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(180, y); c.lineTo(W - 180, y); c.stroke(); y += 50;
    if (CFG.alias) { c.font = 'italic 600 40px ' + SERIF; c.fillText(X.aliasWord + ' \u201c' + CFG.alias + '\u201d', W / 2, y); y += 54; }
    c.font = '600 34px ' + SERIF; wrapLines(c, after, 840).forEach(function (l) { c.fillText(l, W / 2, y); y += 44; });
    y += 8;
    c.save(); c.translate(W / 2, y + 62); c.rotate(-0.08); c.strokeStyle = '#c0392b'; c.fillStyle = '#c0392b'; c.globalAlpha = 0.9; c.lineWidth = 12;
    c.font = '900 116px Impact,"Arial Black",sans-serif'; var tw = c.measureText(COPY.verdict.result).width + 80;
    c.strokeRect(-tw / 2, -82, tw, 132); c.fillText(COPY.verdict.result, 0, 28); c.restore(); y += 132 + 48;
    c.fillStyle = '#7a5a2a'; c.font = '800 28px Arial,sans-serif'; c.fillText(C.findingsTitle.toUpperCase().split('').join('\u200a'), W / 2, y); y += 46;
    var f = 32, lines, total, maxY = 1190;
    function layout() { c.font = '600 ' + f + 'px ' + SERIF; lines = S.findings.map(function (t) { return wrapLines(c, t, 800); }); total = lines.reduce(function (a, l) { return a + l.length; }, 0) * (f + 8) + lines.length * 12; }
    layout(); while (y + total > maxY && f > 18) { f -= 2; layout(); }
    c.textAlign = 'left';
    lines.forEach(function (ls) {
      c.fillStyle = '#e5b93c'; c.fillText('\u2605', 120, y); c.fillStyle = '#2a1f1a';
      ls.forEach(function (l) { c.fillText(l, 168, y); y += f + 8; }); y += 12;
    });
    c.textAlign = 'center'; var sy = 1250;
    c.fillStyle = '#2a1f1a'; var sf = 64, SIG = '"Brush Script MT","Snell Roundhand","Segoe Script",cursive'; c.font = 'italic ' + sf + 'px ' + SIG;
    while (c.measureText(C.signature).width > 820 && sf > 30) { sf -= 2; c.font = 'italic ' + sf + 'px ' + SIG; }
    c.fillText(C.signature, W / 2, sy);
    c.strokeStyle = '#7a5a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(230, sy + 14); c.lineTo(W - 230, sy + 14); c.stroke();
    c.fillStyle = '#7a5a2a'; c.font = 'italic 24px ' + SERIF;
    var fl = wrapLines(c, C.finePrint, 840), fy = sy + 46; fl.forEach(function (l) { c.fillText(l, W / 2, fy); fy += 28; });
    c.font = '700 24px "Courier New",monospace'; c.fillText(caseNo(), W / 2, 1356);
  }
  function saveCertificate() {
    AUD.unlock(); AUD.pop(5);
    var cvs = document.createElement('canvas');
    try { drawCertificate(cvs); } catch (e) { return; }
    cvs.toBlob(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      try { var a = document.createElement('a'); a.href = url; a.download = DUSK ? 'certificate.png' : 'certificate-of-niceness.png'; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}
      var img = h('img.savedimg', { src: url, alt: COPY.aria.certificate });
      modal([h('h2', { text: X.saveTitle }), img, h('p.hintt', { text: X.saveHint })], function () { setTimeout(function () { URL.revokeObjectURL(url); }, 1000); });
    }, 'image/png');
  }

  /* ================= modal ================= */
  var modalEl = $('modal'), modalReturn = null, modalOnClose = null;
  function modal(nodes, onClose, o) {
    o = o || {}; empty(modalEl); modalEl.hidden = false; modalOnClose = onClose || null; modalReturn = document.activeElement;
    var closeBtn = h('button.btn.primary', { type: 'button', text: o.closeLabel || X.close, on: { click: closeModal } });
    var dlg = h('div.dlg', { role: 'dialog', 'aria-modal': 'true' }, nodes.concat(o.noClose ? [] : [closeBtn]));
    modalEl.appendChild(dlg); setTimeout(function () { var f = dlg.querySelector('input,textarea,select,button'); if (f) try { f.focus({ preventScroll: true }); } catch (e) {} }, 60);
    return dlg;
  }
  function closeModal() {
    modalEl.hidden = true; empty(modalEl); var f = modalOnClose; modalOnClose = null; if (f) f();
    if (modalReturn && document.contains(modalReturn)) try { modalReturn.focus({ preventScroll: true }); } catch (e) {}
  }
  modalEl.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key === 'Tab') {
      var f = modalEl.querySelectorAll('input,textarea,select,button,[href]'); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  function openNote() {
    return new Promise(function (res) {
      var N = COPY.note, text = CFG.note || N.default, sign = CFG.signoff || N.signoffDefault;
      modal([h('div.tag', { text: X.noteTag }), h('h2', { text: N.label }), h('p.hintt', { text: N.intro }), h('div.note-t', { text: text }), h('div.note-s', null, [h('small', { text: N.signoffLabel }), sign])], res, { closeLabel: X.dismissNote });
      AUD.bells();
    });
  }

  /* a small deck of cards from the link: shuffled, with the last one always last */
  function openOrders() {
    return new Promise(function (res) {
      var last = CFG.orders[CFG.orders.length - 1], deck = CFG.orders.slice(0, -1), i = 0;
      for (var k = deck.length - 1; k > 0; k--) { var j = (Math.random() * (k + 1)) | 0, t = deck[k]; deck[k] = deck[j]; deck[j] = t; }
      deck.push(last);
      var txt = h('div.order-t', { 'aria-live': 'polite' }), count = h('div.tag');
      function show() { txt.textContent = deck[i]; count.textContent = X.ordersTag + ' ' + (i + 1) + '/' + deck.length; txt.classList.remove('in'); void txt.offsetWidth; txt.classList.add('in'); draw.hidden = i >= deck.length - 1; AUD.paper(); }
      var draw = h('button.btn.red', { type: 'button', text: X.ordersDraw, on: { click: function () { i++; show(); } } });
      modal([count, h('h2', { text: X.ordersTitle }), txt, draw], res, { closeLabel: X.ordersDone });
      show();
    });
  }

  /* ================= appeal ================= */
  function doAppeal(resolveFn) {
    var d = $('denied'); empty(d); d.hidden = false; AUD.buzz(); thump();
    var list = COPY.appeal.denials, line = list[(Math.random() * list.length) | 0];
    var re = h('button.btn.primary', { type: 'button', text: X.reopen, on: { click: function () { resolveFn(); } } });
    d.appendChild(h('div.denied-stamp', { text: 'DENIED' })); d.appendChild(h('div.denied-line', { text: line, role: 'status' })); d.appendChild(re);
    try { re.focus({ preventScroll: true }); } catch (e) {}
  }

  /* ================= personalize panel ================= */
  function saveStore(cfg) { try { localStorage.setItem('nod-config', JSON.stringify(cfg)); return true; } catch (e) { return false; } }
  function openSettings() {
    var P = COPY.personalize, raw = CFG;
    var f = {
      name: h('input', { type: 'text', id: 'pn', maxlength: '40', placeholder: P.namePlaceholder, value: raw.name }),
      alias: h('input', { type: 'text', id: 'pa', maxlength: '30', placeholder: X.pAliasPlaceholder, value: raw.alias }),
      note: h('textarea', { id: 'pt', maxlength: '1200', placeholder: P.notePlaceholder, 'aria-label': COPY.aria.noteField }),
      sign: h('input', { type: 'text', id: 'ps', maxlength: '80', placeholder: P.signoffPlaceholder, 'aria-label': COPY.aria.signoffField, value: raw.signoff })
    };
    f.note.value = raw.note;
    var qbox = h('div'), qBlocks = [];
    var addBtn = h('button.btn', { type: 'button', text: P.questionsAdd, on: { click: function () { addQ(null); } } });
    var maxMsg = h('p.hintt', { text: P.questionsMax, hidden: true });
    function refreshAdd() { addBtn.hidden = qBlocks.length >= 3; maxMsg.hidden = qBlocks.length < 3; }
    function addQ(q) {
      if (qBlocks.length >= 3) return;
      var idx = qBlocks.length, id = 'q' + idx;
      var qi = h('input', { type: 'text', maxlength: '140', placeholder: P.questionsPlaceholder, 'aria-label': fmt(X.pTitleQ, { n: idx + 1 }), value: q ? q.q : '' });
      var ic = h('input.emoji', { type: 'text', maxlength: '8', placeholder: '\uD83D\uDD0E', 'aria-label': X.pEmoji, value: q ? q.icon : '' });
      var rows = [];
      for (var i = 0; i < 4; i++) {
        var a = q && q.answers[i];
        var lab = h('input', { type: 'text', maxlength: '60', placeholder: X.pAnswer + ' ' + (i + 1), 'aria-label': X.pAnswer + ' ' + (i + 1), value: a ? a.label : '' });
        var mood = h('select', { 'aria-label': X.pMood }); MOODS.forEach(function (m) { var o = h('option', { value: m, text: X.moods[m] }); if (a && a.mood === m) o.selected = true; mood.appendChild(o); });
        var rea = h('input', { type: 'text', maxlength: '200', placeholder: X.pReaction, 'aria-label': X.pReaction + ' ' + (i + 1), value: a ? a.reaction : '' });
        var fin = h('input', { type: 'text', maxlength: '160', placeholder: X.pFinding, 'aria-label': X.pFinding + ' ' + (i + 1), value: a ? a.finding : '' });
        rows.push({ lab: lab, mood: mood, rea: rea, fin: fin });
      }
      var fs = h('fieldset', null, [h('legend', { text: fmt(X.pTitleQ, { n: idx + 1 }) }), h('div.row', null, [qi, ic])]);
      rows.forEach(function (r) { fs.appendChild(h('div.arow', null, [r.lab, h('div.row', null, [r.mood]), r.rea, r.fin])); });
      var blk = { fs: fs, qi: qi, ic: ic, rows: rows };
      fs.appendChild(h('button.linkbtn', { type: 'button', text: X.pRemove, on: { click: function () { var k = qBlocks.indexOf(blk); qBlocks.splice(k, 1); fs.remove(); refreshAdd(); } } }));
      qBlocks.push(blk); qbox.appendChild(fs); refreshAdd();
    }
    raw.questions.forEach(addQ);
    var status = h('div.status', { role: 'status' }), linkOut = h('input', { type: 'text', readonly: 'readonly', 'aria-label': X.pLink, hidden: true });
    function collect() {
      var msgs = [], qs = qBlocks.map(function (b, i) {
        return { q: b.qi.value, icon: b.ic.value, answers: b.rows.map(function (r) { return { label: r.lab.value, mood: r.mood.value, reaction: r.rea.value, finding: r.fin.value }; }) };
      });
      var cfg = cleanCfg({ name: f.name.value, alias: f.alias.value, note: f.note.value, signoff: f.sign.value, questions: qs, theme: raw.theme, skip: raw.skip, copy: raw.copy, orders: raw.orders });
      qs.forEach(function (q, i) { var any = q.q.trim() || q.answers.some(function (a) { return a.label.trim(); }); var ok = cleanCfg({ questions: [q] }).questions.length; if (any && !ok) msgs.push(fmt(X.pNeedTwo, { n: i + 1 })); });
      return { cfg: cfg, msgs: msgs };
    }
    function flash(t, bad) { status.textContent = t; status.classList.toggle('bad', !!bad); }
    var saveB = h('button.btn.primary', { type: 'button', text: X.pSave, on: { click: function () {
      var r = collect(); CFG = r.cfg; var ok = saveStore(CFG); flash((r.msgs.length ? r.msgs.join(' ') + ' ' : '') + (ok ? X.pSaved : ''), r.msgs.length > 0 || !ok);
    } } });
    var copyB = h('button.btn', { type: 'button', text: P.copyLink, 'aria-label': COPY.aria.copyLinkButton, on: { click: async function () {
      var r = collect(), base = location.href.split('#')[0].replace(/[?&]edit(?=&|$)/, '').replace(/\?$/, '');
      var url = base + '#' + enc(r.cfg); linkOut.hidden = false; linkOut.value = url;
      var ok = false;
      try { await navigator.clipboard.writeText(url); ok = true; } catch (e) {
        try { linkOut.focus(); linkOut.select(); linkOut.setSelectionRange(0, url.length); ok = document.execCommand('copy'); } catch (e2) {}
      }
      flash((r.msgs.length ? r.msgs.join(' ') + ' ' : '') + (ok ? P.copied : P.copyFailed), !ok || r.msgs.length > 0);
      if (!ok) { linkOut.focus(); linkOut.select(); }
    } } });
    var resetB = h('button.btn', { type: 'button', text: X.reset, on: { click: function () { try { localStorage.removeItem('nod-config'); } catch (e) {} CFG = cleanCfg(null); closeModal(); flash(X.pReset); } } });
    modal([
      h('h2', { text: P.title }),
      h('label', { 'for': 'pn', text: P.nameLabel }), f.name, h('p.hintt', { text: P.nameHint }),
      h('label', { 'for': 'pa', text: X.pAlias }), f.alias,
      h('label', { 'for': 'pt', text: P.noteLabel }), f.note, h('p.hintt', { text: P.noteHint }),
      h('label', { 'for': 'ps', text: P.signoffLabel }), f.sign,
      h('label', { text: P.questionsLabel }), qbox, addBtn, maxMsg,
      h('div.btnrow', null, [saveB, copyB, resetB]), linkOut, status
    ], null, { closeLabel: X.done });
  }
  gearBtn.addEventListener('click', openSettings);

  /* ================= reset between runs ================= */
  function resetAll() {
    sayTok++; bubble.hidden = true; bubbleText.textContent = ''; setFace('serious'); setNeedle(0); setLamps(null);
    cks.forEach(function (c) { c.classList.remove('on', 'out'); }); pipBox.classList.remove('buried');
    empty(papers); empty(fx); geraldSide.classList.remove('in'); sideGerald.set(false); bag.hidden = true;
    parts.length = 0; empty(cardBody); empty(cardFoot); cardTag.textContent = ''; cardQ.textContent = ''; cardCount.textContent = '';
    S.ans = {}; S.custom = []; S.findings = []; setProg(-1, 0);
  }

  /* ================= boot ================= */
  async function main() {
    for (;;) {
      resetAll(); await summons(); await interview(); await deliberation(); await stampStage(); await certificate();
    }
  }
  document.addEventListener('visibilitychange', function () {
    document.documentElement.classList.toggle('is-hidden', document.hidden);
    if (document.hidden) AUD.suspend(); else AUD.resume();
  });
  window.addEventListener('resize', fit); window.addEventListener('orientationchange', fit);
  document.title = COPY.meta.title;
  fit(); applyLayout(); buildScene(); paintMute(); setNeedle(0);
  main();
})();
