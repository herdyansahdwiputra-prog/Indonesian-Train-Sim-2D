/* KRL TM 7117 — Tahap 3: lingkungan prosedural. Semua gambar dibuat dengan kode (original, tanpa aset luar). */
(() => {
  'use strict';
  const C = window.KRL_CONFIG, T = C.train, ZONES = C.env.zones, POLE = C.env.poleSpacing;
  const TOTAL = ZONES.reduce((a, z) => a + z.len, 0);
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rect = (g, f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  const circ = (g, f, x, y, r) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const poly = (g, f, ...p) => { g.fillStyle = f; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  const win = (g, x, y, w, h, f) => { rect(g, f || '#5d7f93', x, y, w, h); rect(g, 'rgba(255,255,255,.3)', x, y, w, h * .35); };

  function zoneAt(u) { const c = Math.floor(u / TOTAL); let m = u - c * TOTAL, st = c * TOTAL; for (const z of ZONES) { if (m < z.len) return { k: z.k, s: st, e: st + z.len }; m -= z.len; st += z.len; } }
  function* zonesIn(a, b) { for (let c = Math.floor(a / TOTAL); c <= Math.floor(b / TOTAL); c++) { let st = c * TOTAL; for (const z of ZONES) { if (st + z.len >= a && st <= b) yield { k: z.k, s: st, e: st + z.len }; st += z.len; } } }

  /* ---------- Sprite objek (dibuat sekali per resize, lalu di-cache) ---------- */
  let W, H, dpr, L, s, ry, TW, ps, SP, tiles, skyC;
  function mk(w, h, fn) { const c = document.createElement('canvas'); c.width = Math.ceil(w * ps); c.height = Math.ceil(h * ps); const g = c.getContext('2d'); g.scale(ps, ps); fn(g); return { c, w, h }; }
  function buildSprites() {
    SP = {
      T1: mk(150, 230, g => { rect(g, '#6b4a2f', 68, 150, 14, 80); [[75, 95, 62, '#3f8a3c'], [45, 122, 42, '#4a9a45'], [105, 122, 44, '#357a35'], [70, 68, 34, '#5cae52']].forEach(a => circ(g, a[3], a[0], a[1], a[2])); circ(g, 'rgba(200,235,130,.35)', 56, 78, 20); }),
      T2: mk(130, 260, g => { rect(g, '#5e422b', 60, 175, 10, 85); [[65, 62, 40, '#2f7a3a'], [65, 108, 48, '#2a6e35'], [65, 152, 52, '#26642f']].forEach(a => circ(g, a[3], a[0], a[1], a[2])); circ(g, 'rgba(170,220,120,.28)', 52, 100, 22); }),
      PALM: mk(200, 340, g => { g.lineCap = 'round'; g.strokeStyle = '#8a6a45'; g.lineWidth = 13; g.beginPath(); g.moveTo(92, 340); g.quadraticCurveTo(70, 210, 112, 84); g.stroke(); g.strokeStyle = 'rgba(60,40,20,.35)'; g.lineWidth = 2; for (let y = 120; y < 335; y += 18) { g.beginPath(); g.moveTo(88, y); g.lineTo(106, y + 3); g.stroke(); }
        for (let i = 0; i < 8; i++) { const a = -Math.PI + i * Math.PI / 7, dx = Math.cos(a) * 88, dy = Math.sin(a) * 28 + 40; g.strokeStyle = i % 2 ? '#3d8c3a' : '#4aa044'; g.lineWidth = 9; g.beginPath(); g.moveTo(112, 84); g.quadraticCurveTo(112 + dx * .5, 84 - 34 + dy * .1, 112 + dx, 84 + dy); g.stroke(); }
        circ(g, '#6a8a2a', 106, 94, 7); circ(g, '#6a8a2a', 118, 96, 7); }),
      BUSH: mk(130, 70, g => { [[30, 48, 26, '#4b8f3a'], [66, 38, 34, '#3d7c33'], [100, 48, 26, '#4b8f3a']].forEach(a => circ(g, a[3], a[0], a[1], a[2])); circ(g, 'rgba(210,240,140,.3)', 58, 28, 14); }),
      HOUSE1: mk(260, 170, g => { rect(g, '#f1e4c8', 20, 80, 220, 90); poly(g, '#b5502f', 0, 86, 44, 28, 216, 28, 260, 86); for (let x = 30; x < 230; x += 14) rect(g, 'rgba(0,0,0,.12)', x, 34, 2, 50); rect(g, '#6a4630', 115, 115, 30, 55); win(g, 45, 102, 36, 36, '#7aa7b8'); win(g, 180, 102, 36, 36, '#7aa7b8'); rect(g, '#c9b98f', 20, 160, 220, 10); }),
      HOUSE2: mk(300, 190, g => { rect(g, '#86b8cb', 20, 96, 260, 94); poly(g, '#5b6b78', 0, 100, 56, 36, 244, 36, 300, 100); rect(g, '#4a5865', 0, 98, 300, 6); rect(g, '#9a6b45', 130, 130, 36, 60); win(g, 44, 120, 44, 40, '#e1f1f6'); win(g, 212, 120, 44, 40, '#e1f1f6'); rect(g, '#e9ecef', 20, 182, 260, 8); rect(g, '#6e7f8d', 26, 100, 8, 82); rect(g, '#6e7f8d', 266, 100, 8, 82); }),
      RUKO: mk(220, 270, g => { rect(g, '#e8d6b0', 10, 40, 200, 230); rect(g, '#cdb88c', 10, 40, 200, 12); win(g, 28, 70, 40, 44); win(g, 90, 70, 40, 44); win(g, 152, 70, 40, 44); rect(g, '#c93a2e', 24, 130, 172, 30); g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('TOKO', 110, 152);
        for (let i = 0; i < 8; i++) rect(g, i % 2 ? '#fff' : '#d9442f', 14 + i * 24.5, 166, 24.5, 18); rect(g, '#5b6f7c', 28, 192, 164, 78); rect(g, 'rgba(255,255,255,.3)', 28, 192, 164, 24); }),
      BLD1: mk(200, 430, g => { rect(g, '#8e9fae', 20, 50, 160, 380); rect(g, '#6f808f', 60, 14, 80, 36); rect(g, '#6f808f', 98, 0, 4, 14); const R = rng(5); for (let y = 66; y < 410; y += 26) for (let x = 34; x < 170; x += 24) rect(g, R() < .3 ? '#ffe9a8' : '#4d6779', x, y, 14, 16); }),
      TOWER: mk(240, 580, g => { const gr = g.createLinearGradient(0, 0, 240, 0); gr.addColorStop(0, '#3f6f93'); gr.addColorStop(1, '#a9d2e6'); rect(g, gr, 30, 40, 180, 540); rect(g, '#5d7f93', 60, 12, 120, 28); rect(g, '#3d5668', 116, 0, 8, 12); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 2; for (let y = 56; y < 580; y += 22) { g.beginPath(); g.moveTo(30, y); g.lineTo(210, y); g.stroke(); } for (let x = 30; x < 211; x += 30) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 580); g.stroke(); } }),
      WARE: mk(440, 200, g => { rect(g, '#bdb6a4', 10, 84, 420, 116); poly(g, '#7d8791', 0, 90, 40, 36, 400, 36, 440, 90); for (let x = 30; x < 420; x += 20) rect(g, 'rgba(0,0,0,.1)', x, 40, 3, 48); rect(g, '#5c6670', 150, 120, 140, 80); for (let y = 128; y < 200; y += 12) rect(g, 'rgba(255,255,255,.12)', 150, y, 140, 2); }),
      HUT: mk(150, 120, g => { rect(g, '#7a5a38', 28, 66, 6, 54); rect(g, '#7a5a38', 116, 66, 6, 54); rect(g, '#9a7648', 24, 62, 102, 8); poly(g, '#b8914c', 6, 64, 46, 12, 104, 12, 144, 64); for (let x = 20; x < 132; x += 8) rect(g, 'rgba(70,45,10,.25)', x, 20, 2, 40); })
    };
  }
  /* Tile periodik (lebar TW px) */
  function tile(hUnits, drawFn) { const h = Math.max(1, Math.round(hUnits * s)); const c = document.createElement('canvas'); c.width = TW * dpr; c.height = h * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr); drawFn(g, TW, h); return { c, h }; }
  function ridge(hUnits, c1, c2, seed, amp, vol) {
    return tile(hUnits, (g, w, h) => { const R = rng(seed), ph = [0, 1, 2, 3, 4].map(() => R() * 6.28), k = [1, 2, 3, 5, 9], am = [1, .6, .38, .22, .1], vc = R();
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 4) { let v = 0; for (let i = 0; i < 5; i++) v += am[i] * Math.sin(6.2832 * k[i] * x / w + ph[i]); v = h * (.34 + amp * v / 2.3) + vol * h * Math.pow(Math.max(0, Math.cos(6.2832 * (x / w - vc))), 7); g.lineTo(x, h - Math.min(v, h - 2)); }
      g.lineTo(w, h); g.closePath(); g.fill(); });
  }
  function band(hUnits, c1, c2, seed, water) {
    return tile(hUnits, (g, w, h) => { const R = rng(seed), gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); rect(g, gr, 0, 0, w, h);
      for (let y = 0; y < h; y += Math.max(3, 7 * s)) rect(g, 'rgba(255,255,255,.07)', 0, y, w, Math.max(1, 2 * s));
      for (let i = 0; i < w / 40; i++) { const x = R() * w, bw = (40 + R() * 120) * s * 1.5; rect(g, R() < .5 ? 'rgba(0,60,0,.10)' : (water ? 'rgba(210,235,240,.22)' : 'rgba(230,240,120,.14)'), x, 0, bw, h); rect(g, 'rgba(0,50,0,.18)', x, 0, Math.max(1, s), h); } });
  }
  function buildTiles() {
    const fg = tile(Math.max(60, (H - ry) / s), (g, w, h) => { const R = rng(99), gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8f897d'); gr.addColorStop(.14, '#807a6f'); gr.addColorStop(.15, '#557f31'); gr.addColorStop(1, '#3a5d24'); rect(g, gr, 0, 0, w, h);
      for (let i = 0; i < w / 3; i++) rect(g, R() < .5 ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.22)', R() * w, R() * 14 * s, Math.max(1, 2.2 * s), Math.max(1, 1.8 * s));
      for (let i = 0; i < w / 5; i++) { const x = R() * w, y = (16 + R() * 80) * s; rect(g, R() < .5 ? '#6d9a3c' : '#2f4f1d', x, y, Math.max(1, 1.5 * s), Math.max(2, (4 + R() * 8) * s)); } });
    tiles = { mount: ridge(520, '#7ea2bf', '#c3d6df', 3, .14, .5), hill: ridge(150, '#87b293', '#b4d1ae', 8, .3, 0),
      b0: band(26, '#b9cf84', '#a8c46c', 21, true), b1: band(24, '#8fc04b', '#7aae3b', 22, true), b2: band(24, '#6c9f38', '#4f8b2d', 23, false), fg };
  }
  function buildSky() {
    skyC = document.createElement('canvas'); skyC.width = W * dpr; skyC.height = H * dpr; const g = skyC.getContext('2d'); g.scale(dpr, dpr);
    const gr = g.createLinearGradient(0, 0, 0, ry - 70 * s); gr.addColorStop(0, '#5f9fd2'); gr.addColorStop(.6, '#a9d3ea'); gr.addColorStop(1, '#ffe9c4'); rect(g, gr, 0, 0, W, H);
    const sx = W * .8, sy = H * .2, rg = g.createRadialGradient(sx, sy, 4, sx, sy, 120 * s * 2); rg.addColorStop(0, 'rgba(255,248,210,.95)'); rg.addColorStop(.25, 'rgba(255,236,170,.45)'); rg.addColorStop(1, 'rgba(255,236,170,0)'); rect(g, rg, sx - 260, sy - 260, 520, 520); circ(g, '#fffbe6', sx, sy, 18 * Math.max(s, .5) * 1.3);
  }
  const ZT = {
    sawah: [['HUT', 'PALM', 'T1', 'BUSH'], ['PALM', 'T1', 'HUT', 'BUSH', 'PALM'], ['BUSH', 'T1', 'T2']],
    kampung: [['HOUSE1', 'HOUSE2', 'T1', 'PALM'], ['HOUSE1', 'HOUSE2', 'PALM', 'T2', 'HOUSE1'], ['HOUSE2', 'HOUSE1', 'BUSH', 'T1']],
    stasiun: [['RUKO', 'HOUSE1', 'T1'], ['RUKO', 'HOUSE2', 'WARE', 'T1'], ['T2', 'BUSH']],
    kota: [['TOWER', 'BLD1', 'BLD1', 'TOWER'], ['BLD1', 'RUKO', 'TOWER', 'WARE'], ['RUKO', 'WARE', 'BUSH', 'BLD1']],
    sungai: [['T1', 'PALM', 'BUSH'], ['PALM', 'T2', 'T1'], ['BUSH', 'PALM']] };
  const LAY = [{ i: 0, f: .2, k: .34, base: 70, cell: 150, seed: 11, tile: 'b0', next: 44, haze: .34 }, { i: 1, f: .42, k: .55, base: 44, cell: 210, seed: 23, tile: 'b1', next: 20, haze: .18 }, { i: 2, f: .72, k: .8, base: 20, cell: 340, seed: 37, tile: 'b2', next: -4, haze: .06 }];

  function resize(w, h, d, layout) {
    W = w; H = h; dpr = d; L = layout; s = L.scale; ry = L.railY; TW = Math.max(1400, Math.round(W * 1.7));
    ps = s * dpr * (C.graphics.quality === 'low' ? .6 : 1); buildSprites(); buildTiles(); buildSky();
  }
  const Y = u => ry - u * s;
  function drawTile(g, tl, f, yTop, cam) { const off = cam * f, k0 = Math.floor((off - W / 2) / TW); for (let k = k0; k <= k0 + 1; k++) g.drawImage(tl.c, Math.round(W / 2 + k * TW - off), Math.round(yTop), TW, tl.h); }
  function haze(g, bottom, a) { const y0 = Y(560), y1 = Y(bottom), gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(255,233,196,0)'); gr.addColorStop(1, 'rgba(255,233,196,' + a + ')'); g.fillStyle = gr; g.fillRect(0, y0, W, y1 - y0); }
  function drawItems(g, lay, cam) {
    const f = lay.f, off = cam * f, cell = lay.cell, a = off - W / 2 - 260, b = off + W / 2 + 260;
    for (let c = Math.floor(a / cell); c <= Math.floor(b / cell); c++) {
      const R = rng(c * 7919 + lay.seed), z = zoneAt((c + .5) * cell / (f * s)), ids = ZT[z.k][lay.i], n = (R() < .85) + (R() < .3);
      for (let j = 0; j < n; j++) { const sp = SP[ids[(R() * ids.length) | 0]], x = c * cell + R() * cell, sc = .85 + R() * .3, dw = sp.w * s * lay.k * sc, dh = sp.h * s * lay.k * sc;
        g.drawImage(sp.c, Math.round(W / 2 + x - off - dw / 2), Math.round(Y(lay.base) - dh), Math.round(dw), Math.round(dh)); }
    }
  }
  const out = { crossingActive: false };
  function drawBack(g, D, t) {
    const cam = D * s, X = u => W / 2 + (u - D) * s, low = C.graphics.quality === 'low';
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(skyC, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!low) { g.fillStyle = 'rgba(255,255,255,.82)'; for (let i = 0; i < 6; i++) { const wr = W + 500, x = ((i * wr / 6 + t * (5 + i * 1.6) - cam * .03) % wr + wr) % wr - 250, y = H * (.08 + (i * 37 % 5) * .05), r = (22 + (i * 13 % 4) * 7) * Math.max(s, .5) * 1.4; circ(g, g.fillStyle, x, y, r); circ(g, g.fillStyle, x + r * 1.1, y + r * .15, r * .8); circ(g, g.fillStyle, x - r * 1.0, y + r * .25, r * .7); g.beginPath(); g.ellipse(x, y + r * .35, r * 1.5, r * .42, 0, 0, 7); g.fill(); } }
    drawTile(g, tiles.mount, .04, Y(70) - tiles.mount.h, cam); haze(g, 70, .38);
    drawTile(g, tiles.hill, .1, Y(70) - tiles.hill.h, cam); haze(g, 70, .3);
    for (const lay of LAY) { if (low && lay.i === 0) continue; const tl = tiles[lay.tile]; drawTile(g, tl, lay.f, Y(lay.base), cam); drawItems(g, lay, cam); haze(g, lay.next, lay.haze); }
    drawTile(g, tiles.fg, 1, ry + 3 * s, cam);
    /* fitur foreground (bidang yang sama dengan kereta, digambar DI BELAKANG kereta) */
    const vis = (W / 2 + 400) / s; out.crossingActive = false;
    for (const z of zonesIn(D - vis, D + vis)) {
      if (z.k === 'sungai') bridge(g, X, z.s + 500, z.e - 500, t);
      if (z.k === 'stasiun') station(g, X, z.s + 900, z.e - 900);
      if (z.k === 'kampung') crossing(g, X, z.s + (z.e - z.s) * .55, D, t);
    }
    track(g, X, D, vis, t);
  }
  function bridge(g, X, b0, b1, t) {
    const x0 = X(b0), x1 = X(b1), wt = ry + 58 * s, w = x1 - x0;
    let gr = g.createLinearGradient(0, ry, 0, wt); gr.addColorStop(0, '#6f9a45'); gr.addColorStop(1, '#4f8aa0'); rect(g, gr, x0, ry + 3 * s, w, wt - ry - 3 * s);
    gr = g.createLinearGradient(0, wt, 0, H); gr.addColorStop(0, '#5ea3b9'); gr.addColorStop(1, '#2e6c86'); rect(g, gr, x0, wt, w, H - wt);
    for (let i = 0; i < w / (40 * s); i++) { const x = x0 + ((i * 41 * s + t * 14 * s) % w), y = wt + ((i * 53) % Math.max(10, H - wt)); rect(g, 'rgba(255,255,255,.28)', x, y, 26 * s, Math.max(1, 1.5 * s)); }
    for (let u = b0 + 520; u < b1 - 200; u += 1250) { rect(g, '#8d9094', X(u) - 36 * s, ry + 10 * s, 72 * s, H); rect(g, '#a3a6aa', X(u) - 44 * s, ry + 8 * s, 88 * s, 8 * s); }
    rect(g, '#8d9094', x0 - 46 * s, ry + 3 * s, 46 * s, H); rect(g, '#8d9094', x1, ry + 3 * s, 46 * s, H);
    rect(g, '#4b5058', x0, ry + 5 * s, w, 30 * s); rect(g, '#5d646c', x0, ry + 5 * s, w, 5 * s); for (let u = b0; u < b1; u += 120) rect(g, 'rgba(0,0,0,.3)', X(u), ry + 10 * s, Math.max(1, 2 * s), 25 * s);
    for (let u = b0; u <= b1; u += 160) rect(g, '#9aa1a8', X(u) - 2 * s, ry - 40 * s, 4 * s, 46 * s); rect(g, '#9aa1a8', x0, ry - 40 * s, w, 4 * s); rect(g, '#9aa1a8', x0, ry - 20 * s, w, 3 * s);
  }
  function station(g, X, p0, p1) {
    const x0 = X(p0), len = (p1 - p0) * s, top = ry - 57 * s, bw = 1500 * s, bx = x0 + len * .6, bh = 170 * s, R = rng(p0);
    rect(g, '#e6d9bd', bx, top - bh, bw, bh); poly(g, '#a8452b', bx - 14 * s, top - bh, bx + bw + 14 * s, top - bh, bx + bw * .9, top - bh - 52 * s, bx + bw * .1, top - bh - 52 * s);
    for (let i = 0; i < 6; i++) win(g, bx + bw * (.06 + i * .155), top - bh * .42, bw * .09, bh * .3, '#6f93a6');
    rect(g, '#1c5aa0', bx + bw * .25, top - bh + 16 * s, bw * .5, 38 * s); g.fillStyle = '#fff'; g.font = 'bold ' + Math.max(9, 20 * s) + 'px sans-serif'; g.textAlign = 'center'; g.fillText('STASIUN SUKAMAJU', bx + bw / 2, top - bh + 16 * s + 26 * s);
    rect(g, '#b8bcc0', x0, top, len, 57 * s); rect(g, '#d7d9db', x0, top, len, 5 * s); rect(g, '#f2c230', x0, top + 5 * s, len, 3 * s);
    for (let i = 0; i < 7; i++) { const px = x0 + len * (.07 + i * .135 + R() * .03), cl = ['#d44', '#48a', '#e8b030', '#3a8', '#a5a', '#555', '#c73'][i]; circ(g, '#e9c3a0', px, top - 100 * s, 10 * s); rect(g, cl, px - 11 * s, top - 90 * s, 22 * s, 48 * s); rect(g, '#2f3a4a', px - 9 * s, top - 42 * s, 18 * s, 42 * s); }
    const rf = ry - 300 * s; for (let u = p0 + 300; u < p1 - 200; u += 420) rect(g, '#6e7a85', X(u) - 4 * s, rf, 8 * s, top - rf);
    rect(g, '#4f6f8f', x0 + 80 * s, rf - 6 * s, len - 160 * s, 12 * s, '#4f6f8f'); rect(g, '#7f9ab5', x0 + 80 * s, rf - 6 * s, len - 160 * s, 4 * s);
  }
  function crossing(g, X, d0, D, t) {
    const x0 = X(d0 - 140), w = 280 * s, act = Math.abs(d0 - D) < 2200; if (act) out.crossingActive = true;
    rect(g, '#43464b', x0, ry + 3 * s, w, H); for (let y = ry + 20 * s; y < H; y += 24 * s) rect(g, 'rgba(255,255,255,.55)', x0 + w / 2 - 2 * s, y, 4 * s, 12 * s);
    rect(g, '#3a3d42', x0, ry - 1, w, 4 * s);
    [-1, 1].forEach(sd => { const px = X(d0) + sd * 180 * s; rect(g, '#eee', px - 3 * s, ry - 120 * s, 6 * s, 120 * s); for (let y = 0; y < 120; y += 30) rect(g, '#d33', px - 3 * s, ry - (y + 15) * s, 6 * s, 15 * s);
      rect(g, '#f5f5f5', px - 24 * s, ry - 150 * s, 48 * s, 34 * s); g.fillStyle = '#d33'; const bl = act && Math.floor(t * 2.4) % 2 === (sd > 0 ? 0 : 1); circ(g, bl ? '#ff3b30' : '#6a2a2a', px - 11 * s, ry - 133 * s, 7 * s); circ(g, !bl && act ? '#ff3b30' : '#6a2a2a', px + 11 * s, ry - 133 * s, 7 * s);
      if (act) { rect(g, '#d33', px - (sd > 0 ? 0 : 110 * s), ry - 100 * s, 110 * s, 8 * s); for (let i = 0; i < 5; i++) rect(g, '#fff', px - (sd > 0 ? 0 : 110 * s) + i * 22 * s + 8 * s, ry - 100 * s, 10 * s, 8 * s); } });
  }
  function track(g, X, D, vis, t) {
    const sp = 26, u0 = Math.floor((D - vis) / sp) * sp, wy = L.y + T.contactY * s;
    for (let u = u0; u < D + vis; u += sp) rect(g, '#5a4a3b', X(u) - 7 * s, ry + 5 * s, 14 * s, Math.max(3, 7 * s));
    rect(g, '#cfd3d8', 0, ry, W, Math.max(2, 3.5 * s)); rect(g, '#6b7076', 0, ry + Math.max(2, 3.5 * s), W, Math.max(1, 2.5 * s)); rect(g, '#4e5359', 0, ry + Math.max(3, 6 * s), W, Math.max(1, 2 * s));
    const lw = Math.max(1, 1.6 * s); g.lineWidth = lw; g.strokeStyle = '#2a2d31';
    for (let u = Math.floor((D - vis) / POLE) * POLE; u < D + vis; u += POLE) {
      const x = X(u), x2 = X(u + POLE), my = Y(372);
      rect(g, '#7a8088', x - 5 * s, Y(385), 10 * s, ry - Y(385) + 6 * s); rect(g, '#5c6269', x - 5 * s, Y(385), 3 * s, ry - Y(385)); rect(g, '#9aa1a8', x - 22 * s, Y(372), 44 * s, 6 * s); rect(g, '#cfd8dc', x - 3 * s, Y(366), 6 * s, 16 * s);
      g.beginPath(); g.moveTo(x, my); g.quadraticCurveTo((x + x2) / 2, Y(332), x2, my); g.stroke();
      g.lineWidth = Math.max(1, .8 * s); for (let q = .12; q < .9; q += .1) { const yy = (1 - q) * (1 - q) * my + 2 * q * (1 - q) * Y(332) + q * q * my; g.beginPath(); g.moveTo(x + (x2 - x) * q, yy); g.lineTo(x + (x2 - x) * q, wy); g.stroke(); } g.lineWidth = lw;
    }
    g.lineWidth = Math.max(1.2, 1.8 * s); g.beginPath(); g.moveTo(0, wy); g.lineTo(W, wy); g.stroke();
  }
  window.KRL_ENV = { resize, drawBack, zoneAt, get crossingActive() { return out.crossingActive; }, zoneLen: TOTAL };
})();
