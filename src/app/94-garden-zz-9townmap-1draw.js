/* ============================================================
   THE TOWN MAP, 2: the picture. Paper, washes of colour and brown ink. The ground (hills, woods, water with its engraved shore lines) is painted once from the land's own
   numbers into a picture, a few rows at a time; the streets, houses, trees and names are drawn over it fresh for every view, so they are sharp at any size.
     gardenMapPaint(c, view, o)    draws into a canvas context. view {x, z (middle, units), k (points a unit), w, h (points)}; o {names, quiet}
     gardenMapGround()             the painted ground, or null while it is being made (ask again; it works a little each time)
   ============================================================ */
const GTM_PAPER = '#f4ead0', GTM_INK = '#14263c', GTM_FONT = '"Inter", system-ui, sans-serif', GTM_SIGN = '"Vale Sign", "Inter", sans-serif';   // (the two letterings of 94-garden-0face.js: signs for the towns, plain for the rest)
const GTM_ROOF = Object.freeze({ 0: ['#c4785a', '#a65f47'], 1: ['#cf8a66', '#b06f50'], 2: ['#b56a58', '#965347'], 3: ['#d49b74', '#b67f5b'], 4: ['#9c8a93', '#7f6f7a'], mark: ['#8f6a78', '#70505f'], small: ['#b08a63', '#8f6d4c'], deck: ['#c9ab7c', '#c9ab7c'], ours: ['#6f9a58', '#557c43'] });
const _gtmSeason = () => { try { return gardenHere().season || 'summer'; } catch (e) { return 'summer'; } };

function* _gtmGroundMake(season) {
  const V = window.Vale3D, L = V.land, F = V.fields, N = F.head.n, H = L.height, A = L.A, B = L.B, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), rows = 16;
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], T = { spring: ['#cfd99a', '#a5bf80'], summer: ['#cdd398', '#9db777'], autumn: ['#d8cd94', '#cfa865'], winter: ['#e9e6da', '#c9cdbd'] }[season] || ['#cdd398', '#9db777'];
  const grass = hex(T[0]), wood = hex(T[1]), moor = hex(season === 'winter' ? '#e2dcd2' : '#c8b894'), rock = hex('#cdc1b0'), snow = hex('#faf7ef'), sand = hex('#efdcae'), soil = hex('#c7a274'), near = hex('#b9d8d2'), far = hex('#7fb0bb'), ink = hex(GTM_INK), dim = hex('#6f5a66'), per = N / F.head.size, cold = season === 'winter' ? 16 : 27, shine = Math.PI * 2 / N;
  for (let j0 = 0; j0 < N; j0 += rows) {
    const h = Math.min(rows, N - j0), im = c.createImageData(N, h), d = im.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < N; i++) {
      const y = j0 + j, q = y * N + i, z = q * 4, o = (j * N + i) * 4, sh = (128 - F.shore[q]) / 24, hh = H[q]; let r, g, b;
      if (sh < 0) {
        const sd = (F.salt[q] - 128) / 12, w = Math.max(-sh, sd < 0 ? -sd : 0), t = Math.min(1, w / 7); r = near[0] + (far[0] - near[0]) * t; g = near[1] + (far[1] - near[1]) * t; b = near[2] + (far[2] - near[2]) * t;
        let e = 0; for (let n = 0; n < 4; n++) { const at = .55 + n * (.62 + n * .22), v = 1 - Math.abs(w - at) / .13; if (v > e) e = v * (.42 - n * .09); } if (w < .16) e = .85; if (e > 0) { r += (ink[0] - r) * e; g += (ink[1] + 30 - g) * e; b += (ink[2] + 50 - b) * e; }
      } else {
        const f = B[z] / 255, m = B[z + 1] / 255, k = B[z + 2] / 150, s = A[z + 3] / 255, salt = (F.salt[q] - 128) / 12; r = grass[0]; g = grass[1]; b = grass[2];
        const mix = (C, t) => { r += (C[0] - r) * t; g += (C[1] - g) * t; b += (C[2] - b) * t; }; if (f > 0) mix(wood, Math.min(1, f * 1.1)); if (m > 0) mix(moor, m * .8); if (k > 0) mix(rock, k * .85); if (salt < 2.4 && hh < 1.6) mix(sand, Math.min(1, (2.4 - salt) * .8)); if (s > 0) mix(soil, s * .6); if (hh > cold - 6) mix(snow, Math.min(1, (hh - cold + 6) / 9));
        if (i > 2 && y > 2 && i < N - 3 && y < N - 3) {
          const dx = (H[q + 2] - H[q - 2]) * per / 4, dy = (H[q + 2 * N] - H[q - 2 * N]) * per / 4 / GTM_Z, l = (dx + dy) * .3; if (l < 0) mix(dim, Math.min(.5, -l * .62)); else if (l > 0) mix(snow, Math.min(.42, l * .45));
          if (hh > 5) { const a = Math.floor(hh / 3); if (a !== Math.floor(H[q + 1] / 3) || a !== Math.floor(H[q + N] / 3)) mix(ink, Math.abs(dx) + Math.abs(dy) > 3 ? .1 : .2); }
        }
        if (sh < .17) mix(ink, .72);
      }
      const p = Math.sin(i * shine * 9 + Math.sin(y * shine * 13) * 2.1) * Math.sin(y * shine * 11 + 1.3) * 3.4 + ((i * 73856093 ^ y * 19349663) >>> 7 & 7) - 3.5; d[o] = r + p; d[o + 1] = g + p; d[o + 2] = b + p * .8; d[o + 3] = 255;
    }
    c.putImageData(im, 0, j0); yield;
  }
  return { el: cv, l0: F.head.l0, size: F.head.size, season };
}
function gardenMapGround() {
  const s = _gtmSeason(), G = _gtm.ground; if (G && G.season === s && !_gtm.groundG) return G; const V = window.Vale3D; if (!V || !V.land || !V.land.A || !V.fields || !V.fields.shore) return G || null;
  if (!_gtm.groundG) _gtm.groundG = _gtmGroundMake(s); const t = performance.now(), ms = V.covered ? 24 /* (behind the curtain nothing else is held up) */ : _gtm.open ? 9 : 4; for (;;) { const r = _gtm.groundG.next(); if (r.done) { _gtm.groundG = null; _gtm.dirty = true; return (_gtm.ground = r.value); } if (performance.now() - t > ms) return G || null; }
}

/** The whole picture for a view. */
function gardenMapPaint(c, v, o) {
  o = o || {}; const I = gardenMapInk(!!o.now), G = gardenMapGround(), k = v.k, dpr = v.dpr || 1, s = _gtmSeason(), x0 = v.x - v.w / 2 / k, z0 = v.z - v.h / 2 / k, x1 = x0 + v.w / k, z1 = z0 + v.h / k; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.fillStyle = '#7fb0bb'; c.fillRect(0, 0, v.w, v.h);
  const T = () => c.setTransform(dpr * k, 0, 0, dpr * k, -x0 * k * dpr, -z0 * k * dpr); T(); c.lineJoin = c.lineCap = 'round';
  if (G) { c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(G.el, G.l0, G.l0 * GTM_Z, G.size, G.size * GTM_Z); }
  else { const D = _gtmData(), draw = (P, f) => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1] * GTM_Z) : c.moveTo(p[0], p[1] * GTM_Z))); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = GTM_INK; c.lineWidth = .22; c.stroke(); }; for (const P of D.coast.land) draw(P, '#cdd398'); for (const w of D.freshwater || []) if (w.boundary) draw(w.boundary, '#a9cfcb'); }
  if (!I) return false; const px = 1 / k, thin = (w) => Math.max(w, px);
  c.fillStyle = 'rgba(176,196,122,.55)'; c.fill(I.greens); c.globalAlpha = .55; for (const [f, P] of I.crops) { c.fillStyle = f; c.fill(P); } c.globalAlpha = 1; c.fillStyle = '#eedfb8'; c.fill(I.floors); if (k > 5) { c.strokeStyle = 'rgba(110,84,56,.35)'; c.lineWidth = px * .8; c.stroke(I.floors); }
  // ways: first every edge, then every middle, so that streets run into each other
  c.lineCap = 'butt'; c.strokeStyle = '#8d7150'; for (const w of I.ways) if (w.tier !== 'trail') { c.lineWidth = thin(w.w * .82) + px * 1.7; c.stroke(w.path); } c.lineCap = 'round'; for (const w of I.ways) if (w.tier !== 'trail') { c.strokeStyle = w.tier === 'main' ? '#fbf0cf' : '#f3e6c3'; c.lineWidth = thin(w.w * .82); c.stroke(w.path); }
  c.strokeStyle = '#9a7449'; c.setLineDash([1.1, 1]); c.lineCap = 'butt'; for (const w of I.ways) if (w.tier === 'trail') { c.lineWidth = Math.max(.32, px * 1.1); c.stroke(w.path); } c.setLineDash([]); if (k < 1.6 && o.quiet) c.lineCap = 'round';
  for (const [P, w] of I.bridges) { c.strokeStyle = '#6b4b30'; c.lineWidth = w + px * 2; c.stroke(P); c.strokeStyle = '#c69a68'; c.lineWidth = w; c.stroke(P); }
  c.strokeStyle = 'rgba(90,70,52,.7)'; c.lineWidth = Math.max(.22, px * .8); c.stroke(I.terr); c.strokeStyle = GTM_INK; c.lineWidth = Math.max(1.1, px * 1.6); c.stroke(I.walls); c.strokeStyle = '#d8c7a4'; c.lineWidth = Math.max(.55, px * .6); c.setLineDash([.9, .7]); c.stroke(I.walls); c.setLineDash([]);
  for (const [kind, P] of I.lines) {
    if (kind === 'rail') { c.strokeStyle = '#4b392b'; c.lineWidth = Math.max(.9, px * 2.4); c.stroke(P); c.strokeStyle = '#f7ecce'; c.lineWidth = Math.max(.5, px * 1.2); c.setLineDash([1.6, 1.6]); c.stroke(P); }
    else if (kind === 'tram') { c.strokeStyle = '#b3382f'; c.lineWidth = Math.max(.35, px * 1.6); c.stroke(P); } else if (kind === 'cable') { c.strokeStyle = '#3d3444'; c.lineWidth = Math.max(.25, px * 1.3); c.setLineDash([2, .7]); c.stroke(P); }
    else { c.strokeStyle = 'rgba(38,86,112,.75)'; c.lineWidth = Math.max(.25, px * 1.2); c.setLineDash([1.4, 1.2]); c.stroke(P); } c.setLineDash([]);
  }
  _gtmOursInk(c, px);
  c.save(); c.translate(.45, .45); c.fillStyle = 'rgba(64,44,38,.28)'; for (const R of I.roofs) c.fill(R.body); c.restore();
  for (const R of I.roofs) { const Q = GTM_ROOF[R.k] || GTM_ROOF[0]; c.fillStyle = Q[0]; c.fill(R.body); if (k > 2.4) { c.fillStyle = Q[1]; c.fill(R.dark); } c.strokeStyle = '#5a3527'; c.lineWidth = Math.max(.1, px * .75); c.stroke(R.body); }
  c.fillStyle = s === 'winter' ? '#b9b3a0' : s === 'autumn' ? '#d19a4c' : s === 'spring' ? '#9dbb6c' : '#8fae62'; c.fill(I.leaf); c.fillStyle = 'rgba(62,70,40,.26)'; c.fill(I.leafIn); c.fillStyle = '#6f9068'; c.fill(I.pine); c.fillStyle = 'rgba(38,58,48,.34)'; c.fill(I.pineIn); if (k > 3) { c.strokeStyle = 'rgba(56,56,38,.62)'; c.lineWidth = Math.max(.07, px * .7); c.stroke(I.leaf); c.stroke(I.pine); }
  if (o.names) _gtmNames(c, v, I, x0, z0, x1, z1, dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); return !!G || !(window.Vale3D && Vale3D.fields);
}
/** What you and your friends have made: land with a gold edge, houses, streets. */
function _gtmOursInk(c, px) {
  if (typeof foKeys !== 'function') return; const S = (P) => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1] * GTM_Z) : c.moveTo(p[0], p[1] * GTM_Z))); };
  try { for (const e of foEstates()) { const H = new Set(e.tiles.map(t => t[0] + ',' + t[1])); c.fillStyle = 'rgba(246,201,74,.28)'; c.beginPath(); for (const [x, y] of e.tiles) c.rect(x * 2, y * 2 * GTM_Z, 2, 2 * GTM_Z); c.fill(); c.strokeStyle = '#b07d12'; c.lineWidth = Math.max(.25, px * 1.8); c.beginPath(); for (const [x, y] of e.tiles) for (const [dx, dy, a, b, p, q] of [[0, -1, 0, 0, 1, 0], [0, 1, 0, 1, 1, 1], [-1, 0, 0, 0, 0, 1], [1, 0, 1, 0, 1, 1]]) if (!H.has((x + dx) + ',' + (y + dy))) { c.moveTo((x + a) * 2, (y + b) * 2 * GTM_Z); c.lineTo((x + p) * 2, (y + q) * 2 * GTM_Z); } c.stroke(); } } catch (e) { /* no land yet */ }
  try { for (const k of foKeys('w.')) { const o = foLine(foGet(k)), T = o && FO_LINE[o.kind]; if (!T || !T.w) continue; S(o.pts.map(p => [p[0] / 100, p[1] / 100])); c.strokeStyle = '#8d7150'; c.lineWidth = (o.w || T.w[0] * 100) / 100 + px; c.stroke(); c.strokeStyle = '#f3e6c3'; c.lineWidth = (o.w || T.w[0] * 100) / 100; c.stroke(); } } catch (e) { /* no streets yet */ }
  try { for (const k of foKeys('h.')) { S(foHousePoly(foGet(k))); c.closePath(); c.fillStyle = GTM_ROOF.ours[0]; c.fill(); c.strokeStyle = '#2f4a22'; c.lineWidth = Math.max(.12, px); c.stroke(); } } catch (e) { /* no houses yet */ }
}

/* ---------- names: the most important first; one that has no room waits until you come nearer ---------- */
const _gtmWide = new Map();
function _gtmWidth(c, t) { const k = c.font + t; let w = _gtmWide.get(k); if (w == null) { w = c.measureText(t).width; if (_gtmWide.size > 6000) _gtmWide.clear(); _gtmWide.set(k, w); } return w; }
function _gtmNames(c, v, I, x0, z0, x1, z1, dpr) {
  const k = v.k, got = [], sx = (x) => (x - x0) * k, sy = (z) => (z - z0) * k, free = (a, b, w, h) => { for (const g of got) if (a < g[2] && b < g[3] && a + w > g[0] && b + h > g[1]) return false; return true; }, take = (a, b, w, h) => got.push([a, b, a + w, b + h]); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.textBaseline = 'middle'; c.lineJoin = 'round'; v.hits = []; if (v.w > 500) { take(14, v.h - 60, 200, 60); take(v.w - 64, v.h - 215, 64, 215); }   // (the scale and the buttons lie there)
  const say = (t, x, y, o) => { c.font = o.sign ? `400 ${o.s}px ${GTM_SIGN}` : `${o.it ? 'italic ' : ''}${o.b ? 700 : 500} ${o.s}px ${GTM_FONT}`; if ('letterSpacing' in c) c.letterSpacing = (o.ls || 0) + 'px'; const w = _gtmWidth(c, t) + 8, h = o.s * 1.15, a = o.left ? x : x - w / 2, b = y - h / 2; if (!o.force && !free(a, b, w, h) || a > v.w || b > v.h || a + w < 0 || b + h < 0) { if ('letterSpacing' in c) c.letterSpacing = '0px'; return false; } take(a, b, w, h); c.textAlign = 'left'; c.globalAlpha = o.a == null ? 1 : o.a; c.strokeStyle = o.halo || 'rgba(250,243,224,.88)'; c.lineWidth = o.hw || 3.6; c.strokeText(t, a + 4, y); c.fillStyle = o.f || GTM_INK; c.fillText(t, a + 4, y); c.globalAlpha = 1; if ('letterSpacing' in c) c.letterSpacing = '0px'; return [a, b, w, h]; };
  const P = gardenMapPlaces(), pick = v.pick, badge = (p, r) => {   // a small paper seal with the place's picture
    const x = sx(p.at ? p.at[0] : p.x), y = sy((p.at ? p.at[1] : p.y) * GTM_Z); if (x < -20 || y < -20 || x > v.w + 20 || y > v.h + 20) return null; if (p !== pick && !free(x - r, y - r, r * 2, r * 2)) return null; take(x - r, y - r, r * 2, r * 2); const t = p.tint || (p.cat === 'fun' ? '#8a4a86' : p.cat === 'eat' ? '#a55a24' : p.cat === 'shops' ? '#3f6a48' : p.cat === 'yours' ? '#4a7330' : '#5d4a66');
    c.beginPath(); c.arc(x, y + 1.4, r, 0, 7); c.fillStyle = 'rgba(60,40,30,.3)'; c.fill(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = p.solid ? t : '#fdf6e3'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = t; c.stroke(); const im = _gtmIcon(p.icon, p.solid ? '#fffaf0' : t); if (im) c.drawImage(im, x - r * .66, y - r * .66, r * 1.32, r * 1.32); v.hits.push([x, y, r + 4, p]); return [x, y];
  };
  const main = P.filter(p => p.cat === 'towns'), big = (p) => (_gtmCity().towns || []).find(t => t.name === p.name), area = (t) => { if (!_gtm.area || !_gtm.area.has(t.id)) { let a = 0; const Q = t.poly || []; for (let i = 0; i < Q.length; i++) { const b = Q[(i + 1) % Q.length]; a += Q[i][0] * b[1] - b[0] * Q[i][1]; } _gtm.area = _gtm.area || new Map(); _gtm.area.set(t.id, Math.abs(a / 2)); } return _gtm.area.get(t.id); };
  if (pick && !pick.friend) { pick.solid = 1; badge(pick, 13); pick.solid = 0; } for (const p of P) if (p.pin) { p.solid = 1; const q = p !== pick && badge(p, 11); if (q && k > 2.6) say(p.name, q[0], q[1] + 19, { s: 13, b: 1, f: p.tint }); }
  // towns: capitals with air between them
  if (k < 15) for (const p of main) { const t = big(p), a = t && t.poly ? area(t) : 900, s = a > 6000 ? Math.min(30, 17 + k * 1.6) : a > 2500 ? Math.min(25, 14 + k * 1.3) : Math.min(21, 12.5 + k); say(p.name, sx(p.x), sy(p.y * GTM_Z), { s: Math.round(s * 1.12), sign: 1, f: '#17314f', ls: .4, hw: 5, a: k > 11 ? .55 : 1 }); }
  for (const p of P) if (p.cat === 'yours' && !p.pin && p !== pick) { p.solid = 1; const q = badge(p, 11); if (q) say(p.name, q[0], q[1] + 19, { s: 13, b: 1, f: '#3c6126' }); }
  if (k > 1.5 && k < 12) for (const n of I.names) { if (n.kind === 'land' && k > 6) continue; if (n.big * 1.4 + k < 2.6) continue; say(n.name, sx(n.x), sy(n.z), { s: Math.round(Math.min(22, 11 + n.big * 2 + k * .9)), it: 1, f: n.kind === 'water' ? '#28566b' : '#6d6142', ls: .6, halo: n.kind === 'water' ? 'rgba(214,232,226,.75)' : 'rgba(244,234,208,.75)' }); }
  const from = [0, 2.1, 4.6, 7.2, 10.5], word = [0, 5, 7.5, 10.5, 13]; for (let r = 1; r <= 4; r++) { if (k < from[r]) break; for (const p of P) { if (p.rank !== r || p.cat === 'towns' || p.cat === 'yours' || p === pick) continue; if (p.quiet) { if (k > 8) say(p.name, sx(p.x), sy(p.y * GTM_Z), { s: 13, f: '#4b5a69' }); continue; } const q = badge(p, k > 9 ? 11 : 9); if (q && k >= word[r]) say(p.name, q[0], q[1] + (k > 9 ? 20.5 : 17.5), { s: k > 14 ? 14 : 12.5, f: '#14263c', hw: 3.2 }); } if (r === 2 && k > 4.8) _gtmStreets(c, I, k, sx, sy, v, free, take); }
}
/** A street's name written along it, letter by letter, where it has a long enough stretch. */
function _gtmStreets(c, I, k, sx, sy, v, free, take) {
  for (const s of I.streets) {
    const need = s.kind === 'main' ? 4.8 : s.kind === 'street' ? 7 : 9.5; if (k < need || !s.name) continue; const fs = Math.round(Math.min(s.kind === 'main' ? 17 : 15, (s.kind === 'main' ? 11.5 : 10.5) + (k - need) * .45)); c.font = `600 ${fs}px ${GTM_FONT}`; let P = s.pts.map(p => [sx(p[0]), sy(p[1])]); if (!P.some(p => p[0] > 0 && p[1] > 0 && p[0] < v.w && p[1] < v.h)) continue;
    const gap = 1.2, W = _gtmWidth(c, s.name) + gap * s.name.length; let L = 0; const at = [0]; for (let i = 1; i < P.length; i++) at.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); if (L < W + 8) continue; const on = (d) => { let i = 1; while (i < P.length - 1 && at[i] < d) i++; const u = (d - at[i - 1]) / (at[i] - at[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; };
    let a0 = -1; for (const u of [.5, .3, .7, .15, .85]) { const a = Math.max(2, Math.min(L - W - 2, L * u - W / 2)), m = on(a + W / 2); if (m[0] < 20 || m[1] < 12 || m[0] > v.w - 20 || m[1] > v.h - 12) continue; let ok = true; for (let d = 0; d <= W && ok; d += fs) { const p = on(a + d); ok = free(p[0] - fs / 2, p[1] - fs / 2, fs, fs); } if (ok) { a0 = a; break; } } if (a0 < 0) continue;
    const A = on(a0), B = on(a0 + W), back = B[0] < A[0]; if (back) { P = P.slice().reverse(); const l = L; at.length = 0; L = 0; at.push(0); for (let i = 1; i < P.length; i++) at.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); a0 = l - a0 - W; }
    const G = []; let d = a0; for (const ch of s.name) { const w = _gtmWidth(c, ch), p = on(d + w / 2), q0 = on(Math.max(0, d + w / 2 - fs)), q1 = on(Math.min(L, d + w / 2 + fs)); G.push([ch, p, Math.atan2(q1[1] - q0[1], q1[0] - q0[0])]); d += w + gap; } c.textAlign = 'center'; for (let e = 0; e < W; e += fs) { const p = on(a0 + e); take(p[0] - fs / 2, p[1] - fs / 2, fs, fs); }
    for (const pass of [0, 1]) for (const [ch, p, r] of G) { c.save(); c.translate(p[0], p[1]); c.rotate(r); if (pass) { c.fillStyle = '#4b5a69'; c.fillText(ch, 0, 0); } else { c.strokeStyle = 'rgba(251,241,214,.9)'; c.lineWidth = 3; c.strokeText(ch, 0, 0); } c.restore(); }
  } c.textAlign = 'left';
}
