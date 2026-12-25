/* Inline SVG fallbacks, used when assets/*.webp are missing. Static strings only: no user text goes in here. */
(function () {
  'use strict';
  var NOD = (window.NOD = window.NOD || {});
  var A = (NOD.art = {});
  var SKIN = '#f5cfa5', SKIN2 = '#e2a97a', GREEN = '#1f6f4a', DK = '#14513a', RED = '#c0392b', GOLD = '#e5b93c', INK = '#2a1f1a';

  function svg(vb, cls, inner) {
    return '<svg class="' + cls + '" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }

  /* ---------- Inspector Pip (waist-up, 200x190) ---------- */
  var glasses =
    '<g fill="rgba(255,255,255,.28)" stroke="' + INK + '" stroke-width="2.6"><circle cx="80" cy="90" r="13"/><circle cx="120" cy="90" r="13"/></g>' +
    '<path d="M93 90 L107 90 M67 88 L56 84 M133 88 L144 84" stroke="' + INK + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  var faces = {
    serious:
      '<circle cx="80" cy="91" r="3.8" fill="' + INK + '"/><circle cx="120" cy="91" r="3.8" fill="' + INK + '"/>' +
      '<g fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"><path d="M66 74 L94 80"/><path d="M134 74 L106 80"/><path d="M89 114 L111 114"/></g>',
    shocked:
      '<circle cx="80" cy="90" r="8" fill="#fff"/><circle cx="120" cy="90" r="8" fill="#fff"/><circle cx="80" cy="90" r="2.6" fill="' + INK + '"/><circle cx="120" cy="90" r="2.6" fill="' + INK + '"/>' +
      '<g fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"><path d="M64 68 Q80 56 96 68"/><path d="M104 68 Q120 56 136 68"/></g>' +
      '<ellipse cx="100" cy="116" rx="7" ry="10" fill="#6b1f1f"/><path d="M150 66 Q157 80 150 87 Q143 80 150 66Z" fill="#7fd0f0"/>',
    suspicious:
      '<g fill="#fff"><ellipse cx="80" cy="92" rx="8.5" ry="4.6"/><ellipse cx="120" cy="92" rx="8.5" ry="4.6"/></g><circle cx="84" cy="92" r="2.8" fill="' + INK + '"/><circle cx="124" cy="92" r="2.8" fill="' + INK + '"/>' +
      '<g fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"><path d="M68 86 L92 86"/><path d="M108 86 L132 86"/><path d="M64 72 Q80 62 94 70"/><path d="M134 74 L108 80"/><path d="M91 115 Q102 109 112 112"/></g>',
    delighted:
      '<g fill="none" stroke="' + INK + '" stroke-width="3.6" stroke-linecap="round"><path d="M69 94 Q80 80 91 94"/><path d="M109 94 Q120 80 131 94"/><path d="M68 72 Q80 64 92 72"/><path d="M108 72 Q120 64 132 72"/></g>' +
      '<path d="M82 105 Q100 132 118 105 Z" fill="#7a2020"/><path d="M92 118 Q100 126 108 118 Q100 113 92 118Z" fill="#e57373"/>' +
      '<ellipse cx="64" cy="108" rx="7" ry="4" fill="#f59a9a" opacity=".75"/><ellipse cx="136" cy="108" rx="7" ry="4" fill="#f59a9a" opacity=".75"/>'
  };
  A.pip = function (expr) {
    return svg('0 0 200 190', 'art-pip',
      '<path d="M34 190 C36 150 58 138 100 138 C142 138 164 150 166 190 Z" fill="' + DK + '"/>' +
      '<rect x="88" y="124" width="24" height="20" rx="6" fill="' + SKIN2 + '"/>' +
      '<path d="M76 138 L100 164 L124 138 Z" fill="#fff"/><path d="M93 152 L100 180 L107 152 Z" fill="' + RED + '"/>' +
      '<rect x="128" y="158" width="24" height="15" rx="3" fill="' + GOLD + '"/><circle cx="82" cy="176" r="2.6" fill="' + GOLD + '"/><circle cx="118" cy="176" r="2.6" fill="' + GOLD + '"/>' +
      '<path d="M58 92 L20 66 L56 110 Z" fill="' + SKIN + '" stroke="' + SKIN2 + '" stroke-width="2"/><path d="M142 92 L180 66 L144 110 Z" fill="' + SKIN + '" stroke="' + SKIN2 + '" stroke-width="2"/>' +
      '<ellipse cx="100" cy="90" rx="44" ry="42" fill="' + SKIN + '"/>' +
      '<path d="M97 99 Q100 105 103 99" fill="none" stroke="' + SKIN2 + '" stroke-width="3" stroke-linecap="round"/>' +
      (faces[expr] || faces.serious) + glasses +
      '<path d="M54 68 C64 38 86 22 128 6 C122 24 128 46 146 68 Z" fill="' + GREEN + '"/><rect x="50" y="60" width="100" height="14" rx="7" fill="#fff"/><circle cx="128" cy="8" r="7" fill="' + GOLD + '"/>'
    );
  };

  /* ---------- Gerald (very round reindeer, 200x180) ---------- */
  A.gerald = function (happy) {
    var eyes = happy
      ? '<path d="M70 62 Q80 52 90 62 M110 62 Q120 52 130 62" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>'
      : '<circle cx="80" cy="62" r="5.5" fill="' + INK + '"/><circle cx="120" cy="62" r="5.5" fill="' + INK + '"/><circle cx="82" cy="60" r="1.8" fill="#fff"/><circle cx="122" cy="60" r="1.8" fill="#fff"/><path d="M68 50 L90 54 M132 50 L110 54" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
    var mouth = happy
      ? '<path d="M86 96 Q100 112 114 96 Z" fill="#7a2020"/><ellipse cx="68" cy="78" rx="7" ry="4" fill="#f59a9a" opacity=".8"/><ellipse cx="132" cy="78" rx="7" ry="4" fill="#f59a9a" opacity=".8"/><path d="M164 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z M30 40 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="#ffd54a"/>'
      : '<path d="M90 98 Q100 102 110 98" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
    return svg('0 0 200 180', 'art-gerald',
      '<g fill="none" stroke="#7a4a24" stroke-width="6" stroke-linecap="round"><path d="M72 46 C60 28 56 16 60 4"/><path d="M63 28 C52 26 46 18 46 10"/><path d="M128 46 C140 28 144 16 140 4"/><path d="M137 28 C148 26 154 18 154 10"/></g>' +
      '<rect x="56" y="160" width="26" height="14" rx="7" fill="#5b3a1e"/><rect x="118" y="160" width="26" height="14" rx="7" fill="#5b3a1e"/>' +
      '<ellipse cx="100" cy="116" rx="76" ry="60" fill="#a8693a"/><ellipse cx="100" cy="132" rx="48" ry="36" fill="#e9c9a0"/>' +
      '<path d="M62 104 Q100 124 138 104 L138 114 Q100 134 62 114Z" fill="' + RED + '"/>' +
      '<ellipse cx="58" cy="58" rx="13" ry="8" fill="#a8693a" transform="rotate(-30 58 58)"/><ellipse cx="142" cy="58" rx="13" ry="8" fill="#a8693a" transform="rotate(30 142 58)"/>' +
      '<circle cx="100" cy="68" r="42" fill="#b8763f"/><ellipse cx="100" cy="88" rx="23" ry="16" fill="#ecd0a8"/><circle cx="100" cy="82" r="8.5" fill="#e53935"/><circle cx="97" cy="79" r="2.4" fill="#ff8a80"/>' +
      eyes + mouth
    );
  };

  /* ---------- lie detector (200x130) ---------- */
  function arc(cx, cy, r, a0, a1) {
    function p(a) { return [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)]; }
    var s = p(a0), e = p(a1);
    return 'M' + s[0].toFixed(1) + ' ' + s[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 0 1 ' + e[0].toFixed(1) + ' ' + e[1].toFixed(1);
  }
  A.detector = function () {
    var ticks = '';
    for (var a = -70; a <= 70; a += 14) {
      var r1 = 50, r2 = 57, s = Math.sin(a * Math.PI / 180), c = Math.cos(a * Math.PI / 180);
      ticks += 'M' + (100 + r1 * s).toFixed(1) + ' ' + (92 - r1 * c).toFixed(1) + ' L' + (100 + r2 * s).toFixed(1) + ' ' + (92 - r2 * c).toFixed(1) + ' ';
    }
    return svg('0 0 200 130', 'art-det',
      '<rect x="6" y="12" width="188" height="112" rx="14" fill="#35495e" stroke="#1d2b3a" stroke-width="3"/>' +
      '<rect x="16" y="22" width="168" height="68" rx="8" fill="#f6edd0" stroke="#1d2b3a" stroke-width="2"/>' +
      '<path d="' + arc(100, 92, 54, -70, -24) + '" stroke="#3aa655" stroke-width="8" fill="none"/>' +
      '<path d="' + arc(100, 92, 54, -24, 24) + '" stroke="#e5b93c" stroke-width="8" fill="none"/>' +
      '<path d="' + arc(100, 92, 54, 24, 70) + '" stroke="#d63c2f" stroke-width="8" fill="none"/>' +
      '<path d="' + ticks + '" stroke="#2a1f1a" stroke-width="1.6"/>' +
      '<g class="needle"><path d="M100 92 L100 40" stroke="#b3201a" stroke-width="3" stroke-linecap="round"/><path d="M96 92 L100 36 L104 92Z" fill="#b3201a"/></g>' +
      '<circle cx="100" cy="92" r="7" fill="#2a1f1a"/>' +
      '<circle class="lamp lg" cx="34" cy="108" r="7"/><circle class="lamp ly" cx="58" cy="108" r="7"/><circle class="lamp lr" cx="82" cy="108" r="7"/>' +
      '<circle cx="150" cy="108" r="8" fill="#9aa7b4" stroke="#1d2b3a" stroke-width="2"/><circle cx="174" cy="108" r="8" fill="#9aa7b4" stroke="#1d2b3a" stroke-width="2"/>' +
      '<path d="M146 108 h8 M170 108 h8" stroke="#1d2b3a" stroke-width="2"/>'
    );
  };

  /* ---------- office backdrop fallback (360x640, slice) ---------- */
  A.office = function () {
    var bulbs = '', cols = ['#e53935', '#43a047', '#fdd835', '#1e88e5'];
    for (var i = 0; i < 12; i++) {
      var x = 14 + i * 30.5, y = 8 + Math.abs(Math.sin(i * 0.52)) * 0 + (i % 2 ? 6 : 0);
      bulbs += '<circle cx="' + x.toFixed(0) + '" cy="' + (48 + y) + '" r="4.5" fill="' + cols[i % 4] + '"/>';
    }
    var files = '';
    var fc = ['#b9473c', '#3f7d58', '#c9a13a', '#3b6aa0', '#8a5a9b'];
    for (var j = 0; j < 8; j++) { files += '<rect x="' + (14 + j * 11) + '" y="' + (112 - (j % 3) * 4) + '" width="9" height="' + (36 + (j % 3) * 4) + '" fill="' + fc[j % 5] + '"/>'; }
    var files2 = files.replace(/x="(\d+)"/g, function (m, v) { return 'x="' + (+v + 232) + '"'; });
    return svg('0 0 360 640', 'art-office',
      '<defs><linearGradient id="ow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2740"/><stop offset=".6" stop-color="#2d3c58"/><stop offset="1" stop-color="#3a2f3a"/></linearGradient></defs>' +
      '<rect width="360" height="640" fill="url(#ow)"/>' +
      '<path d="M0 44 Q180 80 360 44" stroke="#1a1a1a" stroke-width="2" fill="none"/>' + bulbs +
      '<rect x="116" y="86" width="128" height="116" rx="6" fill="#6b4a2c"/><rect x="124" y="94" width="112" height="100" fill="#0e1b38"/>' +
      '<circle cx="204" cy="118" r="12" fill="#fff6c2"/><circle cx="196" cy="114" r="10" fill="#0e1b38"/>' +
      '<g fill="#fff"><circle cx="140" cy="108" r="1.6"/><circle cx="160" cy="130" r="1.4"/><circle cx="182" cy="104" r="1.2"/><circle cx="216" cy="150" r="1.6"/><circle cx="150" cy="170" r="1.4"/><circle cx="196" cy="182" r="1.5"/></g>' +
      '<path d="M124 190 Q150 176 180 188 T236 184 V194 H124Z" fill="#eef4fb"/><path d="M180 94 V194 M124 144 H236" stroke="#6b4a2c" stroke-width="4"/>' +
      '<rect x="8" y="96" width="104" height="176" rx="4" fill="#3d4b63" stroke="#1f2a3c" stroke-width="2"/>' + files +
      '<rect x="16" y="168" width="88" height="46" rx="3" fill="#2f6b4a"/><text x="60" y="198" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#f6edd0" text-anchor="middle">NICE</text>' +
      '<rect x="16" y="220" width="88" height="44" rx="3" fill="#8e2f27"/><text x="60" y="248" font-family="Georgia,serif" font-size="14" font-weight="700" fill="#f6edd0" text-anchor="middle">NAUGHTY</text>' +
      '<rect x="248" y="96" width="104" height="176" rx="4" fill="#3d4b63" stroke="#1f2a3c" stroke-width="2"/>' + files2 +
      '<rect x="256" y="168" width="88" height="46" rx="3" fill="#4a566e"/><circle cx="300" cy="191" r="9" fill="#e5b93c"/><rect x="256" y="220" width="88" height="44" rx="3" fill="#4a566e"/><circle cx="300" cy="242" r="9" fill="#e5b93c"/>' +
      '<circle cx="180" cy="236" r="26" fill="#f6edd0" stroke="#6b4a2c" stroke-width="4"/><path d="M180 236 V218 M180 236 L194 242" stroke="#2a1f1a" stroke-width="3" stroke-linecap="round"/>'
    );
  };

  /* ---------- disguise (glasses + moustache) drawn over the No button ---------- */
  A.disguise = function () {
    return svg('0 0 120 60', 'art-disg',
      '<g fill="rgba(255,255,255,.35)" stroke="#111" stroke-width="3"><circle cx="34" cy="20" r="14"/><circle cx="86" cy="20" r="14"/></g><path d="M48 20 H72" stroke="#111" stroke-width="3"/>' +
      '<path d="M18 42 Q34 30 60 40 Q86 30 102 42 Q92 56 76 48 Q60 44 44 48 Q28 56 18 42Z" fill="#3a2418"/>'
    );
  };

  /* ---------- rubber stamp (96x110) ---------- */
  A.stamp = function () {
    return svg('0 0 96 110', 'art-stamp',
      '<rect x="36" y="2" width="24" height="34" rx="12" fill="#8a5a2b"/><rect x="30" y="30" width="36" height="12" rx="4" fill="#6f4520"/>' +
      '<rect x="20" y="40" width="56" height="34" rx="6" fill="#c0392b" stroke="#7d2018" stroke-width="2"/>' +
      '<rect x="8" y="74" width="80" height="14" rx="4" fill="#2a1f1a"/><rect x="12" y="88" width="72" height="12" rx="3" fill="#7d2018"/>'
    );
  };

  A.mute = function (off) {
    return svg('0 0 24 24', 'ico',
      '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>' +
      (off ? '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'));
  };
  A.gear = function () {
    return svg('0 0 24 24', 'ico',
      '<path fill="currentColor" d="M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zm8.4 5.2l1.6 1.3-2 3.5-1.9-.7a7.6 7.6 0 01-1.7 1l-.3 2h-4l-.3-2a7.6 7.6 0 01-1.7-1l-1.9.7-2-3.5 1.6-1.3a7.7 7.7 0 010-2l-1.6-1.3 2-3.5 1.9.7a7.6 7.6 0 011.7-1l.3-2h4l.3 2a7.6 7.6 0 011.7 1l1.9-.7 2 3.5-1.6 1.3a7.7 7.7 0 010 2z" transform="translate(-0.3 -0.7) scale(.98)"/><circle cx="12" cy="12" r="2.2" fill="#000" opacity=".35"/>');
  };
})();
