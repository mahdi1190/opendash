/* ============================================================
   THE ROOM GAMES, the craft: what makes a workbench look and sound like one. All of it draws on a plain 2D canvas in the game's own units (1600 x 900).
   docs/dev/GARDEN_ROOM_GAMES.md is the list with an example. Everything hangs on RGK.

     colour     mix(a, b, t)  shade(c, k)  alpha(c, a)
     numbers    clamp lerp step(a, b, x)  rng(seed) -> fn() 0..1   noise(x, y, seed) 0..1   ease.out/io/back/elastic/bounce(t)   angle(a) into -PI..PI
     springs    spring(o, 'x', to, dt, { k, d })   o.x goes there and overshoots a little (its speed is kept in o.v_x)
     surfaces   wood planks metal cloth paper brick stone plaster (g, x, y, w, h, o)   o: { c, r (corner), seed, ... }   fill(g, kind, c, o) sets fillStyle to that stuff, for a path of your own
     light      blob(g, x, y, rx, ry, a) a soft shadow   cast(g, { x, y, blur, a }, fn) a drop shadow under what fn draws   glow(g, x, y, r, c, a)   lamp(g, view, x, y, r, { dark, warm, a }) the whole room's light, last of all
     words      text(g, s, x, y, { size, c, font: 'hand'|'sign', align, tilt, jig, edge, max })
     shapes     rr(g, x, y, w, h, r)   poly(g, pts)   smooth(g, pts, shut)   star(g, x, y, r)   hand(g, x, y, down) the ghost of a hand, for showing what to do
     bits       new RGK.Bits(): burst(kind, x, y, n, o)  step(dt)  draw(g)   kinds: RGK.BITS
     bodies     new RGK.World({ g, floor, drag }): p(x, y, r, o) points and discs, stick(a, b, len, soft), wall(x0, y0, x1, y1), step(dt)
     sounds     RGK.sfx.knock thud clink chime scrape-once hiss pop chord fail (one each), hold(name, level, o) for as long as you keep calling it
   ============================================================ */
const RGK = (() => {
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2;
  const seen = new Map();
  const rgb = (c) => { let q = seen.get(c); if (q) return q; const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c), n = /^rgba?\(([^)]+)\)$/.exec(c); if (m) { const h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1]; q = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); } else q = n ? n[1].split(',').slice(0, 3).map(Number) : [128, 128, 128]; if (seen.size > 3000) seen.clear(); seen.set(c, q); return q; };
  const css = (q) => `rgb(${q.map(v => Math.round(clamp(v, 0, 255))).join(',')})`;
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return css(p.map((v, i) => lerp(v, q[i], clamp(t, 0, 1)))); }, shade = (c, k) => css(rgb(c).map(v => v * k)), alpha = (c, a) => `rgba(${rgb(c).map(Math.round).join(',')},${clamp(a, 0, 1).toFixed(3)})`;
  const rng = (seed) => { let s = (typeof seed === 'number' ? seed : gardenHash(seed)) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const h2 = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s | 0, 2246822519) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const noise = (x, y, s, wrap) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), w = (n, m) => (m ? ((n % m) + m) % m : n), wx = wrap && wrap[0], wy = wrap && wrap[1]; return lerp(lerp(h2(w(X, wx), w(Y, wy), s), h2(w(X + 1, wx), w(Y, wy), s), a), lerp(h2(w(X, wx), w(Y + 1, wy), s), h2(w(X + 1, wx), w(Y + 1, wy), s), a), b); };
  const ease = { in: t => t * t, out: t => 1 - (1 - t) * (1 - t), io: t => t * t * (3 - 2 * t), back: t => { const q = t - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; }, elastic: t => (t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-9 * t) * Math.sin((t * 9 - .75) * TAU / 3) + 1), bounce: t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; } };
  const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const spring = (o, key, to, dt, q) => { const k = q && q.k || 170, d = q && q.d || 17, vk = 'v_' + key; let v = o[vk] || 0, x = o[key]; for (let n = Math.max(1, Math.ceil(dt / .009)), i = 0, h = dt / n; i < n; i++) { v += ((to - x) * k - v * d) * h; x += v * h; } o[vk] = v; o[key] = x; return x; };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  /* ---------- stuff: 512 x 512 tiles that repeat, made once. grey about 128: what is lighter or darker than the colour it is laid over ---------- */
  const N = 512, TILE = {
    wood: (x, y) => { const w = noise(x / 128, y / 64, 3, [4, 8]) * 26, g = noise(x / 170.67, (y + w) / 4, 5, [3, 128]), f = noise(x / 42.67, y / 2, 9, [12, 256]), r = Math.sin((y + w * 1.6) / 512 * TAU * 11) * .5 + .5; return 128 + (g - .5) * 62 + (f - .5) * 34 + (r - .5) * 26 - (f < .12 ? 34 : 0); },
    metal: (x, y) => 128 + (noise(x / 256, y / 2, 11, [2, 256]) - .5) * 30 + (noise(x / 64, y / 64, 12, [8, 8]) - .5) * 34 + (h2(x, y, 13) - .5) * 8,
    cloth: (x, y) => { const a = (x % 4 < 2) === (y % 4 < 2) ? 14 : -14; return 128 + a + (noise(x / 4, y / 128, 21, [128, 4]) - .5) * 26 + (noise(x / 128, y / 4, 22, [4, 128]) - .5) * 26 + (h2(x, y, 23) - .5) * 20; },
    paper: (x, y) => 128 + (noise(x / 8, y / 8, 31, [64, 64]) - .5) * 14 + (noise(x / 85.33, y / 85.33, 32, [6, 6]) - .5) * 22 + (h2(x, y, 33) - .5) * 12 + (h2(x >> 1, y, 34) > .994 ? -30 : 0),
    stone: (x, y) => { const a = noise(x / 64, y / 64, 41, [8, 8]), b = noise(x / 16, y / 16, 42, [32, 32]), c = noise(x / 4, y / 4, 43, [128, 128]); return 128 + (a - .5) * 50 + (b - .5) * 40 + (c - .5) * 38 + (c < .1 ? -40 : 0); },
    plaster: (x, y) => 128 + (noise(x / 128, y / 128, 51, [4, 4]) - .5) * 34 + (noise(x / 32, y / 32, 52, [16, 16]) - .5) * 14 + (noise(x / 3, y / 3, 53) - .5) * 10,
  };
  const tiles = new Map();
  /** A tile of a stuff in a colour. */
  const tile = (kind, c, k) => {
    const id = kind + c + (k || 1); let T = tiles.get(id); if (T) return T; let G = tiles.get('~' + kind); if (!G) { const f = TILE[kind] || TILE.stone; G = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) G[y * N + x] = f(x, y) / 128; tiles.set('~' + kind, G); }
    T = canvas(N, N); const g = T.getContext('2d'), I = g.createImageData(N, N), q = rgb(c), D = I.data; for (let i = 0; i < N * N; i++) { const v = 1 + (G[i] - 1) * (k || 1); D[i * 4] = q[0] * v; D[i * 4 + 1] = q[1] * (v * 1.01 - .01); D[i * 4 + 2] = q[2] * (v * 1.04 - .04); D[i * 4 + 3] = 255; } g.putImageData(I, 0, 0); if (tiles.size > 70) for (const key of tiles.keys()) if (key[0] !== '~') { tiles.delete(key); break; } tiles.set(id, T); return T;
  };
  /** Sets the fill to a stuff. o: { s (how large), k (how strong), turn, x, y } */
  const fill = (g, kind, c, o) => { o = o || {}; const p = g.createPattern(tile(kind, c, o.k), 'repeat'), s = o.s || 1, m = new DOMMatrix(); m.translateSelf(o.x || 0, o.y || 0); if (o.turn) m.rotateSelf(o.turn * 180 / Math.PI); m.scaleSelf(s, s); p.setTransform(m); g.fillStyle = p; return p; };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r || 0, w / 2, h / 2))); };
  const poly = (g, L, shut) => { g.beginPath(); L.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (shut !== false) g.closePath(); };
  const smooth = (g, L, shut) => { const n = L.length; g.beginPath(); if (shut) { const m = (i) => [(L[i % n][0] + L[(i + 1) % n][0]) / 2, (L[i % n][1] + L[(i + 1) % n][1]) / 2], s = m(n - 1); g.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(i); g.quadraticCurveTo(L[i][0], L[i][1], e[0], e[1]); } g.closePath(); } else { g.moveTo(L[0][0], L[0][1]); for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(L[i][0], L[i][1], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2); g.lineTo(L[n - 1][0], L[n - 1][1]); } };
  /** The edges of a flat thing: light along the top and left, dark along the bottom and right. */
  const edge = (g, x, y, w, h, r, k, t) => { const d = t || Math.min(4, h * .1, w * .1); if (!(d > .3)) return; g.save(); rr(g, x, y, w, h, r); g.clip(); g.lineWidth = d * 2; g.strokeStyle = `rgba(255,240,205,${.3 * k})`; rr(g, x + d * .4, y + d * .4, w + d * 2, h + d * 2, r); g.stroke(); g.strokeStyle = `rgba(20,8,0,${.5 * k})`; rr(g, x - d * 2.4, y - d * 2.4, w + d * 2, h + d * 2, r); g.stroke(); g.restore(); };
  const slab = (kind) => (g, x, y, w, h, o) => {
    o = o || {}; const c = o.c || { wood: '#9a6a3e', metal: '#b98a3e', cloth: '#d9cdb2', paper: '#efe3c4', stone: '#8d8578', plaster: '#cdbd9d' }[kind], sd = (o.seed || 0) * 71 + x * .7, r = o.r || 0; rr(g, x, y, w, h, r); fill(g, kind, c, { s: o.s || (kind === 'cloth' ? .6 : 1), k: o.k, turn: (o.turn || 0) + (o.vert ? Math.PI / 2 : 0), x: x + sd % 400, y: y + (o.seed || 0) * 37 }); g.fill();
    if (o.sheen !== 0) { const q = g.createLinearGradient(x, y, x, y + h), m = kind === 'metal'; q.addColorStop(0, `rgba(255,244,214,${m ? .5 : .16})`); q.addColorStop(m ? .32 : .5, 'rgba(255,244,214,0)'); if (m) q.addColorStop(.62, 'rgba(30,14,0,.28)'); q.addColorStop(m ? .9 : 1, `rgba(24,10,0,${m ? .05 : .22})`); g.fillStyle = q; rr(g, x, y, w, h, r); g.fill(); } if (o.edge !== 0) edge(g, x, y, w, h, r, o.edge || 1, o.bevel);
  };
  const wood = slab('wood'), metal = slab('metal'), stone = slab('stone'), plaster = slab('plaster'), paper = slab('paper'), cloth0 = slab('cloth');
  /** Boards side by side. o: { c, n (how many), vert, nails, seed } */
  const planks = (g, x, y, w, h, o) => { o = o || {}; const n = o.n || 6, R = rng((o.seed || 1) + 'pl'), c = o.c || '#8a5c36'; for (let i = 0; i < n; i++) { const t = shade(c, .86 + R() * .26), a = o.vert ? [x + w * i / n, y, w / n + .5, h] : [x, y + h * i / n, w, h / n + .5]; wood(g, ...a, { c: t, vert: o.vert, seed: i * 3 + (o.seed || 0), sheen: 0, edge: .8, bevel: 2.4 }); g.fillStyle = 'rgba(18,8,2,.55)'; if (o.vert) g.fillRect(a[0] - 1.2, y, 2.4, h); else g.fillRect(x, a[1] - 1.2, w, 2.4); if (o.nails) for (const e of [.02, .98]) { const nx = o.vert ? a[0] + a[2] / 2 : x + w * e, ny = o.vert ? y + h * e : a[1] + a[3] / 2; blob(g, nx, ny + 2, 7, 7, .5); g.fillStyle = '#3a302a'; g.beginPath(); g.arc(nx, ny, 4.6, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,210,.35)'; g.beginPath(); g.arc(nx - 1.4, ny - 1.6, 1.7, 0, TAU); g.fill(); } } };
  /** Cloth, with a check in a second colour if o.check, and folds. */
  const cloth = (g, x, y, w, h, o) => { o = o || {}; cloth0(g, x, y, w, h, Object.assign({ edge: .5 }, o)); g.save(); rr(g, x, y, w, h, o.r || 0); g.clip(); if (o.check) { const s = o.size || 34; g.fillStyle = alpha(o.check, .42); for (let i = 0; i < w / s; i += 2) g.fillRect(x + i * s, y, s, h); for (let i = 0; i < h / s; i += 2) g.fillRect(x, y + i * s, w, s); } const n = o.folds == null ? 3 : o.folds, R = rng((o.seed || 2) + 'cl'); for (let i = 0; i < n; i++) { const u = x + w * (i + .3 + R() * .5) / n, d = 26 + R() * 40, q = g.createLinearGradient(u - d, 0, u + d, 0); q.addColorStop(0, 'rgba(20,10,0,0)'); q.addColorStop(.42, 'rgba(20,10,0,.2)'); q.addColorStop(.58, 'rgba(255,248,226,.2)'); q.addColorStop(1, 'rgba(255,248,226,0)'); g.fillStyle = q; g.fillRect(u - d, y, d * 2, h); } g.restore(); };
  /** A wall or floor of bricks. o: { c, bw, bh, gap, joint, seed, wild } */
  const brick = (g, x, y, w, h, o) => { o = o || {}; const bw = o.bw || 84, bh = o.bh || 34, gap = o.gap == null ? 4 : o.gap, c = o.c || '#94563a', R = rng((o.seed || 1) + 'br'); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); fill(g, 'stone', o.joint || '#4a3a30'); g.fillRect(x, y, w, h); for (let j = 0, v = y; v < y + h; j++, v += bh) for (let u = x - (j % 2 ? bw / 2 : 0) - bw; u < x + w; u += bw) { const t = mix(shade(c, .72 + R() * .5), R() < .5 ? '#b98458' : '#5c3a34', R() * (o.wild == null ? .4 : o.wild)); rr(g, u + gap / 2 + R(), v + gap / 2 + R(), bw - gap - R() * 2, bh - gap - R() * 2, 4); fill(g, 'stone', t, { s: .7, x: R() * 400, y: R() * 400 }); g.fill(); g.fillStyle = 'rgba(255,226,190,.16)'; g.fillRect(u + gap, v + gap / 2 + 1, bw - gap * 2, 2); g.fillStyle = 'rgba(20,6,0,.3)'; g.fillRect(u + gap, v + bh - gap / 2 - 3, bw - gap * 2, 2.6); } g.restore(); };

  /* ---------- light ---------- */
  const blob = (g, x, y, rx, ry, a, c) => { g.save(); g.translate(x, y); g.scale(rx, ry || rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1), k = c || '#140800'; q.addColorStop(0, alpha(k, a)); q.addColorStop(.45, alpha(k, a * .72)); q.addColorStop(.75, alpha(k, a * .24)); q.addColorStop(1, alpha(k, 0)); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  const glow = (g, x, y, r, c, a) => { const m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, alpha(c, a)); q.addColorStop(.35, alpha(c, a * .42)); q.addColorStop(1, alpha(c, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = m; };
  const cast = (g, o, fn) => { const m = g.getTransform(), k = Math.hypot(m.a, m.b); g.save(); g.shadowColor = `rgba(16,6,0,${o && o.a != null ? o.a : .5})`; g.shadowBlur = (o && o.blur != null ? o.blur : 16) * k; g.shadowOffsetX = (o && o.x || 0) * k; g.shadowOffsetY = (o && o.y != null ? o.y : 8) * k; fn(g); g.restore(); };
  /** The room's one light, drawn over everything: dark away from it, warm near it. v: the view ({ x, y, w, h }). */
  const lamp = (g, v, x, y, r, o) => { o = o || {}; const dark = o.dark || '#3a2a3a', a = o.a == null ? 1 : o.a; g.save(); g.globalCompositeOperation = 'multiply'; let q = g.createRadialGradient(x, y, r * .15, x, y, r); q.addColorStop(0, mix('#ffffff', dark, (1 - a) * .7)); q.addColorStop(.4, mix('#f4e2c8', dark, (1 - a) * .7 + .06)); q.addColorStop(.75, mix(dark, '#ffffff', .3 * a)); q.addColorStop(1, dark); g.fillStyle = q; g.fillRect(v.x, v.y, v.w, v.h); g.globalCompositeOperation = 'lighter'; q = g.createRadialGradient(x, y, 0, x, y, r * .8); q.addColorStop(0, alpha(o.warm || '#ffb45a', .2 * a)); q.addColorStop(1, alpha(o.warm || '#ffb45a', 0)); g.fillStyle = q; g.fillRect(v.x, v.y, v.w, v.h); g.restore(); };

  /* ---------- words and shapes ---------- */
  const FONTS = { hand: '"Segoe Print","Ink Free","Bradley Hand","Comic Sans MS",cursive', sign: 'Georgia,"Palatino Linotype","Times New Roman",serif' };
  /** Lettering. jig: how unevenly the letters stand (0: straight). max: the widest it may be. */
  const text = (g, s, x, y, o) => {
    o = o || {}; s = String(s); let size = o.size || 32; const f = () => { g.font = `${o.weight || (o.font === 'sign' ? 700 : 600)} ${size}px ${FONTS[o.font || 'hand']}`; }; g.save(); f(); g.textBaseline = o.base || 'middle'; g.textAlign = 'left'; let w = g.measureText(s).width; if (o.max && w > o.max) { size *= o.max / w; f(); w = g.measureText(s).width; } g.translate(x, y); if (o.tilt) g.rotate(o.tilt); let u = o.align === 'left' ? 0 : o.align === 'right' ? -w : -w / 2; const put = (t, a, b) => { if (o.edge) { g.lineJoin = 'round'; g.strokeStyle = o.edge; g.lineWidth = o.edgeW || size * .16; g.strokeText(t, a, b); } g.fillStyle = o.c || '#3a2618'; g.fillText(t, a, b); };
    if (!o.jig) put(s, u, 0); else { const R = rng(s + 'jig'); for (const ch of s) { const cw = g.measureText(ch).width; g.save(); g.translate(u + cw / 2, (R() - .5) * size * .12 * o.jig); g.rotate((R() - .5) * .12 * o.jig); put(ch, -cw / 2, 0); g.restore(); u += cw; } } g.restore(); return w;
  };
  const star = (g, x, y, r, turn) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + (turn || 0), q = i % 2 ? r * .46 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
  /** A pointing hand, half there: shows what to do and goes. */
  const hand = (g, x, y, down, a) => { g.save(); g.globalAlpha *= a == null ? .9 : a; g.translate(x, y); g.scale(down ? .92 : 1, down ? .92 : 1); if (down) { g.strokeStyle = 'rgba(255,246,220,.8)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.stroke(); } g.rotate(-.25); g.fillStyle = '#fff6df'; g.strokeStyle = '#4a3020'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-9, 6); g.bezierCurveTo(-10, -8, 9, -8, 9, 6); g.lineTo(9, 40); g.bezierCurveTo(20, 34, 26, 40, 27, 46); g.bezierCurveTo(36, 42, 42, 48, 42, 54); g.bezierCurveTo(52, 52, 56, 60, 55, 70); g.bezierCurveTo(54, 96, 44, 112, 22, 112); g.bezierCurveTo(2, 112, -8, 104, -18, 84); g.lineTo(-30, 62); g.bezierCurveTo(-34, 52, -20, 46, -9, 60); g.closePath(); g.fill(); g.stroke(); g.restore(); };

  /* ---------- bits that fly ---------- */
  const BITS = {
    dust: { c: ['#d8c8a8', '#b8a68a'], r: [4, 12], v: [20, 70], life: [.5, 1.1], g: -10, drag: 2.4, grow: 1.4, a: .4, soft: 1 }, flour: { c: ['#fff8ea', '#f2e6cf'], r: [6, 20], v: [30, 130], life: [.6, 1.5], g: 10, drag: 3, grow: 1.5, a: .5, soft: 1 }, smoke: { c: ['#3a3230', '#544a46'], r: [12, 30], v: [10, 30], life: [1, 2.2], g: -70, drag: 1.2, grow: 1.8, a: .35, soft: 1 }, steam: { c: ['#fff6ea'], r: [10, 24], v: [6, 22], life: [.9, 1.8], g: -60, drag: 1.4, grow: 1.6, a: .2, soft: 1 },
    spark: { c: ['#ffe9a0', '#ffb04a', '#ff7a2a'], r: [1.5, 3.6], v: [120, 420], life: [.3, .9], g: 500, drag: .8, grow: -1, a: 1, add: 1, streak: .03 }, ember: { c: ['#ffb04a', '#ff7a2a'], r: [1.2, 3], v: [10, 50], life: [1.2, 2.8], g: -60, drag: .5, grow: -.6, a: .9, add: 1, wob: 40 }, drop: { c: ['#a8d8ec', '#d8f2fa'], r: [3, 8], v: [80, 300], life: [.4, .9], g: 900, drag: .2, grow: -.4, a: .85 },
    chip: { c: ['#d8ac70', '#b98448', '#8a5a30'], r: [3, 8], v: [90, 320], life: [.5, 1.1], g: 900, drag: .4, grow: 0, a: 1, flat: 1 }, shard: { c: ['#e8e4d8', '#a8bcc4'], r: [4, 10], v: [90, 300], life: [.5, 1], g: 900, drag: .3, grow: 0, a: 1, flat: 1 }, leaf: { c: ['#7a9a4a', '#a8b45a', '#c8863a'], r: [6, 11], v: [40, 160], life: [1.2, 2.4], g: 120, drag: 1.6, grow: 0, a: 1, flat: 1, wob: 70 }, paper: { c: ['#efe3c4', '#d87a5a', '#7aa0a8', '#e0b84a', '#8aa05a'], r: [5, 10], v: [140, 520], life: [1.4, 2.8], g: 420, drag: 1.5, grow: 0, a: 1, flat: 1, wob: 60 }, star: { c: ['#ffe9a0', '#ffd060'], r: [6, 13], v: [80, 300], life: [.5, 1.2], g: 120, drag: 1.8, grow: -.8, a: 1, star: 1 },
  };
  const softs = new Map(), soft = (c) => { let q = softs.get(c); if (q) return q; q = canvas(64, 64); const g = q.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, alpha(c, 1)); r.addColorStop(.5, alpha(c, .5)); r.addColorStop(1, alpha(c, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); softs.set(c, q); return q; };
  class Bits {
    constructor() { this.L = []; }
    /** o: { dir, spread (radians), k (how fast), s (how large), c: [colours], jitter (how far about) } */
    burst(kind, x, y, n, o) { const K = BITS[kind] || BITS.dust, L = this.L, r = Math.random; o = o || {}; if (calm()) n = Math.ceil(n / 4); for (let i = 0; i < n && L.length < 600; i++) { const a = o.dir == null ? r() * TAU : o.dir + (r() - .5) * (o.spread == null ? .8 : o.spread), v = lerp(K.v[0], K.v[1], r()) * (o.k || 1), C = o.c || K.c, j = o.jitter || 0; L.push({ K, x: x + (r() - .5) * j * 2, y: y + (r() - .5) * j * 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: lerp(K.r[0], K.r[1], r()) * (o.s || 1), t: 0, life: lerp(K.life[0], K.life[1], r()), c: C[Math.floor(r() * C.length)], a: r() * TAU, w: (r() - .5) * 9, p: r() * TAU }); } return this; }
    step(dt) { const L = this.L; let n = 0; for (const b of L) { b.t += dt; if (b.t >= b.life) continue; const K = b.K, d = Math.exp(-K.drag * dt); b.vx *= d; b.vy = b.vy * d + K.g * dt; b.x += b.vx * dt + (K.wob ? Math.sin(b.t * 5 + b.p) * K.wob * dt : 0); b.y += b.vy * dt; b.a += b.w * dt; L[n++] = b; } L.length = n; }
    draw(g) { g.save(); const m = g.globalCompositeOperation; for (const b of this.L) { const K = b.K, u = b.t / b.life, r = Math.max(.3, b.r * (1 + K.grow * u)); g.globalAlpha = K.a * (u < .15 ? u / .15 : 1) * (1 - u) ** (K.soft ? 1 : .5); g.globalCompositeOperation = K.add ? 'lighter' : m; if (K.soft) { g.drawImage(soft(b.c), b.x - r, b.y - r, r * 2, r * 2); continue; } g.fillStyle = b.c; if (K.streak) { g.strokeStyle = b.c; g.lineWidth = r; g.lineCap = 'round'; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * K.streak, b.y - b.vy * K.streak); g.stroke(); } else if (K.star) { star(g, b.x, b.y, r, b.a); g.fill(); } else if (K.flat) { g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.scale(1, .35 + Math.abs(Math.sin(b.t * 6 + b.p)) * .65); g.fillRect(-r, -r * .6, r * 2, r * 1.2); g.restore(); } else { g.beginPath(); g.arc(b.x, b.y, r, 0, TAU); g.fill(); } } g.restore(); }
  }

  /* ---------- bodies: points and discs that fall, hang and knock together (verlet) ---------- */
  class World {
    constructor(o) { this.o = Object.assign({ g: 1400, drag: .4, bounce: .2, rub: .3, turns: 6 }, o); this.P = []; this.S = []; this.W = []; }
    /** o: { m (0: it stays where it is), hit: false (goes through others) } */
    p(x, y, r, o) { const q = Object.assign({ x, y, px: x, py: y, r: r || 0, m: 1, a: 0, hit: true }, o); this.P.push(q); return q; }
    stick(a, b, len, softness) { const s = { a, b, len: len == null ? Math.hypot(a.x - b.x, a.y - b.y) : len, k: 1 - (softness || 0) }; this.S.push(s); return s; }
    /** What is on the left of the way from the first end to the second is out. */
    wall(x0, y0, x1, y1) { const w = { x0, y0, x1, y1 }; this.W.push(w); return w; }
    push(q, vx, vy) { q.px -= vx / 60; q.py -= vy / 60; }
    speed(q) { return Math.hypot(q.x - q.px, q.y - q.py) * 60; }
    /** on(a, b, how hard): two things have knocked (b is null for a wall). */
    step(dt, on) { this.left = Math.min(.1, (this.left || 0) + dt); while (this.left >= 1 / 60) { this.left -= 1 / 60; this.one(1 / 60, on); } }
    one(h, on) {
      const O = this.o, d = Math.exp(-O.drag * h); for (const q of this.P) { if (!q.m) { q.px = q.x; q.py = q.y; continue; } const vx = (q.x - q.px) * d, vy = (q.y - q.py) * d; q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + (q.g == null ? O.g : q.g) * h * h; }
      for (let n = 0; n < O.turns; n++) {
        for (const s of this.S) { const { a, b } = s, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1e-6, m = a.m + b.m; if (!m) continue; const e = (l - s.len) / l * s.k / m; a.x += dx * e * a.m; a.y += dy * e * a.m; b.x -= dx * e * b.m; b.y -= dy * e * b.m; }
        const P = this.P; for (let i = 0; i < P.length; i++) { const a = P[i]; if (!a.r || !a.hit) continue; for (let j = i + 1; j < P.length; j++) { const b = P[j]; if (!b.r || !b.hit || !(a.m + b.m)) continue; const dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r; if (dx * dx + dy * dy >= R * R) continue; const l = Math.hypot(dx, dy) || 1e-6, e = (R - l) / l / (a.m + b.m), v = this.speed(a) + this.speed(b); a.x -= dx * e * a.m; a.y -= dy * e * a.m; b.x += dx * e * b.m; b.y += dy * e * b.m; if (!n && on && v > 60) on(a, b, v); } }
        for (const q of P) { if (!q.m) continue; if (O.floor != null && q.y > O.floor - q.r) this.land(q, 0, -1, q.y - O.floor + q.r, n ? null : on); for (const w of this.W) { const wx = w.x1 - w.x0, wy = w.y1 - w.y0, L2 = wx * wx + wy * wy, t = clamp(((q.x - w.x0) * wx + (q.y - w.y0) * wy) / L2, 0, 1), dx = q.x - w.x0 - wx * t, dy = q.y - w.y0 - wy * t, l = Math.hypot(dx, dy); if (l < q.r && l > 1e-6) this.land(q, dx / l, dy / l, q.r - l, n ? null : on); } }
      }
    }
    land(q, nx, ny, deep, on) { const vx = q.x - q.px, vy = q.y - q.py, vn = vx * nx + vy * ny, tx = vx - vn * nx, ty = vy - vn * ny, O = this.o; if (on && -vn * 60 > 60) on(q, null, -vn * 60); q.x += nx * deep; q.y += ny * deep; q.a += (tx * -ny + ty * nx) / (q.r || 1); q.px = q.x - tx * (1 - O.rub * .3) - (vn < 0 ? -vn * O.bounce : vn) * nx; q.py = q.y - ty * (1 - O.rub * .3) - (vn < 0 ? -vn * O.bounce : vn) * ny; }
  }

  /* ---------- sounds: the garden's own voices, its volume, its Effects switch, and the mute on the game's frame ---------- */
  const muted = () => !!Number(gpGet('rg.mute', 0)), holds = new Map(); let lastAt = Object.create(null);
  const out = () => { try { return muted() || !_gsAllowed() || !_gsPrefs().fx ? null : gardenSoundBus(); } catch (e) { return null; } };
  const one = (name, gap, fn) => (...a) => { const B = out(), now = performance.now(); if (!B || now - (lastAt[name] || 0) < gap) return; lastAt[name] = now; try { fn(B.ac, B.out, B.ac.currentTime + .005, ...a); } catch (e) { /* only a sound */ } };
  const sfx = {
    /** One hard thing on another. k: how hard, f: how high it rings. */
    knock: one('knock', 24, (c, o, t, k = 1, f = 520) => { _gsTone(c, o, t, { type: 'triangle', f, f2: f * .7, a: .001, d: .06, peak: .11 * k }); _gsTone(c, o, t, { type: 'triangle', f: 210, f2: 140, a: .002, d: .09, peak: .12 * k, lp: 1000 }); _gsHiss(c, o, t, { type: 'highpass', f: 2400, a: .001, d: .014, peak: .1 * k }); }),
    /** Something soft and heavy set down. */
    thud: one('thud', 40, (c, o, t, k = 1) => { _gsTone(c, o, t, { f: 130, f2: 62, a: .003, d: .16, peak: .24 * k }); _gsHiss(c, o, t, { type: 'lowpass', f: 700, a: .002, d: .07, peak: .2 * k }); }),
    clink: one('clink', 30, (c, o, t, k = 1, f = 2300) => { _gsTone(c, o, t, { f, d: .22, a: .001, peak: .05 * k }); _gsTone(c, o, t, { f: f * 1.53, d: .13, a: .001, peak: .03 * k }); _gsTone(c, o, t, { f: f * 2.4, d: .07, a: .001, peak: .015 * k }); }),
    bell: one('bell', 60, (c, o, t, f = 880, k = 1) => _gsBell(c, o, t, f, .09 * k, 1.4)), chime: one('chime', 30, (c, o, t, f = 784, k = 1) => _gsPluck(c, o, t, f, .055 * k, .55)),
    /** Notes one after another, up for good news. */
    chord: one('chord', 80, (c, o, t, L = [523, 659, 784], gap = .09, k = 1) => L.forEach((f, i) => _gsPluck(c, o, t + i * gap, f, .05 * k, .6))),
    scrape: one('scrape', 60, (c, o, t, k = 1, f = 900) => _gsHiss(c, o, t, { f, f2: f * .6, q: .9, a: .04, d: .2, peak: .16 * k })), hiss: one('hiss', 80, (c, o, t, k = 1, d = .5) => _gsHiss(c, o, t, { type: 'highpass', f: 3000, a: .02, d, peak: .09 * k })), pop: one('pop', 30, (c, o, t, k = 1, f = 420) => _gsTone(c, o, t, { f, f2: f * 2.1, a: .002, d: .07, peak: .12 * k })), snip: one('snip', 40, (c, o, t, k = 1) => { _gsHiss(c, o, t, { f: 4200, q: 1.5, a: .001, d: .03, peak: .14 * k }); _gsTone(c, o, t + .035, { f: 3100, d: .05, a: .001, peak: .035 * k }); }),
    fail: one('fail', 200, (c, o, t, k = 1) => { _gsTone(c, o, t, { type: 'triangle', f: 330, f2: 220, d: .34, peak: .08 * k, lp: 1400 }); _gsTone(c, o, t + .2, { type: 'triangle', f: 247, f2: 156, d: .5, peak: .08 * k, lp: 1200 }); }),
    /** A sound that lasts as long as you go on calling it, once a frame. name: rub (dry, wood on stone) | drag (low) | fire | air | hum (a note, o.f; the note that rises as it gets tight) | tick */
    hold(name, level, o) {
      const id = (o && o.id || '') + name; let H = holds.get(id); const B = out(); if (!B) { if (H) hush(id); return; } const c = B.ac, L = clamp(level, 0, 1.5), now = performance.now(); if (!H && L < .01) return;
      if (!H) { try { const v = c.createGain(); v.gain.value = 0; v.connect(B.out); const K = { rub: ['bandpass', 1100, 1.2, .16], drag: ['lowpass', 420, .7, .4], fire: ['lowpass', 520, .5, .16], air: ['bandpass', 640, .5, .12] }[name], F = c.createBiquadFilter(); let s; if (K) { s = c.createBufferSource(); s.buffer = _gsNoise(c); s.loop = true; F.type = K[0]; F.frequency.value = K[1]; F.Q.value = K[2]; } else { s = c.createOscillator(); s.type = o && o.type || 'triangle'; s.frequency.value = o && o.f || 220; F.type = 'lowpass'; F.frequency.value = 1500; } s.connect(F); F.connect(v); s.start(); holds.set(id, H = { c, s, v, F, K, f0: K && K[1], vol: K ? K[3] : .05 }); if (!H.iv) H.iv = setInterval(() => { if (performance.now() - H.at > 160) hush(id); }, 120); } catch (e) { return; } }
      H.at = now; H.v.gain.setTargetAtTime(L * H.vol, c.currentTime, .035); const f = o && o.f; if (f) (H.K ? H.F : H.s).frequency.setTargetAtTime(f, c.currentTime, .04);
    },
  };
  const hush = (id) => { const H = holds.get(id); if (!H) return; holds.delete(id); clearInterval(H.iv); try { H.v.gain.setTargetAtTime(0, H.c.currentTime, .04); H.s.stop(H.c.currentTime + .3); } catch (e) { /* gone */ } }, quiet = () => { for (const id of [...holds.keys()]) hush(id); };
  const calm = () => { try { return !gardenMotionOn() || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  return Object.freeze({ TAU, clamp, lerp, step, rgb, mix, shade, alpha, rng, noise, ease, angle, spring, canvas, tile, fill, rr, poly, smooth, edge, wood, planks, metal, cloth, paper, brick, stone, plaster, blob, glow, cast, lamp, FONTS, text, star, hand, BITS, Bits, World, sfx, quiet, muted, calm });
})();
