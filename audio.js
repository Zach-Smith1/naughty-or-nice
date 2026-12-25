/* Web Audio synth: all effects are generated, no files. Carol = "Silent Night" (Gruber, 1818, public domain), music-box style. */
(function () {
  'use strict';
  var NOD = (window.NOD = window.NOD || {});
  var A = (NOD.audio = {});
  var ctx = null, master, sfx, music, noiseBuf, muted = false, carolOn = false, carolTimer = 0, carolT = 0, carolI = 0;
  try { muted = localStorage.getItem('nod-muted') === '1'; } catch (e) {}

  A.isMuted = function () { return muted; };
  A.unlock = function () {
    try {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        var comp = ctx.createDynamicsCompressor();
        master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9;
        sfx = ctx.createGain(); sfx.gain.value = 0.8;
        music = ctx.createGain(); music.gain.value = 0.5;
        sfx.connect(comp); music.connect(comp); comp.connect(master); master.connect(ctx.destination);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        var d = noiseBuf.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    } catch (e) { ctx = null; return false; }
  };
  A.setMuted = function (m) {
    muted = !!m;
    try { localStorage.setItem('nod-muted', muted ? '1' : '0'); } catch (e) {}
    if (ctx) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.02);
  };
  A.suspend = function () { if (ctx && ctx.state === 'running') ctx.suspend(); };
  A.resume = function () { if (ctx && ctx.state === 'suspended') ctx.resume(); };
  function ok() { return ctx && !muted && ctx.state === 'running'; }

  function tone(o) {
    var t = o.t || ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f0, t);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
    var a = o.a || 0.005;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.2, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    osc.connect(g); var out = g;
    if (o.filter) { var f = ctx.createBiquadFilter(); f.type = o.filter; f.frequency.value = o.ff || 1000; f.Q.value = o.q || 1; g.disconnect(); osc.disconnect(); osc.connect(f); f.connect(g); }
    g.connect(o.bus || sfx);
    osc.start(t); osc.stop(t + o.dur + 0.05);
    return out;
  }
  function noise(o) {
    var t = o.t || ctx.currentTime, src = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    src.buffer = noiseBuf; src.loop = true;
    f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 2000, t); if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur); f.Q.value = o.q || 1;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.2, t + (o.a || 0.003));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    src.connect(f); f.connect(g); g.connect(o.bus || sfx);
    src.start(t, Math.random() * 0.5); src.stop(t + o.dur + 0.05);
  }

  A.typeKey = function () { if (!ok()) return; noise({ f: 3200 + Math.random() * 1500, q: 2, dur: 0.03, vol: 0.12 }); tone({ f0: 180, f1: 90, dur: 0.04, vol: 0.06 }); };
  A.ding = function () { if (!ok()) return; tone({ f0: 1760, dur: 0.5, vol: 0.12 }); tone({ f0: 3520, dur: 0.3, vol: 0.04 }); };
  A.pop = function (n) { if (!ok()) return; var f = 380 + (n || 0) * 14; tone({ f0: f, f1: f * 2.2, dur: 0.09, vol: 0.12 }); };
  A.boing = function () { if (!ok()) return; tone({ f0: 220, f1: 640, dur: 0.22, vol: 0.14, type: 'triangle' }); tone({ f0: 640, f1: 300, dur: 0.18, vol: 0.08, t: ctx.currentTime + 0.12 }); };
  A.whoosh = function () { if (!ok()) return; noise({ f: 400, f1: 3000, q: 0.8, dur: 0.45, vol: 0.14, a: 0.12 }); };
  A.paper = function () { if (!ok()) return; for (var i = 0; i < 4; i++) noise({ t: ctx.currentTime + i * 0.05, f: 5000, q: 0.7, dur: 0.08, vol: 0.07 }); };
  A.munch = function () { if (!ok()) return; for (var i = 0; i < 3; i++) { noise({ t: ctx.currentTime + i * 0.11, f: 900, q: 1.5, dur: 0.07, vol: 0.18 }); tone({ t: ctx.currentTime + i * 0.11, f0: 140, f1: 90, dur: 0.07, vol: 0.1, type: 'triangle' }); } };
  A.needle = function (amt) {
    if (!ok()) return; var f = 260 + (amt || 0.5) * 500;
    tone({ f0: f * 0.6, f1: f, dur: 0.28, vol: 0.07, type: 'sawtooth', filter: 'lowpass', ff: 1400 });
    for (var i = 0; i < 4; i++) noise({ t: ctx.currentTime + 0.05 * i, f: 4200, q: 3, dur: 0.02, vol: 0.09 });
  };
  A.buzz = function () { if (!ok()) return; tone({ f0: 110, dur: 0.35, vol: 0.18, type: 'square', filter: 'lowpass', ff: 700 }); tone({ f0: 104, dur: 0.35, vol: 0.12, type: 'square', t: ctx.currentTime + 0.4, filter: 'lowpass', ff: 700 }); };
  A.thump = function () { if (!ok()) return; tone({ f0: 150, f1: 38, dur: 0.32, vol: 0.55 }); noise({ type: 'lowpass', f: 600, dur: 0.14, vol: 0.3 }); };
  A.stampHit = function () { if (!ok()) return; A.thump(); noise({ f: 1800, q: 0.8, dur: 0.08, vol: 0.2 }); };
  A.bells = function () {
    if (!ok()) return; var pent = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093];
    for (var i = 0; i < 9; i++) {
      var f = pent[(Math.random() * pent.length) | 0], t = ctx.currentTime + i * 0.07 + Math.random() * 0.03;
      tone({ t: t, f0: f, dur: 1.3, vol: 0.09 }); tone({ t: t, f0: f * 2.76, dur: 0.5, vol: 0.03 });
    }
  };
  A.crash = function () { if (!ok()) return; noise({ type: 'highpass', f: 5000, dur: 1.4, vol: 0.2, a: 0.01 }); };
  A.drumroll = function (sec) {
    if (!ok()) return; var t0 = ctx.currentTime, n = Math.floor(sec / 0.055);
    for (var i = 0; i < n; i++) { var p = i / n; noise({ t: t0 + i * 0.055, f: 1500, q: 0.7, dur: 0.05, vol: 0.05 + p * 0.2 }); }
    tone({ f0: 90, f1: 70, dur: sec, vol: 0.05, a: sec * 0.9 });
  };
  A.mumble = function (mood, soft) {
    if (!ok()) return; var t = ctx.currentTime;
    var base = { serious: 230, shocked: 400, suspicious: 190, delighted: 360, gerald: 130, whisper: 300 }[mood] || 250;
    var f = base * (0.8 + Math.random() * 0.7);
    var o = ctx.createOscillator(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = mood === 'gerald' ? 'triangle' : 'sawtooth';
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * (0.7 + Math.random() * 0.8), t + 0.09);
    bp.type = 'bandpass'; bp.frequency.value = 650 + Math.random() * 900; bp.Q.value = 4;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(soft ? 0.05 : 0.15, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    o.connect(bp); bp.connect(g); g.connect(sfx); o.start(t); o.stop(t + 0.13);
  };
  /* continuous lie-detector alarm while the thumb is held */
  A.alarmStart = function () {
    if (!ok()) return null; var t = ctx.currentTime;
    var o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.value = 200; l.frequency.value = 7; lg.gain.value = 70; l.connect(lg); lg.connect(o.frequency);
    f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.2);
    o.connect(f); f.connect(g); g.connect(sfx); o.start(t); l.start(t);
    return { o: o, l: l, g: g };
  };
  A.alarmStop = function (h) {
    if (!h || !ctx) return; var t = ctx.currentTime;
    try { h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(0.0001, t, 0.04); h.o.stop(t + 0.2); h.l.stop(t + 0.2); } catch (e) {}
  };

  /* ---- heartbeat that speeds up ---- */
  A.heartStart = function () {
    if (!ok()) return null; var h = { on: true, n: 0, id: 0 };
    (function beat() {
      if (!h.on) return;
      if (ok()) { var t = ctx.currentTime; tone({ t: t, f0: 82, f1: 42, dur: 0.2, vol: 0.7 }); tone({ t: t + 0.17, f0: 68, f1: 38, dur: 0.24, vol: 0.45 }); }
      h.id = setTimeout(beat, Math.max(380, 900 - 75 * h.n++));
    })();
    return h;
  };
  A.heartStop = function (h) { if (h) { h.on = false; clearTimeout(h.id); } };

  /* ---- carol ---- */
  var M = [[67,3],[69,1],[67,2],[64,6],[67,3],[69,1],[67,2],[64,6],[74,4],[74,2],[71,6],[72,4],[72,2],[67,6],[69,4],[69,2],[72,3],[71,1],[69,2],
    [67,3],[69,1],[67,2],[64,6],[69,4],[69,2],[72,3],[71,1],[69,2],[67,3],[69,1],[67,2],[64,6],[74,4],[74,2],[77,3],[74,1],[71,2],[72,6],[76,3],[72,1],[67,2],
    [64,3],[67,1],[65,2],[62,6],[60,6],[0,6]];
  var EIGHTH = 0.38, SHIFT = 0;
  A.slowCarol = function () { EIGHTH = 0.56; SHIFT = -12; };
  function note(midi, t, dur) {
    var f = 440 * Math.pow(2, (midi - 69) / 12);
    tone({ t: t, f0: f, dur: Math.min(1.6, dur + 0.9), vol: 0.1, a: 0.01, bus: music });
    tone({ t: t, f0: f * 2, dur: 0.7, vol: 0.035, a: 0.005, bus: music });
    tone({ t: t, f0: f * 3.01, dur: 0.25, vol: 0.012, a: 0.003, bus: music });
  }
  function sched() {
    if (!carolOn || !ctx) return;
    if (ctx.state === 'running') {
      if (carolT < ctx.currentTime) carolT = ctx.currentTime + 0.1;
      while (carolT < ctx.currentTime + 1.6) {
        var n = M[carolI], d = n[1] * EIGHTH;
        if (n[0] && !muted) note(n[0] + SHIFT, carolT, d);
        carolT += d; carolI++;
        if (carolI >= M.length) { carolI = 0; carolT += 2.5; }
      }
    }
    carolTimer = setTimeout(sched, 500);
  }
  A.carolStart = function () { if (carolOn || !ctx) return; carolOn = true; carolT = ctx.currentTime + 0.6; sched(); };
  A.carolStop = function () { carolOn = false; clearTimeout(carolTimer); };
})();
