/* Lamplight: 3D study rooms and original gumdrop critters. Needs THREE (r160). */
(function () {
  'use strict';
  let T;
  /* day or night for the scene being built; set in build() from the night option */
  let NIGHT = true;
  const dn = (day, night) => (NIGHT ? night : day);
  const TAU = Math.PI * 2;
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const lerp = (a, b, k) => a + (b - a) * k;

  /* ---------- painted textures ---------- */
  const texCache = {};
  function paint(key, w, h, draw, o) {
    if (texCache[key]) return texCache[key];
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h, rng(key.length * 97 + w));
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    if (!o || !o.clamp) t.wrapS = t.wrapT = T.RepeatWrapping;
    return (texCache[key] = t);
  }
  const woodTex = () => paint('wood', 512, 512, (g, w, h, r) => {
    g.fillStyle = '#f1ebe4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const y = r() * h, a = 0.04 + r() * 0.12; g.strokeStyle = `rgba(96,52,24,${a})`; g.lineWidth = 0.8 + r() * 3.4;
      g.beginPath(); const p = r() * 6, amp = 2 + r() * 5;
      for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin((x / w) * TAU + p) * amp); g.stroke();
    }
  });
  const floorTex = (key, cols) => paint('floor' + key, 1024, 1024, (g, w, h, r) => {
    const rows = 8, ph = h / rows;
    for (let i = 0; i < rows; i++) {
      let x = -r() * 300;
      while (x < w) {
        const pw = 260 + r() * 260; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, i * ph, pw, ph);
        for (let k = 0; k < 9; k++) { g.fillStyle = `rgba(60,28,10,${0.03 + r() * 0.06})`; g.fillRect(x, i * ph + r() * ph, pw, 1 + r() * 3); }
        g.fillStyle = 'rgba(45,20,8,.5)'; g.fillRect(x, i * ph, 2.5, ph); x += pw;
      }
      g.fillStyle = 'rgba(45,20,8,.5)'; g.fillRect(0, i * ph, w, 2.5); g.fillStyle = 'rgba(255,230,190,.16)'; g.fillRect(0, i * ph + 3, w, 2);
    }
  });
  const brickTex = () => paint('brick', 1024, 1024, (g, w, h, r) => {
    g.fillStyle = '#b29c8a'; g.fillRect(0, 0, w, h);
    const rows = 16, bh = h / rows, bw = w / 6, cols = ['#97705f', '#a17a67', '#8a6457', '#aa846f', '#7f5c53', '#9c7567'];
    for (let y = 0; y < rows; y++) for (let x = -1; x < 7; x++) {
      const ox = x * bw + (y % 2 ? bw / 2 : 0);
      g.fillStyle = cols[Math.floor(rng(y * 31 + ((x + 6) % 6) * 7 + 5)() * cols.length)];
      g.beginPath(); g.roundRect(ox + 5, y * bh + 5, bw - 10, bh - 10, 7); g.fill();
      g.fillStyle = 'rgba(255,220,190,.13)'; g.fillRect(ox + 9, y * bh + 6, bw - 18, 4);
      g.fillStyle = 'rgba(30,10,8,.16)'; g.fillRect(ox + 9, y * bh + bh - 12, bw - 18, 5);
    }
    for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,230,210,.06)' : 'rgba(20,5,5,.08)'; g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); }
  });
  const knitTex = () => paint('knit', 128, 128, (g, w, h) => {
    g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const cx = x * 16 + 8, cy = y * 16 + 4; g.strokeStyle = '#fff'; g.lineWidth = 5.6;
      g.beginPath(); g.moveTo(cx - 6, cy - 4); g.lineTo(cx, cy + 5); g.lineTo(cx + 6, cy - 4); g.stroke();
      g.strokeStyle = 'rgba(90,90,90,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx, cy + 5); g.lineTo(cx, cy + 12); g.stroke();
    }
  });
  const spineTex = () => paint('spine', 64, 128, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,214,140,.95)'; g.fillStyle = 'rgba(60,40,20,.25)';
    g.fillRect(0, 14, w, 4); g.fillRect(0, 106, w, 4); g.fillStyle = 'rgba(60,40,20,.4)'; g.fillRect(14, 34, 36, 4); g.fillRect(20, 44, 24, 4);
  });
  const glowTex = () => paint('glow', 128, 128, (g) => {
    const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.25, 'rgba(255,255,255,.42)'); d.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = d; g.fillRect(0, 0, 128, 128);
  }, { clamp: 1 });
  const dotTex = () => paint('dot', 64, 64, (g) => {
    const d = g.createRadialGradient(32, 32, 0, 32, 32, 30); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.55, 'rgba(255,255,255,.9)'); d.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = d; g.fillRect(0, 0, 64, 64);
  }, { clamp: 1 });
  function pine(g, x, base, s, col, snow) {
    for (let i = 0; i < 4; i++) {
      const w = s * (0.22 + i * 0.13), y = base - s * (0.98 - i * 0.24), h = s * 0.36;
      g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * 0.4, y + h * 0.75, x + w, y + h); g.lineTo(x - w, y + h); g.quadraticCurveTo(x - w * 0.4, y + h * 0.75, x, y); g.fill();
      if (snow) { g.fillStyle = snow; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * 0.35, y + h * 0.6, x + w * 0.62, y + h * 0.72); g.quadraticCurveTo(x + w * 0.2, y + h * 0.52, x, y + h * 0.62); g.quadraticCurveTo(x - w * 0.25, y + h * 0.5, x - w * 0.6, y + h * 0.7); g.quadraticCurveTo(x - w * 0.35, y + h * 0.6, x, y); g.fill(); }
    }
  }
  function stars(g, w, h, r, n, maxY) { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(255,246,228,${0.3 + r() * 0.6})`; g.beginPath(); g.arc(r() * w, r() * maxY, 0.7 + r() * 1.5, 0, TAU); g.fill(); } }
  const outside = (kind) => paint('out' + kind + dn('d', 'n'), 2048, 768, (g, w, h, r) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    const c = dn({ forest: ['#7fa6d6', '#a9c4e4', '#d6e2ee', '#f1ece6'], town: ['#79acdc', '#a6c8e6', '#d6e4ee', '#f2e6d6'], garden: ['#9fc6d2', '#c4dcd8', '#e6ead2', '#f4e6bd'] }, { forest: ['#1b2244', '#2e3a66', '#56608e', '#8b88ad'], town: ['#262f55', '#4a4f7e', '#8d769c', '#e0a48f'], garden: ['#18223c', '#2a3a5a', '#4d6078', '#74838c'] })[kind];
    c.forEach((x, i) => sky.addColorStop([0, 0.35, 0.62, 0.8][i], x)); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    if (NIGHT) { stars(g, w, h, r, 220, h * 0.5); g.fillStyle = 'rgba(255,240,210,.22)'; g.beginPath(); g.arc(w * 0.42, h * 0.3, 46, 0, TAU); g.fill(); g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(w * 0.42, h * 0.3, 26, 0, TAU); g.fill(); }
    else { const s = g.createRadialGradient(w * 0.62, h * 0.28, 0, w * 0.62, h * 0.28, 160); s.addColorStop(0, 'rgba(255,250,225,.95)'); s.addColorStop(0.25, 'rgba(255,244,200,.55)'); s.addColorStop(1, 'rgba(255,244,200,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { const x = r() * w, y = 80 + r() * 200; g.fillStyle = 'rgba(255,255,255,.75)'; [0, 1, 2, 3].forEach((k) => { g.beginPath(); g.ellipse(x + k * 34 - 50, y + (k % 2) * 8, 46, 22, 0, 0, TAU); g.fill(); }); } }
    if (kind === 'town') {
      for (let layer = 0; layer < 2; layer++) {
        let x = -20; while (x < w) {
          const bw = 62 + r() * 46, bh = 150 + r() * 150 - layer * 60, y = h - 130 - bh; g.fillStyle = dn(layer ? '#9a8cb6' : '#b9acd0', layer ? '#3a3458' : '#57507c'); g.fillRect(x, y, bw, bh + 140);
          g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + bw / 2, y - 40); g.lineTo(x + bw + 6, y); g.fill(); g.fillRect(x + bw * 0.7, y - 44, 9, 34);
          g.strokeStyle = dn('#f4f2fa', layer ? '#cfcde6' : '#a9a5cc'); g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 5, y - 2); g.lineTo(x + bw / 2, y - 41); g.lineTo(x + bw + 5, y - 2); g.stroke();
          for (let wy = y + 24; wy < h - 170; wy += 34) for (let wx = x + 12; wx < x + bw - 16; wx += 24) if (r() > 0.45) { g.fillStyle = NIGHT ? (r() > 0.3 ? '#ffcf7d' : '#f2a765') : (r() > 0.85 ? '#f3d9a8' : '#dfe9f3'); g.fillRect(wx, wy, 10, 15); }
          x += bw + 12;
        }
      }
    } else if (kind === 'forest') {
      g.fillStyle = dn('#a7b5d2', '#4a5274'); g.beginPath(); g.moveTo(0, 430); [[200, 300], [430, 400], [700, 250], [980, 390], [1260, 280], [1560, 400], [1800, 300], [2048, 380]].forEach((p) => g.lineTo(p[0], p[1])); g.lineTo(w, h); g.lineTo(0, h); g.fill();
      for (let i = 0; i < 150; i++) pine(g, r() * w, 585 + r() * 20, 80 + r() * 60, dn('#7f97b4', '#39446a'));
      for (let i = 0; i < 110; i++) pine(g, r() * w, 620 + r() * 18, 110 + r() * 70, dn('#5f7c96', '#2c3658'));
      for (let i = 0; i < 64; i++) pine(g, (i / 64) * w + r() * 34, 660 + r() * 22, 130 + r() * 90, dn('#46657c', '#212a48'), i % 3 ? null : dn('rgba(245,248,255,.85)', 'rgba(150,162,200,.5)'));
    } else {
      for (let i = 0; i < 60; i++) { g.fillStyle = dn(['#8fb59a', '#7aa68b', '#a5c4a0'], ['#34504a', '#2b443f', '#3c5a50'])[i % 3]; g.beginPath(); g.arc(r() * w, 560 + r() * 90, 60 + r() * 90, 0, TAU); g.fill(); }
      for (let i = 0; i < 40; i++) pine(g, r() * w, 680, 110 + r() * 110, dn('#6f9c84', '#253c36'));
    }
    g.fillStyle = kind === 'garden' ? dn('#a9c795', '#33473a') : dn('#f1f4fb', '#8d96b8'); g.beginPath(); g.moveTo(0, 660); for (let x = 0; x <= w; x += 64) g.lineTo(x, 655 + Math.sin(x / 190) * 14); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  }, { clamp: 1 });
  const frost = () => paint('frost', 256, 256, (g, w, h) => {
    [[0, h, 150], [w, h, 130], [0, 0, 70], [w, 0, 80]].forEach(([x, y, s]) => { const d = g.createRadialGradient(x, y, 0, x, y, s); d.addColorStop(0, 'rgba(240,246,255,.85)'); d.addColorStop(1, 'rgba(240,246,255,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); });
  }, { clamp: 1 });
  const rugTex = (key, a, b, c) => paint('rug' + key, 512, 512, (g, w) => {
    g.fillStyle = a; g.fillRect(0, 0, 512, 512);
    [[232, b, 12], [206, c, 5], [120, b, 8]].forEach(([r0, col, lw]) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(256, 256, r0, 0, TAU); g.stroke(); });
    for (let i = 0; i < 16; i++) { g.save(); g.translate(256, 256); g.rotate((i / 16) * TAU); g.fillStyle = i % 2 ? b : c; g.beginPath(); g.ellipse(0, -164, 12, 30, 0, 0, TAU); g.fill(); g.restore(); }
    for (let i = 0; i < 8; i++) { g.save(); g.translate(256, 256); g.rotate((i / 8) * TAU); g.fillStyle = c; g.beginPath(); g.ellipse(0, -62, 14, 40, 0, 0, TAU); g.fill(); g.restore(); }
  }, { clamp: 1 });
  const screenTex = (n) => paint('screen' + n, 256, 160, (g, w, h, r0) => {
    const r = rng(n * 13 + 3); g.fillStyle = n % 2 ? '#f5f1e6' : '#223047'; g.fillRect(0, 0, w, h); g.fillStyle = n % 2 ? '#9db9c9' : '#3b4f6e'; g.fillRect(0, 0, w, 18);
    for (let i = 0; i < 9; i++) { g.fillStyle = n % 2 ? '#8a8577' : ['#f4c873', '#9fd0c0', '#e79a8c', '#b8c4dc'][Math.floor(r() * 4)]; g.fillRect(18 + (n % 2 ? 0 : r() * 30), 32 + i * 13, 60 + r() * 130, 5); }
  }, { clamp: 1 });
  const pageTex = () => paint('page', 128, 160, (g, w, h) => { g.fillStyle = '#f7efdd'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(90,75,60,.55)'; for (let i = 0; i < 11; i++) g.fillRect(14, 18 + i * 12, i % 5 === 4 ? 56 : 98, 3.5); }, { clamp: 1 });
  const boardTex = () => paint('menu', 512, 384, (g, w, h) => {
    g.fillStyle = '#2b3a38'; g.fillRect(0, 0, w, h); g.fillStyle = '#f5ead2'; g.textAlign = 'center'; g.font = '600 52px DynaPuff, Nunito, sans-serif'; g.fillText('warm things', w / 2, 70);
    g.textAlign = 'left'; g.font = '600 31px Nunito, sans-serif'; ['cocoa', 'oat latte', 'chai', 'cinnamon bun', 'quiet'].forEach((s, i) => { g.fillStyle = i === 4 ? '#ffd27a' : '#f5ead2'; g.fillText(s, 70, 140 + i * 50); g.fillStyle = 'rgba(245,234,210,.5)'; for (let x = 290; x < 400; x += 14) g.fillRect(x, 134 + i * 50, 4, 4); g.fillStyle = i === 4 ? '#ffd27a' : '#f5ead2'; g.fillText(i === 4 ? 'free' : ['3', '4', '4', '3'][i], 416, 140 + i * 50); });
  }, { clamp: 1 });
  /* train window: a dusk sky, then three scenery strips that tile sideways and scroll at their own speeds */
  const RAIL_TOP = 4.4, RAIL_H = 5.9; /* each strip covers world y from RAIL_TOP - RAIL_H up to RAIL_TOP */
  const railY = (wy, h) => ((RAIL_TOP - wy) / RAIL_H) * h;
  const wave = (x, w, parts) => parts.reduce((s, [amp, k, ph]) => s + amp * Math.sin((x / w) * TAU * k + ph), 0);
  const railSky = () => paint('railsky' + dn('d', 'n'), 1024, 512, (g, w, h, r) => {
    const d = g.createLinearGradient(0, railY(3.4, h), 0, railY(0.6, h));
    dn([['#5f9bd3', 0], ['#86b6e0', 0.4], ['#b9d4ea', 0.7], ['#e8eee6', 1]], [['#1a2048', 0], ['#2b3468', 0.4], ['#4a4f84', 0.72], ['#6c6a98', 1]]).forEach(([c, k]) => d.addColorStop(k, c)); g.fillStyle = d; g.fillRect(0, 0, w, h);
    const mx = w * 0.4, my = railY(2.35, h);
    if (NIGHT) { for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,246,228,${0.25 + r() * 0.6})`; g.beginPath(); g.arc(r() * w, railY(1.6 + r() * 2.7, h), 0.6 + r() * 1.3, 0, TAU); g.fill(); } [[44, 'rgba(255,236,200,.18)'], [30, 'rgba(255,236,200,.3)'], [17, '#fff3d6']].forEach(([s, c]) => { g.fillStyle = c; g.beginPath(); g.arc(mx, my, s, 0, TAU); g.fill(); }); }
    else { const s = g.createRadialGradient(mx, my, 0, mx, my, 90); s.addColorStop(0, 'rgba(255,252,230,1)'); s.addColorStop(0.3, 'rgba(255,246,205,.6)'); s.addColorStop(1, 'rgba(255,246,205,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const x = r() * w, y = railY(2.0 + r() * 1.6, h); g.fillStyle = 'rgba(255,255,255,.8)'; [0, 1, 2].forEach((k) => { g.beginPath(); g.ellipse(x + k * 22 - 22, y + (k % 2) * 5, 26, 12, 0, 0, TAU); g.fill(); }); } }
  }, { clamp: 1 });
  const railFar = () => paint('railfar' + dn('d', 'n'), 2048, 512, (g, w, h) => {
    [[dn('#9fb2d2', '#3d3f6a'), 1.55, [[0.32, 3, 1], [0.22, 7, 2], [0.1, 13, 0]]], [dn('#86a0c4', '#33345c'), 1.25, [[0.2, 4, 3], [0.14, 9, 1], [0.07, 17, 2]]]].forEach(([c, base, parts]) => {
      g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, railY(base + wave(x, w, parts), h)); g.lineTo(w, h); g.fill();
    });
  });
  const railMid = () => paint('railmid' + dn('d', 'n'), 2048, 512, (g, w, h, r) => {
    const ridge = (x, base, parts) => railY(base + wave(x, w, parts), h);
    g.fillStyle = dn('#86b06e', '#2b3f45'); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, ridge(x, 1.12, [[0.16, 2, 0.5], [0.08, 5, 2]])); g.lineTo(w, h); g.fill();
    const at = (fn, x) => [-w, 0, w].forEach((o) => fn(x + o));
    for (let i = 0; i < 22; i++) { const x = r() * w, s = 70 + r() * 50; at((X) => pine(g, X, ridge(x, 1.12, [[0.16, 2, 0.5], [0.08, 5, 2]]) + 12, s, dn('#4f7f55', '#1f3036')), x); }
    for (let i = 0; i < 6; i++) {
      const x = (i + 0.3 + r() * 0.4) * (w / 6), bw = 46 + r() * 22, bh = 34 + r() * 10, roof = ['#8b4b44', '#5a4a6a', '#7a5a3a'][i % 3];
      at((X) => { const y = ridge(x, 1.12, [[0.16, 2, 0.5], [0.08, 5, 2]]) + 6; g.fillStyle = dn('#f2e4cc', '#8a7d70'); g.fillRect(X - bw / 2, y - bh, bw, bh); g.fillStyle = roof; g.beginPath(); g.moveTo(X - bw / 2 - 7, y - bh + 1); g.lineTo(X, y - bh - 26); g.lineTo(X + bw / 2 + 7, y - bh + 1); g.fill(); g.fillStyle = dn('#9fb8cc', '#ffcf7d'); g.fillRect(X - bw / 4 - 5, y - bh + 11, 10, 11); g.fillRect(X + bw / 4 - 5, y - bh + 11, 10, 11); }, x);
    }
    g.fillStyle = dn('#6a9a5a', '#21333a'); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, ridge(x, 0.82, [[0.12, 3, 1], [0.06, 8, 0]])); g.lineTo(w, h); g.fill();
    for (let i = 0; i < 40; i++) { const x = r() * w, rr = 16 + r() * 18; at((X) => { g.fillStyle = i % 2 ? dn('#4f804c', '#1a2b30') : dn('#5a8d52', '#1e3034'); g.beginPath(); g.arc(X, ridge(x, 0.82, [[0.12, 3, 1], [0.06, 8, 0]]) + 4, rr, 0, TAU); g.fill(); }, x); }
  });
  const railNear = () => paint('railnear' + dn('d', 'n'), 2048, 512, (g, w, h) => {
    const poles = [w * 0.25, w * 0.75], top = railY(3.3, h), wy = (k) => railY(2.95 - k * 0.22, h);
    g.strokeStyle = dn('rgba(70,60,50,.7)', 'rgba(20,18,28,.8)'); g.lineWidth = 2.5; for (let k = 0; k < 2; k++) [[-w * 0.25, poles[0]], [poles[0], poles[1]], [poles[1], w * 1.25]].forEach(([a, b]) => { g.beginPath(); g.moveTo(a, wy(k)); g.quadraticCurveTo((a + b) / 2, wy(k) + 46, b, wy(k)); g.stroke(); });
    poles.forEach((x) => { g.fillStyle = dn('#5a4a3c', '#17141c'); g.fillRect(x - 7, top, 14, h - top); g.fillRect(x - 46, wy(0) - 8, 92, 9); g.fillRect(x - 36, wy(1) - 8, 72, 8); });
    g.fillStyle = dn('#4d7a46', '#141f22'); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, railY(0.98 + wave(x, w, [[0.09, 9, 0], [0.05, 23, 1], [0.03, 41, 2]]), h)); g.lineTo(w, h); g.fill();
  });
  const routeTex = () => paint('route', 512, 384, (g, w, h) => {
    g.fillStyle = '#f5ead2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7d4b2d'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#7a3b3a'; g.textAlign = 'center'; g.font = '600 42px DynaPuff, Nunito, sans-serif'; g.fillText('Lamplight Line', w / 2, 66);
    const st = [[70, 290, 'Maple Hollow'], [180, 170, 'Snowberry'], [310, 250, 'Quietwood'], [440, 140, 'Lamplight']];
    g.strokeStyle = '#4f7a86'; g.lineWidth = 12; g.lineCap = g.lineJoin = 'round'; g.beginPath(); st.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.font = '700 22px Nunito, sans-serif'; st.forEach(([x, y, n], i) => { g.fillStyle = '#f5ead2'; g.beginPath(); g.arc(x, y, 14, 0, TAU); g.fill(); g.lineWidth = 6; g.strokeStyle = i === 3 ? '#e0a64a' : '#4f7a86'; g.stroke(); g.fillStyle = '#3a2a26'; g.fillText(n, Math.min(w - 70, Math.max(70, x)), y + (i % 2 ? -26 : 42)); });
  }, { clamp: 1 });
  /* city balcony: sky, distant towers, building fronts (colour + a glow map for lit windows) */
  const citySky = () => paint('citysky' + dn('d', 'n'), 2048, 256, (g, w, h, r) => {
    const d = g.createLinearGradient(0, 0, 0, h); dn([['#5d9bd6', 0], ['#8cbbe4', 0.45], ['#c6dcec', 0.8], ['#eef0e6', 1]], [['#0e1430', 0], ['#1c2450', 0.45], ['#363a6a', 0.8], ['#57507a', 1]]).forEach(([c, k]) => d.addColorStop(k, c)); g.fillStyle = d; g.fillRect(0, 0, w, h);
    if (NIGHT) { stars(g, w, h, r, 260, h * 0.7); g.fillStyle = 'rgba(255,240,210,.22)'; g.beginPath(); g.arc(w * 0.58, h * 0.3, 22, 0, TAU); g.fill(); g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(w * 0.58, h * 0.3, 12, 0, TAU); g.fill(); }
    else { const s = g.createRadialGradient(w * 0.6, h * 0.35, 0, w * 0.6, h * 0.35, 110); s.addColorStop(0, 'rgba(255,252,232,1)'); s.addColorStop(0.2, 'rgba(255,246,210,.7)'); s.addColorStop(1, 'rgba(255,246,210,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { const x = r() * w, y = 30 + r() * 120; g.fillStyle = 'rgba(255,255,255,.85)'; [0, 1, 2, 3].forEach((k) => { g.beginPath(); g.ellipse(x + k * 26 - 40, y + (k % 2) * 6, 34, 14, 0, 0, TAU); g.fill(); }); } }
  }, { clamp: 1 });
  const skylineTex = () => paint('skyline' + dn('d', 'n'), 2048, 512, (g, w, h, r) => {
    g.clearRect(0, 0, w, h);
    [[dn('#b4c6da', '#2b3156'), 0.55, 150], [dn('#9db3cc', '#20264a'), 0.85, 110]].forEach(([col, k, n]) => { for (let i = 0; i < n * 0.4; i++) { const bw = 30 + r() * 70, bh = (60 + r() * 150) * k, x = r() * w, y = h - bh; g.fillStyle = col; g.fillRect(x, y, bw, bh); if (r() > 0.75) g.fillRect(x + bw / 2 - 2, y - 26, 4, 26); if (NIGHT) for (let wy = y + 8; wy < h - 6; wy += 11) for (let wx = x + 5; wx < x + bw - 6; wx += 9) if (r() > 0.72) { g.fillStyle = r() > 0.4 ? '#ffd08a' : '#f6b46a'; g.fillRect(wx, wy, 4, 5); g.fillStyle = col; } } });
  }, { clamp: 1 });
  const facadeTex = (i, bw, bh, base, trim, awn) => {
    const W = 256, H = Math.round((256 * bh) / bw), sc = W / bw, rows = Math.floor((bh - 2.7) / 1.7), cols = Math.max(2, Math.floor(bw / 1.25)), lit = [];
    const r = rng(i * 131 + 7); for (let k = 0; k < rows * cols + 4; k++) lit.push(r() > 0.42);
    const draw = (glowOnly) => (g) => {
      g.fillStyle = glowOnly ? '#000' : base; g.fillRect(0, 0, W, H);
      const gy = H - 2.6 * sc, cw = W / cols;
      for (let row = 0; row < rows; row++) for (let c = 0; c < cols; c++) {
        const x = c * cw + cw * 0.22, y = gy - (row + 1) * 1.7 * sc + 0.35 * sc, ww = cw * 0.56, wh = 1.0 * sc, on = NIGHT && lit[row * cols + c];
        if (!glowOnly) { g.fillStyle = trim; g.fillRect(x - 4, y - 4, ww + 8, wh + 8); g.fillRect(x - 7, y + wh + 2, ww + 14, 6); }
        g.fillStyle = on ? (r() > 0.3 ? '#ffd08a' : '#ffe6b8') : glowOnly ? '#000' : NIGHT ? '#2a3150' : '#bcd3e6'; g.fillRect(x, y, ww, wh);
        if (!glowOnly && !on) { g.fillStyle = NIGHT ? 'rgba(120,140,190,.25)' : 'rgba(255,255,255,.45)'; g.fillRect(x + 3, y + 3, ww * 0.3, wh - 6); }
        if (!glowOnly) { g.fillStyle = trim; g.fillRect(x + ww / 2 - 1.5, y, 3, wh); }
      }
      /* shop front on the ground floor */
      const sx = W * 0.1, sw = W * 0.62, sy = gy + 0.55 * sc, sh = 1.55 * sc;
      g.fillStyle = glowOnly ? '#000' : '#3a2a26'; if (!glowOnly) g.fillRect(0, gy, W, 0.3 * sc);
      g.fillStyle = NIGHT ? '#ffd9a0' : glowOnly ? '#000' : '#9fbccc'; g.fillRect(sx, sy, sw, sh);
      if (!glowOnly) { g.fillStyle = NIGHT ? 'rgba(160,90,50,.35)' : 'rgba(255,255,255,.35)'; g.fillRect(sx + 6, sy + 6, sw * 0.25, sh - 12); g.fillStyle = '#5a4030'; g.fillRect(W * 0.78, gy + 0.6 * sc, W * 0.14, 2.0 * sc); for (let s = 0; s < 8; s++) { g.fillStyle = s % 2 ? '#f4ead8' : awn; g.fillRect(sx - 6 + (s * (sw + 12)) / 8, gy + 0.18 * sc, (sw + 12) / 8, 0.36 * sc); } }
    };
    return [paint('fac' + i + dn('d', 'n'), W, H, draw(false), { clamp: 1 }), paint('facg' + i + dn('d', 'n'), W, H, draw(true), { clamp: 1 })];
  };
  const cafeInTex = () => paint('cafein' + dn('d', 'n'), 256, 160, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#f2b878'); d.addColorStop(1, '#b8653e'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(70,35,20,.55)'; [[20, 40], [150, 30]].forEach(([x, y]) => { g.fillRect(x, y, 80, 6); g.fillRect(x, y + 34, 80, 6); for (let k = 0; k < 6; k++) g.fillRect(x + 6 + k * 12, y - 16, 7, 16); });
    [[60, 0], [190, 0]].forEach(([x]) => { g.fillStyle = 'rgba(70,35,20,.6)'; g.fillRect(x - 1, 0, 2, 70); g.fillStyle = '#fff1c8'; g.beginPath(); g.arc(x, 76, 10, 0, TAU); g.fill(); });
    g.fillStyle = 'rgba(70,35,20,.5)'; g.fillRect(0, h - 40, w, 40);
  }, { clamp: 1 });
  const awningTex = () => paint('awning', 512, 64, (g, w, h) => { for (let s = 0; s < 16; s++) { g.fillStyle = s % 2 ? '#f1e2c8' : '#2f6b5c'; g.fillRect((s * w) / 16, 0, w / 16, h); } g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, h - 8, w, 8); }, { clamp: 1 });
  const signTex = () => paint('cafesign', 512, 128, (g, w, h) => { g.fillStyle = '#2f6b5c'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 26); g.fill(); g.strokeStyle = '#e0b168'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#fff3d6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 62px DynaPuff, Nunito, sans-serif'; g.fillText('Lamplight Cafe', w / 2, h / 2 + 3); }, { clamp: 1 });
  const checkTex = () => paint('check', 256, 256, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#f3dfbd' : '#8a5034'; g.fillRect(x * 32, y * 32, 32, 32); } }, { clamp: 1 });
  const tileTex = (cols) => paint('tiles' + cols.join(), 512, 512, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = cols[(x + y) % 2]; g.fillRect(x * 128, y * 128, 128, 128); g.strokeStyle = 'rgba(90,50,40,.22)'; g.lineWidth = 3; g.strokeRect(x * 128, y * 128, 128, 128); } });
  const arcadeTex = () => paint('arcade', 256, 208, (g, w, h, r) => { g.fillStyle = '#1f2348'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = '#8f9be0'; g.fillRect(r() * w, r() * h, 3, 3); } ['#ffcf6e', '#ff8f7a', '#8fd8d0'].forEach((c, y) => { g.fillStyle = c; for (let x = 0; x < 6; x++) if ((x * 3 + y) % 5) g.fillRect(28 + x * 34, 30 + y * 24, 24, 13); }); g.fillStyle = '#fff6e4'; g.fillRect(104, 180, 46, 9); g.beginPath(); g.arc(150, 138, 7, 0, TAU); g.fill(); }, { clamp: 1 });
  function label(text) {
    const c = document.createElement('canvas'); c.width = 384; c.height = 96; const g = c.getContext('2d'); g.font = '700 44px Nunito, system-ui, sans-serif';
    const w = Math.min(370, g.measureText(text).width + 56); g.fillStyle = 'rgba(27,36,50,.92)'; g.beginPath(); g.roundRect(192 - w / 2, 12, w, 72, 36); g.fill();
    g.fillStyle = '#fff6e4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 192, 50, 320); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  const emoteTex = (k) => paint('emote' + k, 128, 128, (g) => {
    g.fillStyle = '#fff6e4'; g.beginPath(); g.arc(64, 58, 50, 0, TAU); g.fill(); g.beginPath(); g.moveTo(48, 100); g.lineTo(64, 124); g.lineTo(78, 100); g.fill(); g.lineCap = g.lineJoin = 'round';
    if (k === 'cheer') { g.fillStyle = '#e0776b'; g.beginPath(); g.moveTo(64, 88); g.bezierCurveTo(14, 54, 38, 22, 64, 44); g.bezierCurveTo(90, 22, 114, 54, 64, 88); g.fill(); }
    if (k === 'cocoa') { g.fillStyle = '#4f86a6'; g.beginPath(); g.roundRect(38, 48, 42, 38, 9); g.fill(); g.strokeStyle = '#4f86a6'; g.lineWidth = 7; g.beginPath(); g.arc(82, 64, 10, -1.4, 1.4); g.stroke(); g.strokeStyle = '#b9a893'; g.lineWidth = 5;[50, 66].forEach((x) => { g.beginPath(); g.moveTo(x, 40); g.quadraticCurveTo(x - 7, 33, x, 26); g.stroke(); }); }
    if (k === 'wave') { g.fillStyle = '#e8a94f'; g.beginPath(); g.ellipse(64, 68, 22, 20, 0, 0, TAU); g.fill();[[40, 48], [56, 36], [74, 36], [90, 48]].forEach((p) => { g.beginPath(); g.arc(p[0], p[1], 8.5, 0, TAU); g.fill(); }); }
  }, { clamp: 1 });

  /* ---------- materials and shapes ---------- */
  const mats = {};
  function M(color, o) {
    o = o || {}; const key = color + JSON.stringify(o); if (mats[key]) return mats[key];
    const m = new T.MeshStandardMaterial({ color, roughness: o.r ?? 0.82, metalness: o.m ?? 0, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1, transparent: !!o.a, opacity: o.a || 1, side: o.two ? T.DoubleSide : T.FrontSide });
    if (o.wood) m.map = woodTex();
    if (o.knit) { m.map = knitTex(); m.bumpMap = knitTex(); m.bumpScale = 1.2; }
    if (o.fuzz) {
      const rim = new T.Color(color).lerp(new T.Color('#fff1d6'), 0.6);
      m.onBeforeCompile = (s) => { s.uniforms.rim = { value: rim }; s.fragmentShader = 'uniform vec3 rim;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += rim * 0.34 * pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.4);\n#include <opaque_fragment>'); };
      m.customProgramCacheKey = () => 'fuzz';
    }
    return (mats[key] = m);
  }
  const wood = (c) => M(c, { wood: 1, r: 0.62 });
  const geos = {};
  function rbox(w, h, d, r) {
    r = Math.min(r ?? 0.03, w / 2, h / 2, d / 2); const key = [w, h, d, r].map((v) => v.toFixed(3)).join(); if (geos[key]) return geos[key];
    const n = 2, S = 2 * n + 1, g = new T.BoxGeometry(1, 1, 1, S, S, S), p = g.attributes.position, nn = g.attributes.normal, uv = g.attributes.uv, half = [w / 2, h / 2, d / 2], v = new T.Vector3();
    const long = w >= h && w >= d ? 0 : h >= d ? 1 : 2;
    for (let i = 0; i < p.count; i++) {
      const raw = [p.getX(i), p.getY(i), p.getZ(i)], c = [], o = [];
      for (let k = 0; k < 3; k++) { const j = Math.round((raw[k] + 0.5) * S); if (j <= n) { c[k] = -(half[k] - r); o[k] = j / n - 1; } else { c[k] = half[k] - r; o[k] = (j - n - 1) / n; } }
      const f = [Math.abs(nn.getX(i)), Math.abs(nn.getY(i)), Math.abs(nn.getZ(i))];
      v.set(o[0], o[1], o[2]).normalize(); const q = [c[0] + v.x * r, c[1] + v.y * r, c[2] + v.z * r];
      p.setXYZ(i, q[0], q[1], q[2]); nn.setXYZ(i, v.x, v.y, v.z);
      const face = f[0] > 0.5 ? 0 : f[1] > 0.5 ? 1 : 2, ax = [0, 1, 2].filter((k) => k !== face), a = ax.includes(long) ? long : ax[0], b = ax.find((k) => k !== a);
      uv.setXY(i, q[a] / 2.2 + w * 3.7 + h, q[b] / 1.1 + d * 2.3);
    }
    return (geos[key] = g);
  }
  function mesh(geo, mat, x, y, z, parent, o) {
    const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = !(o && o.nc); m.receiveShadow = true; if (parent) parent.add(m); return m;
  }
  const box = (p, w, h, d, mat, x, y, z, r) => mesh(rbox(w, h, d, r), mat, x, y, z, p);
  const memo = (k, f) => geos[k] || (geos[k] = f());
  const sph = (p, r, mat, x, y, z, sx, sy, sz) => { const m = mesh(memo('s', () => new T.SphereGeometry(1, 32, 24)), mat, x, y, z, p); m.scale.set(r * (sx || 1), r * (sy || 1), r * (sz || 1)); return m; };
  const cyl = (p, rt, rb, h, mat, x, y, z, seg) => mesh(memo('c' + [rt, rb, h, seg], () => new T.CylinderGeometry(rt, rb, h, seg || 28)), mat, x, y, z, p);
  const tor = (p, r, t, mat, x, y, z, arc) => mesh(memo('t' + [r, t, arc], () => new T.TorusGeometry(r, t, 12, 36, arc || TAU)), mat, x, y, z, p);
  const cap = (p, r, l, mat, x, y, z) => mesh(memo('k' + [r, l], () => new T.CapsuleGeometry(r, l, 8, 18)), mat, x, y, z, p);
  const lathe = (p, key, pts, mat, x, y, z) => mesh(memo('l' + key, () => { const c = new T.SplineCurve(pts.map((q) => new T.Vector2(q[0], q[1]))); return new T.LatheGeometry(c.getPoints(28), 40); }), mat, x, y, z, p);
  const grp = (p, x, y, z, ry) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); g.rotation.y = ry || 0; if (p) p.add(g); return g; };
  function glow(p, x, y, z, s, c, o) { if (!NIGHT) o = (o ?? 0.5) * 0.18; const m = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: c, opacity: o ?? 0.5, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); m.position.set(x, y, z); m.scale.setScalar(s); p.add(m); return m; }
  function blob(p, x, z, w, d, o) { const m = new T.Mesh(memo('pl', () => new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ map: glowTex(), color: '#1c0f08', transparent: true, opacity: o ?? 0.6, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); m.scale.set(w, d, 1); p.add(m); return m; }

  /* ---------- critters: one-piece gumdrops in knitwear ---------- */
  const SPECIES = ['cat', 'bear', 'bunny', 'frog', 'fox', 'duck', 'axolotl', 'sheep'];
  const HX = 0.5, HY = 0.43, HZ = 0.46;
  function critter(o) {
    const root = grp(), tilt = grp(root), fur = M(o.fur, { fuzz: 1, r: 0.95 }), knit = M(o.knit, { knit: 1, fuzz: 1, r: 1 });
    const light = new T.Color(o.fur).lerp(new T.Color('#fff6e8'), 0.68), dark = new T.Color(o.fur).lerp(new T.Color('#3a2320'), 0.62);
    const pale = M('#' + light.getHexString(), { fuzz: 1, r: 0.95 }), deep = M('#' + dark.getHexString(), { fuzz: 1, r: 0.95 }), ink = M('#1d1718', { r: 0.18 }), white = M('#ffffff', { r: 0.4, e: '#ffffff', ei: 0.5 });
    const body = lathe(tilt, 'body', [[0.001, 0], [0.27, 0.01], [0.375, 0.1], [0.385, 0.24], [0.34, 0.42], [0.27, 0.56], [0.001, 0.62]], knit, 0, 0, 0);
    const hem = tor(tilt, 0.372, 0.04, knit, 0, 0.1, 0); hem.rotation.x = Math.PI / 2; const neck = tor(tilt, 0.25, 0.062, knit, 0, 0.55, 0); neck.rotation.x = Math.PI / 2;
    const head = grp(tilt, 0, 0.86, 0.015); sph(head, 1, fur, 0, 0, 0, HX, HY, HZ);
    const at = (yaw, pitch, k) => { k = k || 1; return [HX * Math.sin(yaw) * Math.cos(pitch) * k, HY * Math.sin(pitch) * k, HZ * Math.cos(yaw) * Math.cos(pitch) * k]; };
    const eyes = []; const ey = o.kind === 'frog' ? 0.62 : 0.02, ex = o.kind === 'frog' ? 0.52 : 0.46;
    [-1, 1].forEach((s) => {
      const e = grp(head);
      if (o.kind === 'frog') { const q = at(s * 0.56, 0.72, 0.98); sph(head, 0.15, fur, q[0], q[1], q[2]); e.position.set(q[0] * 1.03, q[1] + 0.015, q[2] + 0.125); }
      else { const q = at(s * ex, ey, 0.985); e.position.set(q[0], q[1], q[2]); e.rotation.y = s * ex * 0.9; }
      sph(e, 0.052, ink, 0, 0, 0, 0.95, 1.22, 0.6); sph(e, 0.017, white, 0.014, 0.026, 0.03); eyes.push(e);
      const b = at(s * 0.82, -0.22, 0.99), ch = sph(head, 0.074, M('#f08a7c', { a: 0.55, r: 1 }), b[0], b[1], b[2], 1.1, 0.7, 0.3); ch.rotation.y = s * 0.85; ch.castShadow = false;
    });
    const smile = (y, w, z) => { [-1, 1].forEach((s) => { const m = tor(head, w, 0.0085, ink, s * w, y, z, Math.PI); m.rotation.z = Math.PI; m.castShadow = false; }); };
    const cone = (r, h, mat, x, y, z, rz, rx) => { const e = lathe(head, 'ear' + r + h, [[r, 0], [r * 0.86, h * 0.35], [r * 0.48, h * 0.75], [r * 0.16, h * 0.96], [0.001, h]], mat, x, y, z); e.rotation.set(rx || 0, 0, rz); e.scale.z = 0.62; return e; };
    const ears = [];
    const tail = grp(tilt, 0, 0.12, -0.34);
    if (o.kind === 'cat') {
      [-1, 1].forEach((s) => { ears.push(cone(0.15, 0.27, fur, s * 0.27, 0.27, 0, -s * 0.34)); const i = cone(0.095, 0.18, M('#eeaaa0', { r: 1 }), s * 0.272, 0.29, 0.055, -s * 0.34); i.scale.z = 0.4; });
      [0, 0.16, -0.16].forEach((yaw) => { const q = at(yaw, 1.02, 1), m = cap(head, 0.022, 0.1, deep, q[0], q[1], q[2]); m.rotation.x = -1.0; m.scale.z = 0.5; });
      sph(head, 0.15, pale, 0, -0.12, HZ - 0.085, 1.15, 0.72, 0.62); sph(head, 0.03, M('#d9776b', { r: 0.5 }), 0, -0.058, HZ + 0.008, 1.2, 0.8, 0.8); smile(-0.112, 0.034, HZ + 0.004);
      const tc = new T.CatmullRomCurve3([[0, 0, 0], [0.08, 0.02, -0.16], [0.24, 0.12, -0.2], [0.28, 0.32, -0.16], [0.2, 0.42, -0.16]].map((a) => new T.Vector3(...a))); mesh(new T.TubeGeometry(tc, 24, 0.055, 10), fur, 0, 0, 0, tail); sph(tail, 0.055, deep, 0.2, 0.42, -0.16);
    } else if (o.kind === 'bear') {
      [-1, 1].forEach((s) => { ears.push(sph(head, 0.135, fur, s * 0.33, 0.31, -0.02, 1, 1, 0.65)); sph(head, 0.085, pale, s * 0.33, 0.31, 0.05, 1, 1, 0.45); });
      sph(head, 0.165, pale, 0, -0.12, HZ - 0.07, 1.1, 0.78, 0.72); sph(head, 0.046, ink, 0, -0.052, HZ + 0.04, 1.25, 0.82, 0.8); smile(-0.13, 0.034, HZ + 0.04); sph(tail, 0.09, fur, 0, 0, 0);
    } else if (o.kind === 'bunny') {
      [-1, 1].forEach((s) => { const e = grp(head, s * 0.16, 0.34, -0.02); e.rotation.z = -s * 0.14; const low = cap(e, 0.085, 0.24, fur, 0, 0.16, 0); low.scale.z = 0.62; const inn = cap(e, 0.045, 0.2, M('#f0b3a8', { r: 1 }), 0, 0.16, 0.035); inn.scale.z = 0.5; const top = grp(e, 0, 0.3, 0); top.rotation.z = s > 0 ? -1.75 : 0; const u = cap(top, 0.083, 0.15, fur, 0, 0.08, 0); u.scale.z = 0.62; ears.push(e); });
      sph(head, 0.12, pale, 0, -0.1, HZ - 0.06, 1.2, 0.75, 0.6); sph(head, 0.027, M('#d9776b', { r: 0.5 }), 0, -0.05, HZ + 0.014, 1.2, 0.8, 0.8); smile(-0.1, 0.03, HZ + 0.012); sph(tail, 0.12, pale, 0, 0.02, -0.03);
    } else if (o.kind === 'frog') {
      const m = tor(head, 0.15, 0.011, ink, 0, 0.005, HZ - 0.035, Math.PI); m.rotation.set(0.12, 0, Math.PI); m.scale.y = 0.55; m.castShadow = false;
      [-1, 1].forEach((s) => { sph(head, 0.013, deep, s * 0.04, 0.07, HZ + 0.0); });
    } else if (o.kind === 'fox') {
      [-1, 1].forEach((s) => { ears.push(cone(0.165, 0.34, fur, s * 0.28, 0.25, 0, -s * 0.3)); const t = cone(0.078, 0.14, deep, s * 0.343, 0.462, 0.004, -s * 0.3); t.scale.z = 0.66; const i = cone(0.1, 0.2, pale, s * 0.283, 0.28, 0.06, -s * 0.3); i.scale.z = 0.4; const c = sph(head, 0.17, pale, s * 0.22, -0.15, HZ - 0.155, 1.15, 0.95, 0.7); c.rotation.y = s * 0.5; });
      sph(head, 0.12, pale, 0, -0.13, HZ - 0.02, 0.95, 0.65, 0.95); sph(head, 0.04, ink, 0, -0.085, HZ + 0.085, 1.1, 0.85, 0.8); smile(-0.155, 0.028, HZ + 0.068);
      const tc = [[0, 0, 0, 0.08], [0.12, 0.03, -0.14, 0.12], [0.28, 0.14, -0.2, 0.15], [0.37, 0.3, -0.2, 0.135]]; tc.forEach((a) => sph(tail, a[3], fur, a[0], a[1], a[2])); sph(tail, 0.1, pale, 0.4, 0.43, -0.2, 0.95, 1.2, 0.95);
    } else if (o.kind === 'duck') {
      const bill = M('#f09a3e', { r: 0.55 }); sph(head, 0.14, bill, 0, -0.065, HZ + 0.05, 1.12, 0.34, 0.9); sph(head, 0.12, M('#d97f2c', { r: 0.55 }), 0, -0.1, HZ + 0.025, 1.0, 0.3, 0.85);
      [[-0.05, 0.3], [0.02, 0], [0.08, -0.35]].forEach(([x, rz]) => { const f = cap(head, 0.028, 0.11, fur, x, 0.45, 0); f.rotation.z = rz; }); const tt = sph(tail, 0.12, fur, 0, 0.06, -0.06, 1, 0.6, 1.2); tt.rotation.x = 0.7;
    } else if (o.kind === 'axolotl') {
      const fr = M('#e0657a', { fuzz: 1, r: 0.9 });
      [-1, 1].forEach((s) => [0.55, 0.05, -0.45].forEach((a, i) => { const g = grp(head, s * (HX - 0.04), 0.06 + (1 - i) * 0.13, -0.05); g.rotation.z = s > 0 ? a : Math.PI - a; const st = cap(g, 0.034, 0.2, fr, 0.12, 0, 0); st.rotation.z = Math.PI / 2; for (let k = 0; k < 3; k++) { sph(g, 0.034, fr, 0.08 + k * 0.065, 0.04, 0, 0.7, 1.2, 0.7); sph(g, 0.034, fr, 0.08 + k * 0.065, -0.04, 0, 0.7, 1.2, 0.7); } ears.push(g); }));
      const m = tor(head, 0.1, 0.01, ink, 0, -0.055, HZ - 0.008, Math.PI); m.rotation.z = Math.PI; m.scale.y = 0.6; m.castShadow = false; const f = sph(tail, 0.2, fur, 0, 0.06, -0.12, 0.3, 0.75, 1.2); f.rotation.x = 0.3;
    } else if (o.kind === 'sheep') {
      const wool = M('#f7efe0', { fuzz: 1, r: 1 }); const r = rng(8); for (let i = 0; i < 26; i++) { const yaw = (i / 26) * TAU * 3.1, pitch = 0.5 + (i / 26) * 1.05, q = at(yaw, pitch, 0.98); sph(head, 0.12 + r() * 0.035, wool, q[0], q[1], q[2] - 0.02); }
      [-1, 1].forEach((s) => { const e = sph(head, 0.13, fur, s * 0.5, 0.06, -0.02, 1.2, 0.55, 0.5); e.rotation.z = -s * 0.45; ears.push(e); });
      sph(head, 0.12, pale, 0, -0.12, HZ - 0.055, 1.15, 0.75, 0.6); sph(head, 0.028, deep, 0, -0.07, HZ + 0.015, 1.3, 0.7, 0.7); smile(-0.12, 0.028, HZ + 0.014); sph(tail, 0.11, wool, 0, 0, 0);
    }
    /* extras */
    const acc = M(o.trim || '#ffd27a', { knit: 1, fuzz: 1, r: 1 }); const x = o.extra;
    if (x === 'headphones') { const hp = M('#34465c', { r: 0.4 }); const b = tor(head, 0.515, 0.033, hp, 0, 0.02, -0.02, Math.PI); b.scale.y = 0.96;[-1, 1].forEach((s) => { const c = cyl(head, 0.135, 0.135, 0.09, hp, s * 0.515, 0.0, -0.02); c.rotation.z = Math.PI / 2; const p = cyl(head, 0.09, 0.09, 0.1, M('#ffd27a', { r: 0.5 }), s * 0.522, 0.0, -0.02); p.rotation.z = Math.PI / 2; }); }
    if (x === 'beanie') { const h = grp(head, 0, 0.2, -0.04); h.rotation.x = -0.16; const d = mesh(memo('dome', () => new T.SphereGeometry(1, 32, 16, 0, TAU, 0, Math.PI / 2)), acc, 0, 0.02, 0, h); d.scale.set(0.46, 0.34, 0.43); const b = tor(h, 0.44, 0.058, acc, 0, 0.03, 0); b.rotation.x = Math.PI / 2; b.scale.y = 0.94; sph(h, 0.095, M('#fff3df', { fuzz: 1, r: 1 }), 0, 0.4, 0); }
    if (x === 'beret') { const h = grp(head, 0.09, 0.385, -0.02); h.rotation.z = -0.24; sph(h, 0.36, M('#b5483f', { fuzz: 1, r: 1 }), 0, 0, 0, 1, 0.3, 0.95); const s = cap(h, 0.022, 0.06, M('#b5483f', { fuzz: 1, r: 1 }), 0, 0.12, 0); s.rotation.z = 0.2; }
    if (x === 'glasses') { const gm = M('#3a2a26', { r: 0.35 }), fy = o.kind === 'frog' ? 0.31 : 0.005, fx = o.kind === 'frog' ? 0.2 : 0.205, fz = o.kind === 'frog' ? 0.47 : HZ - 0.005;[-1, 1].forEach((s) => { const t = tor(head, 0.105, 0.014, gm, s * fx, fy, fz); t.rotation.y = s * 0.42; }); const b = cap(head, 0.011, 0.07, gm, 0, fy + 0.02, fz + 0.045); b.rotation.z = Math.PI / 2; }
    if (x === 'scarf') { const n = tor(tilt, 0.285, 0.088, acc, 0, 0.53, 0.01); n.rotation.x = Math.PI / 2; const e = box(tilt, 0.15, 0.34, 0.06, acc, 0.16, 0.36, 0.34, 0.03); e.rotation.set(-0.22, 0.2, 0.1); }
    if (x === 'bow') { const bm = M('#e0776b', { r: 0.8 }), b = grp(head, 0.24, 0.37, 0.12); b.rotation.z = -0.5;[-1, 1].forEach((s) => { const w = sph(b, 0.1, bm, s * 0.1, 0, 0, 1.1, 0.8, 0.5); w.rotation.z = s * 0.3; }); sph(b, 0.045, bm, 0, 0, 0.03); }
    /* limbs */
    const arm = (s) => { const a = grp(tilt, s * 0.3, 0.45, 0.03); const sl = cap(a, 0.088, 0.17, knit, 0, -0.12, 0); const cu = tor(a, 0.07, 0.032, knit, 0, -0.245, 0); cu.rotation.x = Math.PI / 2; sph(a, 0.084, fur, 0, -0.305, 0); return a; };
    const L = arm(-1), R = arm(1);
    const feet = [-1, 1].map((s) => { const f = sph(tilt, 0.12, o.kind === 'duck' ? M('#f09a3e', { r: 0.6 }) : fur, s * 0.17, 0.05, 0.31, 0.95, 0.8, 1.25); return f; });
    const c = { root, tilt, head, eyes, ears, L, R, tail, feet, o, ph: (o.seed || 1) * 1.7, act: 'idle', wave: 0, blink: 2 + (o.seed || 0), hold: grp(R, 0, -0.34, 0.05) };
    const tag = new T.Sprite(new T.SpriteMaterial({ depthTest: false, transparent: true, toneMapped: false })); tag.scale.set(1.16, 0.29, 1); tag.renderOrder = 10; tag.visible = false; root.add(tag); tag.position.y = o.kind === 'bunny' ? 1.92 : 1.58; c.tag = tag;
    const em = new T.Sprite(new T.SpriteMaterial({ depthTest: false, transparent: true, toneMapped: false })); em.visible = false; em.renderOrder = 11; root.add(em); c.em = em; c.emT = 0; c.emY = tag.position.y + 0.5;
    [head, L, R, tail].concat(eyes, ears.filter((e) => e.isGroup), feet).forEach((q) => { q.userData.dyn = 1; });
    c.name = (n) => { if (n) { if (c._n !== n) { tag.material.map = label(n); tag.material.needsUpdate = true; c._n = n; } tag.visible = true; } else tag.visible = false; };
    c.say = (k) => { em.material.map = emoteTex(k); em.material.needsUpdate = true; em.visible = true; c.emT = 3.4; if (k !== 'cocoa') c.wave = 2.6; };
    return c;
  }
  function pose(c, t, dt, brk, beat) {
    const p = c.ph, s = Math.sin; let act = c.walk ? 'walk' : brk ? (c.act === 'stand' ? 'stand' : 'break') : c.act;
    const look = Math.max(0, s(t * 0.23 + p * 3)) ** 8;
    c.tilt.scale.set(1 + s(t * 1.7 + p) * 0.007, 1 - s(t * 1.7 + p) * 0.012, 1 + s(t * 1.7 + p) * 0.007);
    let lx = -1.12, rx = -1.12, lz = 0.32, rz = -0.32, hx = 0.2, hy = 0, hz = s(t * 0.5 + p) * 0.035, ty = 0, tz = 0;
    if (act === 'type') { lx += s(t * 13 + p) * 0.06; rx += s(t * 13 + p + 2) * 0.06; hx = 0.14 + s(t * 0.7 + p) * 0.03; hy = s(t * 0.4 + p) * 0.1; }
    else if (act === 'write') { const on = s(t * 0.31 + p) > -0.6; rx += on ? s(t * 8) * 0.035 : 0; rz += on ? s(t * 1.1) * 0.12 : 0; hx = on ? 0.27 : -0.06; hy = on ? s(t * 1.1) * 0.06 + 0.06 : 0.28; hz = on ? 0.05 : -0.1; }
    else if (act === 'read') { lx = rx = -1.25; lz = 0.16; rz = -0.16; hx = 0.22; hy = s(t * 0.9 + p) * 0.09; }
    else if (act === 'doze') { hx = 0.34 + Math.max(0, s(t * 0.6 + p)) * 0.12; hz = 0.16; }
    else if (act === 'stand') { lx = rx = -0.35; hx = 0.02; hy = s(t * 0.5 + p) * 0.3; }
    else if (act === 'break') { const b = s(beat * Math.PI + (c.o.seed || 0) * 0.6); tz = b * 0.07; ty = Math.abs(b) * 0.035; hz = -b * 0.1; hx = -0.04; lx = -0.75 + b * 0.22; rx = -0.75 - b * 0.22; hy = s(t * 0.6 + p) * 0.28; }
    else if (act === 'walk') { const w = t * 9.5 + p; lx = s(w) * 0.6 - 0.1; rx = -s(w) * 0.6 - 0.1; hx = 0; hz = -s(w) * 0.05; tz = s(w) * 0.075; }
    c.feet.forEach((f, i) => { const w = t * 9.5 + p + i * Math.PI; f.position.z = act === 'walk' ? 0.16 + s(w) * 0.17 : lerp(f.position.z, 0.31, 0.2); f.position.y = act === 'walk' ? 0.05 + Math.max(0, Math.cos(w)) * 0.08 : 0.05; });
    if (!brk && act !== 'doze' && act !== 'walk') { hx = lerp(hx, -0.05, look); hy += look * 0.45 * (s(p * 9) > 0 ? 1 : -1); }
    if (c.wave > 0) { c.wave -= dt; rx = -2.75; rz = 0.35 + s(t * 11) * 0.28; hx = -0.06; hy = 0.05; }
    const k = Math.min(1, dt * 9); const ease = (o, key, v) => { o[key] = lerp(o[key], v, k); };
    ease(c.L.rotation, 'x', lx); ease(c.R.rotation, 'x', rx); ease(c.L.rotation, 'z', lz); ease(c.R.rotation, 'z', rz); ease(c.head.rotation, 'x', hx); ease(c.head.rotation, 'y', hy); ease(c.head.rotation, 'z', hz); ease(c.tilt.rotation, 'z', tz); ease(c.tilt.position, 'y', ty);
    c.blink -= dt; const shut = act === 'doze' && c.wave <= 0 ? 0.12 : c.blink < 0.13 ? 0.1 : 1; if (c.blink < 0) c.blink = 2.2 + ((s(t * 91) + 1) * 2.4); c.eyes.forEach((e) => { e.scale.y = lerp(e.scale.y, shut, 0.6); });
    c.tail.rotation.y = s(t * 1.3 + p) * 0.22;
    if (c.emT > 0) { c.emT -= dt; const u = 3.4 - c.emT, sc = Math.min(1, u * 5) * 0.5 * (1 + s(Math.min(u * 5, Math.PI)) * 0.18); c.em.scale.set(sc, sc, 1); c.em.position.y = c.emY + s(u * 3) * 0.03; c.em.material.opacity = Math.min(1, c.emT * 2); if (c.emT <= 0) c.em.visible = false; }
  }

  /* ---------- props ---------- */
  const P = {
    laptop(p, x, y, z, ry, c, n) { const g = grp(p, x, y, z, ry), m = M(c, { r: 0.4, m: 0.25 }); box(g, 0.56, 0.03, 0.38, m, 0, 0.015, 0, 0.014); box(g, 0.46, 0.008, 0.2, M('#39424f', { r: 0.6 }), 0, 0.033, -0.04, 0.004); const l = grp(g, 0, 0.03, 0.18); l.rotation.x = 0.24; box(l, 0.56, 0.36, 0.022, m, 0, 0.18, 0, 0.011); const s = mesh(memo('scr', () => new T.PlaneGeometry(0.5, 0.31)), new T.MeshBasicMaterial({ map: screenTex(n || 1) }), 0, 0.185, -0.0125, l, { nc: 1 }); s.rotation.y = Math.PI; sph(l, 0.032, M('#fff3df', { e: '#ffe2a8', ei: 0.7 }), 0, 0.19, 0.012, 1, 1, 0.2); return g; },
    book(p, x, y, z, ry, c) { const g = grp(p, x, y, z, ry); box(g, 0.52, 0.02, 0.36, M(c), 0, 0.01, 0, 0.008);[-1, 1].forEach((s) => { const b = box(g, 0.245, 0.035, 0.32, M('#f7efdd'), s * 0.124, 0.034, 0, 0.012); b.rotation.z = s * 0.09; const q = mesh(memo('pg', () => new T.PlaneGeometry(0.22, 0.29)), new T.MeshStandardMaterial({ map: pageTex(), roughness: 1 }), s * 0.124, 0.0545, 0, g, { nc: 1 }); q.rotation.set(-Math.PI / 2, s * 0.09, 0); }); return g; },
    stack(p, x, y, z, cols) { const g = grp(p, x, y, z); let h = 0; cols.forEach((c, i) => { const t = 0.07 + (i % 2) * 0.02, b = grp(g, 0, h + t / 2, 0, (i * 1.3) % 0.5 - 0.2); box(b, 0.42, t, 0.3, M(c), 0, 0, 0, 0.016); box(b, 0.4, t * 0.66, 0.29, M('#f3e8d2'), 0.016, 0, 0.012, 0.005); h += t; }); return g; },
    mug(p, x, y, z, c, A) { const g = grp(p, x, y, z); lathe(g, 'mug', [[0.06, 0], [0.085, 0.015], [0.092, 0.08], [0.092, 0.17], [0.08, 0.172], [0.078, 0.13]], M(c, { r: 0.35, two: 1 }), 0, 0, 0); const h = tor(g, 0.045, 0.014, M(c, { r: 0.35, two: 1 }), 0.1, 0.09, 0); h.scale.y = 1.15; cyl(g, 0.078, 0.078, 0.01, M('#5a3522', { r: 0.4 }), 0, 0.145, 0); if (A) for (let i = 0; i < 3; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: '#fff6ea', transparent: true, depthWrite: false, opacity: 0 })); g.add(s); A.push((t) => { const u = (t * 0.28 + i / 3) % 1; s.position.set(Math.sin(u * 5 + i) * 0.035, 0.18 + u * 0.36, 0); s.scale.setScalar(0.1 + u * 0.17); s.material.opacity = Math.sin(u * Math.PI) * 0.2; }); } return g; },
    note(p, x, y, z, ry, c) { const g = grp(p, x, y, z, ry); box(g, 0.34, 0.03, 0.44, M(c), 0, 0.015, 0, 0.01); box(g, 0.31, 0.012, 0.41, M('#fbf4e4'), 0.005, 0.034, 0, 0.004); const e = cyl(g, 0.014, 0.014, 0.3, M('#f0b44a'), 0.24, 0.02, 0.02, 10); e.rotation.set(Math.PI / 2, 0, 0.3); return g; },
    desklamp(p, x, y, z, c, L) { const g = grp(p, x, y, z); cyl(g, 0.12, 0.14, 0.035, M('#b98a45', { r: 0.35, m: 0.6 }), 0, 0.018, 0); cyl(g, 0.016, 0.016, 0.42, M('#b98a45', { r: 0.35, m: 0.6 }), 0, 0.23, 0); const s = lathe(g, 'shade', [[0.07, 0.2], [0.1, 0.19], [0.17, 0.1], [0.2, 0]], M(c, { two: 1, e: '#ffb45a', ei: dn(0.04, 0.35), r: 0.6 }), 0, 0.38, 0); sph(g, 0.055, M('#fff2cf', { e: '#ffdf9c', ei: dn(0.3, 3) }), 0, 0.42, 0); glow(g, 0, 0.42, 0, 1.3, '#ffb45c', 0.42); if (L && NIGHT) { const l = new T.PointLight('#ffb766', L, 4, 2); l.position.set(0, 0.36, 0.05); g.add(l); } return g; },
    pendant(p, x, y, z, c, L, A) { const g = grp(p, x, y, z); cyl(g, 0.01, 0.01, 2.4, M('#2d2320'), 0, 1.35, 0, 8); lathe(g, 'pend', [[0.04, 0.3], [0.08, 0.28], [0.27, 0.13], [0.36, 0]], M(c, { two: 1, r: 0.55, e: '#ff9b42', ei: dn(0.02, 0.18) }), 0, 0, 0); sph(g, 0.09, M('#fff4d8', { e: '#ffe0a0', ei: dn(0.3, 3) }), 0, 0.06, 0); glow(g, 0, 0.02, 0, 2.3, '#ffb866', 0.36); if (L && NIGHT) { const l = new T.PointLight('#ffc27a', L, 8, 2); l.position.y = -0.1; g.add(l); } g.userData.dyn = 1; if (A) A.push((t) => { g.rotation.z = Math.sin(t * 0.6 + x) * 0.012; }); return g; },
    chair(p, x, z, ry, c, cu) { const g = grp(p, x, 0, z, ry), w = wood(c); box(g, 0.66, 0.07, 0.62, w, 0, 0.5, 0, 0.033);[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cyl(g, 0.036, 0.026, 0.5, w, a * 0.26, 0.25, b * 0.24, 12));[-1, 1].forEach((s) => { const q = cyl(g, 0.03, 0.034, 0.74, w, s * 0.27, 0.88, -0.29, 12); q.rotation.x = -0.08; }); box(g, 0.66, 0.15, 0.06, w, 0, 1.2, -0.315, 0.03); box(g, 0.56, 0.07, 0.045, w, 0, 0.92, -0.293, 0.02); box(g, 0.56, 0.08, 0.52, M(cu, { knit: 1 }), 0, 0.565, 0.01, 0.04); blob(g, 0, 0, 1.15, 1.15, 0.55); return g; },
    stool(p, x, z, c, cu, h) { const g = grp(p, x, 0, z); cyl(g, 0.3, 0.3, 0.09, M(cu, { knit: 1 }), 0, h || 0.56, 0); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU, q = cyl(g, 0.032, 0.028, h || 0.56, wood(c), Math.cos(a) * 0.2, (h || 0.56) / 2, Math.sin(a) * 0.2, 12); q.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); } blob(g, 0, 0, 1, 1, 0.55); return g; },
    armchair(p, x, z, ry, c) { const g = grp(p, x, 0, z, ry), m = M(c, { r: 1, fuzz: 1 }); box(g, 1.12, 0.36, 1.0, m, 0, 0.32, 0, 0.13); const b = box(g, 1.12, 1.05, 0.32, m, 0, 0.78, -0.42, 0.15); b.rotation.x = -0.12;[-1, 1].forEach((s) => box(g, 0.26, 0.6, 0.98, m, s * 0.54, 0.44, 0.02, 0.125)); box(g, 0.8, 0.16, 0.74, M(c, { r: 1, knit: 1 }), 0, 0.53, 0.08, 0.075);[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, q]) => cyl(g, 0.04, 0.03, 0.16, wood('#7a4a2c'), a * 0.45, 0.08, q * 0.38, 10)); blob(g, 0, 0, 1.9, 1.7, 0.7); return g; },
    plant(p, x, y, z, s, kind, pot) {
      const g = grp(p, x, y, z); g.scale.setScalar(s); lathe(g, 'pot', [[0.001, 0], [0.13, 0], [0.16, 0.06], [0.2, 0.26], [0.215, 0.3], [0.185, 0.3], [0.17, 0.25], [0.001, 0.25]], M(pot || '#c97b58', { r: 0.8 }), 0, 0, 0); const r = rng(Math.round((x + 9) * 71 + z * 13 + kind * 5));
      const gr = ['#4f7f54', '#6a9a5d', '#3f6e55', '#86a957'][kind % 4], leaf = memo('leaf', () => { const a = new T.SphereGeometry(1, 12, 8); a.scale(0.5, 0.09, 1); a.translate(0, 0, 0.92); return a; });
      const n = kind === 1 ? 9 : kind === 2 ? 22 : 13; for (let i = 0; i < n; i++) { const a = (i / n) * TAU * 2.4 + r() * 0.5, m = mesh(leaf, M(gr, { r: 0.7 }), 0, 0.26 + (kind === 1 ? r() * 0.06 : (i / n) * 0.34), 0, g); const l = kind === 1 ? 0.3 + r() * 0.16 : kind === 2 ? 0.11 + r() * 0.06 : 0.2 + r() * 0.08; m.scale.set(l * (kind === 1 ? 0.36 : 0.8), l, l); m.rotation.set(kind === 1 ? -1.25 + r() * 0.5 : -0.85 + (i / n) * -0.4 + r() * 0.5, a, 0, 'YXZ'); if (kind === 2) m.position.set(Math.cos(a) * 0.12, 0.28 + r() * 0.3, Math.sin(a) * 0.12); }
      if (kind === 3) for (let i = 0; i < 6; i++) sph(g, 0.055, M(['#f3b8a8', '#f6d27a', '#fff3df'][i % 3], { r: 0.8 }), (r() - 0.5) * 0.42, 0.56 + r() * 0.16, (r() - 0.5) * 0.42); return g;
    },
    hang(p, x, y, z, s, A) { const g = grp(p, x, y, z); g.scale.setScalar(s); cyl(g, 0.008, 0.008, 2.6, M('#d9c7a6'), 0, 1.5, 0, 6); P.plant(g, 0, 0, 0, 1, 2, '#e6d8bd'); const r = rng(Math.round(x * 37 + 90)); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; for (let k = 0; k < 4 + r() * 3; k++) sph(g, 0.05, M(k % 2 ? '#6a9a5d' : '#4f7f54', { r: 0.7 }), Math.cos(a) * (0.2 + k * 0.012), 0.2 - k * 0.095, Math.sin(a) * (0.2 + k * 0.012), 0.8, 1, 0.5); } g.userData.dyn = 1; if (A) A.push((t) => { g.rotation.z = Math.sin(t * 0.7 + x * 2) * 0.025; }); return g; },
    clock(p, x, y, z, A) { const g = grp(p, x, y, z), r = cyl(g, 0.36, 0.36, 0.07, wood('#8a5432'), 0, 0, 0); r.rotation.x = Math.PI / 2; const f = cyl(g, 0.31, 0.31, 0.08, M('#fbf2de'), 0, 0, 0.004); f.rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) sph(g, i % 3 ? 0.012 : 0.02, M('#4a3a33'), Math.sin((i / 12) * TAU) * 0.25, Math.cos((i / 12) * TAU) * 0.25, 0.046); const h = grp(g, 0, 0, 0.055), m = grp(g, 0, 0, 0.065); box(h, 0.026, 0.15, 0.01, M('#3a2a26'), 0, 0.065, 0, 0.005); box(m, 0.018, 0.23, 0.01, M('#b5483f'), 0, 0.1, 0, 0.005); const set = () => { const d = new Date(); m.rotation.z = -(d.getMinutes() / 60) * TAU; h.rotation.z = -((d.getHours() % 12) + d.getMinutes() / 60) / 12 * TAU; }; h.userData.dyn = m.userData.dyn = 1; set(); if (A) A.push(set); return g; },
    rug(p, x, z, w, d, tex) { const m = new T.Mesh(memo('circ', () => new T.CircleGeometry(0.5, 64)), new T.MeshStandardMaterial({ map: tex, roughness: 1, bumpMap: knitTex(), bumpScale: 0.6 })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.008, z); m.scale.set(w, d, 1); m.receiveShadow = true; p.add(m); }
  };
  function shelf(p, x, z, ry, w, h, rows, col, seed, deco) {
    const g = grp(p, x, 0, z, ry), m = wood(col), d = 0.42, r = rng(seed), rh = (h - 0.16) / rows; box(g, w, h, 0.05, wood(new T.Color(col).multiplyScalar(0.62).getStyle()), 0, h / 2, -d / 2 + 0.025, 0.01);
    [-1, 1].forEach((s) => box(g, 0.08, h, d, m, s * (w / 2 - 0.04), h / 2, 0, 0.02)); box(g, w + 0.12, 0.1, d + 0.1, m, 0, h + 0.03, 0, 0.03); box(g, w, 0.12, d, m, 0, 0.06, 0, 0.02);
    const list = [], pal = ['#b5574a', '#d8a24f', '#4f7a86', '#6c8a5e', '#8b5f79', '#e2c9a0', '#39506e', '#c97b58', '#a9b9a8', '#7a3f3d'];
    for (let i = 0; i < rows; i++) {
      const y = 0.12 + i * rh; if (i) box(g, w - 0.14, 0.05, d - 0.03, m, 0, y - 0.025, 0.01, 0.015); let cx = -w / 2 + 0.11; const run = pal[Math.floor(r() * pal.length)], end = w / 2 - 0.1;
      while (cx < end - 0.06) {
        if (r() < 0.055 && end - cx > 0.6) { if (deco) { const k = r(); if (k < 0.5) P.plant(g, cx + 0.2, y, 0.03, 0.55, 2 + (k * 4 | 0)); else P.stack(g, cx + 0.25, y, 0.02, [pal[2], pal[1], pal[0]]); } cx += 0.5; continue; }
        const t = 0.05 + r() * 0.05, bh = Math.min(rh - 0.09, 0.3 + r() * 0.16), bd = 0.24 + r() * 0.07; if (cx + t > end) break; const lean = r() < 0.05 ? 0.16 : 0; list.push([cx + t / 2 + lean * 0.15, y + bh / 2, 0.06, t * 0.95, bh, bd, lean, r() < 0.45 ? run : pal[Math.floor(r() * pal.length)]]); cx += t + lean * 0.35;
      }
    }
    const im = new T.InstancedMesh(memo('bk', () => new T.BoxGeometry(1, 1, 1)), memo('bkm', () => new T.MeshStandardMaterial({ map: spineTex(), roughness: 0.85 })), list.length), q = new T.Object3D(); list.forEach((b, i) => { q.position.set(b[0], b[1], b[2]); q.scale.set(b[3], b[4], b[5]); q.rotation.set(0, 0, b[6]); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, new T.Color(b[7])); }); im.castShadow = im.receiveShadow = true; g.add(im); blob(g, 0, 0.2, w * 1.25, 1.5, 0.6); return g;
  }
  function wall(p, W, H, z, wins, tex, scale, tint) {
    const mat = new T.MeshStandardMaterial({ map: tex || null, color: tint || '#fff', roughness: 0.95 }); if (tex) { mat.bumpMap = tex; mat.bumpScale = 1.5; }
    const piece = (x0, x1, y0, y1) => { if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return; const g = new T.BoxGeometry(x1 - x0, y1 - y0, 0.24), ps = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < ps.count; i++) uv.setXY(i, (ps.getX(i) + (x0 + x1) / 2) * scale + ps.getZ(i) * scale, (ps.getY(i) + (y0 + y1) / 2) * scale); mesh(g, mat, (x0 + x1) / 2, (y0 + y1) / 2, z, p); };
    let x = -W / 2; wins.forEach((w) => { piece(x, w.x - w.w / 2, 0, H); piece(w.x - w.w / 2, w.x + w.w / 2, 0, w.y); piece(w.x - w.w / 2, w.x + w.w / 2, w.y + w.h, H); x = w.x + w.w / 2; }); piece(x, W / 2, 0, H);
  }
  function windowAt(p, w, z, col, o) {
    const m = wood(col), g = grp(p, w.x, w.y, z), f = 0.1; box(g, w.w + 0.34, 0.16, 0.36, m, 0, w.h + 0.08, 0.1, 0.03); box(g, w.w + 0.4, 0.1, 0.46, m, 0, -0.03, 0.14, 0.03);[-1, 1].forEach((s) => box(g, 0.15, w.h + 0.1, 0.32, m, s * (w.w / 2 + 0.05), w.h / 2, 0.06, 0.02));
    for (let i = 1; i < (o.cols || 2); i++) box(g, 0.05, w.h, 0.07, m, -w.w / 2 + (w.w * i) / (o.cols || 2), w.h / 2, 0, 0.015); for (let i = 1; i < (o.rows || 3); i++) box(g, w.w, 0.05, 0.07, m, 0, (w.h * i) / (o.rows || 3), 0, 0.015);
    if (o.frost) { const q = new T.Mesh(new T.PlaneGeometry(w.w, w.h), new T.MeshBasicMaterial({ map: frost(), transparent: true, depthWrite: false, opacity: 0.75 })); q.position.set(0, w.h / 2, -0.05); g.add(q); sph(g, 0.5, M('#f4f7ff', { r: 1, e: '#aebfe0', ei: 0.35 }), 0, 0.0, -0.12, w.w, 0.14, 0.16); }
    return g;
  }
  const hallTex = () => paint('hall', 64, 256, (g) => { const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, '#8a5a3a'); d.addColorStop(0.45, '#f0bd7f'); d.addColorStop(1, '#a8683f'); g.fillStyle = d; g.fillRect(0, 0, 64, 256); }, { clamp: 1 });
  function doorAt(p, x, col, leaf) {
    const m = wood(col), g = grp(p, x, 0, -4.0); box(g, 1.7, 0.18, 0.36, m, 0, 2.58, 0.1, 0.03);[-1, 1].forEach((s) => box(g, 0.16, 2.55, 0.34, m, s * 0.76, 1.27, 0.07, 0.02));
    const hm = new T.MeshBasicMaterial({ map: hallTex() }); const bk = new T.Mesh(new T.PlaneGeometry(1.64, 3), hm); bk.position.set(0, 1.4, -1.55); g.add(bk);[-1, 1].forEach((s) => { const q = new T.Mesh(new T.PlaneGeometry(1.5, 3), hm); q.position.set(s * 0.8, 1.4, -0.85); q.rotation.y = -s * Math.PI / 2; g.add(q); }); const fl = new T.Mesh(new T.PlaneGeometry(1.7, 1.5), new T.MeshBasicMaterial({ color: '#8f5c38' })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.002, -0.85); g.add(fl);
    const h = grp(g, -0.67, 0, -0.12); h.userData.dyn = 1; const w = wood(leaf); box(h, 1.33, 2.46, 0.08, w, 0.67, 1.24, 0, 0.02); box(h, 0.9, 0.8, 0.1, wood(col), 0.67, 0.62, 0, 0.03); box(h, 0.78, 0.68, 0.112, w, 0.67, 0.62, 0, 0.03);
    const rim = tor(h, 0.33, 0.05, wood(col), 0.67, 1.75, 0.03); rim.castShadow = false; const gl = mesh(memo('port', () => new T.CircleGeometry(0.32, 32)), M('#ffe0a6', { e: '#ffc46e', ei: 0.55 }), 0.67, 1.75, 0.046, h, { nc: 1 }); sph(h, 0.055, M('#d9a850', { r: 0.3, m: 0.6 }), 1.2, 1.12, 0.09); const mat = box(p, 1.3, 0.02, 0.7, M('#8a6a52', { knit: 1, r: 1 }), x, 0.012, -3.45, 0.01); mat.castShadow = false; return { x, leaf: h };
  }
  function sky(p, kind, z, y) { const m = new T.Mesh(new T.PlaneGeometry(24, 9), new T.MeshBasicMaterial({ map: outside(kind), toneMapped: false })); m.position.set(0, y, z); p.add(m); }
  function flakes(p, n, kind, A) {
    const g = new T.BufferGeometry(), a = new Float32Array(n * 3), r = rng(5), v = []; for (let i = 0; i < n; i++) { a[i * 3] = (r() - 0.5) * 20; a[i * 3 + 1] = r() * 6; a[i * 3 + 2] = -7.8 + r() * 2; v.push(kind === 'rain' ? 4 + r() * 2 : 0.3 + r() * 0.5, r() * 9); }
    g.setAttribute('position', new T.BufferAttribute(a, 3)); const pts = new T.Points(g, new T.PointsMaterial({ map: dotTex(), size: kind === 'rain' ? 0.05 : 0.13, transparent: true, depthWrite: false, color: '#ffffff', opacity: kind === 'rain' ? 0.5 : 0.95, toneMapped: false })); p.add(pts);
    A.push((t, dt) => { for (let i = 0; i < n; i++) { a[i * 3 + 1] -= v[i * 2] * dt; if (kind !== 'rain') a[i * 3] += Math.sin(t * 0.7 + v[i * 2 + 1]) * dt * 0.16; if (a[i * 3 + 1] < 0) a[i * 3 + 1] = 6; } g.attributes.position.needsUpdate = true; });
  }
  function shell(p, o) {
    const ft = o.check ? tileTex(o.floor) : floorTex(o.fkey, o.floor); const f = new T.Mesh(new T.PlaneGeometry(16, 13), new T.MeshStandardMaterial({ map: ft, roughness: 0.92 })); ft.repeat.set(o.check ? 3.2 : 3.9, o.check ? 2.6 : 3.2); f.rotation.x = -Math.PI / 2; f.position.z = 2; f.receiveShadow = true; p.add(f);
    [-1, 1].forEach((s) => { const g = new T.PlaneGeometry(13, 6.4), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 13 * o.scale, uv.getY(i) * 6.4 * o.scale); const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: o.tex || null, color: o.tint || '#fff', roughness: 0.95 })); m.position.set(s * 6.6, 3.2, 2); m.rotation.y = -s * Math.PI / 2; m.receiveShadow = true; p.add(m); box(p, 0.06, 0.24, 13, wood(o.trim), s * 6.55, 0.12, 2, 0.02); });
    const dr = { x: o.door, w: 1.36, y: 0, h: 2.5, door: 1 }; wall(p, 13.2, 6.4, -4.1, o.wins.concat(dr).sort((a, b) => a.x - b.x), o.tex, o.scale, o.tint); o.wins.forEach((w) => windowAt(p, w, -4.0, o.frame, o)); const a0 = dr.x - 0.78, b0 = dr.x + 0.78; box(p, a0 + 6.6, 0.24, 0.07, wood(o.trim), (a0 - 6.6) / 2, 0.12, -3.95, 0.02); box(p, 6.6 - b0, 0.24, 0.07, wood(o.trim), (b0 + 6.6) / 2, 0.12, -3.95, 0.02); return doorAt(p, o.door, o.frame, o.leaf);
  }
  function table(p, x, z, w, d, col) { const g = grp(p, x, 0, z), m = wood(col); box(g, w, 0.1, d, m, 0, 0.97, 0, 0.045); box(g, w - 0.3, 0.14, d - 0.28, m, 0, 0.86, 0, 0.02);[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lathe(g, 'leg', [[0.04, 0], [0.06, 0.06], [0.045, 0.12], [0.075, 0.38], [0.05, 0.56], [0.08, 0.64], [0.075, 0.86]], m, a * (w / 2 - 0.2), 0, b * (d / 2 - 0.17))); blob(g, 0, 0, w * 1.35, d * 1.7, 0.75); return g; }

  /* ---------- rooms ---------- */
  function espresso(c, X) { const e = grp(c, X, 1.2, -0.05), st = M('#d8d2c6', { r: 0.3, m: 0.55 }); box(e, 0.95, 0.55, 0.55, M('#c65c4b', { r: 0.4 }), 0, 0.34, 0, 0.09); box(e, 1.0, 0.07, 0.62, st, 0, 0.66, 0, 0.03); box(e, 0.9, 0.06, 0.6, st, 0, 0.05, 0.04, 0.02);[-0.22, 0.22].forEach((x) => { cyl(e, 0.07, 0.06, 0.1, st, x, 0.25, 0.3); const h = cap(e, 0.022, 0.16, M('#3a2a26'), x, 0.24, 0.42); h.rotation.x = 1.4; });[-0.3, -0.1, 0.1, 0.3].forEach((x, i) => cyl(e, 0.07, 0.055, 0.11, M(['#f5ead2', '#7fa8b3', '#e8b25e', '#f5ead2'][i], { r: 0.4 }), x, 0.75, 0)); }
  function pastries(c, X) { const d = grp(c, X, 1.2, 0.05); box(d, 1.25, 0.06, 0.6, wood('#8a5432'), 0, 0.03, 0, 0.02); box(d, 1.2, 0.5, 0.56, M('#f4f1e6', { a: 0.16, r: 0.1 }), 0, 0.32, 0, 0.05); box(d, 1.25, 0.04, 0.6, wood('#8a5432'), 0, 0.59, 0, 0.02);[-0.42, -0.14, 0.14, 0.42].forEach((x, i) => { if (i % 2) { const b = tor(d, 0.075, 0.05, M('#d9964f', { r: 0.6 }), x, 0.12, 0.08); b.rotation.x = Math.PI / 2; } else { lathe(d, 'bun', [[0.06, 0], [0.085, 0.08], [0.12, 0.1], [0.1, 0.18], [0.001, 0.2]], M('#c98246', { r: 0.7 }), x, 0.06, 0.08); sph(d, 0.03, M('#b5483f', { r: 0.4 }), x, 0.27, 0.08); } }); }
  const CAM = [0.35, 4.55, 12.3, 0.3, 1.4, -0.6];
  const ROOMS = {
    library(p, A) {
      const door = shell(p, { door: 4.95, leaf: '#4f7a6d', fkey: 'lib', floor: ['#b9794a', '#c38453', '#ad6d40', '#cb8e5c'], tex: brickTex(), scale: 0.42, trim: '#7d4b2d', frame: '#e9d8bd', frost: 1, wins: [-2.25, 0.1, 2.45].map((x) => ({ x, w: 1.5, y: 1.15, h: 2.55 })) });
      sky(p, 'forest', -8.4, 2.5); flakes(p, 900, 'snow', A);
      shelf(p, -4.75, -3.5, 0, 2.7, 3.6, 6, '#a9663a', 11, 1); shelf(p, -6.05, -0.9, Math.PI / 2, 3.2, 3.6, 6, '#a9663a', 23, 1); shelf(p, 6.05, -1.2, -Math.PI / 2, 3.4, 2.5, 4, '#a9663a', 31, 1);
      const la = grp(p, -4.0, 0, -2.78); la.rotation.x = -0.16;[-1, 1].forEach((s) => cyl(la, 0.03, 0.03, 3.5, wood('#d69a5e'), s * 0.22, 1.72, 0, 10)); for (let i = 0; i < 7; i++) { const q = cyl(la, 0.022, 0.022, 0.44, wood('#d69a5e'), 0, 0.4 + i * 0.45, 0, 8); q.rotation.z = Math.PI / 2; }
      [-1.08, 1.27, 3.62].forEach((x, i) => { if (i === 1) P.clock(p, x, 2.75, -3.92, A); });
      P.rug(p, 0.3, 0.5, 7, 4.4, rugTex('lib', '#2f5561', '#e0b168', '#8fb3ad')); table(p, 0.3, 0.4, 3.9, 1.35, '#cf9057');
      P.desklamp(p, 1.0, 1.02, 0.36, '#3f7d6d', 2.2); P.stack(p, -0.28, 1.02, 0.74, ['#b5574a', '#39506e', '#d8a24f']);
      P.armchair(p, 4.75, -0.35, -0.75, '#5f8577'); const st = grp(p, 5.25, 0, 0.75); cyl(st, 0.3, 0.3, 0.05, wood('#8a5432'), 0, 0.72, 0); cyl(st, 0.04, 0.06, 0.7, wood('#8a5432'), 0, 0.36, 0); cyl(st, 0.2, 0.22, 0.04, wood('#8a5432'), 0, 0.02, 0); P.desklamp(st, 0, 0.74, 0, '#e9b86c', 2);
      P.plant(p, -2.75, 0, -3.2, 1.55, 1, '#6f8f98'); P.plant(p, 2.45, 1.2, -3.68, 0.6, 0); P.plant(p, -2.6, 1.2, -3.68, 0.55, 3, '#e6d8bd'); P.stack(p, 0.45, 1.2, -3.72, ['#6c8a5e', '#e2c9a0', '#b5574a']);
      const gl = grp(p, -4.6, 3.72, -3.45); cyl(gl, 0.12, 0.16, 0.05, wood('#7d4b2d'), 0, 0.02, 0); sph(gl, 0.24, M('#6ea0ae', { r: 0.5 }), 0, 0.33, 0); tor(gl, 0.27, 0.014, M('#b98a45', { m: 0.6, r: 0.35 }), 0, 0.33, 0);
      P.pendant(p, -1.15, 3.0, 0.1, '#b5673c', 9, A); P.pendant(p, 1.75, 3.0, 0.1, '#b5673c', 9, A);
      return { seat: 0.6, chair: (x, z, r) => P.chair(p, x, z, r, '#b87643', '#4f7a86'), top: 1.02, door, aisle: -2.0, keeper: [[-3.4, -2.55], [-1.7, -3.0]], seats: [[0.3, -0.78, 0, 1, 0, [[1.0, -0.95]]], [-1.1, -0.78, 0.08, 1, 0, [[-0.42, -0.95]]], [1.75, -0.78, -0.12, 1, 0, [[2.45, -0.95]]], [2.85, 0.45, -1.35, 1, 0, [[3.1, -0.4]]], [4.69, -0.28, -0.75, 0, 0.63, [[4.0, 0.35], [3.6, -0.6]]], [-1.1, 1.62, Math.PI, 1, 0, [[-1.85, 1.8], [-3.0, 1.2], [-3.0, -1.0]]], [1.75, 1.62, Math.PI, 1, 0, [[2.5, 1.8], [3.65, 1.3], [3.5, -0.8]]], [-2.25, 0.45, 1.35, 1, 0, [[-2.6, -0.4]]]], light: dn({ bg: '#9db8d8', hemi: ['#fff7ea', '#8a6a52', 1.75], key: ['#fff2dc', 2.1, [4.5, 7, 6]], back: ['#e8f0ff', 1.5, [-2, 5, -8]], exp: 1.02 }, { bg: '#211c2a', hemi: ['#ffd9a8', '#4a2f24', 0.95], key: ['#ffc98c', 1.55, [4.5, 7, 6]], back: ['#8a9ce0', 0.45, [-2, 4, -8]], exp: 1.06 }), cam: CAM };
    },
    cafe(p, A) {
      const door = shell(p, { door: 5.45, leaf: '#c98d5c', fkey: 'cafe', floor: ['#8a5a3e', '#946446', '#7e5037', '#9d6c4c'], tint: '#dcb7a0', scale: 1, trim: '#62897f', frame: '#62897f', frost: 1, cols: 3, rows: 2, wins: [{ x: 0.45, w: 2.2, y: 1.2, h: 2.2 }, { x: 3.0, w: 2.0, y: 1.2, h: 2.2 }] });
      box(p, 11.2, 1.0, 0.06, wood('#7fa79d'), -0.95, 0.62, -3.94, 0.02); for (let i = 0; i < 18; i++) box(p, 0.035, 0.8, 0.03, wood('#62897f'), -6.2 + i * 0.6, 0.62, -3.89, 0.01); box(p, 11.2, 0.08, 0.12, wood('#62897f'), -0.95, 1.15, -3.9, 0.02);
      sky(p, 'town', -8.4, 2.5); flakes(p, 900, 'snow', A);
      const c = grp(p, -4.1, 0, -2.2); box(c, 3.9, 1.1, 0.95, wood('#7fa79d'), 0, 0.56, 0, 0.05); box(c, 4.1, 0.1, 1.12, wood('#d69a5e'), 0, 1.15, 0, 0.04); for (let i = 0; i < 9; i++) box(c, 0.04, 0.9, 0.03, wood('#62897f'), -1.75 + i * 0.437, 0.55, 0.49, 0.01); blob(c, 0, 0.2, 5.2, 2.3, 0.7);
      espresso(c, -0.75); pastries(c, 0.85);
      const b = grp(p, -4.2, 3.0, -3.9); box(b, 1.9, 1.45, 0.07, wood('#8a5432'), 0, 0, 0, 0.03); const bt = new T.Mesh(new T.PlaneGeometry(1.72, 1.28), new T.MeshStandardMaterial({ map: boardTex(), roughness: 1 })); bt.position.z = 0.04; b.add(bt);
      [[-5.9, 2.5], [-2.5, 2.5]].forEach(([x, y], k) => { box(p, 1.1, 0.07, 0.34, wood('#d69a5e'), x, y, -3.78, 0.02); for (let i = 0; i < 4; i++) cyl(p, 0.085, 0.085, 0.22, M(['#f5ead2', '#c97b58', '#7fa8b3', '#e8b25e'][(i + k) % 4], { r: 0.5 }), x - 0.38 + i * 0.25, y + 0.145, -3.78); });
      P.rug(p, 0.4, 0.5, 5.4, 4.2, rugTex('cafe', '#7a3b3a', '#e9b96e', '#d88f74'));
      const tb = (x, z, r) => { const g = grp(p, x, 0, z); cyl(g, r, r, 0.09, wood('#d69a5e'), 0, 0.97, 0, 56); cyl(g, r * 0.97, r * 0.9, 0.05, wood('#a86b3c'), 0, 0.91, 0, 56); cyl(g, 0.08, 0.1, 0.9, M('#3a3434', { r: 0.5, m: 0.4 }), 0, 0.46, 0); cyl(g, r * 0.42, r * 0.5, 0.06, M('#3a3434', { r: 0.5, m: 0.4 }), 0, 0.03, 0); blob(g, 0, 0, r * 3, r * 3, 0.7); }; tb(0.35, 0.42, 1.28); tb(4.15, -0.7, 0.72); tb(-3.6, 0.55, 0.72);
      P.plant(p, 0.35, 1.02, 0.5, 0.4, 3, '#e6d8bd'); P.plant(p, 6.0, 0, -1.6, 1.7, 1, '#c97b58'); P.plant(p, 1.8, 0, -3.6, 1.1, 0, '#f1e2c8'); P.plant(p, -0.4, 1.25, -3.65, 0.5, 2, '#f1e2c8');
      P.hang(p, -1.35, 3.0, -2.6, 0.9, A); P.hang(p, 2.35, 3.15, -3.0, 0.85, A);
      const wire = []; for (let i = 0; i <= 18; i++) { const x = -6.4 + i * 0.72, y = 3.72 - Math.abs(Math.sin((i / 18) * Math.PI * 3)) * 0.34; wire.push(new T.Vector3(x, y, -2.1)); if (i % 1 === 0) { sph(p, 0.055, M('#fff0cc', { e: '#ffd183', ei: dn(0.25, 2.6) }), x, y - 0.08, -2.1); glow(p, x, y - 0.08, -2.1, 0.62, '#ffb85e', 0.42); } } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(wire), 90, 0.01, 5), M('#2d2320'), 0, 0, 0, p);
      P.pendant(p, -0.75, 3.02, 0.1, '#e0b05a', 10, A); P.pendant(p, 1.65, 3.02, 0.1, '#e0b05a', 10, A); P.pendant(p, -4.1, 2.9, -2, '#e0b05a', 6, A);
      return { seat: 0.6, chair: (x, z, r) => P.chair(p, x, z, r, '#a86b3c', '#c97b58'), top: 1.02, keeper: [[-5.2, -3.15], [-3.0, -3.15]], keeperY: 0.28, door, aisle: -2.75, seats: [[0.35, -1.12, 0, 1, 0, [[1.0, -1.45]]], [-1.02, -0.5, 0.72, 1, 0, [[-0.75, -1.5]]], [1.75, -0.45, -0.78, 1, 0, [[2.1, -1.2]]], [4.05, -1.65, 0.0, 1, 0, [[4.75, -1.8]]], [3.05, -0.35, 1.2, 1, 0, [[2.75, -1.2]]], [-0.45, 1.85, Math.PI - 0.3, 1, 0, [[-1.2, 1.9], [-2.0, 1.0], [-1.95, -1.0]]], [1.2, 1.85, Math.PI + 0.3, 1, 0, [[1.95, 1.9], [2.35, 1.0], [2.3, -1.2]]], [-3.6, -0.42, 0, 1, 0, [[-2.85, -0.5], [-2.0, -1.2]]], [-4.55, 0.6, 1.5, 1, 0, [[-4.5, 1.4], [-2.6, 1.5], [-2.2, -1.0]]]], light: dn({ bg: '#a6c6e2', hemi: ['#fff5e8', '#7a5848', 1.7], key: ['#fff0d8', 2.1, [5, 7, 6]], back: ['#e8f0ff', 1.5, [-2, 5, -8]], exp: 1.02 }, { bg: '#2a2036', hemi: ['#ffd6ad', '#5d3a36', 1.2], key: ['#ffc98f', 1.95, [5, 7, 6]], back: ['#b6b4ea', 0.7, [-2, 4, -8]], exp: 1.02 }), cam: CAM };
    },
    lounge(p, A) {
      const door = shell(p, { door: -5.1, leaf: '#e58a6f', fkey: 'lounge', check: 1, floor: ['#f1dcc6', '#d98f7f'], tint: '#6f8fa6', scale: 1, trim: '#f1d9b8', frame: '#f1d9b8', frost: 1, cols: 4, rows: 2, wins: [{ x: -0.35, w: 4.2, y: 1.35, h: 2.1 }] });
      sky(p, 'town', -8.4, 2.5); flakes(p, 900, 'snow', A);
      const pnk = wood('#e58a6f'), crm = wood('#f1d9b8'), c = grp(p, 4.5, 0, -2.35); box(c, 3.5, 1.1, 0.95, pnk, 0, 0.56, 0, 0.05); box(c, 3.7, 0.1, 1.12, crm, 0, 1.15, 0, 0.04); for (let i = 0; i < 8; i++) box(c, 0.05, 0.92, 0.04, crm, -1.55 + i * 0.443, 0.55, 0.48, 0.015); blob(c, 0, 0.2, 4.8, 2.3, 0.7); espresso(c, 0.95); pastries(c, -0.75);
      [2.2, 3.0].forEach((y, k) => { box(p, 3.0, 0.07, 0.36, crm, 4.5, y, -3.78, 0.02); for (let i = 0; i < 9; i++) { if ((i + k) % 4 === 3) P.plant(p, 3.2 + i * 0.33, y + 0.03, -3.78, 0.42, 2, '#f1e2c8'); else cyl(p, 0.085, 0.085, 0.22, M(['#f5ead2', '#e58a6f', '#8fb3c2', '#f0c062'][(i * 3 + k) % 4], { r: 0.5 }), 3.2 + i * 0.33, y + 0.145, -3.78); } });
      /* arcade cabinet */
      const ac = grp(p, -3.25, 0, -3.45, 0.08), am = M('#8a5a86', { r: 0.6 }), ay = M('#f0c062', { r: 0.5 }); box(ac, 1.0, 1.0, 0.8, am, 0, 0.5, 0, 0.06); const up = box(ac, 1.0, 1.3, 0.5, am, 0, 1.6, -0.13, 0.06); box(ac, 1.04, 0.32, 0.66, ay, 0, 2.28, -0.04, 0.06); const cp = box(ac, 0.96, 0.08, 0.42, ay, 0, 1.03, 0.28, 0.03); cp.rotation.x = 0.22; const sc = new T.Mesh(new T.PlaneGeometry(0.76, 0.62), new T.MeshBasicMaterial({ map: arcadeTex() })); sc.position.set(0, 1.62, 0.13); ac.add(sc); cyl(ac, 0.015, 0.015, 0.14, M('#3a3434'), -0.22, 1.13, 0.3, 8); sph(ac, 0.05, M('#d9564a', { r: 0.4 }), -0.22, 1.21, 0.3);[0.08, 0.22, 0.34].forEach((x, i) => cyl(ac, 0.042, 0.042, 0.05, M(['#8fd0c0', '#d9564a', '#f5ead2'][i], { r: 0.4 }), x, 1.085, 0.31 - (i % 2) * 0.05)); glow(ac, 0, 1.6, 0.5, 2.0, '#8fd0ff', 0.22); blob(ac, 0, 0.1, 1.7, 1.6, 0.6);
      /* jukebox */
      const jb = grp(p, 2.2, 0, -3.4), jm = wood('#a85a3e'); box(jb, 0.95, 1.15, 0.6, jm, 0, 0.58, 0, 0.08); const jt = cyl(jb, 0.475, 0.475, 0.6, jm, 0, 1.15, 0, 40); jt.rotation.x = Math.PI / 2;[['#ffcf6e', 0.4], ['#ff8f7a', 0.31], ['#8fd8d0', 0.22]].forEach(([col, r]) => { const t = tor(jb, r, 0.032, M(col, { e: col, ei: 0.9 }), 0, 1.15, 0.31, Math.PI); t.castShadow = false;[-1, 1].forEach((s) => { const q = cyl(jb, 0.032, 0.032, 0.5, M(col, { e: col, ei: 0.9 }), s * r, 0.9, 0.31, 10); q.castShadow = false; }); }); box(jb, 0.74, 0.34, 0.05, M('#f5ead2', { r: 0.5 }), 0, 0.42, 0.3, 0.03); glow(jb, 0, 1.15, 0.5, 2.2, '#ffb07a', 0.32); blob(jb, 0, 0.1, 1.6, 1.4, 0.6);
      P.rug(p, -0.2, 0.55, 5.6, 4.2, rugTex('lounge', '#3f6178', '#f0c062', '#e58a6f'));
      const tb = (x, z, r) => { const g = grp(p, x, 0, z); cyl(g, r, r, 0.09, wood('#f1d9b8'), 0, 0.97, 0, 56); cyl(g, r * 0.97, r * 0.9, 0.05, wood('#c98d5c'), 0, 0.91, 0, 56); cyl(g, 0.08, 0.1, 0.9, M('#3a3434', { r: 0.5, m: 0.4 }), 0, 0.46, 0); cyl(g, r * 0.42, r * 0.5, 0.06, M('#3a3434', { r: 0.5, m: 0.4 }), 0, 0.03, 0); blob(g, 0, 0, r * 3, r * 3, 0.7); }; tb(-0.2, 0.5, 1.2); tb(3.95, 0.75, 0.78);
      /* checkers on the big table, cards on the small one */
      const bd = grp(p, -0.2, 1.02, 0.45, 0.12); box(bd, 0.86, 0.04, 0.86, wood('#7d4b2d'), 0, 0.02, 0, 0.015); const bt = new T.Mesh(new T.PlaneGeometry(0.78, 0.78), new T.MeshStandardMaterial({ map: checkTex(), roughness: 0.8 })); bt.rotation.x = -Math.PI / 2; bt.position.y = 0.042; bt.receiveShadow = true; bd.add(bt); [[0, 0, 0], [2, 0, 0], [5, 1, 0], [3, 1, 0], [1, 3, 0], [6, 2, 0], [4, 4, 1], [2, 6, 1], [7, 5, 1], [5, 7, 1], [1, 7, 1], [3, 5, 1]].forEach(([x, z, k]) => cyl(bd, 0.038, 0.038, 0.026, M(k ? '#f7ead2' : '#c9493f', { r: 0.4 }), (x - 3.5) * 0.0975, 0.058, (z - 3.5) * 0.0975, 20));
      [[-0.16, 0.2, 0.3], [-0.02, 0.16, 0.05], [0.12, 0.2, -0.2], [0.02, -0.16, 1.4]].forEach(([x, z, r], i) => { const k = box(p, 0.13, 0.008, 0.19, M(i === 3 ? '#c9493f' : '#fbf4e4'), 3.95 + x, 1.022 + i * 0.003, 0.75 + z, 0.003); k.rotation.y = r; });
      /* sofa and low table */
      const sf = grp(p, -3.9, 0, -0.7, 0.45), sm = M('#e07f68', { r: 1, fuzz: 1 }); box(sf, 2.35, 0.36, 1.0, sm, 0, 0.32, 0, 0.13); const sb = box(sf, 2.35, 1.0, 0.32, sm, 0, 0.76, -0.42, 0.15); sb.rotation.x = -0.12;[-1, 1].forEach((s) => { box(sf, 0.26, 0.6, 0.98, sm, s * 1.16, 0.44, 0.02, 0.125); box(sf, 0.98, 0.16, 0.74, M('#e07f68', { r: 1, knit: 1 }), s * 0.5, 0.53, 0.08, 0.075); }); const pl = box(sf, 0.42, 0.42, 0.16, M('#f0c062', { r: 1, knit: 1 }), 0.0, 0.8, -0.16, 0.075); pl.rotation.set(-0.3, 0, 0.5);[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, q]) => cyl(sf, 0.04, 0.03, 0.16, wood('#7a4a2c'), a * 1.0, 0.08, q * 0.38, 10)); blob(sf, 0, 0, 3.4, 1.8, 0.7);
      const lt = grp(p, -3.35, 0, 0.65, 0.45); box(lt, 1.3, 0.08, 0.62, wood('#c98d5c'), 0, 0.46, 0, 0.035);[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, q]) => cyl(lt, 0.035, 0.028, 0.44, wood('#c98d5c'), a * 0.54, 0.22, q * 0.22, 10)); P.mug(lt, -0.35, 0.5, 0.02, '#f1e2c8', A); P.mug(lt, 0.3, 0.5, 0.08, '#8fb3c2', A); P.stack(lt, 0.0, 0.5, -0.05, ['#8a5a86', '#f0c062']); blob(lt, 0, 0, 1.9, 1.1, 0.5);
      P.plant(p, -6.05, 0, -2.2, 1.7, 1, '#f0c062'); P.plant(p, -2.35, 0, -3.6, 1.1, 0, '#f1e2c8'); P.plant(p, 6.05, 0, 0.2, 1.8, 0, '#e58a6f'); P.hang(p, -2.65, 3.5, -2.8, 0.9, A); P.hang(p, 1.95, 3.6, -2.9, 0.85, A);
      const wire = []; for (let i = 0; i <= 20; i++) { const x = -6.5 + i * 0.65, y = 4.35 - Math.abs(Math.sin((i / 20) * Math.PI * 4)) * 0.4; wire.push(new T.Vector3(x, y, -1.6)); const col = ['#ffcf6e', '#ff9f87', '#9fe0d6'][i % 3]; sph(p, 0.07, M(col, { e: col, ei: dn(0.2, 1.5) }), x, y - 0.09, -1.6); glow(p, x, y - 0.09, -1.6, 0.7, col, 0.34); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(wire), 90, 0.01, 5), M('#2d2320'), 0, 0, 0, p);
      P.pendant(p, -0.2, 3.35, 0.2, '#f0c062', 12, A); P.pendant(p, 3.95, 3.2, 0.5, '#f0c062', 7, A); P.pendant(p, -3.7, 3.2, 0.0, '#f0c062', 7, A);
      return { seat: 0.6, chair: (x, z, r) => P.chair(p, x, z, r, '#c98d5c', '#f0c062'), top: 1.02, door, aisle: -2.25, keeper: [[3.6, -3.2], [5.4, -3.2]], keeperY: 0.28, seats: [[-0.2, -1.0, 0, 1, 0, [[-0.95, -1.2]]], [-1.65, 0.35, 1.35, 1, 0, [[-1.8, -0.6]]], [1.25, 0.35, -1.35, 1, 0, [[1.4, -0.7]]], [-4.32, -0.43, 0.45, 0, 0.62, [[-3.75, 0.35], [-2.5, 0.1], [-2.3, -1.4]]], [2.6, -1.15, -0.4, 0, 0.001, [[1.9, -1.9]]], [-3.4, -0.83, 0.45, 0, 0.62, [[-2.75, -0.1], [-2.2, -1.2]]], [3.95, -0.28, 0, 1, 0, [[3.2, 0.1], [2.1, 0.0], [1.9, -1.4]]], [4.98, 0.8, -1.5, 1, 0, [[4.9, 1.7], [2.7, 1.5], [2.1, 0.0], [1.9, -1.4]]]], light: dn({ bg: '#a6c6e2', hemi: ['#fff6ec', '#6a6078', 1.85], key: ['#fff2dc', 2.1, [-4, 8, 6]], back: ['#eaf2ff', 1.5, [2, 5, -8]], exp: 1.03 }, { bg: '#2a2440', hemi: ['#ffdcc4', '#4c4660', 1.45], key: ['#ffd3a2', 1.95, [-4, 8, 6]], back: ['#b6b4ea', 0.7, [2, 4, -8]], exp: 1.05 }), cam: CAM };
    },
    plants(p, A) {
      const door = shell(p, { door: 4.75, leaf: '#e0a64a', fkey: 'plants', floor: ['#c9b394', '#d1bd9f', '#bfa887', '#d8c6aa'], tint: '#e8dfc6', scale: 1, trim: '#6d8f7c', frame: '#7fa28d', cols: 3, rows: 3, wins: [{ x: -4.6, w: 2.7, y: 0.95, h: 3.1 }, { x: -1.45, w: 2.7, y: 0.95, h: 3.1 }, { x: 1.7, w: 2.7, y: 0.95, h: 3.1 }] });
      sky(p, 'garden', -8.4, 2.5); flakes(p, 160, 'rain', A);
      const tier = (x, z, ry, w) => { const g = grp(p, x, 0, z, ry);[0, 1, 2].forEach((i) => { box(g, w, 0.07, 0.46, wood('#c98d5c'), 0, 0.5 + i * 0.62, 0.45 - i * 0.4, 0.02);[-1, 1].forEach((s) => box(g, 0.08, 0.5 + i * 0.62, 0.08, wood('#a86b3c'), s * (w / 2 - 0.1), (0.5 + i * 0.62) / 2, 0.45 - i * 0.4, 0.02)); const n = Math.floor(w / 0.48); for (let k = 0; k < n; k++) P.plant(g, -w / 2 + 0.3 + k * ((w - 0.55) / (n - 1)), 0.53 + i * 0.62, 0.45 - i * 0.4, 0.78 + ((k * 7 + i * 3) % 4) * 0.1, (k + i * 2 + Math.round(x)) & 3, ['#c97b58', '#e6d8bd', '#7fa8b3', '#d99a6c', '#8c9f7c'][(k * 2 + i) % 5]); }); blob(g, 0, 0.1, w * 1.3, 2.2, 0.5); }; tier(-4.5, -2.9, 0.22, 3.3); tier(6.0, -0.5, -1.5, 2.8);
      P.rug(p, 0.3, 0.5, 6.4, 4.2, rugTex('plants', '#b9c9a4', '#f4ead0', '#7f9c78')); table(p, 0.3, 0.4, 3.9, 1.35, '#dba774');
      P.plant(p, -0.22, 1.02, 0.7, 0.5, 3, '#7fa8b3');
      const w = grp(p, 0.98, 1.02, 0.4, 0.5), wm = M('#e0a64a', { r: 0.4, m: 0.3 }); cyl(w, 0.13, 0.15, 0.24, wm, 0, 0.12, 0); const sp = cyl(w, 0.02, 0.035, 0.32, wm, 0.2, 0.18, 0, 12); sp.rotation.z = -0.9; tor(w, 0.12, 0.016, wm, -0.1, 0.18, 0);
      const ct = grp(p, 3.6, 0, 0.0, -0.3);[0.14, 0.34, 0.54].forEach((y) => [-1, 1].forEach((s) => { box(ct, 0.72, 0.14, 0.05, wood('#c98d5c'), 0, y, s * 0.3, 0.015); const q = box(ct, 0.62, 0.14, 0.05, wood('#c98d5c'), s * 0.34, y, 0, 0.015); q.rotation.y = Math.PI / 2; })); blob(ct, 0, 0, 1.4, 1.3, 0.5);
      P.plant(p, -2.75, 0, -1.9, 1.75, 1, '#c97b58'); P.plant(p, 3.45, 0, -3.55, 1.5, 0, '#7fa8b3'); P.plant(p, -5.3, 0, 0.2, 1.8, 0, '#e6d8bd');
      P.hang(p, -2.95, 2.75, -1.8, 1.05, A); P.hang(p, -0.95, 3.1, -2.4, 0.95, A); P.hang(p, 1.5, 3.0, -2.2, 1.05, A); P.hang(p, 3.55, 2.85, -1.6, 1.1, A); P.pendant(p, 0.35, 3.1, 0.1, '#f1e2c8', 6, A);
      return { seat: 0.6, chair: (x, z, r) => P.stool(p, x, z, '#a86b3c', '#e0a64a', 0.56), top: 1.02, keeper: [[-3.5, -1.5], [-1.9, -2.3]], door, aisle: -1.95, seats: [[0.3, -0.78, 0, 1, 0, [[1.0, -0.95]]], [-1.1, -0.78, 0.08, 1, 0, [[-0.42, -0.95]]], [1.75, -0.78, -0.12, 1, 0, [[2.45, -0.95]]], [3.6, 0.0, -1.2, 0, 0.62, [[3.5, -0.9]]], [-2.15, 0.55, 1.25, 1, 0, [[-2.3, -0.5]]], [-1.1, 1.62, Math.PI, 1, 0, [[-1.85, 1.8], [-3.0, 1.4], [-2.9, -0.8]]], [1.75, 1.62, Math.PI, 1, 0, [[2.5, 1.8], [2.75, 1.0], [2.75, -0.8]]]], light: dn({ bg: '#b8d0c4', hemi: ['#fff6dc', '#94a380', 1.75], key: ['#fff0cb', 2.1, [-4.5, 8, 5]], back: ['#e8f6ff', 1.0, [3, 5, -8]], exp: 0.98 }, { bg: '#1c2432', hemi: ['#ffdcae', '#3a4636', 1.0], key: ['#ffcf98', 1.6, [-4.5, 8, 5]], back: ['#8aa0d8', 0.45, [3, 5, -8]], exp: 1.06 }), cam: CAM };
    },
    /* a night-train study carriage: the countryside rolls past and the whole car rocks a little */
    train(p, A) {
      const wins = [-4.55, -2.15, 0.25, 2.65].map((x) => ({ x, w: 1.9, y: 1.15, h: 1.85 }));
      const door = shell(p, { door: 4.95, leaf: '#7a3b3a', fkey: 'train', floor: ['#6e4630', '#77503a', '#664029', '#805a40'], tint: '#efe3cc', scale: 1, trim: '#7d4b2d', frame: '#c9a065', cols: 1, rows: 1, wins });
      /* the view: a still sky, then far, middle and near strips scrolling at their own pace */
      const strip = (tex, z, speed, sky) => { const m = new T.Mesh(new T.PlaneGeometry(26, RAIL_H), new T.MeshBasicMaterial({ map: tex, toneMapped: false, color: dn('#ffffff', sky ? '#ffffff' : '#c9c4dc'), transparent: !sky, depthWrite: !!sky })); m.position.set(0.3, RAIL_TOP - RAIL_H / 2, z); p.add(m); if (speed) A.push((t, dt) => { tex.offset.x = (tex.offset.x + dt * speed) % 1; }); };
      strip(railSky(), -9.4, 0, 1); strip(railFar(), -8.8, 0.003); strip(railMid(), -7.4, 0.016); strip(railNear(), -5.9, 0.085);
      /* green panelling under the windows, with a brass rail */
      const brass = M('#c9a050', { r: 0.35, m: 0.6 }), panel = wood('#4a6b5c');
      box(p, 10.75, 1.1, 0.07, panel, -1.23, 0.55, -3.95, 0.02); const rail = cyl(p, 0.035, 0.035, 10.75, brass, -1.23, 1.12, -3.9, 12); rail.rotation.z = Math.PI / 2;
      for (let i = 0; i < 14; i++) box(p, 0.035, 0.85, 0.03, wood('#3c5a4c'), -6.3 + i * 0.77, 0.52, -3.9, 0.01);
      [-1, 1].forEach((s) => box(p, 0.07, 1.1, 13, panel, s * 6.55, 0.55, 2, 0.02));
      /* roller blinds, half down */
      wins.forEach((w) => { box(p, w.w + 0.05, 0.42, 0.03, M('#e8c98a', { knit: 1, r: 1 }), w.x, w.y + w.h - 0.24, -3.86, 0.01); const r = cyl(p, 0.04, 0.04, w.w + 0.15, wood('#7d4b2d'), w.x, w.y + w.h - 0.02, -3.84, 10); r.rotation.z = Math.PI / 2; sph(p, 0.04, brass, w.x, w.y + w.h - 0.5, -3.84); });
      /* luggage rack with suitcases */
      [-3.62, -3.32].forEach((z) => { const q = cyl(p, 0.028, 0.028, 10.2, brass, -1.25, 3.42, z, 10); q.rotation.z = Math.PI / 2; });
      for (let i = 0; i < 6; i++) box(p, 0.05, 0.32, 0.62, brass, -6.1 + i * 1.95, 3.3, -3.6, 0.015);
      [[-5.6, 0.85, 0.42, '#8a5432'], [-4.55, 0.6, 0.34, '#4f7a86'], [-2.4, 0.95, 0.46, '#b5574a'], [-1.45, 0.55, 0.3, '#e8b25e'], [0.9, 0.8, 0.4, '#6d8f7c'], [2.5, 0.7, 0.36, '#8b5f79'], [3.3, 0.5, 0.3, '#f1e2c8']].forEach(([x, w, h, c]) => { const s = box(p, w, h, 0.5, M(c, { r: 0.6 }), x, 3.45 + h / 2, -3.48, 0.06); s.rotation.y = (x * 7) % 0.12; box(p, w + 0.02, 0.05, 0.52, M('#3a2a26', { r: 0.5 }), x, 3.45 + h * 0.55, -3.48, 0.01); const hd = tor(p, 0.08, 0.018, M('#3a2a26'), x, 3.47 + h, -3.48, Math.PI); hd.castShadow = false; });
      const hat = cyl(p, 0.26, 0.26, 0.3, M('#e58a6f', { r: 0.7 }), -0.4, 3.6, -3.48, 28); hat.castShadow = true; cyl(p, 0.265, 0.265, 0.05, M('#f1e2c8'), -0.4, 3.62, -3.48, 28);
      /* station clock over the door, route map on the right wall */
      P.clock(p, 4.95, 3.3, -3.92, A);
      const map = grp(p, 6.48, 2.25, -0.4, -Math.PI / 2); box(map, 2.0, 1.5, 0.06, wood('#7d4b2d'), 0, 0, 0, 0.02); const mt = new T.Mesh(new T.PlaneGeometry(1.86, 1.36), new T.MeshStandardMaterial({ map: routeTex(), roughness: 1 })); mt.position.z = 0.035; map.add(mt);
      /* study table, lamps and books */
      P.rug(p, 0.3, 0.5, 7, 4.4, rugTex('train', '#6b2f36', '#e0b168', '#4f7a86')); table(p, 0.3, 0.4, 3.9, 1.35, '#8a4f30');
      P.desklamp(p, 1.0, 1.02, 0.36, '#3f7d6d', 2.2); P.stack(p, -0.28, 1.02, 0.74, ['#39506e', '#b5574a', '#e8b25e']);
      /* a plush first-class seat on the right, a tea trolley on the left */
      P.armchair(p, 4.75, -0.35, -0.75, '#8b3a3f'); const st = grp(p, 5.25, 0, 0.75); cyl(st, 0.3, 0.3, 0.05, wood('#8a5432'), 0, 0.72, 0); cyl(st, 0.04, 0.06, 0.7, wood('#8a5432'), 0, 0.36, 0); cyl(st, 0.2, 0.22, 0.04, wood('#8a5432'), 0, 0.02, 0); P.desklamp(st, 0, 0.74, 0, '#e9b86c', 2);
      const tr = grp(p, -4.9, 0, -2.1, 0.25), tw = wood('#a86b3c'); [0.22, 0.86].forEach((y) => box(tr, 1.2, 0.06, 0.62, tw, 0, y, 0, 0.02)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { cyl(tr, 0.025, 0.025, 0.86, brass, a * 0.56, 0.46, b * 0.27, 8); const wh = cyl(tr, 0.07, 0.07, 0.04, M('#2d2320'), a * 0.5, 0.07, b * 0.27, 16); wh.rotation.x = Math.PI / 2; });
      const pot = lathe(tr, 'teapot', [[0.001, 0], [0.12, 0.01], [0.17, 0.1], [0.15, 0.2], [0.08, 0.24], [0.04, 0.28], [0.001, 0.29]], M('#f5ead2', { r: 0.35 }), -0.25, 0.89, 0); pot.castShadow = true; const sp = cyl(tr, 0.02, 0.035, 0.18, M('#f5ead2', { r: 0.35 }), -0.07, 0.99, 0, 10); sp.rotation.z = -0.9;
      P.mug(tr, 0.2, 0.89, -0.12, '#4f7a86', A); P.mug(tr, 0.42, 0.89, 0.1, '#e0776b'); pastries(tr, 0); tr.children.slice(-1)[0].position.set(0.05, 0.25, 0); tr.children.slice(-1)[0].scale.setScalar(0.8); blob(tr, 0, 0, 1.8, 1.2, 0.5);
      P.plant(p, -6.0, 0, -3.2, 1.4, 1, '#7d4b2d'); P.plant(p, 6.0, 0, -2.9, 1.3, 0, '#4a6b5c');
      P.pendant(p, -1.15, 3.0, 0.1, '#c9a050', 9, A); P.pendant(p, 1.75, 3.0, 0.1, '#c9a050', 9, A);
      /* the clickety-clack sway of the carriage */
      A.push((t) => { p.position.y = Math.abs(Math.sin(t * 4.2)) * 0.006; p.rotation.z = Math.sin(t * 0.8) * 0.002; });
      return { seat: 0.6, chair: (x, z, r) => P.chair(p, x, z, r, '#7d4b2d', '#8b3a3f'), top: 1.02, door, aisle: -2.0, keeper: [[-3.4, -2.55], [-1.7, -3.0]], seats: [[0.3, -0.78, 0, 1, 0, [[1.0, -0.95]]], [-1.1, -0.78, 0.08, 1, 0, [[-0.42, -0.95]]], [1.75, -0.78, -0.12, 1, 0, [[2.45, -0.95]]], [2.85, 0.45, -1.35, 1, 0, [[3.1, -0.4]]], [4.69, -0.28, -0.75, 0, 0.63, [[4.0, 0.35], [3.6, -0.6]]], [-1.1, 1.62, Math.PI, 1, 0, [[-1.85, 1.8], [-3.0, 1.2], [-3.0, -1.0]]], [1.75, 1.62, Math.PI, 1, 0, [[2.5, 1.8], [3.65, 1.3], [3.5, -0.8]]], [-2.25, 0.45, 1.35, 1, 0, [[-2.6, -0.4]]]], light: dn({ bg: '#a6c6e2', hemi: ['#fff6e6', '#7a5a46', 1.75], key: ['#fff1d8', 2.1, [4.5, 7, 6]], back: ['#eaf2ff', 1.5, [-2, 5, -8]], exp: 1.02 }, { bg: '#1c1a2e', hemi: ['#ffd8a6', '#4a3030', 1.0], key: ['#ffc98c', 1.6, [4.5, 7, 6]], back: ['#8a90d8', 0.5, [-2, 4, -8]], exp: 1.06 }), cam: CAM };
    },
    /* a cafe balcony one floor above a city street: buildings across the road, people and cars going by */
    balcony(p, A) {
      const Y0 = -2.4, R = rng(42), brass = M('#c9a050', { r: 0.35, m: 0.6 }), iron = M('#2d3a35', { r: 0.5, m: 0.3 });
      /* sky, far skyline, then the street */
      const flat = (tex, w, h, x, y, z, tint) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false, color: tint || '#fff' })); m.position.set(x, y, z); p.add(m); return m; };
      flat(citySky(), 420, 44, 0, 6, -95); const sl = flat(skylineTex(), 190, 46, 0, 18.5, -70); sl.material.transparent = true;
      const road = new T.Mesh(new T.PlaneGeometry(90, 18), M(dn('#6b6a72', '#3a3a46'), { r: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, Y0, -8.5); road.receiveShadow = true; p.add(road);
      [[-5.6, 5.4], [-15.1, 2.2]].forEach(([z, d]) => { box(p, 90, 0.16, d, M(dn('#c9c2b6', '#6a6670'), { r: 0.95 }), 0, Y0 + 0.08, z, 0.02); box(p, 90, 0.18, 0.18, M(dn('#e2dccf', '#7d7884')), 0, Y0 + 0.09, z + (z < -9 ? d / 2 : -d / 2), 0.03); });
      for (let x = -44; x < 44; x += 3) box(p, 1.4, 0.012, 0.13, M(dn('#f4eedc', '#bdb7a0'), { r: 0.6 }), x, Y0 + 0.006, -12.1, 0.004);
      for (let i = 0; i < 7; i++) box(p, 0.45, 0.012, 2.6, M(dn('#f4eedc', '#bdb7a0'), { r: 0.6 }), -8.2 + i * 0.8, Y0 + 0.007, -12.1, 0.004);
      /* buildings across the road, each with its own painted front */
      const pal = ['#e8b8a0', '#d9c3a0', '#a9c0c8', '#c9a7b8', '#e5d3b3', '#9fb39a', '#d99a7a', '#b8b0d6', '#e2c37a', '#9fb6c9'];
      for (let x = -30, i = 0; x < 30; i++) {
        const w = 3.8 + R() * 2.2, h = 5.4 + R() * 4.6, col = pal[i % pal.length], cx = x + w / 2, g = grp(p, cx, Y0, -17.9);
        const nc = NIGHT ? new T.Color(col).multiply(new T.Color('#8d88ad')).getStyle() : col; box(g, w, h, 3.2, M(nc, { r: 0.92 }), 0, h / 2, 0, 0.04); box(g, w + 0.16, 0.22, 3.36, M(new T.Color(col).multiplyScalar(0.78).getStyle()), 0, h + 0.05, 0, 0.03);
        const tx = facadeTex(i, w, h, col, R() > 0.5 ? '#f4ead8' : '#5a4a40', ['#b5574a', '#2f6b5c', '#e0a64a', '#39506e', '#8b5f79'][i % 5]);
        const f = new T.Mesh(new T.PlaneGeometry(w - 0.06, h - 0.06), new T.MeshStandardMaterial({ map: tx[0], color: dn('#ffffff', '#8d88ad'), emissiveMap: tx[1], emissive: '#ffffff', emissiveIntensity: dn(0, 1.25), roughness: 0.9 })); f.position.set(0, h / 2, 1.62); f.receiveShadow = true; g.add(f);
        if (R() > 0.55) { cyl(g, 0.45, 0.45, 0.9, M('#8a6a52', { r: 0.8 }), w * 0.2, h + 0.75, -0.6); [-1, 1].forEach((s) => cyl(g, 0.04, 0.04, 0.6, iron, w * 0.2 + s * 0.3, h + 0.2, -0.6, 8)); }
        else if (R() > 0.4) box(g, 0.4, 0.9, 0.4, M('#9a5a46'), -w * 0.25, h + 0.45, -0.4, 0.03);
        x += w + (R() > 0.7 ? 0.35 : 0);
      }
      /* trees and street lamps on the far pavement */
      for (const x of [-12.5, -6.5, -0.5, 5.5, 11.5]) {
        const lp = grp(p, x, Y0 + 0.16, -14.25); cyl(lp, 0.07, 0.1, 4.4, iron, 0, 2.2, 0, 10); const arm = cyl(lp, 0.035, 0.035, 0.9, iron, 0, 4.25, 0.42, 8); arm.rotation.x = Math.PI / 2;
        box(lp, 0.42, 0.22, 0.42, iron, 0, 4.12, 0.85, 0.05); sph(lp, 0.13, M('#fff3d6', { e: '#ffd38a', ei: dn(0.2, 3) }), 0, 3.98, 0.85); glow(lp, 0, 3.95, 0.85, 3.4, '#ffc46e', 0.85);
        if (NIGHT) { const pool = new T.Mesh(memo('pl', () => new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ map: glowTex(), color: '#ffcf80', transparent: true, opacity: 0.32, depthWrite: false, blending: T.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; pool.position.set(x, Y0 + 0.02, -13.3); pool.scale.set(4.2, 3.6, 1); p.add(pool); }
        const tr = grp(p, x + 3, Y0 + 0.16, -14.6); cyl(tr, 0.09, 0.13, 1.8, wood('#6a4a34'), 0, 0.9, 0, 10); [[0, 2.2, 0, 0.9], [0.5, 1.9, 0.2, 0.62], [-0.5, 1.95, -0.1, 0.66], [0.1, 2.7, -0.1, 0.62]].forEach(([a, b, c2, s]) => sph(tr, s, M(dn('#6a9a5d', '#2c4a3c'), { r: 0.8 }), a, b, c2));
      }
      /* cars: two lanes, wrapping round the ends of the street */
      const cars = ['#e0776b', '#f0c062', '#7fa8b3', '#f4ead8', '#8b5f79', '#6d8f7c'];
      [[-11.4, 1], [-12.8, -1]].forEach(([z, dir], lane) => { for (let k = 0; k < 3; k++) {
        const g = grp(p, -26 + k * 17 + lane * 8, Y0, z, dir > 0 ? 0 : Math.PI); g.userData.dyn = 1; const col = cars[(k * 2 + lane) % cars.length];
        box(g, 2.0, 0.5, 1.0, M(col, { r: 0.45, m: 0.1 }), 0, 0.5, 0, 0.16); box(g, 1.1, 0.42, 0.9, M(dn('#cfe3ee', '#2c3550'), { r: 0.2, m: 0.3 }), -0.12, 0.92, 0, 0.14); box(g, 1.14, 0.06, 0.94, M(col, { r: 0.45 }), -0.12, 1.14, 0, 0.03);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const wl = cyl(g, 0.21, 0.21, 0.16, M('#2a2a30', { r: 0.8 }), a * 0.62, 0.22, b * 0.47, 16); wl.rotation.x = Math.PI / 2; });
        [-1, 1].forEach((b) => { sph(g, 0.08, M('#fff6dc', { e: '#fff0c0', ei: dn(0.2, 2.5) }), 1.0, 0.55, b * 0.33); sph(g, 0.06, M('#d9564a', { e: '#ff5a4a', ei: dn(0.3, 2) }), -1.0, 0.55, b * 0.36); glow(g, 1.25, 0.55, b * 0.33, 1.3, '#fff0c8', 0.55); glow(g, -1.1, 0.55, b * 0.36, 0.6, '#ff5a4a', 0.5); });
        blob(g, 0, 0, 2.6, 1.4, 0.45); const v = 3.2 + R() * 2.2;
        A.push((t, dt) => { g.position.x += dir * v * dt; if (g.position.x > 30) g.position.x = -30; if (g.position.x < -30) g.position.x = 30; });
      } });
      /* people walking by on the far pavement */
      for (let i = 0; i < 8; i++) {
        const kind = SPECIES[i % SPECIES.length], c = critter({ kind, fur: ['#f0b878', '#a87552', '#f4ead8', '#8fb56a', '#d9804a', '#f6d36b', '#f3b3b8', '#8d7468'][i], knit: ['#b5574a', '#e8b25e', '#4f7a86', '#6d8f7c', '#8b5f79', '#39506e', '#f1e2c8', '#e0776b'][(i * 3) % 8], extra: ['scarf', 'beanie', 'none', 'headphones', 'beret', 'bow', 'scarf', 'glasses'][i], seed: 20 + i });
        const dir = i % 2 ? -1 : 1, v = 0.9 + R() * 0.55, z = dir > 0 ? -14.7 : -15.5; c.walk = 1; c.root.userData.dyn = 1; c.root.scale.setScalar(0.92); c.root.position.set(-24 + i * 6.3, Y0 + 0.16, z); c.root.rotation.y = (dir * Math.PI) / 2; p.add(c.root);
        A.push((t, dt) => { c.root.position.x += dir * v * dt; if (c.root.position.x > 25) c.root.position.x = -25; if (c.root.position.x < -25) c.root.position.x = 25; pose(c, t, dt, false, 0); });
      }
      /* the balcony: tiled deck, glass railing, flower boxes */
      const deck = new T.Mesh(new T.PlaneGeometry(13.2, 11.4), new T.MeshStandardMaterial({ map: tileTex(['#d9a37e', '#c78f6a']), roughness: 0.9 })); deck.material.map.repeat.set(3.3, 2.85); deck.rotation.x = -Math.PI / 2; deck.position.set(-0.3, 0, 2.85); deck.receiveShadow = true; p.add(deck);
      box(p, 13.2, 0.36, 0.3, M('#e9dcc4', { r: 0.9 }), -0.3, -0.18, -3.0, 0.03);
      for (let i = 0; i <= 8; i++) box(p, 0.07, 1.05, 0.07, iron, -6.6 + i * 1.575, 0.52, -2.88, 0.015);
      box(p, 12.7, 0.08, 0.17, wood('#7d4b2d'), -0.3, 1.07, -2.88, 0.03); box(p, 12.7, 0.05, 0.06, iron, -0.3, 0.08, -2.88, 0.01);
      const glass = new T.Mesh(new T.BoxGeometry(12.6, 0.92, 0.02), M('#d8eef4', { a: 0.14, r: 0.05 })); glass.position.set(-0.3, 0.56, -2.88); p.add(glass);
      [-4.9, 2.6].forEach((x) => { box(p, 1.5, 0.26, 0.3, wood('#b5574a'), x, 1.24, -2.88, 0.04); for (let k = 0; k < 4; k++) P.plant(p, x - 0.52 + k * 0.35, 1.3, -2.88, 0.42, 3, '#b5574a'); });
      /* the neighbour's brick wall on the left, with ivy and a lantern */
      const bw = new T.PlaneGeometry(11.4, 6.4), uv = bw.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 11.4 * 0.42, uv.getY(i) * 6.4 * 0.42); const bm = new T.Mesh(bw, new T.MeshStandardMaterial({ map: brickTex(), bumpMap: brickTex(), bumpScale: 1.5, roughness: 0.95 })); bm.position.set(-6.6, 3.2, 2.85); bm.rotation.y = Math.PI / 2; bm.receiveShadow = true; p.add(bm);
      for (let i = 0; i < 70; i++) sph(p, 0.16 + R() * 0.12, M(i % 3 ? '#4f7f54' : '#6a9a5d', { r: 0.8 }), -6.5 + R() * 0.12, 1.2 + R() * 3.4 - (R() * 1.2) * (R() > 0.7 ? 1 : 0), -2.4 + R() * 3.2, 1, 1, 0.5);
      const wl = grp(p, -6.45, 2.7, 1.4); box(wl, 0.16, 0.36, 0.26, iron, 0, 0, 0, 0.04); sph(wl, 0.08, M('#fff3d6', { e: '#ffd38a', ei: dn(0.2, 3) }), 0.06, 0, 0); glow(wl, 0.2, 0, 0, 1.4, '#ffc46e', 0.55);
      /* the cafe on the right: wall, door, windows glowing from inside, striped awning, sign */
      const cw = grp(p, 2.0, 0, 2.85, -Math.PI / 2), wins = [{ x: -1.05, w: 3.0, y: 0.85, h: 1.9 }, { x: 3.2, w: 2.0, y: 0.85, h: 1.9 }];
      wall(cw, 11.4, 6.4, -4.1, wins.concat({ x: -4.8, w: 1.36, y: 0, h: 2.5 }).sort((a, b) => a.x - b.x), null, 1, '#e8d4b4'); wins.forEach((w) => { windowAt(cw, w, -4.0, '#2f6b5c', { cols: 3, rows: 2 }); const q = new T.Mesh(new T.PlaneGeometry(w.w, w.h), new T.MeshBasicMaterial({ map: cafeInTex(), color: dn('#8a7a6e', '#ffffff'), toneMapped: false })); q.position.set(w.x, w.y + w.h / 2, -4.45); cw.add(q); glow(cw, w.x, w.y + w.h / 2, -3.7, 3.2, '#ffb866', 0.35); });
      const dr = doorAt(cw, -4.8, '#2f6b5c', '#3f7d6d'); box(cw, 11.4, 0.24, 0.07, wood('#2f6b5c'), 0, 0.12, -3.95, 0.02);
      const aw = new T.Mesh(new T.PlaneGeometry(10.4, 1.3), new T.MeshStandardMaterial({ map: awningTex(), side: T.DoubleSide, roughness: 0.9 })); aw.position.set(-0.4, 2.86, -3.46); aw.rotation.x = -Math.PI / 2 + 0.42; aw.castShadow = true; cw.add(aw);
      const sg = new T.Mesh(new T.PlaneGeometry(2.4, 0.6), new T.MeshStandardMaterial({ map: signTex(), roughness: 0.8, emissive: '#ffffff', emissiveMap: signTex(), emissiveIntensity: dn(0, 0.5) })); sg.position.set(-1.05, 3.55, -3.97); cw.add(sg); [-2.15, 0.05].forEach((x) => glow(cw, x, 3.9, -3.8, 1.1, '#ffc46e', 0.45));
      /* cafe string lights over the balcony */
      [-1.6, 1.9].forEach((z, k) => { const wire = []; for (let i = 0; i <= 16; i++) { const x = -6.5 + i * (12.5 / 16), y = 3.6 - Math.sin((i / 16) * Math.PI) * 0.55; wire.push(new T.Vector3(x, y, z)); const col = ['#ffcf6e', '#fff0cc', '#ff9f87'][(i + k) % 3]; sph(p, 0.07, M(col, { e: col, ei: dn(0.15, 2.2) }), x, y - 0.09, z); glow(p, x, y - 0.09, z, 0.75, '#ffb85e', 0.45); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(wire), 80, 0.012, 5), M('#2d2320'), 0, 0, 0, p); if (NIGHT) { const l = new T.PointLight('#ffc27a', 6, 9, 2); l.position.set(0.3, 3.0, z); p.add(l); } });
      /* table, lantern, lounge chair, plants */
      P.rug(p, 0.3, 0.5, 6.6, 4.2, rugTex('balcony', '#2f6b5c', '#f1e2c8', '#e0a64a')); table(p, 0.3, 0.4, 3.9, 1.35, '#b07a4a');
      const ln = grp(p, 1.0, 1.02, 0.4); cyl(ln, 0.12, 0.13, 0.04, iron, 0, 0.02, 0); cyl(ln, 0.1, 0.1, 0.26, M('#f6ead2', { a: 0.35, r: 0.1 }), 0, 0.17, 0); sph(ln, 0.045, M('#fff2cf', { e: '#ffcf80', ei: dn(0.2, 3) }), 0, 0.12, 0); cyl(ln, 0.12, 0.1, 0.05, iron, 0, 0.32, 0); glow(ln, 0, 0.14, 0, 1.2, '#ffb45c', 0.5); if (NIGHT) { const l = new T.PointLight('#ffb766', 2.2, 4, 2); l.position.set(0, 0.3, 0); ln.add(l); }
      P.stack(p, -0.28, 1.02, 0.74, ['#2f6b5c', '#e0a64a', '#b5574a']); P.mug(p, -1.6, 1.02, 0.85, '#f1e2c8', A);
      P.armchair(p, 4.75, -0.35, -0.75, '#c98d5c'); const st = grp(p, 5.2, 0, 0.75); cyl(st, 0.3, 0.3, 0.05, iron, 0, 0.72, 0); cyl(st, 0.03, 0.05, 0.7, iron, 0, 0.36, 0); cyl(st, 0.2, 0.22, 0.04, iron, 0, 0.02, 0); P.mug(st, 0.05, 0.75, 0, '#e0776b', A);
      P.plant(p, -5.9, 0, -2.2, 1.5, 1, '#c97b58'); P.plant(p, -5.9, 0, 3.6, 1.7, 0, '#e6d8bd'); P.plant(p, 5.4, 0, 4.6, 1.4, 3, '#2f6b5c');
      return { seat: 0.6, chair: (x, z, r) => P.chair(p, x, z, r, '#2d3a35', '#e0a64a'), top: 1.02, door: Object.assign(dr, { near: (q) => q.x > 4.4 && Math.abs(q.z + 1.95) < 1.0 }), exit: [[3.8, 0, -1.95], [6.1, 0, -1.95], [7.6, 0, -1.95]], keeper: [[-3.6, -2.15], [-1.2, -2.3]], seats: [[0.3, -0.78, 0, 1, 0, [[1.0, -0.95]]], [-1.1, -0.78, 0.08, 1, 0, [[-0.42, -0.95]]], [1.75, -0.78, -0.12, 1, 0, [[2.45, -0.95]]], [2.85, 0.45, -1.35, 1, 0, [[3.1, -0.4]]], [4.69, -0.28, -0.75, 0, 0.63, [[4.0, 0.35], [3.6, -0.6]]], [-1.1, 1.62, Math.PI, 1, 0, [[-1.85, 1.8], [-3.0, 1.2], [-3.0, -1.0]]], [1.75, 1.62, Math.PI, 1, 0, [[2.5, 1.8], [3.65, 1.3], [3.5, -0.8]]], [-2.25, 0.45, 1.35, 1, 0, [[-2.6, -0.4]]]], light: dn({ bg: '#8fbfe6', hemi: ['#fffaf0', '#8a7a6a', 1.85], key: ['#fff1d6', 2.4, [5, 9, 4]], back: ['#d8e8ff', 1.2, [-3, 6, -10]], exp: 1.0 }, { bg: '#141a2e', hemi: ['#a9b4e6', '#2a2430', 0.85], key: ['#ffcf9a', 1.25, [3, 7, 5]], back: ['#6f7fc0', 0.55, [-2, 4, -8]], exp: 1.12 }), cam: [0.35, 4.8, 12.3, 0.3, 1.9, -1.0] };
    }
  };
  const KEEPERS = { lounge: { kind: 'axolotl', fur: '#c9a3d6', knit: '#f1e2c8', extra: 'beret', seed: 9 }, library: { kind: 'sheep', fur: '#8d7468', knit: '#b5574a', extra: 'glasses', seed: 9 }, cafe: { kind: 'bear', fur: '#9a6a4b', knit: '#f1e2c8', extra: 'beret', seed: 9 }, plants: { kind: 'duck', fur: '#f6d36b', knit: '#6d8f7c', extra: 'scarf', trim: '#f1e2c8', seed: 9 }, train: { kind: 'cat', fur: '#8c98ad', knit: '#39506e', extra: 'beret', trim: '#e8b25e', seed: 9 }, balcony: { kind: 'bunny', fur: '#f4ead8', knit: '#2f6b5c', extra: 'bow', trim: '#f1e2c8', seed: 9 } };

  /* bake everything that never moves into one mesh per material */
  function bake(root, keep) {
    root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(root.matrixWorld).invert(), by = new Map(), gone = [];
    (function walk(o) { if (o.userData.dyn && o !== root) { if (!o.isMesh) bake(o, keep); return; } if (o.isMesh && !o.isInstancedMesh && !o.material.transparent) { const k = o.material.uuid + o.castShadow; if (!by.has(k)) by.set(k, []); by.get(k).push(o); } o.children.forEach(walk); })(root);
    by.forEach((list) => { if (list.length < 2) return; let nv = 0, ni = 0; list.forEach((m) => { nv += m.geometry.attributes.position.count; ni += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count; });
      const P0 = new Float32Array(nv * 3), N0 = new Float32Array(nv * 3), U0 = new Float32Array(nv * 2), I0 = new Uint32Array(ni), v = new T.Vector3(), mx = new T.Matrix4(), nm = new T.Matrix3(); let a = 0, b = 0;
      list.forEach((m) => { const g = m.geometry, ps = g.attributes.position, ns = g.attributes.normal, uv = g.attributes.uv; mx.multiplyMatrices(inv, m.matrixWorld); nm.getNormalMatrix(mx); for (let i = 0; i < ps.count; i++) { v.fromBufferAttribute(ps, i).applyMatrix4(mx).toArray(P0, (a + i) * 3); v.fromBufferAttribute(ns, i).applyMatrix3(nm).normalize().toArray(N0, (a + i) * 3); U0[(a + i) * 2] = uv.getX(i); U0[(a + i) * 2 + 1] = uv.getY(i); } const n = g.index ? g.index.count : ps.count; for (let i = 0; i < n; i++) I0[b + i] = a + (g.index ? g.index.getX(i) : i); a += ps.count; b += n; gone.push(m); });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P0, 3)); g.setAttribute('normal', new T.BufferAttribute(N0, 3)); g.setAttribute('uv', new T.BufferAttribute(U0, 2)); g.setIndex(new T.BufferAttribute(I0, 1)); const q = new T.Mesh(g, list[0].material); q.castShadow = list[0].castShadow; q.receiveShadow = true; root.add(q); keep.push(g); });
    gone.forEach((m) => { while (m.children.length) m.parent.attach(m.children[0]); m.parent.remove(m); });
  }

  class StudyRoom {
    constructor(canvas, o) {
      T = window.THREE; this.canvas = canvas; this.o = Object.assign({ room: 'library', together: false, people: [], bpm: 72, night: true }, o); this.t = 0; this.beat = 0; this.shift = this.shiftTo = 0; this.zoom = this.zoomTo = 0; this.px = this.py = this.mx = this.my = 0;
      const r = (this.r = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' })); r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; this.fn = 0; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; this.cam = new T.PerspectiveCamera(31, 1, 0.1, 60);
      this.build(); this.size(); this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)'); this.onRM = () => this.start(); this.reduce.addEventListener('change', this.onRM); this.last = 0; this.start();
    }
    start() { cancelAnimationFrame(this.raf); this.frame(0, 1.2); if (this.reduce.matches) return; const go = (n) => { this.raf = requestAnimationFrame(go); if (n - this.last < 30) return; const dt = Math.min(0.08, (n - (this.last || n)) / 1000); this.last = n; if (this.sleepy && n > this.awake) return; this.frame(dt); }; this.awake = performance.now() + 2500; this.raf = requestAnimationFrame(go); }
    wake(ms) { this.awake = Math.max(this.awake || 0, performance.now() + (ms || 45000)); }
    build() {
      NIGHT = !!this.o.night; const s = (this.s = new T.Scene()), A = (this.A = []), room = (this.def = (ROOMS[this.o.room] || ROOMS.library)(s, A)), L = room.light; bake(s, (this.baked = [])); s.background = new T.Color(L.bg); this.r.toneMappingExposure = L.exp;
      s.add(new T.HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2])); const k = new T.DirectionalLight(L.key[0], L.key[1]); k.position.set(...L.key[2]); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -8, right: 8, top: 7, bottom: -6, near: 1, far: 22 }); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.025; k.shadow.radius = 5; s.add(k); const b = new T.DirectionalLight(L.back[0], L.back[1]); b.position.set(...L.back[2]); s.add(b);
      this.keeper = critter(KEEPERS[this.o.room]); this.keeper.root.scale.setScalar(1.02); this.keeper.act = 'stand'; s.add(this.keeper.root); this.kp = 0; this.kdir = 1; this.kwait = 3;
      this.sit();
    }
    seatItem(i, act, p, seed) { const q = this.def.seats[i], f = 0.82, x = q[0] + Math.sin(q[2]) * f, z = q[1] + Math.cos(q[2]) * f, y = this.def.top, g = grp(p); if (!q[3]) return g; const side = (a) => [q[0] + Math.sin(q[2]) * f + Math.cos(q[2]) * a, z - Math.sin(q[2]) * a]; if (act === 'type') P.laptop(g, x, y, z, q[2], ['#d7d3ca', '#5d7f99', '#e6b4a3'][seed % 3], seed); if (act === 'write') P.note(g, x, y, z, q[2] + 0.12, ['#4f7a86', '#b5574a', '#d8a24f'][seed % 3]); if (act === 'read') P.book(g, x, y, z, q[2], '#8b5f79'); const m = side(i === 2 ? 0.46 : -0.46); P.mug(g, m[0], y, m[1], ['#e0776b', '#7fa8b3', '#f1e2c8', '#e8b25e'][seed % 4], this.A2); return g; }
    route(i) { const q = this.def.seats[i], d = this.def.door.x; return [[q[0], q[4] || this.def.seat, q[1]]].concat((q[5] || []).map((v) => [v[0], 0, v[1]]), this.def.exit || [[d, 0, this.def.aisle], [d, 0, -3.9], [d, 0, -5.0]]); }
    sit() {
      if (this.cast) this.cast.forEach((c) => { this.s.remove(c.root, c.item, c.chair); c.baked.forEach((g) => g.dispose()); }); this.cast = []; this.A2 = []; const out = this.o.room === 'lounge', acts = ['write', 'type', 'read', 'type', 'read', 'write', 'read', 'type', 'write'];
      [Object.assign({ me: 1, seed: 1 }, this.o.me)].concat(this.o.people || []).slice(0, this.def.seats.length).forEach((o, i) => {
        const q = this.def.seats[i], c = critter(Object.assign({ seed: i + 1 }, o)), h = grp(this.s); c.baked = []; c.i = i; c.act = o.me ? 'write' : o.act || acts[i]; c.here = !o.away;
        if (!out && !q[3]) { c.act = 'read'; const b = grp(c.tilt, 0, 0.3, 0.46); b.rotation.x = 0.95; b.userData.dyn = 1; P.book(b, 0, 0, 0, Math.PI, '#b5574a'); c.book = b; } bake(c.root, c.baked);
        if (q[3]) { const ch = this.def.chair(q[0], q[1], q[2]); this.s.remove(ch); h.add(ch); bake(h, c.baked); } c.chair = h; c.item = this.seatItem(i, out ? 'sip' : c.act, this.s, i); c.item.visible = !out || c.here; c.root.visible = c.here; this.place(c); this.s.add(c.root); c.name(this.o.together ? o.name || (o.me ? 'You' : '') : ''); this.cast.push(c);
      });
    }
    place(c) { const q = this.def.seats[c.i]; c.walk = null; c.root.position.set(q[0], q[4] || this.def.seat, q[1]); c.root.rotation.y = q[2]; if (c.book) c.book.visible = true; }
    go(c, back, done) {
      c.here = back; if (this.o.room === 'lounge' && back) c.item.visible = true; const end = () => { if (back) this.place(c); else { c.walk = null; c.root.visible = false; if (this.o.room === 'lounge') c.item.visible = false; } if (done) done(); };
      if (this.reduce && this.reduce.matches) { c.root.visible = back; end(); this.frame(0, 1); return; } if (c.book) c.book.visible = false;
      if (c.walk) { const w = c.walk, p = c.root.position; c.walk = { pts: [[p.x, p.y, p.z]].concat(w.pts.slice(0, w.i + 1).reverse()), i: 0, u: 0, end }; } else { const pts = this.route(c.i); if (back) { pts.reverse(); c.root.position.set(...pts[0]); c.root.rotation.y = 0; } c.walk = { pts, i: 0, u: 0, end }; } c.root.visible = true; this.wake(12000);
    }
    leave(done) { const c = this.cast[0], fin = () => { this.pend = null; done(); }; this.pend = done; if (c.here || c.walk) this.go(c, false, fin); else fin(); }
    arrive() { this.go(this.cast[0], true); }
    stroll(c, dt) {
      const w = c.walk, a = w.pts[w.i], b = w.pts[w.i + 1], dx = b[0] - a[0], dz = b[2] - a[2], far = Math.hypot(dx, dz), hop = Math.abs(a[1] - b[1]) > 0.1; w.u += dt / Math.max(far / 2.1, hop ? 0.5 : 0.05); const u = Math.min(1, w.u);
      c.root.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + (hop ? Math.sin(u * Math.PI) * 0.42 : Math.abs(Math.sin(this.t * 9.5 + c.ph)) * 0.05), lerp(a[2], b[2], u)); let d = Math.atan2(dx, dz) - c.root.rotation.y; if (hop && w.i + 2 === w.pts.length && b[1] > a[1]) d = this.def.seats[c.i][2] - c.root.rotation.y; d = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI; if (far > 0.02) c.root.rotation.y += d * Math.min(1, dt * 9); if (u >= 1) { w.i++; w.u = 0; if (w.i >= w.pts.length - 1) w.end(); }
    }
    set(o) {
      const p = this.o, n = (this.o = Object.assign({}, p, o)), ids = (l) => (l || []).map((x) => x.name || x.seed).join(); if ('shift' in o) this.shiftTo = o.shift; if ('close' in o) this.zoomTo = o.close ? 1 : 0;
      if (n.room !== p.room || !n.night !== !p.night) { this.dropScene(); this.build(); if (n.room === p.room) this.frame(0, 1); if (o.arrive && !(this.reduce && this.reduce.matches)) this.arrive(); if (this.pend) { const d = this.pend; this.pend = null; this.cast[0].root.visible = false; setTimeout(d); } } else if (n.together !== p.together || ids(n.people) !== ids(p.people) || JSON.stringify(n.me) !== JSON.stringify(p.me)) { const c0 = this.cast[0], w = c0.walk; this.sit(); if (w) { const c = this.cast[0]; c.walk = w; c.here = c0.here; const e = w.end; w.end = () => { e(); this.cast[0].walk = null; if (c.here) this.place(this.cast[0]); else this.cast[0].root.visible = false; }; } }
      else (n.people || []).forEach((q, i) => { const c = this.cast[i + 1]; if (c && c.here === !!q.away) this.go(c, !q.away); });
      if (this.reduce && this.reduce.matches) { this.shift = this.shiftTo; this.zoom = this.zoomTo; this.frame(0, 1); } this.wake(6000);
    }
    dropScene() { this.s.traverse((m) => { if (m.isInstancedMesh) m.dispose(); if (m.isDirectionalLight) m.dispose(); }); this.baked.forEach((g) => g.dispose()); this.cast = null; this.s.clear(); }
    emote(k) { if (!this.cast) return; this.cast[0].say(k); this.cast.slice(1).filter((c) => c.o.name && c.here).forEach((c, i) => setTimeout(() => { if (this.cast && this.cast.includes(c) && c.here) c.say(i % 2 ? 'cheer' : k === 'cocoa' ? 'cheer' : 'wave'); }, 700 + i * 420)); this.wake(); if (this.reduce.matches) this.frame(0.5); }
    size() { const c = this.canvas, w = c.clientWidth || 1440, h = c.clientHeight || 900; this.w = w; this.h = h; this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); this.r.setSize(w, h, false); if (this.reduce && this.reduce.matches) this.frame(0); }
    point(x, y) { this.mx = x; this.my = y; this.wake(); }
    frame(dt, settle) {
      this.t += dt; this.beat += (dt * this.o.bpm) / 60; const t = this.t, k = settle ? 1 : Math.min(1, dt * 3.2); this.A.forEach((f) => f(t, dt)); this.A2.forEach((f) => f(t, dt)); if (settle && this.reduce && this.reduce.matches) dt = 1;
      const D = this.def.door; let near = 0; this.cast.forEach((c) => { if (c.walk) this.stroll(c, dt); if (c.walk && (D.near ? D.near(c.root.position) : Math.abs(c.root.position.x - D.x) < 1.2 && c.root.position.z < -1.7)) near = 1; if (c.root.visible) pose(c, t, settle ? 1 : dt, this.o.room === 'lounge', this.beat); }); D.leaf.rotation.y = lerp(D.leaf.rotation.y, near ? 1.75 : 0, Math.min(1, dt * 6));
      const K = this.keeper, a = this.def.keeper[0], b = this.def.keeper[1]; if (this.kwait > 0) { this.kwait -= dt; K.root.rotation.y = lerp(K.root.rotation.y, this.o.room === 'lounge' ? -0.3 : 0.28, Math.min(1, dt * 4)); K.root.position.y = this.def.keeperY || 0; } else { this.kp += this.kdir * dt * 0.22; const ang = Math.atan2((b[0] - a[0]) * this.kdir, (b[1] - a[1]) * this.kdir); K.root.rotation.y = lerp(K.root.rotation.y, ang, Math.min(1, dt * 5)); K.root.position.y = (this.def.keeperY || 0) + Math.abs(Math.sin(t * 7)) * 0.06; if (this.kp >= 1 || this.kp <= 0) { this.kp = Math.max(0, Math.min(1, this.kp)); this.kdir *= -1; this.kwait = 6 + (t % 5); } } K.root.position.x = lerp(a[0], b[0], this.kp); K.root.position.z = lerp(a[1], b[1], this.kp); pose(K, t, settle ? 1 : dt, false, this.beat);
      this.shift = lerp(this.shift, this.shiftTo, k); this.zoom = lerp(this.zoom, this.zoomTo, k); this.px = lerp(this.px, this.mx, k * 0.6); this.py = lerp(this.py, this.my, k * 0.6);
      const c = this.def.cam, z = this.zoom, asp = this.w / this.h, far = asp < 1.35 ? 1 + (1.35 - asp) * 0.28 : 1, me = this.def.seats[0]; const tx = lerp(c[3], me[0], z), ty = lerp(c[4], 1.4, z), tz = lerp(c[5], me[1], z); let cx = lerp(c[0], me[0] + 0.3, z), cy = lerp(c[1], 2.5, z), cz = lerp(c[2], me[1] + 6.6, z); cx = tx + (cx - tx) * far + this.px * 0.5 + (this.reduce && this.reduce.matches ? 0 : Math.sin(t * 0.11) * 0.12); cy = ty + (cy - ty) * far - this.py * 0.22; cz = tz + (cz - tz) * far;
      this.cam.aspect = asp; this.cam.position.set(cx, cy, cz); this.cam.lookAt(tx, ty, tz); this.cam.setViewOffset(this.w, this.h, this.shift, asp < 1 ? -this.h * -0.06 : 0, this.w, this.h); if (settle || this.fn++ % 3 === 0) this.r.shadowMap.needsUpdate = true; this.r.render(this.s, this.cam);
    }
    dispose() { cancelAnimationFrame(this.raf); this.reduce.removeEventListener('change', this.onRM); this.r.dispose(); }
  }
  /* little portraits for pickers; list of critter options -> image urls */
  StudyRoom.portraits = function (list) {
    T = window.THREE; const c = document.createElement('canvas'); const r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(176, 176, false); r.toneMapping = T.ACESFilmicToneMapping; const cam = new T.PerspectiveCamera(24, 1, 0.1, 20); cam.position.set(0.25, 1.15, 4.1); cam.lookAt(0, 0.86, 0);
    const out = list.map((o) => { const s = new T.Scene(); s.add(new T.HemisphereLight('#fff3df', '#8a7060', 2)); const k = new T.DirectionalLight('#ffe2b5', 2.3); k.position.set(2, 3, 4); s.add(k); const q = critter(o); q.L.rotation.z = -0.25; q.R.rotation.z = 0.25; q.root.rotation.y = -0.12; s.add(q.root); r.render(s, cam); return c.toDataURL('image/png'); }); r.dispose(); r.forceContextLoss(); return out;
  };
  StudyRoom.species = SPECIES;
  window.StudyRoom = StudyRoom;
})();
