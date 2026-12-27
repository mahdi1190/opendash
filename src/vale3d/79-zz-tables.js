/* ============================================================
   THE GAMES TABLE: a folding table with four stools that do not match, and the game that is being played on it, laid out as it stands.
   The game's own tables (_gt.T of src/app/94-garden-zz-tables-1core.js) are read, never told: a table set out appears here, and what lies on it
   is made again when a move is made. A map row of kind 'games-table' is drawn by the map like any other thing, and gets its game here too;
   so do the stone draughts tables. (The game is drawn in the people's paint: snow never settles on a hand of cards.) docs/dev/GARDEN_TABLES.md.
   ============================================================ */
{
const PI = Math.PI, sin = Math.sin, cos = Math.cos, TOP = .575, STONE_TOP = .65;
const INK = '#3a2a20', PALE = '#ead9b4', DARK = '#6b4630', BONE = '#efe4cb', SLATE = '#4d4a50', RED = '#b04a34', GOLD = '#d8a838', BLUE = '#4f7390', GREEN = '#58784a', FELT = '#4c6b4a', WHO = [RED, BLUE, GOLD, GREEN], ARMY = ['#b64a34', '#4f7390', '#e2ad38', '#5f8450'], FALLEN = '#8f8b84';   // (ARMY: the four of four-player chess; FALLEN: whoever is out of it)
/* ---------- the table ---------- */
V.DK.model('games-table', (k) => {
  for (let i = 0; i < 6; i++) k.box(.8, .035, .127, V.WOOD[(i * 3) % 4], { y: TOP - .035, z: -.334 + i * .1335, r: .008 });
  for (const z of [-.27, .27]) { k.box(.74, .045, .05, '#6f4a2c', { y: TOP - .08, z, r: .008 }); for (const s of [-1, 1]) k.tube([[s * .33, 0, z], [s * -.27, TOP - .06, z * .92]], .02, '#7c5533', { seg: 6 }); }
  k.tube([[0, .27, -.27], [0, .27, .27]], .014, '#4a4f57', { seg: 6 });
  // (four stools from four kitchens)
  const at = (i, fn) => k.group({ x: GT_SEAT_AT[i][0], z: GT_SEAT_AT[i][1] }, fn), legs = (n, r, h, c) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + .6; k.tube([[cos(a) * r * 1.25, 0, sin(a) * r * 1.25], [cos(a) * r * .75, h, sin(a) * r * .75]], .017, c, { seg: 6 }); } };
  at(0, () => { legs(3, .13, .31, '#7a5232'); k.cyl(.17, .165, .04, V.WOOD[0], { y: .31, seg: 14 }); });
  at(1, () => { legs(4, .14, .3, '#5c6f5a'); k.box(.29, .045, .29, '#6d8468', { y: .3, r: .012 }); });
  at(2, () => { k.turn([[0, 0], [.14, 0], [.17, .1], [.17, .22], [.14, .33], [0, .33]], V.WOOD[2], { seg: 12 }); for (const y of [.07, .24]) k.turn([[.163, y], [.18, y], [.18, y + .03], [.163, y + .03]], '#4a4f57', { seg: 12 }); });
  at(3, () => { legs(3, .13, .3, '#8a5a34'); k.ball(.165, '#a8503c', { y: .32, sy: .32, seg: 14, rows: 8 }); });
}, { warp: .02, lean: 0, sat: .9 });
V.USE = V.USE || {};
/* (pair: a thing you share, so nobody waits for a turn on it) */
GT_SEAT_KINDS.forEach((kind, i) => { const [x, z, face] = GT_SEAT_AT[i], q = { secs: 4, pose: 'sit', stand: [x, z], face, up: .36 }; V.USE[kind] = Object.assign({}, q, { pair: Object.assign({}, q) }); });
{ const name0 = V.poseName; V.poseName = (p) => (/^p-games-seat-/.test(p) ? 'gamesit' : name0(p)); }   // (sat like anybody, but for the arms: they are on the table)
const LEGS = { lLx: -1.48, lRx: -1.5, sL: 1.42, sR: 1.46, lLz: .1, lRz: -.1 };
pose('gamesit', { set: Object.assign({}, LEGS, { tx: .12, hx: .16, R: [-.13, .19, .27], L: [.12, .18, .28], eR: -.3, eL: .3 }), f(A, t) { A.tx += sin(t * .9) * .015; A.hy = sin(t * .31) * .1; A.hx += Math.max(0, sin(t * .23)) * -.16; } });   // (leaning on the table, looking up now and then to see how you are taking it)
pose('gamemove', { d: 1, once: 1, k: [[0, Object.assign({}, LEGS, { tx: .12, hx: .16, R: [-.13, .19, .27], L: [.12, .18, .28] })], [.35, { R: [-.02, .36, .4], tx: .26, hx: .22 }], [.55, { R: [-.02, .22, .47], tx: .32 }], [.72, { R: [-.02, .36, .4], tx: .24 }], [1, { R: [-.13, .19, .27], tx: .12, hx: .16 }]] });
/* (how it ended, from the waist up: the legs stay on the stool) */
const REST = Object.assign({}, LEGS, { tx: .12, hx: .16, R: [-.13, .19, .27], L: [.12, .18, .28], eR: -.3, eL: .3, gL: .3, gR: .3 }), UP = { R: [-.2, .63, .06], L: [.2, .63, .06], eR: -.4, eL: .4, gL: 1, gR: 1, tx: -.08, hx: -.2 }, DIP = { R: [-.2, .53, .1], L: [.2, .53, .1], tx: 0 };
pose('gamewin', { d: 2, once: 1, ex: 'open', k: [[0, REST], [.18, UP], [.32, DIP], [.46, UP], [.6, DIP], [.76, UP], [1, REST]] });
pose('gamelose', { d: 2.6, once: 1, ex: 'sad', k: [[0, REST], [.25, { tx: .22, hx: .46 }], [.8, { tx: .22, hx: .46 }], [1, REST]], f(A, t, a) { A.hy = sin(a.pt * 4) * .2 * sstep(.4, .9, a.pt) * sstep(2.5, 2, a.pt); } });

/* ---------- what lies on it ---------- */
const slab = (k, w, d, c, y, o) => k.box(w, .022, d, c, Object.assign({ y: y || 0, r: .006 }, o));
const MEN = { p: .058, r: .072, n: .084, b: .1, q: .118, k: .13 };   // (how tall each stands)
/** A chessman: t its kind (pnbrqk), c its colour. o.a: its owner's turn round the table (0 south; a knight looks away from them), o.s: its size, o.lo: rougher, where there are many. */
function man(k, t, c, x, z, y, o) {
  o = o || {}; const lo = o.lo, r = .022, h = MEN[t];
  k.group({ x, z, y, ry: o.a || 0, s: o.s || 1 }, () => {
    k.turn([[0, 0], [r, 0], [r, .012], [r * .5, .022], [r * .42, h * .66], [r * .75, h * .74], [r * .3, h * .8], [0, h * .8]], c, { seg: lo ? 7 : 9 });
    if (t === 'p' || t === 'b') k.ball(t === 'p' ? .0155 : .014, c, { y: h * .86, sy: t === 'b' ? 1.6 : 1, seg: lo ? 6 : 8, rows: lo ? 4 : 6 }); else if (t === 'r') k.cyl(.019, .021, .02, c, { y: h * .74, seg: lo ? 6 : 8 });
    else if (t === 'n') { if (lo) k.brick(.02, .034, .04, c, { z: -.007, y: h * .66 }); else k.box(.02, .034, .04, c, { z: -.007, y: h * .66, r: .006 }); } else { k.cyl(.012, .021, .02, c, { y: h * .78, seg: lo ? 6 : 8 }); if (t === 'k') { k.brick(.006, .024, .006, c, { y: h * .92 }); k.brick(.018, .006, .006, c, { y: h }); } else k.ball(.008, c, { y: h * .96, seg: lo ? 5 : 6, rows: lo ? 4 : 5 }); }
  });
}
function grid(k, n, m, size, a, b, y) { for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) k.brick(size, .006, size, (r + c) % 2 ? b : a, { x: (c - (n - 1) / 2) * size, z: (r - (m - 1) / 2) * size, y, vary: .05 }); }
const cardAt = (k, c, x, z, o) => {   // (a card lying flat, face up when c >= 0)
  o = o || {}; k.group({ x, z, y: o.y || 0, ry: o.ry || 0 }, () => { k.box(.062, .004, .088, c >= 0 ? '#f7f0dc' : '#8d3f34', { r: .002, vary: 0 }); if (c >= 0) { const col = gtSuit(c) % 3 ? '#b23a2c' : INK; k.brick(.02, .002, .02, col, { y: .004, vary: 0, ry: gtSuit(c) === 2 ? PI / 4 : 0 }); k.brick(.009, .002, .012, col, { x: -.02, z: -.03, y: .004, vary: 0 }); k.brick(.009, .002, .012, col, { x: .02, z: .03, y: .004, vary: 0 }); } else k.brick(.044, .002, .068, '#e4c98f', { y: .003, vary: 0 }); });
};
const TURN = [0, PI / 2, PI, -PI / 2];   // (south, east, north, west: how far round the table each side is)
const turnOf = (T, seat) => (T.k === 'stone' ? [PI / 2, -PI / 2][seat] : TURN[seat]) || 0;   // (a stone table has two seats: the first on its east side, the other on its west)
/** Something in front of each player, turned to them. */
const each = (k, T, fn) => T.order.forEach((seat, p) => k.group({ ry: turnOf(T, seat) }, () => fn(p, seat)));
const pile = (k, n, x, z) => { for (let i = 0, h = Math.min(10, Math.ceil(n / 15)); i < h; i++) k.cyl(.02, .02, .011, ['#a8763e', '#8c5d2e'][i % 2], { x: x + sin(i * 4) * .002, z, y: i * .011, seg: 9 }); };
const LAY = {
  chess(k, s) { slab(k, .56, .56, DARK); grid(k, 8, 8, .063, PALE, '#8a5c3c', .022); for (let i = 0; i < 64; i++) { const ch = s.b[i], t = ch.toLowerCase(), w = ch !== t; if (ch !== '.') man(k, t, w ? BONE : '#4b352b', ((i & 7) - 3.5) * .063, ((i >> 3) - 3.5) * .063, .028, { a: w ? 0 : PI }); } },
  chess4(k, s) {   // (a cross: one long board and an arm at each side of it, so no two tops lie in the same place)
    const u = .05; slab(k, .73, .43, DARK); for (const q of [-1, 1]) slab(k, .43, .15, DARK, 0, { z: q * .29 });
    for (let i = 0; i < 196; i++) { const ch = s.b[i], c = i % 14, r = Math.floor(i / 14), x = (c - 6.5) * u, z = (r - 6.5) * u; if (ch === '#') continue; k.brick(u, .006, u, (r + c) % 2 ? '#94694a' : PALE, { x, z, y: .022, vary: .05 }); if (ch === '.') continue; const m = gt4Piece(ch); if (m) man(k, m.k, s.out && s.out[m.p] ? FALLEN : ARMY[m.p], x, z, .028, { a: TURN[m.p], s: .82, lo: 1 }); }
  },
  draughts(k, s) { slab(k, .56, .56, INK); grid(k, 8, 8, .063, PALE, '#7d4a34', .022); for (let i = 0; i < 64; i++) { const ch = s.b[i]; if (ch === '.') continue; for (let q = 0; q < (/[MO]/.test(ch) ? 2 : 1); q++) k.cyl(.025, .025, .015, /m/i.test(ch) ? RED : BONE, { x: ((i & 7) - 3.5) * .063, z: ((i >> 3) - 3.5) * .063, y: .028 + q * .016, seg: 12 }); } },
  reversi(k, s) { slab(k, .56, .56, INK); grid(k, 8, 8, .063, '#5d7f56', '#54754e', .022); for (let i = 0; i < 64; i++) if (s.b[i] !== '.') { const o = { x: ((i & 7) - 3.5) * .063, z: ((i >> 3) - 3.5) * .063, seg: 12 }, d = s.b[i] === '0'; k.cyl(.025, .025, .007, d ? BONE : INK, Object.assign({ y: .028 }, o)); k.cyl(.025, .025, .007, d ? INK : BONE, Object.assign({ y: .035 }, o)); } },
  four(k, s) { slab(k, .56, .2, DARK); for (const x of [-.27, .27]) k.box(.03, .44, .05, BLUE, { x, y: .02, r: .006 }); for (let r = 0; r <= 6; r++) k.box(.54, .009, .03, BLUE, { y: .03 + r * .068, r: .002 }); for (let c = 1; c < 7; c++) k.box(.007, .41, .03, BLUE, { x: (c - 3.5) * .073, y: .03, r: .002 }); for (let i = 0; i < 42; i++) if (s.b[i] !== '.') k.cyl(.031, .031, .018, s.b[i] === '0' ? RED : GOLD, { x: (i % 7 - 3) * .073, y: .072 + (5 - Math.floor(i / 7)) * .068, z: -.009, rx: PI / 2, seg: 14, vary: .02 }); },
  five(k, s) { slab(k, .58, .58, '#c69a5e'); for (let i = 0; i < 11; i++) { k.brick(.5, .002, .003, INK, { z: (i - 5) * .05, y: .022, vary: 0 }); k.brick(.003, .002, .5, INK, { x: (i - 5) * .05, y: .022, vary: 0 }); } for (let i = 0; i < 121; i++) if (s.b[i] !== '.') k.ball(.021, s.b[i] === '0' ? SLATE : BONE, { x: (i % 11 - 5) * .05, z: (Math.floor(i / 11) - 5) * .05, y: .028, sy: .5, seg: 10, rows: 6 }); },
  morris(k, s) { slab(k, .56, .56, '#a97c4e'); const u = .078; for (const r of [3, 2, 1]) for (const q of [-1, 1]) { k.brick(u * r * 2, .003, .006, INK, { z: q * r * u, y: .022, vary: 0 }); k.brick(.006, .003, u * r * 2, INK, { x: q * r * u, y: .022, vary: 0 }); } for (const q of [-1, 1]) { k.brick(u * 2, .003, .006, INK, { x: q * 2 * u, y: .022, vary: 0 }); k.brick(.006, .003, u * 2, INK, { z: q * 2 * u, y: .022, vary: 0 }); } GT_MORRIS_AT.forEach(([x, y], i) => { if (s.b[i] !== '.') k.cyl(.027, .027, .018, s.b[i] === '0' ? DARK : BONE, { x: (x - 3) * u, z: (y - 3) * u, y: .022, seg: 12 }); }); for (const p of [0, 1]) for (let i = 0; i < s.h[p]; i++) k.cyl(.022, .022, .014, p ? BONE : DARK, { x: (i - 4) * .05, z: p ? -.33 : .33, seg: 10 }); },
  mancala(k, s) { k.box(.74, .05, .26, '#8c5b36', { r: .02 }); const cup = (n, x, z, l) => { k.cyl(.036, .036, .006, '#5c3a22', { x, z, y: .048, sz: l || 1, seg: 14, vary: 0 }); for (let i = 0; i < Math.min(n, 12); i++) { const a = i * 2.4, r = Math.sqrt(i) * .0095; k.ball(.0105, [RED, BONE, GOLD, BLUE][i % 4], { x: x + cos(a) * r, z: z + sin(a) * r * (l ? 1.8 : 1), y: .06 + (i > 6 ? .008 : 0), sy: .7, seg: 6, rows: 5 }); } }; for (let i = 0; i < 6; i++) { cup(s.c[i], (i - 2.5) * .088, .062); cup(s.c[7 + i], (2.5 - i) * .088, -.062); } cup(s.c[6], .315, 0, 2.2); cup(s.c[13], -.315, 0, 2.2); },
  dots(k, s) { slab(k, .56, .56, '#ece0c0'); const n = _GTB, u = .115, o = -n * u / 2; s.e.split('').forEach((on, e) => { if (on !== '1') return; const h = e < _GTB_H, r = h ? Math.floor(e / n) : Math.floor((e - _GTB_H) / (n + 1)), c = h ? e % n : (e - _GTB_H) % (n + 1); k.box(h ? u : .012, .008, h ? .012 : u, '#7a5534', { x: o + (h ? c + .5 : c) * u, z: o + (h ? r : r + .5) * u, y: .022, r: .002 }); }); s.x.split('').forEach((w, i) => { const p = Number(w); if (w !== '.' && WHO[p]) k.box(.08, .005, .08, WHO[p], { x: o + (i % n + .5) * u, z: o + (Math.floor(i / n) + .5) * u, y: .022, r: .002 }); }); for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) k.ball(.012, INK, { x: o + c * u, z: o + r * u, y: .026, sy: .6, seg: 7, rows: 5 }); },
  blackjack(k, s, T) { felt(k); (s.d || []).forEach((c, i) => cardAt(k, c, -.05 + i * .035, -.03, { y: .006 + i * .004, ry: .06 * i })); each(k, T, p => { (s.h[p] || []).forEach((c, i) => cardAt(k, c, -.07 + i * .035, .27, { y: .006 + i * .004 })); pile(k, s.chips[p], .2, .3); pile(k, s.bet[p] || 0, .1, .17); }); },
  poker(k, s, T) { felt(k); (s.board || []).forEach((c, i) => cardAt(k, c, -.14 + i * .07, 0, { y: .006 })); each(k, T, p => { if (!s.fold[p]) (s.h[p] || []).forEach((c, i) => cardAt(k, c, -.04 + i * .04, .29, { y: .006 + i * .004, ry: i * -.12 })); pile(k, s.chips[p], .17, .31); if (s.bet[p]) pile(k, s.bet[p], .03, .17); }); },
  eights(k, s, T) { felt(k); for (let i = 0; i < 5; i++) cardAt(k, -1, -.06, 0, { y: .006 + i * .004 }); const top = Array.isArray(s.pile) ? s.pile[s.pile.length - 1] : s.top; if (top != null) cardAt(k, top, .045, 0, { y: .012, ry: .1 }); fans(k, T, p => (s.h[p] || []).length); },
  dominoes(k, s, T) { const L = s.line || []; felt(k); L.forEach((t, i) => { const per = 8, r = Math.floor(i / per), c = r % 2 ? per - 1 - i % per : i % per, a = Number(t[0]), b = Number(t[1]), x = (c - 3.5) * .068, z = (r - 1) * .05; k.box(.062, .012, .031, BONE, { x, z, y: .006, r: .003, vary: .02 }); k.brick(.002, .002, .026, INK, { x, z, y: .018, vary: 0 }); [[r % 2 ? b : a, -.016], [r % 2 ? a : b, .016]].forEach(([n, dx]) => { for (let q = 0; q < n; q++) k.brick(.004, .002, .004, INK, { x: x + dx + (q % 2 - .5) * .009, z: z + (Math.floor(q / 2) - 1) * .008, y: .018, vary: 0 }); }); }); each(k, T, p => { const n = (s.h[p] || []).length; for (let i = 0; i < n; i++) k.box(.031, .05, .012, BONE, { x: (i - (n - 1) / 2) * .034, z: .33, y: .004, r: .003 }); }); },
  liar(k, s, T) { felt(k); each(k, T, p => { if (!s.k[p]) return; const up = s.shown; if (up) (up.h[p] || []).forEach((f, i) => k.box(.032, .032, .032, BONE, { x: (i - 2) * .045, z: .22, r: .005, ry: i * .4 })); k.group({ x: up ? .17 : 0, z: .24 }, () => k.turn([[.05, 0], [.056, 0], [.046, .1], [0, .1], [0, .09], [.04, .09]], WHO[p], { seg: 14 })); }); },
};
/* Go, on any of its three boards. A stone is one low dome with no underside (there may be 361 of them), made once and used again. */
const DOME = {}, dome = (seg) => DOME[seg] || (DOME[seg] = new THREE.LatheGeometry([[.72, 0], [1, .3], [.66, .62], [.0001, .74]].map(q => new THREE.Vector2(q[0], q[1])), seg));
const JET = '#35323a', SHELL = '#f3ecda';
LAY.go9 = LAY.go13 = LAY.go19 = (k, s, T) => {
  const n = s.z, m = (n - 1) / 2, u = .58 / n, w = u * m * 2, line = n > 13 ? .0022 : .003, e = n > 9 ? 3 : 2, at = (i) => (i - m) * u, seg = n > 13 ? 8 : 11, r = u * .48;
  slab(k, .62, .62, '#cfa462'); for (let i = 0; i < n; i++) { k.brick(w + line, .0014, line, INK, { z: at(i), y: .022, vary: 0 }); k.brick(line, .0018, w + line, INK, { x: at(i), y: .022, vary: 0 }); }
  for (const a of [e, m, n - 1 - e]) for (const b of [e, m, n - 1 - e]) if (n > 13 || (a === m) === (b === m)) k.cyl(line * 2, line * 2, .0024, INK, { x: at(a), z: at(b), y: .022, seg: 7, vary: 0 });   // (nine star points on the big board, five on the others)
  for (let i = 0; i < n * n; i++) if (s.b[i] === 'x' || s.b[i] === 'o') k.geo(dome(seg), s.b[i] === 'x' ? JET : SHELL, { x: at(i % n), z: at(Math.floor(i / n)), y: .0225, s: r, vary: .03 });
  const l = s.last && s.last[0]; if (l != null && /[xo]/.test(s.b[l] || '')) k.cyl(r * .3, r * .3, .002, RED, { x: at(l % n), z: at(Math.floor(l / n)), y: .0225 + r * .74 - .0008, seg: 8, vary: 0 });   // (a red spot on the stone just played: on a full board nobody could find it; none after a pass)
  // (a bowl of stones at each player's right hand; the stone table is all board)
  if (T.k !== 'stone') T.order.forEach((seat, p) => k.group({ ry: turnOf(T, seat) - turnOf(T, T.order[0]) }, () => k.group({ x: .2, z: .354 }, () => { k.turn([[0, 0], [.024, 0], [.038, .016], [.036, .034], [.031, .034], [.031, .024], [0, .024]], '#7a4e30', { seg: 12 }); for (let i = 0; i < 8; i++) { const a = i * 2.4, q = Math.sqrt(i) * .0078; k.geo(dome(8), p ? SHELL : JET, { x: cos(a) * q, z: sin(a) * q, y: .024 + (i < 3 ? .006 : 0), s: .0085 }); } })));
};
const felt = (k) => k.box(.76, .02, .76, FELT, { y: -.014, r: .003, vary: .02 });   // (its top is where the cards lie: .006)
const fans = (k, T, n) => each(k, T, p => { const N = Math.min(9, n(p)); for (let i = 0; i < N; i++) { const a = (i - (N - 1) / 2) * .13; k.group({ x: a * .3, z: .3, y: .06, rx: -.5, rz: -a }, () => { k.box(.05, .075, .003, '#8d3f34', { r: .001, vary: 0 }); k.brick(.036, .058, .002, '#e4c98f', { y: .008, z: -.0025, vary: 0 }); k.brick(.046, .07, .001, '#f7f0dc', { y: .002, z: .0025, vary: 0 }); }); } });
/** Nothing being played yet: the box it came in, and a pack of cards. */
function idle(k) { k.group({ x: -.12, z: .06, ry: .3 }, () => { k.box(.26, .05, .26, '#7d4a34', { r: .008 }); grid(k, 4, 4, .045, PALE, '#8a5c3c', .05); }); k.group({ x: .2, z: -.1, ry: -.4 }, () => { k.box(.062, .03, .088, '#8d3f34', { r: .003 }); k.brick(.044, .002, .068, '#e4c98f', { y: .03 }); }); }
/** A stack of gold coins for so much money: it grows quickly at first, then slowly, and never past twelve. */
const coins = (k, pot, x, z, y, r) => { for (let i = 0, h = Math.min(12, 1 + Math.round(Math.sqrt(pot) / 2)); i < h; i++) k.cyl(r || .022, r || .022, .009, i % 2 ? '#e6bd4e' : GOLD, { x: x + sin(i * 5) * .0015, z: z + cos(i * 3) * .0015, y: (y || 0) + i * .0093, seg: 8, r: .002 }); };
/** What is played for: a stack at the right hand of everybody who put something in, on the corner between two stools (a stone table has only the rim of the board). */
function stakes(k, T) {
  const pot = Array.isArray(T.hold) ? T.hold.reduce((a, v) => a + (Number(v) || 0), 0) : 0; if (!(pot > 0) || !T.order || T.ph === 'lobby') return; const G = GT_GAME.get(T.game), rim = T.k === 'stone' && G.kind === 'board', at = rim ? (/^go\d/.test(T.game) ? .297 : .268) : .34;
  each(k, T, p => { if (T.hold[p] > 0) coins(k, pot, at, at, rim ? (/^(four|mancala)$/.test(T.game) ? 0 : .022) : G.kind === 'board' ? 0 : .006, rim ? .013 : .022); });
}

const ON = new Map(), ENDED = new Map(); let next = 0;
const nodeOf = (id) => V.hallTable && V.hallTable(id) || (W3.items.get('play:' + id) || W3.items.get('map:' + id) || W3.items.get('thing:' + id) || {}).node;
V.tableLay = (T) => lay(T);   // (a table inside a hall lays its game itself: 59b-venue-0hall.js)
function off(id) { const q = ON.get(id); if (!q) return; if (q.m.parent) q.m.parent.remove(q.m); q.m.geometry.dispose(); ON.delete(id); }
const bodyOf = (q) => !q ? null : q.n ? (LV.folk.get(q.n) || {}).a : q.w === gtMySlot() ? LV.me : (LV.friends.get(q.w) || {}).a;
function lay(T) {
  const node = nodeOf(T.id); if (!node) return; const q = ON.get(T.id), v = T.id + '|' + (T.v || 0); if (q && q.v === v && q.m.parent === node) return; const n0 = q ? q.n : T.n, body = T.mover != null && T.n !== n0 && T.ph !== 'lobby' ? bodyOf(T.seats[T.mover]) : null; off(T.id);
  if (T.k === 'stone' && !T.s) return;
  const k = new Kit('gt' + T.game); try { if (T.s && LAY[T.game]) k.group({ ry: GT_GAME.get(T.game).kind === 'board' ? turnOf(T, T.order[0]) : 0 }, () => LAY[T.game](k, gtSeen(T), T)); else { idle(k); if (!T.s && T.bet > 0) coins(k, T.bet, .13, .17); } if (T.s) stakes(k, T); } catch (e) { console.warn('[tables] on the table', T.game, e); return; }
  const m = V.mesh(k, V.mats.actor); m.position.y = (T.k === 'stone' ? STONE_TOP : TOP) + (T.s && GT_GAME.get(T.game).kind !== 'board' ? .014 : 0); m.updateMatrix(); node.add(m); m.updateMatrixWorld(true); ON.set(T.id, { m, v, n: T.n }); if (body) V.pose(body, 'gamemove', 1);
}
/** A game that has just ended: the last move is seen out, then whoever won throws their arms up and whoever lost hangs their head. Once an ending; one already over when you come upon it is let be, and nobody minds a draw. */
function ending(T, t) {
  const n = T.ph === 'over' ? T.n || 0 : -1, e = ENDED.get(T.id); if (!e) { ENDED.set(T.id, { n, at: 0 }); return; } if (e.n !== n) { e.n = n; e.at = n < 0 ? 0 : t + .95; } if (!e.at || t < e.at) return; e.at = 0;
  const G = GT_GAME.get(T.game), r = G && T.s && G.result(T.s); if (!r || !r.win || !r.win.length || !T.order) return;
  T.order.forEach((seat, p) => { const body = !(T.away && T.away[seat]) && bodyOf(T.seats[seat]), won = r.win.includes(p); if (body) V.pose(body, won ? 'gamewin' : 'gamelose', won ? 2 : 2.6); });
}
V.parts.push({ name: 'tables', build() { ON.clear(); }, frame(dt, t) {
  if (!V.playing || typeof _gt === 'undefined' || t < next) return; next = t + .15; const here = new Set();
  for (const T of _gt.T.values()) {
    here.add(T.id); if (T.k === 'port') { const key = 'play:' + T.id, sig = 'gt' + T.x + ',' + T.y + ',' + T.turn; wantItem(key, sig, T.x, T.y, () => { const q = build('games-table', { seed: T.id, id: T.id }), it = placeItem(key, 'prop', T.id, q.g, T.x, T.y, { sig, ry: -(T.turn || 0) * PI / 180, parts: q.parts }); it.model = 'games-table'; }); }
    lay(T); ending(T, t);
  }
  for (const id of [...ON.keys()]) if (!here.has(id)) off(id); for (const id of [...ENDED.keys()]) if (!here.has(id)) ENDED.delete(id);
  for (const k of [...W3.items.keys(), ...W3.queue.keys()]) if (k.startsWith('play:gt-') && !here.has(k.slice(5))) { W3.queue.delete(k); dropItem(k); }
} });
}
