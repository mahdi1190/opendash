/* ============================================================
   OUT ON THE WATER, the isles painted (FUN-ROADMAP Phase 4, step 2.3). Each isle scene is one composed picture in the painted rooms'
   own hand (94-garden-native-roomart-0kit.js: soft shading lit from one side, lobed natural shapes, no outlines), baked in slices on
   the first landing and kept like a room's. The time of day is the picture's palette: a scene's paintKey is 'isle-<scene>-<band>'
   (dawn, day, dusk, night), so the dawn skerry and the night skerry are two bakes. Sizes against H, the player's height (rule 14): the
   stack rises seven times your height off the top of the picture, the sea-light is four, the hut's eaves 1.8 and its ridge 3.
     GRA_ROOMS['isle-<scene>-<band>']   the painted scene (the Painted village style)
     gardenSeaIsleArtSvg(scene)         the same painting, as a picture, for the standard engine
     gardenSeaIsleSpotArt(R, S, q)      a spot's small live part over the painting (a seal's head, a ring, a lit lamp)
     gardenSeaIsleSpotFrame(R, S, dt)   their few moving nodes, written only when they change
     gardenSeaPuffinArt(b)              a puffin landing, for the count
     gardenSeaHolmSvg()                 the Mist Holm's jetty and alders, out in the fog in the vale itself
   ============================================================ */
const _gia = { svg: new Map(), spotT: 0 };
const GIA_BANDS = Object.freeze(['dawn', 'day', 'dusk', 'night']);
function _giaBand() { try { const t = gardenHere().tod; return GIA_BANDS.includes(t) ? t : 'day'; } catch (e) { return 'day'; } }
/* the scene's picture for now: set before the room opens (the rooms' art kit reads room.paintKey) */
if (typeof gardenRoomEnter === 'function') {
  const _giaEnter0 = gardenRoomEnter;
  gardenRoomEnter = function (R) { try { if (R && R.play === 'isle' && R.scene) R.paintKey = 'isle-' + R.scene + '-' + (R.scene === 'mist-holm' ? 'dawn' : R.scene === 'heather-holm-hut' && _giaBand() !== 'night' ? 'day' : _giaBand()); } catch (e) { /* the row's own */ } return _giaEnter0(R); };   // eslint-disable-line no-func-assign
}

/* ---------- the palettes ---------- */
function _giaPal(band, sid) {
  const P = {
    dawn: { sky0: '#6a76a8', sky1: '#e0a0a4', sky2: '#f8d4a8', seaFar: '#d0b0b0', seaMid: '#6a7c9c', seaNear: '#2a4664', haze: '#f4d0b8', sun: '#fff0c8', sunA: 0.75, discC: '#fff6e0', disc: 22, sunX: 180, sunY: 214, sunR: 260, glint: '#ffe8c8', glintA: 0.7, swellLit: '#f4d8cc', swellDk: '#2a3a5a', cloud0: '#e8b4b4', cloudLit: '#fff2e0', cloudDk: '#a07a92', clouds: 6, rock: '#4a4650', rockLit: '#a88a8a', grass: '#6a8a4a', light: '#ffd8b0', amb: 0.86 },
    day: { sky0: '#5a94c8', sky1: '#a4c8e4', sky2: '#e0ecf0', seaFar: '#b8d0d8', seaMid: '#4a82a4', seaNear: '#1c4664', haze: '#e8f2f4', sun: '#fffbe8', sunA: 0.55, discC: '#fffdf4', disc: 18, sunX: 760, sunY: 70, sunR: 230, glint: '#ffffff', glintA: 0.55, swellLit: '#dcecf2', swellDk: '#1a3a54', cloud0: '#f2f4f4', cloudLit: '#ffffff', cloudDk: '#c4d0d8', clouds: 5, rock: '#3e4448', rockLit: '#9aa4a8', grass: '#6a9a4a', light: '#fffbe8', amb: 0.98 },
    dusk: { sky0: '#2e2c5c', sky1: '#c46a88', sky2: '#f4a462', seaFar: '#d89a7a', seaMid: '#5a4a78', seaNear: '#1e2244', haze: '#f2a882', sun: '#ffd890', sunA: 0.8, discC: '#ffe8b8', disc: 24, sunX: 820, sunY: 224, sunR: 300, glint: '#ffd8a0', glintA: 0.75, swellLit: '#eaa888', swellDk: '#1e2040', cloud0: '#8a5a7a', cloudLit: '#f8c8a0', cloudDk: '#4a3a5a', clouds: 6, rock: '#3a3040', rockLit: '#c8806a', grass: '#5a7040', light: '#ffc890', amb: 0.82 },
    night: { sky0: '#060a20', sky1: '#141e44', sky2: '#26345c', seaFar: '#283860', seaMid: '#121e3a', seaNear: '#060a1a', haze: '#2a3658', sun: '#dce4ff', sunA: 0.35, discC: '#f2ecd2', disc: 15, sunX: 700, sunY: 90, sunR: 150, glint: '#cfd8f0', glintA: 0.45, swellLit: '#4a5a84', swellDk: '#04081a', cloud0: '#28304e', cloudLit: '#4a5476', cloudDk: '#101628', clouds: 4, rock: '#1e2230', rockLit: '#5a6684', grass: '#2a3a2e', light: '#b8c8f0', amb: 0.62, stars: true },
  }[band] || null;
  const out = Object.assign({}, P || {});
  if (sid === 'mist-holm') Object.assign(out, { sky0: '#c8ced0', sky1: '#dfe3e2', sky2: '#eceeec', seaFar: '#dfe3e2', seaMid: '#b8c2c4', seaNear: '#8a989c', haze: '#eef0ee', sunA: 0.18, sunX: 260, sunY: 160, disc: 0, glintA: 0.1, cloud0: '#f2f4f2', cloudLit: '#ffffff', cloudDk: '#d0d6d6', clouds: 0, rock: '#6a7072', rockLit: '#b8bebe', grass: '#7a8a72', amb: 0.92, stars: false });
  return out;
}

/* ---------- the painter's own helpers (on the rooms' kit, T) ---------- */
function _giaSky(T, P, y1) {
  T.rect(0, 0, 960, y1 + 6, T.lin(0, 0, 0, y1, [[0, P.sky0], [0.62, P.sky1], [1, P.sky2]]));
  if (P.stars) for (let i = 0; i < 260; i++) { const x = T.r() * 960, y = T.r() * (y1 - 10); T.ell(x, y, 0.5 + T.r() * 1.1, 0.5 + T.r() * 1.1, T.pick(['#ffffff', '#fff4d8', '#d8e4ff']), 0.3 + T.r() * 0.6); }
  if (P.sunX != null && P.sunA > 0) { T.glow(P.sunX, P.sunY, P.sunR, P.sun, P.sunA); if (P.disc) { T.ell(P.sunX, P.sunY, P.disc, P.disc, P.discC, 0.95); if (P.stars) { T.ell(P.sunX - 5, P.sunY - 3, 4, 4, '#d8d0b0', 0.7); T.ell(P.sunX + 6, P.sunY + 5, 3, 3, '#d8d0b0', 0.6); } } }
  for (let i = 0; i < P.clouds; i++) {
    const cx = T.rnd(-40, 1000), cy = T.rnd(30, y1 - 60), w = T.rnd(110, 240), h = T.rnd(16, 32);
    for (let k = 0; k < 7; k++) T.blob(cx + (k - 3) * w * 0.14 + T.rnd(-10, 10), cy + T.rnd(-h * 0.3, h * 0.25), w * T.rnd(0.14, 0.24), h * T.rnd(0.55, 1), P.cloud0, 0.82, 9, 0.3);
    T.blob(cx + (cx < P.sunX ? 1 : -1) * w * 0.1, cy - h * 0.38, w * 0.3, h * 0.34, P.cloudLit, 0.55, 9, 0.3);
    T.blob(cx, cy + h * 0.5, w * 0.42, h * 0.18, P.cloudDk, 0.42, 9, 0.25);
  }
}
function _giaSea(T, P, y0, y1, caps) {
  T.rect(0, y0, 960, y1 - y0, T.lin(0, y0, 0, y1, [[0, P.seaFar], [0.3, P.seaMid], [1, P.seaNear]]));
  T.rect(0, y0 - 8, 960, 18, T.lin(0, y0 - 8, 0, y0 + 10, [[0, P.haze, 0], [0.5, P.haze, 0.6], [1, P.haze, 0]]));
  if (P.sunX != null && P.glintA > 0.12) for (let i = 0; i < 110; i++) { const k = T.r(), y = y0 + 3 + k * k * (y1 - y0), w = (4 + k * 70) * T.rnd(0.35, 1), x = P.sunX + T.rnd(-1, 1) * (16 + k * 200); T.stroke(`M${x - w / 2} ${y}h${w}`, P.glint, 0.8 + k * 2.4, (1 - k * 0.45) * P.glintA); }
  for (let row = 0; row < 18; row++) {
    const k = row / 17, y = y0 + 5 + k * k * (y1 - y0 - 8), amp = 1 + k * 5, len = 28 + k * 86; let d = '', d2 = '';
    for (let x = -60 + T.rnd(0, 40); x < 1010; x += len * T.rnd(0.8, 1.3)) { const yy = y + T.rnd(-2, 2) * k; d += `M${x} ${yy}q${len * 0.25} ${-amp} ${len * 0.5} 0t${len * 0.5} 0`; d2 += `M${x + len * 0.2} ${yy + 2 + k * 4}q${len * 0.25} ${amp * 0.6} ${len * 0.5} 0`; }
    T.stroke(d, P.swellLit, 0.6 + k * 1.7, 0.18 + k * 0.24); T.stroke(d2, P.swellDk, 0.8 + k * 2.2, 0.14 + k * 0.2);
  }
  for (let i = 0; i < (caps == null ? 24 : caps); i++) { const k = 0.3 + T.r() * 0.7, y = y0 + k * k * (y1 - y0), x = T.rnd(0, 960), w = 6 + k * 26; T.stroke(`M${x} ${y}q${w / 2} ${-2 - k * 3} ${w} 0`, '#ffffff', 0.8 + k * 1.4, 0.3 + k * 0.3); }
}
/** A mass of rock: crags and ledges, each facet lit on its upper left and in shadow below, deep fissures, lichen, a wet dark foot. */
function _giaRock(T, d, P, box, o) {
  o = o || {}; const base = o.base || P.rock, lit = T.mix(base, P.rockLit, 0.62), dk = T.shade(base, -0.55), w = box[2] - box[0], h = box[3] - box[1];
  T.fill(d, T.lin(box[0], box[1], box[0] + w * 0.6, box[3], [[0, T.mix(base, P.rockLit, 0.35)], [0.45, base], [1, dk]]));
  T.clip(d, () => {
    // crags: irregular facets, the big ones first, each a lit top face and a shadowed flank
    const n = o.facets == null ? 26 : o.facets + 10;
    for (let i = 0; i < n; i++) {
      const big = i < n * 0.35, cx = box[0] + T.r() * w, cy = box[1] + T.r() * h, fw = (big ? T.rnd(40, 110) : T.rnd(16, 46)) * (o.scale || 1), fh = fw * T.rnd(0.45, 0.9);
      const tone = T.shade(base, T.rnd(-0.22, 0.12)), top = [[cx - fw * 0.5, cy + fh * 0.1], [cx - fw * T.rnd(0.15, 0.35), cy - fh * 0.5], [cx + fw * T.rnd(0.1, 0.4), cy - fh * T.rnd(0.4, 0.6)], [cx + fw * 0.5, cy - fh * 0.05]];
      T.poly([top[0], top[1], top[2], top[3], [cx + fw * 0.46, cy + fh * 0.5], [cx - fw * 0.42, cy + fh * 0.52]], T.lin(0, cy - fh * 0.5, 0, cy + fh * 0.5, [[0, T.mix(tone, P.rockLit, 0.4)], [0.35, tone], [1, T.shade(tone, -0.4)]]), 0.9);
      T.stroke('M' + top.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L'), T.mix(lit, '#ffffff', 0.15), big ? 2 : 1.2, 0.5);
      T.stroke('M' + (cx - fw * 0.42).toFixed(1) + ' ' + (cy + fh * 0.52).toFixed(1) + 'L' + (cx + fw * 0.46).toFixed(1) + ' ' + (cy + fh * 0.5).toFixed(1), dk, big ? 2.4 : 1.4, 0.45);
    }
    // strata: a few long bedding lines, broken
    for (let i = 0; i < (o.strata || 10) * 0.6; i++) { const y = box[1] + T.r() * h, x = box[0] + T.r() * w * 0.6, l = T.rnd(60, 220); T.stroke('M' + x + ' ' + y + 'q' + (l * 0.5) + ' ' + T.rnd(-8, 8) + ' ' + l + ' ' + T.rnd(-10, 10), dk, T.rnd(1, 2.4), 0.35); }
    // fissures: deep dark cracks with a lit lip on one side
    for (let i = 0; i < (o.cracks || 8) + 4; i++) {
      let x = box[0] + T.r() * w, y = box[1] + T.r() * h * 0.8; const pts = [[x, y]], steps = 4 + Math.floor(T.r() * 5);
      for (let k = 0; k < steps; k++) { x += T.rnd(-9, 9); y += T.rnd(8, 20); pts.push([x, y]); }
      T.stroke('M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L'), T.shade(base, -0.7), T.rnd(1.6, 3), 0.7);
      T.stroke('M' + pts.map(q => (q[0] + 1.6).toFixed(1) + ' ' + q[1].toFixed(1)).join('L'), lit, 0.8, 0.35);
    }
    // lichen on the lit faces, a little
    for (let i = 0; i < (o.lichen == null ? 10 : o.lichen); i++) T.blob(box[0] + T.r() * w, box[1] + T.r() * h * 0.6, T.rnd(4, 12), T.rnd(3, 7), T.pick(['#c8b84a', '#d8c870', '#a8a858', '#e0d8a0']), 0.35, 7, 0.5);
    if (o.rim) T.stroke(o.rim, T.mix(lit, '#ffffff', 0.25), o.rimW || 3, 0.6);
    // the light falling across the mass, and the wet dark foot
    T.rect(box[0], box[1], w, h, T.lin(box[0], 0, box[2], 0, [[0, '#ffffff', 0.06], [0.55, '#000000', 0], [1, '#000000', 0.26]]));
    T.rect(box[0], box[3] - h * 0.22, w, h * 0.22, T.lin(0, box[3] - h * 0.22, 0, box[3], [[0, '#000000', 0], [1, '#000000', 0.34]]));
  });
}
/** Bladderwrack and kelp hanging along a waterline (points left to right). */
function _giaWrack(T, pts, len) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3.6);
    for (let k = 0; k < n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, l = T.rnd(5, len || 16), c = T.pick(['#3e4a1e', '#4e5a22', '#5a5226', '#2e3a1a', '#6a6428']); T.stroke(`M${x} ${y}q${T.rnd(-3, 3)} ${l * 0.5} ${T.rnd(-4, 4)} ${l}`, c, T.rnd(1.6, 3.6), 0.92); if (T.r() < 0.22) T.ell(x + T.rnd(-2, 2), y + l * 0.7, 2.2, 1.5, '#8a8434', 0.7); }
  }
}
/** A lace of foam where the sea meets rock. */
function _giaFoam(T, pts, a) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 9);
    for (let k = 0; k < n; k++) { const t = k / n, x = x0 + (x1 - x0) * t + T.rnd(-2, 2), y = y0 + (y1 - y0) * t + T.rnd(-1, 2); T.stroke(`M${x} ${y}q4 ${-1.6 - T.r() * 2} 9 0`, '#ffffff', T.rnd(1, 2.2), (a || 0.7) * T.rnd(0.6, 1)); if (T.r() < 0.4) T.ell(x + T.rnd(0, 9), y + T.rnd(1, 4), 1.2, 0.8, '#ffffff', 0.6); }
  }
}
function _giaBarnacles(T, x0, y0, x1, y1, n) { const k = Math.max(3, Math.round(n / 26)); for (let c = 0; c < k; c++) { const cx = T.rnd(x0, x1), cy = T.rnd(y0, y1), rx = T.rnd(14, 34), ry = rx * 0.45; for (let i = 0; i < n / k; i++) { const a = T.r() * 6.283, d = Math.sqrt(T.r()), x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d, r = T.rnd(0.7, 1.8) * (1 - d * 0.4); T.ell(x, y + 0.4, r * 1.1, r * 0.7, '#1a1a16', 0.28); T.ell(x, y, r, r * 0.75, T.pick(['#b8b4a4', '#a8a494', '#c8c4b0']), 0.62); } } }
function _giaLimpets(T, x0, y0, x1, y1, n) { for (let i = 0; i < n; i++) { const x = T.rnd(x0, x1), y = T.rnd(y0, y1), r = T.rnd(3, 5); T.fill(`M${x - r} ${y}Q${x} ${y - r * 1.2} ${x + r} ${y}Z`, T.pick(['#8a8270', '#a89a80', '#6a6458'])); T.stroke(`M${x - r * 0.5} ${y - r * 0.4}q${r * 0.5} -${r * 0.4} ${r} 0`, '#e8e0cc', 0.7, 0.5); } }
function _giaMussels(T, cx, cy, rx, ry, n) { for (let i = 0; i < n; i++) { const a = T.r() * 6.28, d = Math.sqrt(T.r()), x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d; T.ell(x, y, T.rnd(3, 5), T.rnd(1.4, 2.2), T.pick(['#1e2230', '#2a2e44', '#141824']), 0.92, T.rnd(-1, 1)); T.ell(x - 1, y - 0.6, 1.6, 0.5, '#6a7aa0', 0.5); } }
/** A puddle in the rock holding the sky. */
function _giaPuddle(T, x, y, rx, ry, P) { T.ell(x, y + 1.2, rx + 4, ry + 2, '#0a0e10', 0.32); T.ell(x, y, rx, ry, T.lin(0, y - ry, 0, y + ry, [[0, T.mix(P.sky1, P.seaMid, 0.35)], [1, T.mix(P.seaMid, P.rock, 0.45)]])); T.ell(x + rx * 0.1, y - ry * 0.15, rx * 0.55, ry * 0.32, P.sky1, 0.28); T.stroke('M' + (x - rx * 0.6) + ' ' + (y - ry * 0.35) + 'q' + (rx * 0.3) + ' ' + (-ry * 0.3) + ' ' + (rx * 0.7) + ' ' + (-ry * 0.15), '#ffffff', 1, 0.45); }
/** A tuft of grass, sea pinks or campion. kind: 'grass' | 'thrift' | 'campion' | 'heather' | 'samphire' */
function _giaTuft(T, x, y, k, kind, P) {
  const g = kind === 'heather' ? '#3e5a32' : kind === 'samphire' ? '#7aa05a' : P.grass;
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + T.rnd(-0.9, 0.9), l = T.rnd(7, 15) * k; T.stroke(`M${x + T.rnd(-4, 4) * k} ${y}q${Math.cos(a) * l * 0.4} ${-l * 0.5} ${Math.cos(a) * l} ${Math.sin(a) * l}`, T.shade(g, T.rnd(-0.2, 0.25)), 1.4 * k, 0.95); }
  if (kind === 'thrift') for (let i = 0; i < 5; i++) { const fx = x + T.rnd(-8, 8) * k, fy = y - T.rnd(10, 18) * k; T.stroke(`M${fx} ${y - 3}L${fx + T.rnd(-1, 1)} ${fy}`, '#5a7a4a', 0.9 * k, 0.9); T.ell(fx, fy, 3.4 * k, 3 * k, T.pick(['#ec8ab4', '#f0a0c4', '#d8709c'])); T.ell(fx - k, fy - k, 1.3 * k, 1.1 * k, '#ffd8e8', 0.7); }
  if (kind === 'campion') for (let i = 0; i < 4; i++) { const fx = x + T.rnd(-7, 7) * k, fy = y - T.rnd(8, 15) * k; T.ell(fx, fy, 3.6 * k, 2.8 * k, '#f8f6ee'); T.ell(fx, fy + 1.4 * k, 1.8 * k, 1.6 * k, '#c8a8b8', 0.8); }
  if (kind === 'heather') for (let i = 0; i < 14; i++) T.ell(x + T.rnd(-10, 10) * k, y - T.rnd(3, 16) * k, 1.8 * k, 1.6 * k, T.pick(['#a8488a', '#c060a0', '#8a3a7a', '#d888c0']), 0.95);
  if (kind === 'samphire') for (let i = 0; i < 6; i++) { const fx = x + T.rnd(-7, 7) * k; T.stroke(`M${fx} ${y}q${T.rnd(-2, 2)} -${8 * k} ${T.rnd(-3, 3)} -${T.rnd(10, 16) * k}`, '#a8c060', 2.4 * k, 0.9); }
}
function _giaGull(T, x, y, k, c, a) { T.stroke(`M${x - 8 * k} ${y}q${4 * k} ${-5 * k} ${8 * k} 0q${4 * k} ${-5 * k} ${8 * k} 0`, c, 1.6 * k, a == null ? 0.9 : a); }
/** A small bird standing (an oystercatcher, a puffin, a pipit), feet at (x, y). */
function _giaBird(T, x, y, k, body, belly, beak, dir) {
  const s = dir || 1;
  T.soft(x, y + 1, 7 * k, 2 * k, 0.3);
  T.ell(x, y - 7 * k, 6 * k, 5 * k, body); T.ell(x + 1.2 * s * k, y - 5.6 * k, 4.4 * k, 3.6 * k, belly);
  T.ell(x + 4.4 * s * k, y - 12 * k, 3.6 * k, 3.4 * k, body);
  T.poly([[x + 7.4 * s * k, y - 12.6 * k], [x + 13 * s * k, y - 11.4 * k], [x + 7.4 * s * k, y - 10.6 * k]], beak);
  T.ell(x + 5.4 * s * k, y - 12.8 * k, 0.9 * k, 0.9 * k, '#ffffff'); T.ell(x + 5.6 * s * k, y - 12.8 * k, 0.5 * k, 0.5 * k, '#101010');
  T.stroke(`M${x - 1 * k} ${y - 2.4 * k}l${-0.6 * k} ${2.4 * k}M${x + 1.6 * k} ${y - 2.4 * k}l0 ${2.4 * k}`, beak, 0.9 * k, 0.9);
  T.fill(`M${x - 5 * s * k} ${y - 8 * k}l${-6 * s * k} ${2.4 * k}l${5 * s * k} ${1.6 * k}Z`, T.shade(body, -0.2));
}
/** A grey seal hauled out, lying along the rock (feet-line at y). head: 'up' | 'down'. */
function _giaSeal(T, x, y, k, c, head, dir) {
  const s = dir || 1, lit = T.shade(c, 0.32), dk = T.shade(c, -0.45);
  T.soft(x, y + 2 * k, 46 * k, 7 * k, 0.4);
  T.fill(`M${x - 44 * s * k} ${y}C${x - 46 * s * k} ${y - 14 * k} ${x - 20 * s * k} ${y - 22 * k} ${x + 6 * s * k} ${y - 20 * k}C${x + 24 * s * k} ${y - 18 * k} ${x + 34 * s * k} ${y - 10 * k} ${x + 36 * s * k} ${y}Z`, T.lin(x, y - 22 * k, x, y, [[0, lit], [0.55, c], [1, dk]]));
  for (let i = 0; i < 10; i++) T.ell(x + T.rnd(-30, 24) * s * k, y - T.rnd(4, 16) * k, T.rnd(1.4, 3) * k, T.rnd(1, 2) * k, T.shade(c, T.rnd(-0.35, -0.1)), 0.6);
  T.fill(`M${x - 44 * s * k} ${y - 4 * k}L${x - 58 * s * k} ${y - 12 * k}L${x - 54 * s * k} ${y - 1 * k}L${x - 60 * s * k} ${y + 4 * k}Z`, dk);
  const hx = x + 34 * s * k, hy = head === 'up' ? y - 26 * k : y - 12 * k;
  T.fill(`M${x + 22 * s * k} ${y - 14 * k}Q${hx - 4 * s * k} ${hy + 6 * k} ${hx} ${hy}Q${hx + 10 * s * k} ${hy - 3 * k} ${hx + 16 * s * k} ${hy + 4 * k}Q${hx + 14 * s * k} ${hy + 12 * k} ${hx + 2 * s * k} ${hy + 12 * k}Q${x + 30 * s * k} ${y - 4 * k} ${x + 22 * s * k} ${y - 4 * k}Z`, T.lin(hx, hy - 4 * k, hx, hy + 12 * k, [[0, lit], [1, c]]));
  T.ell(hx + 7 * s * k, hy + 1.6 * k, 1.6 * k, 1.8 * k, '#101010'); T.ell(hx + 7.4 * s * k, hy + 1 * k, 0.6 * k, 0.6 * k, '#ffffff', 0.9);
  T.ell(hx + 15 * s * k, hy + 5 * k, 1.4 * k, 1 * k, '#101010', 0.9);
  T.stroke(`M${hx + 13 * s * k} ${hy + 7 * k}l${5 * s * k} -1M${hx + 13 * s * k} ${hy + 8 * k}l${5 * s * k} 1`, '#e8e4d8', 0.5 * k, 0.6);
  T.fill(`M${x + 8 * s * k} ${y - 4 * k}q${6 * s * k} ${5 * k} ${12 * s * k} ${3 * k}q${-4 * s * k} ${-3 * k} ${-5 * s * k} ${-6 * k}Z`, dk, 0.9);
}
/** The left of every sea scene: a little inlet of water where your boat lies at the mooring (the way home). */
function _giaInlet(T, P, y0) {
  const d = `M0 ${y0}Q60 ${y0 - 10} 118 ${y0 + 8}Q140 ${y0 + 40} 122 ${y0 + 76}Q110 ${y0 + 110} 136 600H0Z`;
  T.fill(d, T.lin(0, y0, 0, 600, [[0, P.seaMid], [1, P.seaNear]]));
  T.clip(d, () => { for (let i = 0; i < 16; i++) { const y = y0 + 8 + i * 8, w = T.rnd(20, 60), x = T.rnd(0, 90); T.stroke(`M${x} ${y}q${w / 2} -3 ${w} 0`, P.swellLit, 1, 0.3); } T.glow(40, y0 + 40, 80, P.sky2, 0.12); });
  _giaFoam(T, [[118, y0 + 8], [134, y0 + 40], [124, y0 + 76], [134, 600]], 0.55);
}

/* ---------- the scenes ---------- */
const _GIA_PAINT = {
  /* The Seal Skerry: a low black shelf of rock in a wide sea, the seals hauled out on its ledge at the right. */
  *'seal-skerry'(T, P) {
    _giaSky(T, P, 236); yield;
    _giaSea(T, P, 232, 600, 30);
    // the far rock with the shag drying its wings
    const far = 'M96 246Q120 224 168 220Q214 214 250 228Q286 232 306 246Z'; _giaRock(T, far, P, [96, 214, 306, 246], { strata: 4, facets: 6, cracks: 2, rim: 'M120 226Q170 216 248 226', rimW: 1.6 }); _giaFoam(T, [[96, 246], [200, 248], [306, 246]], 0.6);
    T.ell(212, 212, 4, 7, '#1a2420'); T.ell(214, 203, 2.6, 2.4, '#1a2420'); T.fill('M210 210L196 200L200 214ZM214 210L228 200L224 214Z', '#1a2420'); T.poly([[216, 203], [221, 204], [216, 205]], '#3a3a30');
    yield;
    // the seals' ledge at the back right, then the long shelf
    const ledge = 'M690 452Q712 410 770 396Q840 380 900 388Q944 392 960 404V470H690Z';
    _giaRock(T, ledge, P, [690, 380, 960, 470], { strata: 8, facets: 14, rim: 'M712 410Q770 392 840 384Q900 380 960 400' });
    _giaWrack(T, [[690, 452], [760, 458], [840, 456], [960, 462]], 14);
    _giaSeal(T, 760, 404, 0.95, '#7a8288', 'down', 1); _giaSeal(T, 868, 396, 1.08, '#8e969a', 'up', -1); _giaSeal(T, 930, 412, 0.8, '#5e666a', 'down', -1);
    yield;
    const shelf = 'M0 452Q90 434 180 440Q300 426 420 436Q560 424 690 446Q760 452 820 462Q900 460 960 468V600H0Z';
    _giaRock(T, shelf, P, [0, 424, 960, 600], { strata: 16, facets: 34, cracks: 14, rim: 'M0 452Q90 434 180 440Q300 426 420 436Q560 424 690 446' });
    _giaWrack(T, [[0, 452], [90, 436], [180, 442], [300, 430], [420, 438], [560, 428], [690, 448]], 18);
    _giaFoam(T, [[0, 450], [180, 438], [420, 434], [690, 444], [820, 460], [960, 466]], 0.45);
    yield;
    // the gully: the sea in among the rock, darker, with weed at its lip
    T.ell(668, 494, 162, 36, '#000000', 0.3); T.ell(668, 488, 152, 30, T.lin(0, 458, 0, 518, [[0, P.seaMid], [1, P.seaNear]]));
    T.clip('M516 488a152 30 0 1 0 304 0a152 30 0 1 0 -304 0Z', () => { for (let i = 0; i < 10; i++) T.stroke(`M${T.rnd(520, 760)} ${470 + i * 4}q20 -3 40 0`, P.swellLit, 1, 0.35); T.ell(620, 476, 60, 8, P.sky2, 0.16); });
    _giaWrack(T, [[518, 482], [580, 466], [668, 460], [760, 466], [818, 482]], 10); _giaFoam(T, [[530, 484], [668, 462], [806, 484]], 0.55);
    // the shelf's own life: puddles, mussels, limpets, barnacles, weed clumps
    _giaPuddle(T, 420, 520, 34, 7, P); _giaPuddle(T, 230, 498, 22, 5, P); _giaPuddle(T, 860, 540, 40, 8, P);
    _giaMussels(T, 520, 548, 44, 12, 46); _giaMussels(T, 120, 560, 30, 10, 24);
    _giaLimpets(T, 260, 520, 470, 580, 26); _giaBarnacles(T, 140, 470, 900, 590, 220);
    for (const [x, y, w] of [[60, 584, 70], [330, 578, 60], [620, 590, 80], [900, 588, 60]]) { T.blob(x, y, w, 14, '#3a4220', 0.9, 9, 0.5); _giaWrack(T, [[x - w * 0.8, y - 6], [x + w * 0.8, y - 4]], 10); }
    yield;
    // thrift in the cracks, the oystercatchers, the eiders in the gully
    for (const [x, y, k] of [[300, 468, 1.1], [334, 474, 0.9], [270, 476, 0.8], [600, 440, 0.7], [140, 444, 0.7]]) _giaTuft(T, x, y, k, 'thrift', P);
    _giaBird(T, 452, 446, 1.15, '#1c1c1c', '#f4f2ec', '#e8601e', 1); _giaBird(T, 488, 450, 1.05, '#1c1c1c', '#f4f2ec', '#e8601e', -1);
    T.ell(640, 486, 9, 4, '#f2f0e8'); T.ell(648, 482, 4, 3.4, '#1e2a1e'); T.ell(700, 490, 8, 3.6, '#7a5a3a'); T.ell(707, 486, 3.4, 3, '#6a4a2e');
    _giaGull(T, 360, 120, 1.2, '#ffffff'); _giaGull(T, 410, 96, 0.9, '#ffffff'); _giaGull(T, 600, 150, 1, '#ffffff', 0.8);
    _giaInlet(T, P, 460);
    // the ring in its rock by the inlet
    T.ell(140, 448, 14, 5, '#000000', 0.3); T.stroke('M134 440a7 7 0 1 0 12 0', '#6a3a1e', 2.6); T.ell(140, 442, 4, 3, '#3a2a1e');
    T.finish({ vignette: 0.38, vcol: '#06101a' });
  },
  /* The Lantern Rock: a steep black rock with iron rungs up its face and a stubby iron sea-light on its top, a landing shelf at its foot. */
  *'lantern-rock'(T, P) {
    _giaSky(T, P, 252); yield;
    _giaSea(T, P, 248, 600, 28); yield;
    // the rock: a stepped pinnacle, nearer at the foot, the light on top
    const rock = 'M420 470Q440 380 486 330Q500 270 530 220Q548 176 568 160L640 158Q664 176 676 214Q700 260 716 320Q760 380 790 470Z';
    _giaRock(T, rock, P, [420, 156, 790, 470], { strata: 14, facets: 26, cracks: 12, rim: 'M486 330Q500 270 530 220Q548 176 568 160L640 158', rimW: 3.4 });
    T.clip(rock, () => { for (let i = 0; i < 18; i++) T.stroke(`M${T.rnd(470, 740)} ${T.rnd(200, 460)}v${T.rnd(10, 40)}`, '#f0f0e8', T.rnd(1, 2.4), 0.25); });
    // the iron rungs up its left face, and the old chain
    for (let i = 0; i < 15; i++) { const y = 446 - i * 18, x = 520 + i * 3.6 + Math.sin(i) * 3; T.stroke(`M${x} ${y}h16`, '#5a3420', 2.6); T.stroke(`M${x} ${y - 1}h16`, '#a86a40', 0.9, 0.6); T.ell(x, y + 0.6, 1.6, 1.6, '#2a1a10'); T.ell(x + 16, y + 0.6, 1.6, 1.6, '#2a1a10'); }
    T.stroke('M560 196q-20 60 -6 120', '#3a2a1e', 1.6, 0.6);
    yield;
    // the sea-light: an iron drum, a cage of glass gone dark, its cap and a ball on top (seen across the water: about half your height for each two)
    const lx = 604, ly = 158;
    T.soft(lx, ly + 2, 40, 6, 0.5);
    T.rrect(lx - 24, ly - 70, 48, 70, 4, T.lin(lx - 24, 0, lx + 24, 0, [[0, '#7a3a24'], [0.4, '#a8583a'], [1, '#4a2216']]));
    for (let i = 0; i < 4; i++) T.stroke(`M${lx - 24} ${ly - 62 + i * 18}h48`, '#3a1a10', 1.6, 0.6);
    T.rect(lx - 28, ly - 74, 56, 7, '#3a2016');
    T.rrect(lx - 20, ly - 108, 40, 34, 3, T.lin(0, ly - 108, 0, ly - 74, [[0, '#2a3440'], [1, '#141c24']]));
    for (const dx of [-10, 0, 10]) T.stroke(`M${lx + dx} ${ly - 108}v34`, '#3a2016', 2);
    T.fill(`M${lx - 26} ${ly - 108}L${lx} ${ly - 130}L${lx + 26} ${ly - 108}Z`, T.lin(lx - 26, 0, lx + 26, 0, [[0, '#8a4a2c'], [1, '#3a1a10']]));
    T.ell(lx, ly - 134, 5, 5, '#5a2a1a'); T.stroke(`M${lx - 22} ${ly - 108}L${lx} ${ly - 128}`, '#d8986a', 1.2, 0.5);
    T.stroke(`M${lx - 30} ${ly - 70}h60`, '#2a1810', 2.4); for (let i = 0; i < 6; i++) T.stroke(`M${lx - 28 + i * 11} ${ly - 70}v-10`, '#2a1810', 1.4);
    T.fill(`M${lx - 16} ${ly - 104}h10v26h-10Z`, '#ffffff', 0.06);
    yield;
    // the low rock at the right with its seal, and the landing shelf
    const low = 'M760 490Q790 466 850 462Q920 460 960 474V506H760Z'; _giaRock(T, low, P, [760, 458, 960, 506], { strata: 4, facets: 8, rim: 'M790 468Q860 458 960 474' });
    _giaSeal(T, 870, 470, 0.72, '#8a8070', 'down', -1);
    const shelf = 'M0 462Q120 452 240 458Q340 448 430 466Q520 476 640 470Q720 476 760 492Q860 500 960 506V600H0Z';
    _giaRock(T, shelf, P, [0, 446, 960, 600], { strata: 14, facets: 30, cracks: 12, rim: 'M0 462Q120 452 240 458Q340 448 430 466' });
    _giaWrack(T, [[0, 462], [120, 454], [240, 460], [340, 450], [430, 468]], 16); _giaFoam(T, [[0, 460], [240, 456], [430, 464], [640, 468], [960, 504]], 0.45);
    T.ell(700, 536, 182, 36, '#000000', 0.3); T.ell(700, 530, 172, 30, T.lin(0, 500, 0, 560, [[0, P.seaMid], [1, P.seaNear]])); _giaWrack(T, [[530, 522], [600, 506], [700, 500], [800, 506], [870, 522]], 10); _giaFoam(T, [[540, 524], [700, 502], [860, 524]], 0.5);
    _giaPuddle(T, 330, 540, 30, 6, P); _giaLimpets(T, 180, 500, 480, 590, 22); _giaBarnacles(T, 140, 480, 520, 590, 140); _giaMussels(T, 420, 566, 40, 10, 30);
    for (const [x, y, k] of [[236, 490, 1], [268, 494, 0.85], [212, 496, 0.8]]) _giaTuft(T, x, y, k, 'samphire', P);
    _giaBird(T, 352, 470, 0.9, '#7a7058', '#c8bc98', '#2e2618', 1); _giaBird(T, 384, 476, 0.85, '#5a5868', '#d8d4cc', '#c8a040', -1);
    _giaGull(T, 300, 110, 1.1, '#ffffff'); _giaGull(T, 780, 140, 0.9, '#ffffff', 0.8);
    _giaInlet(T, P, 472);
    T.ell(150, 470, 14, 5, '#000000', 0.3); T.stroke('M144 462a7 7 0 1 0 12 0', '#6a3a1e', 2.6);
    T.finish({ vignette: 0.4, vcol: '#04080e' });
  },
  /* The Bird Stack's foot: a tower of rock straight up out of the sea and off the top of the picture, white with birds; a stair cut up it. */
  *'bird-stack'(T, P) {
    _giaSky(T, P, 272); yield;
    _giaSea(T, P, 268, 600, 26); yield;
    const stack = 'M400 470Q420 360 452 280Q470 180 480 0H960V470Z';
    _giaRock(T, stack, P, [400, 0, 960, 470], { strata: 28, facets: 46, cracks: 22, rim: 'M400 470Q420 360 452 280Q470 180 480 0', rimW: 4, base: T.mix(P.rock, '#6a6058', 0.3) });
    // columns and fissures down the face, then ledges in broken runs, each with its colony and the white below it
    T.clip(stack, () => {
      for (let i = 0; i < 9; i++) { const x = T.rnd(500, 950), w2 = T.rnd(26, 70); T.rect(x, 0, w2, 470, T.lin(x, 0, x + w2, 0, [[0, P.rockLit, 0.12], [0.3, '#000000', 0], [1, '#000000', 0.22]])); T.stroke('M' + (x + w2) + ' 0q' + T.rnd(-8, 8) + ' 240 ' + T.rnd(-12, 12) + ' 470', T.shade(P.rock, -0.7), T.rnd(1.6, 3.2), 0.55); }
      for (let i = 0; i < 16; i++) {
        const y = 24 + i * 27 + T.rnd(-8, 8), x0 = T.rnd(470 + i * 2, 720), x1 = Math.min(960, x0 + T.rnd(110, 320)), tilt = T.rnd(-10, 10);
        T.stroke('M' + x0 + ' ' + y + 'Q' + ((x0 + x1) / 2) + ' ' + (y + tilt * 0.5 + T.rnd(-3, 3)) + ' ' + x1 + ' ' + (y + tilt), T.shade(P.rock, -0.6), T.rnd(3.5, 6.5), 0.62);
        T.stroke('M' + x0 + ' ' + (y - 3) + 'Q' + ((x0 + x1) / 2) + ' ' + (y - 3 + tilt * 0.5) + ' ' + x1 + ' ' + (y - 3 + tilt), P.rockLit, 1.4, 0.38);
        for (let k = 0; k < 7; k++) { const sx = T.rnd(x0, x1); T.stroke('M' + sx + ' ' + (y + 3) + 'q' + T.rnd(-2, 2) + ' ' + T.rnd(6, 14) + ' ' + T.rnd(-3, 3) + ' ' + T.rnd(10, 36), '#ecebe2', T.rnd(1.4, 3.6), T.rnd(0.22, 0.5)); }
        // a colony: birds packed along a stretch of the ledge, then a gap
        let bx = x0 + T.rnd(4, 30);
        while (bx < x1 - 6) {
          const run = T.rnd(18, 70), guil = T.r() < 0.5;
          for (let q = bx; q < Math.min(x1 - 4, bx + run); q += T.rnd(4.2, 6.4)) { const yy = y + tilt * (q - x0) / Math.max(1, x1 - x0) - 4; if (guil) { T.ell(q, yy, 2.3, 4.2, '#2a241c'); T.ell(q + 0.6, yy + 0.8, 1.4, 2.8, '#f4f2ea'); T.ell(q, yy - 5, 1.8, 1.7, '#2a241c'); } else { T.ell(q, yy + 0.5, 3, 3.2, '#f6f6f0'); T.ell(q - 1.2, yy - 0.2, 2.2, 1.4, '#a8b0b8', 0.85); T.ell(q + 1.4, yy - 3.4, 1.6, 1.6, '#f8f8f4'); } }
          bx += run + T.rnd(14, 60);
        }
      }
    });
    yield;
    // the stair cut up its face, zigzag
    let sx = 612, sy = 452; const steps = [];
    for (let i = 0; i < 26; i++) { const dir = Math.floor(i / 6) % 2 ? -1 : 1; steps.push([sx, sy]); sx += dir * 16; sy -= 15; }
    for (const [x, y] of steps) { T.rect(x - 14, y - 4, 28, 6, T.shade(P.rock, -0.55)); T.rect(x - 14, y - 6, 28, 2.6, P.rockLit, 0.7); }
    T.stroke(steps.map((p, i) => (i ? 'L' : 'M') + (p[0] - 16) + ' ' + (p[1] - 10)).join(''), '#3a2a1e', 1.2, 0.5);
    // birds wheeling over it all
    for (let i = 0; i < 26; i++) _giaGull(T, T.rnd(40, 940), T.rnd(30, 260), T.rnd(0.5, 1.2), T.pick(['#ffffff', '#f4f4ee', '#e8eaec']), 0.85);
    // the landing ledge
    const shelf = 'M0 458Q140 444 260 452Q380 442 470 462Q560 470 680 468Q800 474 960 478V600H0Z';
    _giaRock(T, shelf, P, [0, 440, 960, 600], { strata: 14, facets: 30, rim: 'M0 458Q140 444 260 452Q380 442 470 462' });
    _giaWrack(T, [[0, 458], [140, 446], [260, 454], [380, 444], [470, 464]], 16); _giaFoam(T, [[0, 456], [260, 450], [470, 460], [960, 476]], 0.45);
    T.ell(640, 538, 200, 36, '#000000', 0.3); T.ell(640, 532, 190, 30, T.lin(0, 502, 0, 562, [[0, P.seaMid], [1, P.seaNear]])); _giaFoam(T, [[460, 526], [640, 504], [820, 526]], 0.5); _giaWrack(T, [[452, 524], [540, 508], [640, 502], [740, 508], [828, 524]], 10);
    for (let i = 0; i < 40; i++) T.stroke(`M${T.rnd(60, 440)} ${T.rnd(470, 590)}v${T.rnd(4, 12)}`, '#f2f2ea', T.rnd(1, 2), 0.35);
    _giaBarnacles(T, 120, 470, 440, 590, 120); _giaPuddle(T, 300, 540, 26, 6, P);
    for (const [x, y] of [[250, 480], [180, 484]]) _giaBird(T, x, y, 1, '#3a3228', '#f4f2ea', '#1a1a1a', 1);
    _giaInlet(T, P, 466);
    T.finish({ vignette: 0.36, vcol: '#05090e' });
  },
  /* The top of the Bird Stack: short turf, sea pinks, burrows everywhere, and the whole vale far off across the water. */
  *'bird-stack-top'(T, P) {
    _giaSky(T, P, 306); yield;
    _giaSea(T, P, 302, 600, 18);
    // the vale far off on the horizon: a long low coast, hills, the lighthouse a white speck
    const coast = 'M0 304Q60 290 140 292Q200 270 260 276Q330 250 400 266Q470 258 520 280Q580 284 640 300Z';
    T.fill(coast, T.mix(P.seaFar, P.rock, 0.45)); T.fill('M120 296Q200 286 260 290Q330 276 420 286Q500 282 560 296L520 302H140Z', T.mix(P.seaFar, P.grass, 0.4), 0.8);
    T.rect(318, 270, 3, 10, '#f4f0e6'); T.rect(317.4, 268, 4.2, 3, '#c84a3a', 0.9);
    for (let i = 0; i < 9; i++) { const x = T.rnd(620, 940), y = T.rnd(320, 380); T.ell(x, y, 2, 1, '#ffffff', 0.8); T.stroke(`M${x} ${y + 2}l0 10`, '#ffffff', 0.8, 0.4); }
    yield;
    // the top: turf from the edge to your feet, the lip of the cliff falling away in front
    const top = 'M0 392Q160 360 360 372Q560 358 760 374Q880 380 960 396V600H0Z';
    T.fill(top, T.lin(0, 360, 0, 600, [[0, T.shade(P.grass, 0.15)], [0.5, P.grass], [1, T.shade(P.grass, -0.25)]]));
    T.clip(top, () => {
      for (let i = 0; i < 900; i++) { const x = T.r() * 960, y = 370 + T.r() * 230; T.stroke(`M${x} ${y}l${T.rnd(-2, 2)} ${-T.rnd(3, 8)}`, T.shade(P.grass, T.rnd(-0.3, 0.3)), 1.1, 0.7); }
      for (let i = 0; i < 26; i++) T.blob(T.rnd(0, 960), T.rnd(390, 590), T.rnd(30, 70), T.rnd(8, 16), T.shade(P.grass, T.rnd(-0.2, 0.14)), 0.4, 8, 0.45);
    });
    T.stroke('M0 392Q160 360 360 372Q560 358 760 374Q880 380 960 396', T.shade(P.grass, 0.35), 2.4, 0.7);
    yield;
    // burrows, puffins at them, cushions of thrift and campion
    for (const [x, y, w] of [[300, 430, 22], [420, 448, 26], [560, 432, 20], [700, 456, 24], [250, 500, 26], [480, 520, 22], [760, 520, 28], [620, 560, 24], [360, 560, 20]]) {
      T.ell(x, y + 2, w + 4, w * 0.36 + 2, '#2a2016', 0.5); T.ell(x, y, w, w * 0.34, '#120c08'); T.ell(x - w * 0.2, y - w * 0.1, w * 0.4, w * 0.1, T.shade(P.grass, -0.35), 0.6);
      if (T.r() < 0.6) _giaBird(T, x + w * 0.7, y + 2, 1.15, '#1a1a1a', '#f6f4ee', '#e8742c', T.r() < 0.5 ? 1 : -1);
    }
    for (let i = 0; i < 22; i++) _giaTuft(T, T.rnd(40, 920), T.rnd(410, 590), T.rnd(0.7, 1.2), T.pick(['thrift', 'thrift', 'campion', 'grass']), P);
    // the cliff's lip at the very front, and the stair's head on the left going down
    T.fill('M0 600V582Q240 572 480 580Q720 572 960 584V600Z', T.shade(P.rock, -0.2));
    T.fill('M8 566V430Q14 410 60 404Q106 410 114 430V566Z', T.shade(P.grass, -0.45)); T.fill('M20 566V440Q60 426 102 440V566Z', '#141210');
    for (let i = 0; i < 6; i++) { const y = 444 + i * 21, inset = 4 + i * 2.6, tone = T.mix(T.mix(P.rock, '#a8a090', 0.5), '#141210', i * 0.15); T.rrect(20 + inset, y, 82 - inset * 2, 13, 2, tone); T.rect(20 + inset, y, 82 - inset * 2, 2.4, T.mix(tone, '#ffffff', 0.25), 0.7); T.rect(20 + inset, y + 11, 82 - inset * 2, 3, '#000000', 0.35); }
    T.stroke('M8 430Q14 410 60 404Q106 410 114 430', T.shade(P.grass, 0.25), 3, 0.8); for (let i = 0; i < 18; i++) T.stroke('M' + T.rnd(10, 112) + ' ' + T.rnd(404, 432) + 'l' + T.rnd(-2, 2) + ' ' + (-T.rnd(4, 9)), T.shade(P.grass, T.rnd(-0.1, 0.3)), 1.2, 0.85);
    _giaGull(T, 640, 130, 1.3, '#ffffff'); _giaGull(T, 200, 170, 1, '#ffffff');
    T.finish({ vignette: 0.32, vcol: '#06101a' });
  },
  /* The Heather Holm: a round green isle of heather and bees, a spring pool, a stone hut with smoke from its chimney and a walled garden. */
  *'heather-holm'(T, P) {
    _giaSky(T, P, 236); yield;
    _giaSea(T, P, 232, 600, 20); yield;
    const hill = 'M0 470Q60 400 200 360Q360 300 520 296Q700 296 820 340Q920 380 960 420V600H0Z';
    T.fill(hill, T.lin(0, 296, 0, 600, [[0, T.shade(P.grass, 0.2)], [0.55, P.grass], [1, T.shade(P.grass, -0.3)]]));
    T.clip(hill, () => {
      for (let i = 0; i < 44; i++) { const x = T.rnd(0, 960), y = T.rnd(320, 590), w = T.rnd(40, 110), k0 = 0.6 + (y - 320) / 270 * 0.6; T.blob(x, y + 3, w, w * 0.26, '#2e3a22', 0.75, 9, 0.5); T.blob(x, y, w * 0.96, w * 0.22, T.pick(['#6a3a6e', '#7a427e', '#5e3462']), 0.9, 9, 0.5); for (let k = 0; k < 46; k++) { const fx = x + T.rnd(-w, w) * 0.85, fy = y + T.rnd(-w, w) * 0.2; T.ell(fx, fy, 1.7 * k0, 1.4 * k0, T.pick(['#b4509a', '#c868ac', '#9a3c84', '#d88cc4', '#a8468e']), 0.95); } T.stroke('M' + (x - w * 0.8) + ' ' + (y - w * 0.16) + 'q' + (w * 0.8) + ' ' + (-w * 0.1) + ' ' + (w * 1.6) + ' 0', '#e8a8d8', 1.2, 0.35); }
      for (let i = 0; i < 12; i++) { const x = T.rnd(0, 960), y = T.rnd(330, 560); T.blob(x, y, T.rnd(16, 30), T.rnd(10, 18), '#4a5a2a', 0.9, 9, 0.5); for (let k = 0; k < 16; k++) T.ell(x + T.rnd(-18, 18), y - T.rnd(0, 16), 2, 1.6, '#e8c030', 0.9); }
      for (let i = 0; i < 14; i++) { const x = T.rnd(0, 960), y = T.rnd(340, 580); T.soft(x + 4, y + 4, 22, 6, 0.4); T.blob(x, y, T.rnd(12, 26), T.rnd(8, 14), T.mix(P.rock, '#8a8478', 0.4), 1, 8, 0.35); }
    });
    yield;
    // the walled kitchen garden, behind and to the right of the hut
    T.fill('M700 452V420H900V452Z', T.shade(P.grass, -0.15)); for (let i = 0; i < 5; i++) T.stroke(`M712 ${426 + i * 6}H888`, T.pick(['#5a8a3a', '#7aa04a', '#4a7a3a']), 3.2, 0.9);
    for (let x = 694; x < 910; x += 12) { T.rrect(x, 410, 13, 12, 3, T.mix(P.rock, '#a8a090', 0.5)); T.rrect(x + 6, 404, 12, 8, 3, T.mix(P.rock, '#b8b0a0', 0.5)); }
    // the hut: drystone walls, a turf roof, the chimney's smoke; eaves 1.8 and its ridge 3 times your height, seen a little way off
    const hx = 640, hy = 444, Hk = 73 * 0.72;
    T.soft(hx, hy + 4, 120, 14, 0.45);
    T.fill(`M${hx - 96} ${hy}V${hy - 1.8 * Hk}H${hx + 96}V${hy}Z`, T.lin(hx - 96, 0, hx + 96, 0, [[0, T.mix(P.rock, '#c8c0b0', 0.55)], [1, T.mix(P.rock, '#7a7468', 0.5)]]));
    T.clip('M' + (hx - 96) + ' ' + hy + 'V' + (hy - 1.8 * Hk) + 'H' + (hx + 96) + 'V' + hy + 'Z', () => { T.rect(hx - 96, hy - 1.8 * Hk, 192, 1.8 * Hk, T.mix(P.rock, '#4a443a', 0.5)); for (let row = 0; row < 9; row++) for (let x = hx - 100 + T.rnd(0, 10); x < hx + 96;) { const w2 = T.rnd(13, 24), h2 = 1.8 * Hk / 9 + T.rnd(-1, 2), y = hy - 1.8 * Hk + row * (1.8 * Hk / 9) + T.rnd(-1, 1), c = T.shade(T.mix(P.rock, '#b0a898', 0.55), T.rnd(-0.22, 0.18)); T.blob(x + w2 / 2, y + h2 / 2, w2 / 2 - 0.6, h2 / 2 - 0.6, c, 1, 7, 0.25); T.ell(x + w2 * 0.4, y + h2 * 0.3, w2 * 0.28, h2 * 0.16, T.mix(c, '#ffffff', 0.3), 0.45); x += w2 + 1; } });
    T.fill(`M${hx - 110} ${hy - 1.8 * Hk + 4}L${hx} ${hy - 3 * Hk}L${hx + 110} ${hy - 1.8 * Hk + 4}Z`, T.lin(0, hy - 3 * Hk, 0, hy - 1.8 * Hk, [[0, '#7a8a4a'], [1, '#4a5a2a']]));
    for (let i = 0; i < 60; i++) { const t = T.r(), x = hx - 104 + t * 208, y = hy - 1.8 * Hk + 2 - (1 - Math.abs(t - 0.5) * 2) * (1.2 * Hk) + T.rnd(0, 8); T.stroke(`M${x} ${y}l${T.rnd(-3, 3)} ${-T.rnd(4, 9)}`, T.pick(['#8a9a5a', '#5a6a32', '#a8b06a']), 1.2, 0.8); }
    T.rect(hx + 50, hy - 3 * Hk - 6, 18, 0.9 * Hk, T.mix(P.rock, '#8a8478', 0.5)); T.rect(hx + 48, hy - 3 * Hk - 10, 22, 6, T.mix(P.rock, '#6a645a', 0.5));
    T.rrect(hx - 20, hy - 1.25 * Hk, 40, 1.25 * Hk, 4, '#4a3020'); T.rrect(hx - 16, hy - 1.2 * Hk + 4, 32, 1.2 * Hk - 6, 3, '#6a4630'); T.ell(hx + 10, hy - 0.62 * Hk, 2, 2, '#c8a060');
    T.rrect(hx + 40, hy - 1.4 * Hk, 30, 24, 3, '#2a2016'); T.rrect(hx + 43, hy - 1.4 * Hk + 3, 24, 18, 2, P.light === '#fffbe8' ? '#d8c890' : '#ffd890', 0.9); T.stroke(`M${hx + 55} ${hy - 1.4 * Hk + 3}v18M${hx + 43} ${hy - 1.4 * Hk + 12}h24`, '#2a2016', 1.6);
    yield;
    // the spring pool (left), the sea along the foot (right), the little jetty fallen in at the end (the way home)
    T.ell(338, 506, 90, 26, '#000000', 0.3); T.ell(338, 502, 80, 22, T.lin(0, 480, 0, 524, [[0, P.sky2], [1, P.seaMid]])); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; T.blob(338 + Math.cos(a) * 84, 502 + Math.sin(a) * 24, T.rnd(10, 18), T.rnd(6, 10), T.mix(P.rock, '#9a9488', 0.5), 1, 8, 0.35); }
    T.fill('M600 600Q660 546 780 528Q880 520 960 530V600Z', T.lin(0, 520, 0, 600, [[0, P.seaMid], [1, P.seaNear]])); _giaFoam(T, [[620, 590], [700, 548], [800, 528], [960, 532]], 0.55); _giaWrack(T, [[640, 572], [720, 542], [820, 526], [960, 530]], 10);
    _giaInlet(T, P, 470);
    for (let i = 0; i < 6; i++) { T.soft(150 - i * 6, 470 + i * 14, 22, 5, 0.4); T.rrect(118 - i * 6, 456 + i * 14, 40, 14, 3, T.shade(T.mix(P.rock, '#a8a090', 0.5), -i * 0.05)); }
    for (let i = 0; i < 18; i++) _giaTuft(T, T.rnd(40, 920), T.rnd(380, 590), T.rnd(0.7, 1.1), T.pick(['heather', 'heather', 'grass']), P);
    T.finish({ vignette: 0.36, vcol: '#0a1008' });
  },
  /* Fennick's hut: a stove and a kettle, books in piles, the good chair by the window, the kitchen garden and the sea through it. */
  *'heather-holm-hut'(T, P) {
    T.stones(0, 0, 960, 400, { base: '#7a7262', h: 30, w: 52 }); yield;
    T.rect(0, 0, 960, 400, T.lin(0, 0, 0, 400, [[0, '#000000', 0.25], [1, '#000000', 0]]));
    for (let x = 0; x < 960; x += 160) { T.rect(x + 60, 0, 22, 70, '#3a2a1a'); T.rect(x + 60, 60, 22, 8, '#5a4028'); }
    T.rect(0, 0, 960, 26, '#2a1e14');
    // the window: the walled garden, the heather, the sea, light pouring in
    const wx = 690, wy = 110, ww = 200, wh = 170;
    T.rect(wx - 10, wy - 10, ww + 20, wh + 20, '#3a2a1a');
    T.rect(wx, wy, ww, wh * 0.45, T.lin(0, wy, 0, wy + wh * 0.45, [[0, P.sky1], [1, P.sky2]])); T.rect(wx, wy + wh * 0.45, ww, wh * 0.12, P.seaMid); T.rect(wx, wy + wh * 0.57, ww, wh * 0.43, T.lin(0, wy + wh * 0.57, 0, wy + wh, [[0, '#8a6a8a'], [1, '#4a6a3a']]));
    for (let i = 0; i < 4; i++) T.stroke(`M${wx + 10} ${wy + wh * 0.72 + i * 9}H${wx + ww - 10}`, '#5a8a3a', 3, 0.9);
    T.stroke(`M${wx + ww / 2} ${wy}V${wy + wh}M${wx} ${wy + wh / 2}H${wx + ww}`, '#3a2a1a', 6);
    T.shaft([[wx, wy + wh], [wx + ww, wy + wh], [560, 600], [300, 600]], P.light, 0.22, wy + wh, 600);
    T.rect(wx - 16, wy + wh + 4, ww + 32, 14, '#5a4028'); T.ell(wx + 40, wy + wh, 12, 6, '#c86a3a'); _giaTuft(T, wx + 40, wy + wh - 4, 0.8, 'heather', P);
    yield;
    // the floor: flags worn in front of the stove, a rag rug
    T.flags(400, 600, { base: '#6a6458', h: 16, w: 130 });
    T.skirt(402, 0.45);
    T.ell(500, 510, 170, 44, '#8a3a3a', 0.85); for (let i = 0; i < 5; i++) T.stroke(`M${360 + i * 10} ${500 + i * 3}Q500 ${470 + i * 8} ${640 - i * 10} ${500 + i * 3}`, T.pick(['#c8a040', '#3a6a8a', '#e8d8b0', '#5a8a4a']), 3, 0.6);
    yield;
    // the stove and its kettle, books in piles, the shelf
    const sx = 300, sy = 400;
    T.soft(sx, sy + 6, 90, 12, 0.5); T.rrect(sx - 70, sy - 120, 140, 120, 6, '#2e2a26'); T.rrect(sx - 50, sy - 90, 100, 56, 4, '#141210'); T.glow(sx, sy - 60, 70, '#ff9a40', 0.5); T.flame(sx - 16, sy - 40, 1.4); T.flame(sx + 10, sy - 40, 1.8);
    T.rect(sx - 80, sy - 128, 160, 10, '#46403a'); T.rect(sx + 40, sy - 400, 14, 272, '#3a342e');
    T.fill(`M${sx - 32} ${sy - 132}Q${sx - 36} ${sy - 170} ${sx} ${sy - 170}Q${sx + 36} ${sy - 170} ${sx + 32} ${sy - 132}Z`, '#8a9a9e'); T.fill(`M${sx + 32} ${sy - 154}L${sx + 58} ${sy - 168}L${sx + 54} ${sy - 152}L${sx + 32} ${sy - 144}Z`, '#8a9a9e'); T.stroke(`M${sx - 22} ${sy - 170}Q${sx} ${sy - 198} ${sx + 22} ${sy - 170}`, '#3a3a3a', 3.4);
    for (const [bx, n] of [[110, 7], [150, 5], [470, 9], [520, 6]]) for (let i = 0; i < n; i++) T.rrect(bx - 18 + T.rnd(-3, 3), sy - 10 - i * 9, 40 + T.rnd(-6, 6), 8, 1.5, T.pick(['#7a3a2a', '#3a5a7a', '#5a7a3a', '#8a6a3a', '#5a3a5a', '#c8a060']));
    T.rect(80, 150, 200, 10, '#5a4028'); for (let i = 0; i < 14; i++) T.rrect(84 + i * 14, 108, 12, 42, 1.5, T.pick(['#7a3a2a', '#3a5a7a', '#5a7a3a', '#8a6a3a', '#5a3a5a']));
    T.ell(150, 220, 34, 30, '#c8b890', 0.9); T.stroke('M150 190v-40', '#3a2a1a', 1.4);   // (a sea chart pinned up)
    // the good chair by the window
    T.soft(560, 456, 70, 10, 0.45); T.rrect(500, 360, 120, 96, 18, '#7a3a2a'); T.rrect(510, 330, 100, 60, 20, '#8a4a34'); T.rrect(492, 380, 22, 70, 8, '#6a2e20'); T.rrect(606, 380, 22, 70, 8, '#6a2e20');
    // the door on the left, standing open on the heather
    T.rrect(18, 400, 94, 160, 6, '#2a1e14'); T.rect(26, 410, 78, 150, T.lin(0, 410, 0, 560, [[0, P.sky2], [0.5, '#8a6a8a'], [1, '#4a6a3a']]));
    T.finish({ vignette: 0.5, vcol: '#0a0604' });
  },
  /* The Mist Holm: alders dripping in the fog, a walled garden still in bloom, a bench, a shelter with the weather log on a nail. */
  *'mist-holm'(T, P) {
    T.rect(0, 0, 960, 600, T.lin(0, 0, 0, 600, [[0, '#c8ced0'], [0.5, '#dde1e0'], [1, '#b8c0c0']])); yield;
    // the alders: soft dark shapes, the near ones darker
    for (let layer = 0; layer < 3; layer++) { const c = T.mix('#5a6260', '#dde1e0', 0.75 - layer * 0.22), y = 360 + layer * 20; for (let i = 0; i < 6 + layer; i++) { const x = T.rnd(-40, 1000); T.rect(x - 4, y - 100, 8, 110, c); for (let k = 0; k < 6; k++) T.blob(x + T.rnd(-40, 40), y - 110 - T.rnd(0, 80), T.rnd(30, 60), T.rnd(24, 44), c, 0.9, 9, 0.4); } T.rect(0, 0, 960, 600, '#e8ecec', 0.28); }
    yield;
    // the walled garden: a low drystone wall across the middle, beds of poppies still in flower
    T.fill('M0 452V400H960V452Z', '#a8b0a8');
    for (let x = -10; x < 960; x += 16) { T.rrect(x, 388, 17, 14, 3, T.mix('#8a908a', '#c8ccc8', T.r() * 0.6)); T.rrect(x + 8, 380, 15, 10, 3, T.mix('#8a908a', '#c8ccc8', T.r() * 0.6)); }
    T.flags(452, 600, { base: '#8a908a', h: 18, w: 150, mortar: '#6a706a' });
    for (const [x0, x1, y] of [[160, 440, 500], [560, 900, 512]]) { T.fill(`M${x0} ${y - 20}H${x1}L${x1 + 20} ${y + 24}H${x0 - 20}Z`, '#6a6458'); for (let i = 0; i < 40; i++) { const x = T.rnd(x0, x1), yy = T.rnd(y - 16, y + 20); T.stroke(`M${x} ${yy + 8}v-12`, '#7a8a7a', 1, 0.9); T.ell(x, yy - 5, 4, 3.2, T.pick(['#e8ecf0', '#d8dce4', '#c8ccd8']), 0.95); T.ell(x, yy - 5, 1.4, 1.2, '#4a5260'); } }
    // the bench, the shelter with the log on its nail, a jar on the wall, the seed trays
    T.soft(520, 474, 60, 8, 0.4); T.rect(470, 446, 100, 10, '#6a6a62'); T.rect(476, 456, 8, 18, '#5a5a52'); T.rect(556, 456, 8, 18, '#5a5a52'); T.rect(470, 420, 100, 8, '#7a7a72');
    T.fill('M260 452V330L420 316V452Z', '#7a7e7a'); T.fill('M250 334L430 312L428 300L248 322Z', '#5a5e5a'); T.rect(276, 344, 128, 108, '#4a4e4a'); T.rrect(326, 380, 30, 40, 2, '#e8dcc0'); T.stroke('M341 380v-6', '#2a2a2a', 1.4); for (let i = 0; i < 6; i++) T.stroke(`M330 ${388 + i * 5}h22`, '#8a7a5a', 0.7, 0.6);
    T.rrect(682, 400, 16, 22, 4, '#a8b8b0', 0.8); T.rrect(684, 396, 12, 5, 1, '#6a6458');
    for (let i = 0; i < 3; i++) { T.rect(206 + i * 26, 548, 22, 12, '#7a6a52'); T.rect(206 + i * 26, 546, 22, 3, '#9a8a6a'); }
    yield;
    // the jetty on the left (the way home), the water off it, and the fog lying over everything in bands
    T.fill('M0 470Q70 460 130 476V600H0Z', T.lin(0, 470, 0, 600, [[0, '#a8b4b8'], [1, '#7a8890']])); for (let i = 0; i < 7; i++) T.rrect(100 - i * 10, 452 + i * 16, 60, 14, 3, T.mix('#7a807a', '#c8ccc8', 0.3 - i * 0.03));
    T.fill('M640 600Q700 548 800 534Q890 528 960 536V600Z', T.lin(0, 530, 0, 600, [[0, '#b8c2c4'], [1, '#8a989c']]));
    T.soft(860, 448, 30, 6, 0.3); T.stroke('M860 448v-50', '#7a8288', 2.6); T.ell(860, 392, 6, 9, '#8a9298'); T.stroke('M864 390l14 -2', '#c8b878', 2);   // (the heron on the jetty's end post)
    for (let i = 0; i < 7; i++) T.rect(0, 120 + i * 70, 960, 46, T.lin(0, 120 + i * 70, 0, 166 + i * 70, [[0, '#f0f2f0', 0], [0.5, '#f0f2f0', 0.3], [1, '#f0f2f0', 0]]));
    T.finish({ vignette: 0.28, vcol: '#c8d0d0' });
  },
};
/* the fx each scene keeps live: motes of spray, glints on the water, a drifting band of fog, bees over the heather */
const _GIA_FX = {
  'seal-skerry': { glints: [{ x0: 520, x1: 820, y0: 462, y1: 516, n: 10, c: '#ffffff', a: 0.7 }, { x0: 0, x1: 960, y0: 250, y1: 420, n: 16, c: '#ffffff', a: 0.6 }], motes: [{ x0: 0, x1: 960, y0: 400, y1: 470, n: 20, c: '#ffffff', a: 0.4, rise: 8 }] },
  'lantern-rock': { glints: [{ x0: 540, x1: 870, y0: 504, y1: 556, n: 10, c: '#ffffff', a: 0.7 }, { x0: 0, x1: 960, y0: 260, y1: 440, n: 14, c: '#ffffff', a: 0.6 }] },
  'bird-stack': { glints: [{ x0: 460, x1: 830, y0: 506, y1: 560, n: 10, c: '#ffffff', a: 0.7 }], motes: [{ x0: 420, x1: 960, y0: 20, y1: 440, n: 30, c: '#ffffff', a: 0.55, rise: -10, wind: 12, s: 1.4 }] },
  'bird-stack-top': { glints: [{ x0: 0, x1: 960, y0: 310, y1: 380, n: 14, c: '#ffffff', a: 0.6 }], motes: [{ x0: 0, x1: 960, y0: 380, y1: 560, n: 24, c: '#fff6e0', a: 0.4, rise: 6 }] },
  'heather-holm': { motes: [{ x0: 100, x1: 900, y0: 380, y1: 560, n: 34, c: '#f0c040', a: 0.75, rise: 2, s: 0.7 }], drift: [{ x: 700, y: 210, r: 70, c: '#e8ecec', a: 0.25, dx: 30, dy: 10, sp: 0.2 }] },
  'heather-holm-hut': { motes: [{ x0: 560, x1: 900, y0: 280, y1: 560, n: 30, c: '#fff4d0', a: 0.55 }], flicker: [{ x: 300, y: 340, r: 90, c: '#ff9a40', a: 0.4 }] },
  'mist-holm': { drift: [{ x: 300, y: 260, r: 260, c: '#ffffff', a: 0.3, dx: 80, dy: 10, sp: 0.06 }, { x: 760, y: 420, r: 240, c: '#ffffff', a: 0.26, dx: 60, dy: 8, sp: 0.08 }, { x: 480, y: 540, r: 300, c: '#ffffff', a: 0.22, dx: 90, dy: 6, sp: 0.05 }], motes: [{ x0: 0, x1: 960, y0: 100, y1: 560, n: 20, c: '#ffffff', a: 0.4, rise: -4 }] },
};
for (const sid of Object.keys(_GIA_PAINT)) for (const band of GIA_BANDS) {
  const P = _giaPal(band, sid), indoor = sid === 'heather-holm-hut';
  GRA_ROOMS['isle-' + sid + '-' + band] = { plate: P.seaMid || '#1c3a46', ambient: indoor ? (band === 'night' ? 0.55 : 0.7) : P.amb, ownFront: false,
    lights: indoor ? [{ x: 300, y: 330, radius: 360, height: 90, color: '#ffb070', intensity: 0.6 }, { x: 790, y: 200, radius: 420, height: 160, color: P.light, intensity: 0.5 }] : [{ x: P.sunX == null ? 480 : P.sunX, y: Math.max(40, P.sunY || 80), radius: 900, height: 400, color: P.light, intensity: band === 'night' ? 0.35 : 0.42 }],
    fx: _GIA_FX[sid] || {}, paint: function* (T) { yield* _GIA_PAINT[sid](T, P); } };
}

/* ---------- the standard engine: the same painting, as one picture ---------- */
function gardenSeaIsleArtSvg(sid) {
  const band = sid === 'mist-holm' ? 'dawn' : _giaBand(), key = sid + '|' + band;
  let url = _gia.svg.get(key);
  if (!url) {
    try {
      const c = document.createElement('canvas'); c.width = 960; c.height = 600; const cx = c.getContext('2d');
      const T = GardenRoomArt.kit(cx, 'room|isle-' + sid), gen = _GIA_PAINT[sid](T, _giaPal(band, sid)); while (!gen.next().done) { /* all at once: the standard engine has no slices */ }
      url = c.toDataURL('image/jpeg', 0.86); _gia.svg.set(key, url); if (_gia.svg.size > 3) _gia.svg.delete(_gia.svg.keys().next().value);
    } catch (e) { url = ''; }
  }
  return url ? `<image href="${url}" x="0" y="0" width="960" height="600"/>` : `<rect width="960" height="600" fill="#1c3a46"/>`;
}

/* ---------- spots' small live parts ---------- */
function _giaBoat() {
  let L = null; try { const B = typeof gardenSeaAboard === 'function' ? gardenSeaAboard() : null; L = B ? B.look : gardenSeaLook(); } catch (e) { L = null; }
  try { const B = typeof gardenSeaAboard === 'function' ? gardenSeaAboard() : null; if (B && B.type === 'rowing') return '<g class="gia-boat"><ellipse cx="0" cy="4" rx="58" ry="7" fill="#04101a" opacity=".3"/><path d="M-54 -12Q-48 4 -26 6H34Q52 2 58 -14Q20 -7 0 -7Q-30 -7 -54 -12Z" fill="#3e6e74"/><path d="M-50 -8Q0 -3 54 -10" stroke="#f2ece0" stroke-width="3" fill="none"/><path d="M-54 -12Q-30 -7 0 -7Q20 -7 58 -14" stroke="#c8a070" stroke-width="2.4" fill="none"/><path d="M-10 -12L-44 -26M14 -12L48 -24" stroke="#8a6440" stroke-width="2.4" stroke-linecap="round"/><path d="M-58 6q12 3 24 0M22 6q12 3 26 0" stroke="#ffffff" stroke-width="1.2" fill="none" opacity=".55"/></g>'; } catch (e) { /* the little boat */ }   // (the rowing boat: her own colours, no mast)
  const H = (L && GARDEN_BOAT_LOOKS.hull[L.hull]) || GARDEN_BOAT_LOOKS.hull[1], S = (L && GARDEN_BOAT_LOOKS.sail[L.sail]) || GARDEN_BOAT_LOOKS.sail[0], F = GARDEN_BOAT_LOOKS.flag[(L && L.flag) || 0];
  return `<g class="gia-boat"><ellipse cx="0" cy="4" rx="66" ry="7" fill="#04101a" opacity=".3"/><path d="M-6 -150V-4" stroke="#5a3a20" stroke-width="3.4"/><path d="M-4 -146L-4 -40L44 -42Q30 -96 -4 -146Z" fill="${S.c}" opacity=".95"/><path d="M-4 -146L-4 -40L14 -41Q8 -96 -4 -146Z" fill="#000" opacity=".08"/><path d="M-6 -150l18 4l-18 4z" fill="${F}"/><path d="M-62 -14Q-56 4 -30 6H40Q60 2 68 -16Q22 -8 0 -8Q-34 -8 -62 -14Z" fill="${H.c}"/><path d="M-62 -14Q-34 -8 0 -8Q22 -8 68 -16" stroke="#d8b07e" stroke-width="2.6" fill="none"/><path d="M-54 -4Q0 2 60 -6" stroke="${H.dk}" stroke-width="1.2" fill="none" opacity=".7"/><path d="M-70 -10Q-90 -30 -100 -36" stroke="#c8a874" stroke-width="1.4" fill="none" opacity=".8"/><path d="M-66 6q12 3 24 0M24 6q12 3 26 0" stroke="#ffffff" stroke-width="1.2" fill="none" opacity=".55"/></g>`;
}
function gardenSeaIsleSpotArt(R, S, q) {
  const I = S.I, bits = gardenSeaIsleBits(R.isle), N = (v) => Math.round(v * 10) / 10;
  if (q.kind === 'build') {
    if (!(typeof _gsiMoored === 'function' && _gsiMoored(R.isle))) return '<g><path d="M-14 -28h28" stroke="#e8e4d8" stroke-width="1.6" stroke-dasharray="3 3" opacity=".8"/><text x="0" y="-34" text-anchor="middle" font-size="11" font-family="Georgia, serif" fill="#fff6dc" stroke="#2a1a10" stroke-width="2.4" paint-order="stroke">?</text></g>';
    if (R.scene === 'bird-stack') return '<g><rect x="-40" y="-22" width="80" height="8" rx="2" fill="#8a6440"/><rect x="-40" y="-24" width="80" height="2.4" fill="#c8a070"/><path d="M-34 -14v26M34 -14v26M0 -14v26" stroke="#5a3a20" stroke-width="5"/></g>';
    return '<g>' + [0, 1, 2, 3].map(i => `<rect x="${-26 + i * 4}" y="${-6 - i * 8}" width="${40 - i * 6}" height="7" rx="2" fill="#5a5c5a"/><rect x="${-26 + i * 4}" y="${-7 - i * 8}" width="${40 - i * 6}" height="2" fill="#a8aca8"/>`).join('') + '<path d="M18 -30a5 5 0 1 0 9 0" stroke="#3a4a52" stroke-width="2.4" fill="none"/></g>';
  }
  if (q.kind === 'story' && q.story === 'seal' && !(bits & GSEA_BIT.story) && (Number(gpGet('sea.story.seal', 0)) | 0) >= 2 && typeof WD_FOLK !== 'undefined' && typeof _wdFolkArt === 'function') { const pip = WD_FOLK.find(r => r.id === 'pip'); if (pip) return `<g transform="translate(-58 0) scale(1.45)">${_wdFolkArt(pip)}</g>` + gardenSeaIsleSpotArt(R, S, Object.assign({}, q, { story: 'pup' })); }   // (Pip came out with you: ready to hold it)
  if (q.kind === 'story' && (q.story === 'seal' || q.story === 'pup')) return `<g class="gia-pup"><ellipse cx="0" cy="2" rx="34" ry="6" fill="#000" opacity=".25"/><path d="M-30 0C-32 -10 -14 -16 4 -15C18 -14 26 -8 26 0Z" fill="#9aa2a6"/><path d="M18 -10Q24 -24 34 -22Q42 -18 40 -10Q34 -4 26 -6Z" fill="#a8b0b4"/><circle cx="33" cy="-17" r="2" fill="#101010"/><path d="M14 -16Q22 -6 32 -12M16 -12Q24 -2 34 -8" stroke="#c8b070" stroke-width="1.6" fill="none" opacity="${bits & GSEA_BIT.story ? 0 : 0.95}"/><path d="M10 -14l26 4M12 -9l24 3" stroke="#a89058" stroke-width="0.8" stroke-dasharray="2 2" opacity="${bits & GSEA_BIT.story ? 0 : 0.8}"/></g>`;
  if (q.kind === 'story' && q.story === 'lantern') { const lit = (bits & GSEA_BIT.story) > 0; return lit ? `<g class="gia-lamp" transform="translate(-6 -385)"><circle r="46" fill="#ffe7a0" opacity=".28"/><circle r="22" fill="#fff4c8" opacity=".6"/><rect x="-16" y="-14" width="32" height="28" rx="3" fill="#ffe08a"/><path d="M16 0L360 -40L360 40Z" fill="#ffe7a0" opacity=".14"/></g>` : '<g transform="translate(-6 -352)"><text text-anchor="middle" font-size="14" font-family="Georgia, serif" fill="#fff6dc" stroke="#2a1a10" stroke-width="2.4" paint-order="stroke">?</text></g>'; }
  if (q.kind === 'story' && q.story === 'fennick') { const A = GART; return `<g class="gia-fen" transform="translate(0 -36)">${A.P('#000000', A.ell(0, 36, 40, 6), 0.25)}${A.P('#6a7a4a', 'M-28 20C-30 0 -14 -14 6 -14C24 -14 34 0 32 20Z')}${A.P('#8a9a5a', 'M-20 12C-18 -2 -6 -8 6 -8C18 -8 26 2 24 12Z', 0.9)}${A.S('#4a5a30', 1.2, 'M-16 6l8 -10l10 8l10 -9l8 9M-8 -4l2 14M8 -6l0 16', 0.8)}${A.P('#b85a3a', A.rrect(-26, 4, 52, 20, 6))}${A.S('#e8c870', 1.4, 'M-22 10h44M-22 16h44', 0.8)}${A.P('#9a8a6a', A.ell(30, -6, 9, 8))}${A.P('#101010', A.circ(34, -8, 1.4))}${A.S('#3a2a1a', 0.9, 'M35 -2q-3 2 -6 1')}${A.S('#c8b070', 1.2, 'M28 -12a4 3 0 1 0 8 0', 0.9)}${A.P('#9a8a6a', A.ell(-22, 22, 6, 4) + A.ell(20, 22, 6, 4))}</g>`; }
  if (q.kind === 'watch' && q.id === 'seals') return '<g class="gia-seals"><g class="gia-seal0" transform="translate(-40 -36)"><ellipse rx="9" ry="7" fill="#8e969a"/><circle cx="5" cy="-2" r="1.4" fill="#101010"/></g><g class="gia-seal1" transform="translate(60 -50)"><ellipse rx="8" ry="6.4" fill="#7a8288"/><circle cx="-4" cy="-2" r="1.3" fill="#101010"/></g></g>';
  if (q.kind === 'page') return '<g class="gia-page"><path d="M-12 -10l20 -4l4 16l-20 4z" fill="#f4ecd8" stroke="#a89878" stroke-width=".6"/><path d="M-8 -7l14 -3M-7 -3l14 -3M-6 1l12 -2" stroke="#8a7a5a" stroke-width=".7" opacity=".7"/></g>';
  if (q.kind === 'count') return S.count && S.count.on ? `<g><text y="-54" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="700" fill="#fff6dc" stroke="#2a1a10" stroke-width="3" paint-order="stroke">${S.count.n}</text></g>` : '';
  if (q.kind === 'find' || q.kind === 'pick' || q.kind === 'gift' || q.kind === 'tide') { const have = q.kind === 'find' ? typeof gardenLifeHas === 'function' && gardenLifeHas('k', I.keep) : false; return have ? '' : `<g class="gia-glint"><circle cx="0" cy="-10" r="3" fill="#ffffff" opacity=".85"/><path d="M0 -18v16M-8 -10h16" stroke="#ffffff" stroke-width="1" opacity=".6"/></g>`; }
  void N;
  return '';
}
/** The moored boat (your own little boat, in her own colours) sits at the way home on the left of every sea scene. */
if (typeof GRM_PLAY !== 'undefined' && GRM_PLAY.isle) {
  const _giaSpots0 = GRM_PLAY.isle.spots;
  GRM_PLAY.isle.spots = function (R, S) { const out = _giaSpots0(R, S); if (R.outdoor && !R.down && R.scene !== 'heather-holm-hut') out.unshift({ id: 'boat', x: 62, y: 556, w: 0, h: 0, still: true, art: _giaBoat() }); return out; };
}
function gardenSeaPuffinArt(b) {
  return `<g class="gia-puffin"><ellipse cx="0" cy="2" rx="12" ry="3" fill="#000" opacity=".25"/><ellipse cx="0" cy="-12" rx="9" ry="12" fill="#1a1a1a"/><ellipse cx="2" cy="-9" rx="6" ry="9" fill="#f6f4ee"/><circle cx="3" cy="-24" r="7" fill="#f2f0ea"/><path d="M3 -31a7 7 0 0 1 7 6l-7 0Z" fill="#1a1a1a"/><path d="M8 -26l9 2l-9 4z" fill="#e8742c"/><path d="M8 -24l9 0" stroke="#f2c84a" stroke-width="1"/><circle cx="5" cy="-25" r="1.2" fill="#101010"/><path d="M-3 0v3M3 0v3" stroke="#e8742c" stroke-width="2.4"/><path d="M-8 -16q-10 -6 -14 -14" stroke="#1a1a1a" stroke-width="3" fill="none"/></g>`;
}
/** The few moving parts: the seals lift their heads, a page flutters, a lit lamp breathes. Written only when the value changes. */
function gardenSeaIsleSpotFrame(R, S, dt) {
  _gia.spotT += dt;
  if (_gia.spotT < 0.08) return; _gia.spotT = 0;
  const t = S.t || 0, motion = typeof gardenMotionOn !== 'function' || gardenMotionOn(); if (!motion) return;
  const roll = S.anim && S.anim['seals:t'] != null ? Math.max(0, 1 - (t - S.anim['seals:t']) / 1.6) : 0;
  const a = _grmQ('.gia-seal0'), b = _grmQ('.gia-seal1');
  if (a) _grmAttr(a, 'transform', `translate(-40 ${(-36 - Math.max(0, Math.sin(t * 0.7)) * 6).toFixed(1)}) rotate(${(roll * 180).toFixed(0)})`);
  if (b) _grmAttr(b, 'transform', `translate(60 ${(-50 - Math.max(0, Math.sin(t * 0.5 + 2)) * 5).toFixed(1)})`);
  const p = _grmQ('.gia-page'); if (p) _grmAttr(p, 'transform', `rotate(${(Math.sin(t * 2.3) * 6).toFixed(1)})`);
  const l = _grmQ('.gia-lamp'); if (l) _grmAttr(l, 'opacity', (0.85 + Math.sin(t * 3.1) * 0.1 + Math.sin(t * 7.3) * 0.05).toFixed(2));
  const g = _grmQ('.gia-glint', true); if (g && g.length) for (let i = 0; i < g.length; i++) _grmAttr(g[i], 'opacity', (0.35 + 0.65 * Math.max(0, Math.sin(t * 1.6 + i * 1.7))).toFixed(2));
  if (S.count && S.count.on) { const ps = _grmQ('.gia-puffin', true); if (ps && ps.length) for (let i = 0; i < ps.length; i++) _grmAttr(ps[i], 'transform', `translate(0 ${(-Math.abs(Math.sin(t * 6 + i)) * 2).toFixed(1)})`); }
}

/* ---------- the Mist Holm in the vale: a stone jetty, a post with a lamp, alders behind, all soft in the fog ---------- */
function gardenSeaHolmSvg() {
  return '<g class="gsi-holm" opacity=".92"><ellipse cx="18" cy="6" rx="86" ry="14" fill="#0e2232" opacity=".18"/>'
    + '<g opacity=".55"><path d="M-40 -6Q-30 -70 -4 -84Q20 -92 34 -70Q58 -80 70 -50Q84 -40 74 -6Z" fill="#5a6662"/><path d="M-60 -4Q-60 -40 -40 -50Q-24 -54 -18 -30L-14 -4Z" fill="#6a7672"/><path d="M-4 -60v56M40 -56v52" stroke="#4a5450" stroke-width="5"/></g>'
    + '<path d="M-70 4L-62 -10H80L88 4Z" fill="#8a8e8a"/><path d="M-62 -10H80" stroke="#b8bcb8" stroke-width="2"/><path d="M-58 -2h20M-30 -2h22M0 -2h24M34 -2h20" stroke="#6a6e6a" stroke-width="1.2"/>'
    + '<path d="M70 -10V-62" stroke="#5a5048" stroke-width="4"/><rect x="62" y="-74" width="16" height="14" rx="2" fill="#4a4038"/><rect x="65" y="-71" width="10" height="8" fill="#ffe7a0"/><circle cx="70" cy="-67" r="22" fill="#ffe7a0" opacity=".22"/>'
    + '<path d="M-76 8q12 3 24 0M60 8q12 3 26 0" stroke="#ffffff" stroke-width="1.2" fill="none" opacity=".5"/></g>';
}
