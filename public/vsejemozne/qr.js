/* Malý generátor QR kódů pro QR platbu (bajtový režim, úroveň M, verze 1–10). */
(function () {
  'use strict';
  // [opravných kódů na blok, bloků, dat v bloku, bloků navíc (o 1 delších)]
  var T = [0, [10, 1, 16, 0], [16, 1, 28, 0], [26, 1, 44, 0], [18, 2, 32, 0], [24, 2, 43, 0], [16, 4, 27, 0], [18, 4, 31, 0], [22, 2, 38, 2], [22, 3, 36, 2], [26, 4, 43, 1]];
  var AL = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  var EXP = [], LOG = [], x = 1, i;
  for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; }
  var mul = function (a, b) { return a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0; };
  var ecc = function (data, n) {
    var g = [1], i, j;
    for (i = 0; i < n; i++) { g.push(0); for (j = g.length - 1; j > 0; j--) g[j] ^= mul(g[j - 1], EXP[i]); }
    var r = data.concat(new Array(n).fill(0));
    for (i = 0; i < data.length; i++) { var c = r[i]; if (c) for (j = 1; j <= n; j++) r[i + j] ^= mul(g[j], c); }
    return r.slice(data.length);
  };
  var bch = function (v, bits, poly, len) { var d = v << bits; for (var i = len - 1; i >= bits; i--) if (d >> i & 1) d ^= poly << (i - bits); return v << bits | d; };
  function matrix(text) {
    var by = Array.from(new TextEncoder().encode(text)), v = 1, t, cap;
    for (; v <= 10; v++) { t = T[v]; cap = t[1] * t[2] + t[3] * (t[2] + 1); if (by.length <= cap - (v > 9 ? 3 : 2)) break; }
    if (v > 10) throw new Error('QR: text je moc dlouhý');
    var bits = [], put = function (n, l) { for (var k = l - 1; k >= 0; k--) bits.push(n >> k & 1); };
    put(4, 4); put(by.length, v > 9 ? 16 : 8); by.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    var cw = []; for (var i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (var p = 0; cw.length < cap; p++) cw.push(p % 2 ? 17 : 236);
    var bl = [], pos = 0, k, j;
    for (k = 0; k < t[1] + t[3]; k++) { var l = t[2] + (k >= t[1] ? 1 : 0); bl.push(cw.slice(pos, pos + l)); pos += l; }
    var ec = bl.map(function (b) { return ecc(b, t[0]); }), out = [];
    for (j = 0; j <= t[2]; j++) bl.forEach(function (b) { if (j < b.length) out.push(b[j]); });
    for (j = 0; j < t[0]; j++) ec.forEach(function (b) { out.push(b[j]); });
    var n = 17 + 4 * v, m = [], fix = [], r, c;
    for (r = 0; r < n; r++) { m.push(new Array(n).fill(0)); fix.push(new Array(n).fill(false)); }
    var set = function (r, c, d) { if (r >= 0 && c >= 0 && r < n && c < n) { m[r][c] = d ? 1 : 0; fix[r][c] = true; } };
    [[0, 0], [0, n - 7], [n - 7, 0]].forEach(function (q) {
      for (var a = -1; a < 8; a++) for (var b = -1; b < 8; b++) { var e = Math.max(Math.abs(a - 3), Math.abs(b - 3)); set(q[0] + a, q[1] + b, e !== 2 && e !== 4); }
    });
    AL[v].forEach(function (a) { AL[v].forEach(function (b) {
      if (fix[a][b]) return;
      for (var y = -2; y < 3; y++) for (var z = -2; z < 3; z++) set(a + y, b + z, Math.max(Math.abs(y), Math.abs(z)) !== 1);
    }); });
    for (k = 8; k < n - 8; k++) { set(6, k, k % 2 === 0); set(k, 6, k % 2 === 0); }
    var f = bch(0, 10, 0x537, 15) ^ 0x5412; // úroveň M, maska 0
    for (k = 0; k < 15; k++) {
      var d = f >> k & 1;
      if (k < 6) set(k, 8, d); else if (k < 8) set(k + 1, 8, d); else set(n - 15 + k, 8, d);
      if (k < 8) set(8, n - 1 - k, d); else if (k < 9) set(8, 7, d); else set(8, 14 - k, d);
    }
    set(n - 8, 8, 1);
    if (v > 6) { var vi = bch(v, 12, 0x1f25, 18); for (k = 0; k < 18; k++) { set(Math.floor(k / 3), n - 11 + k % 3, vi >> k & 1); set(n - 11 + k % 3, Math.floor(k / 3), vi >> k & 1); } }
    var bi = 0, up = true;
    for (c = n - 1; c > 0; c -= 2) {
      if (c === 6) c--;
      for (k = 0; k < n; k++) { r = up ? n - 1 - k : k; for (j = 0; j < 2; j++) if (!fix[r][c - j]) {
        var q = bi >> 3 < out.length ? out[bi >> 3] >> (7 - bi % 8) & 1 : 0; bi++;
        m[r][c - j] = q ^ ((r + c - j) % 2 === 0 ? 1 : 0);
      } }
      up = !up;
    }
    return m;
  }
  window.qrSvg = function (text) {
    var m = matrix(text), n = m.length + 8, d = '';
    m.forEach(function (row, r) { row.forEach(function (v, c) { if (v) d += 'M' + (c + 4) + ' ' + (r + 4) + 'h1v1h-1z'; }); });
    return '<svg viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="M0 0h' + n + 'v' + n + 'H0z"/><path d="' + d + '"/></svg>';
  };
})();
