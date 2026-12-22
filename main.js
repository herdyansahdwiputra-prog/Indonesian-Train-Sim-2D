/* KRL TM 7117 Simulator — Tahap 3: lingkungan, parallax, gerak uji sementara. */
(() => {
  'use strict';
  const C = window.KRL_CONFIG, T = C.train;
  const $ = id => document.getElementById(id);
  const cv = $('scene'), ctx = cv.getContext('2d');
  const sprites = {};              // cache gambar: dimuat sekali, tidak pernah per frame
  let W = 0, H = 0, dpr = 1, L = null, drawn = null;
  let D = 0, speed = 0, target = 0;   // jarak (unit sprite), km/j aktual, km/j target (gerak uji; fisika penuh di Tahap 4)

  /* ---------- Pantograf: down -> raising -> up -> lowering -> down ---------- */
  const P = { state: 'down', t: 0 };
  const tractionAvailable = () => P.state === 'up';        // traksi hanya saat pantograf NAIK penuh
  const spriteKey = () => (P.state === 'up' || P.state === 'lowering') ? 'up' : 'down'; // satu gambar saja, tidak pernah dua
  function raise() { if (P.state === 'down') { P.state = 'raising'; P.t = 0; toast('Pantograf naik…', ''); render(); } }
  function lower() {
    if (P.state === 'up') { P.state = 'lowering'; P.t = 0; toast('Traksi diputus. Pantograf turun…', ''); render(); }
  }
  function updatePanto(dt) {
    if (P.state !== 'raising' && P.state !== 'lowering') return;
    P.t += dt * 1000;
    $('pantoBar').style.transform = 'scaleX(' + Math.min(P.t / T.pantographMs, 1) + ')';
    if (P.t >= T.pantographMs) {
      const up = P.state === 'raising';
      P.state = up ? 'up' : 'down'; P.t = 0;
      toast(up ? 'Pantograf terpasang. Kelistrikan aktif, traksi siap.' : 'Pantograf turun. Traksi tidak tersedia.', up ? 'ok' : '');
      render();
    }
  }

  /* ---------- HUD ---------- */
  const LABEL = { down: 'PANTOGRAPH DOWN', raising: 'RAISING…', up: 'PANTOGRAPH UP', lowering: 'LOWERING…' };
  function render() {
    const busy = P.state === 'raising' || P.state === 'lowering';
    $('pantoText').textContent = LABEL[P.state];
    $('chipPanto').className = 'chip' + (busy ? ' busy' : P.state === 'up' ? ' on' : '');
    const on = tractionAvailable();
    $('powerText').textContent = on ? 'KELISTRIKAN AKTIF' : 'KELISTRIKAN MATI';
    $('chipPower').className = 'chip' + (on ? ' on' : '');
    $('btnRaise').disabled = P.state !== 'down';
    $('btnLower').disabled = P.state !== 'up';
  }
  let toastTimer = 0;
  function toast(msg, kind) {
    const el = $('toast'); el.textContent = msg; el.className = 'show ' + (kind || '');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ---------- Layout & adegan (adegan statis di-cache; lingkungan lengkap di Tahap 3) ---------- */
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, C.graphics.maxDpr);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const scale = Math.min(W * C.view.trainWidthRatio / T.spriteW, H * C.view.trainHeightRatio / T.spriteH);
    const w = Math.round(T.spriteW * scale), h = Math.round(T.spriteH * scale), railY = Math.round(H * C.view.railYRatio);
    L = { scale, w, h, x: Math.round((W - w) / 2), y: railY - Math.round(T.wheelBottomY * scale), railY };
    KRL_ENV.resize(W, H, dpr, L);
  }
  function draw(t) {
    KRL_ENV.drawBack(ctx, D, t);                       // seluruh lingkungan di belakang kereta
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const key = spriteKey();
    ctx.drawImage(sprites[key], L.x, L.y, L.w, L.h);   // posisi & ukuran SAMA untuk kedua sprite
    drawn = { key, x: L.x, y: L.y, w: L.w, h: L.h };
    if (location.search.includes('debug')) {
      ctx.strokeStyle = '#f0f'; ctx.strokeRect(L.x + .5, L.y + .5, L.w, L.h);
      ctx.beginPath(); ctx.moveTo(0, L.railY + .5); ctx.lineTo(W, L.railY + .5); ctx.stroke();
    }
  }

  /* ---------- Gerak uji sementara (diganti throttle/brake/fisika di Tahap 4) ---------- */
  const WD = C.world;
  let shown = -1;
  function updateMotion(dt) {
    if (!tractionAvailable() && target > 0) target = 0;             // pantograf turun -> traksi hilang
    const d = target - speed, r = d > 0 ? WD.testAccel : (tractionAvailable() ? WD.testBrake : WD.testCoast);
    speed += Math.sign(d) * Math.min(Math.abs(d), r * dt);
    D += speed / 3.6 * WD.pxPerMeter * dt;                         // lingkungan bergerak berlawanan arah dengan perjalanan
    const k = Math.round(speed); if (k !== shown) { shown = k; $('speedText').textContent = k + ' KM/J'; }
  }

  /* ---------- Loop ---------- */
  let last = 0, raf = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;   // delta time
    updatePanto(dt); updateMotion(dt); draw(now / 1000); raf = requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });

  $('btnGas').addEventListener('click', () => tractionAvailable()
    ? (target = Math.min(WD.testMax, target + WD.testStep))
    : toast('Traksi tidak tersedia. Naikkan pantograf dulu.', 'err'));
  $('btnBrake').addEventListener('click', () => { target = Math.max(0, target - WD.testStep); });
  $('btnRaise').addEventListener('click', raise);
  $('btnLower').addEventListener('click', lower);
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 150));

  /* ---------- Mulai ---------- */
  Promise.all(Object.entries(T.sprites).map(([k, src]) => new Promise((ok, no) => {
    const im = new Image(); im.onload = () => { sprites[k] = im; ok(); }; im.onerror = () => no(new Error(src)); im.src = src;
  }))).then(() => {
    resize(); render(); $('loading').classList.add('hide'); last = performance.now(); raf = requestAnimationFrame(frame);
  }).catch(e => { $('loading').textContent = 'Gagal memuat ' + e.message + '. Jalankan lewat server web (lihat README).'; });

  window.KRL_DEBUG = { raise, lower, setD: v => { D = v; }, setSpeed: v => { speed = target = v; }, get D() { return D; }, get speed() { return speed; }, tractionAvailable, get state() { return P.state; }, get drawn() { return drawn; }, get layout() { return L; } };
})();
