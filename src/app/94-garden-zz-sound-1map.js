/* The sound of the city, 2: what sounds, and where. Nothing here knows a place by name: a sound belongs to a KIND of house, landmark, thing, field, wall or
   district, so whatever the map gains (or you put in your garden) is heard by itself.   docs: api-sound.md
   A row of GCS_* : s the sound (0dsp.js) · r how far it carries (units) · g how loud beside the rest (dB) · tell how much it matters when there are too many
   · on(w) 0..1 now: w = { h hour, night, season, rain, snow, wind, wet } · each the seconds between two (a single sound; without it a sound that goes on). */
const _gcsSpan = (h, a, b, soft = 0.5) => { const L = (b - a + 24) % 24, u = (h - a + 24) % 24; return u > L ? 0 : Math.min(1, u / soft + 0.02, (L - u) / soft + 0.02); };
const GCS_EVE = (w) => Math.max(_gcsSpan(w.h, 17, 1.5, 1.5), 0.3 * _gcsSpan(w.h, 11.5, 17)), GCS_WORK = (w) => _gcsSpan(w.h, 7.5, 18, 0.3) * (_gcsSpan(w.h, 12, 13, 0.05) ? 0 : 1), GCS_SHOP = (w) => _gcsSpan(w.h, 8.5, 18.5, 0.3), GCS_DEEP = (w) => _gcsSpan(w.h, 23, 5.5, 1), GCS_DAY = (w) => _gcsSpan(w.h, 6.5, 20, 1);
const _gcsBell = { s: 'shopbell', r: 15, g: -4, each: 50, on: GCS_SHOP }, _gcsTill = { s: 'till', r: 13, g: -6, each: 70, on: GCS_SHOP }, _gcsPub = { s: 'tavern', r: 19, g: 0, tell: 1.3, on: GCS_EVE };
const _gcsDoor = { s: 'door', r: 13, g: -5, each: 160, on: GCS_DAY }, _gcsSnore = { s: 'snore', r: 9, g: -7, each: 90, on: GCS_DEEP };
/** Kinds of house (a lot's `use`); heard at the door. */
const GCS_LOT = {
  tavern: [_gcsPub, { s: 'laughter', r: 20, g: -3, each: 45, on: GCS_EVE }], inn: [{ ..._gcsPub, g: -3 }], brewery: [{ s: 'mallet', r: 17, g: -4, each: 60, on: GCS_WORK }], shebeen: [{ ..._gcsPub, g: 1, on: (w) => _gcsSpan(w.h, 20, 4.5, 1) }],
  'night-cafe': [{ ..._gcsPub, g: -4, on: (w) => _gcsSpan(w.h, 20, 5, 1) }, { s: 'piano', r: 20, g: -3, tell: 1.3, on: (w) => _gcsSpan(w.h, 21, 4, 0.5) }],
  cabaret: [{ s: 'stride', r: 26, g: 1, tell: 1.6, on: (w) => _gcsSpan(w.h, 19, 3, 0.3) }, { s: 'applause', r: 24, g: -4, each: 110, on: (w) => _gcsSpan(w.h, 20, 2.5) }], 'red-house': [{ s: 'red', r: 13, g: -1, tell: 1.4, on: (w) => _gcsSpan(w.h, 18, 4, 1) }, { s: 'stride', r: 17, g: -7, on: (w) => _gcsSpan(w.h, 20, 2) }],
  music: [{ s: 'piano', r: 17, g: -3, on: (w) => _gcsSpan(w.h, 14, 18.5, 0.3) }], dance: [{ s: 'stride', r: 20, g: -2, tell: 1.2, on: (w) => _gcsSpan(w.h, 19, 0, 0.5) }], theatre: [{ s: 'applause', r: 26, g: -3, each: 140, on: (w) => _gcsSpan(w.h, 19.5, 22.5) }], casino: [{ ..._gcsPub, g: -5, on: (w) => _gcsSpan(w.h, 19, 3) }],
  smithy: [{ s: 'anvil', r: 34, g: 1, tell: 1.6, each: 13, on: GCS_WORK }, { s: 'furnace', r: 12, g: -5, on: GCS_WORK }], cooper: [{ s: 'mallet', r: 26, g: -1, tell: 1.2, each: 16, on: GCS_WORK }], carpenter: [{ s: 'saw', r: 22, g: -4, each: 17, on: GCS_WORK }], boathouse: [{ s: 'mallet', r: 22, g: -4, each: 40, on: GCS_WORK }, { s: 'saw', r: 20, g: -6, each: 50, on: GCS_WORK }],
  printer: [{ s: 'press', r: 15, g: -2, tell: 1.2, on: (w) => _gcsSpan(w.h, 7, 23, 0.2) }], glassworks: [{ s: 'furnace', r: 20, g: 0, on: () => 1 }], pottery: [{ s: 'furnace', r: 12, g: -5, on: GCS_WORK }], clockmaker: [{ s: 'ticks', r: 10, g: -1, tell: 1.5, on: () => 1 }], candlemaker: [{ s: 'furnace', r: 9, g: -9, on: GCS_WORK }], cannery: [{ s: 'press', r: 18, g: -3, on: GCS_WORK }], mill: [{ s: 'press', r: 16, g: -5, on: GCS_WORK }],
  boxing: [{ s: 'applause', r: 18, g: -5, each: 60, on: (w) => _gcsSpan(w.h, 19, 23) }], bowling: [{ ..._gcsPub, g: -5 }], beekeeper: [{ s: 'bees', r: 11, g: -4, on: (w) => _gcsBees(w) }],
  home: [_gcsDoor, _gcsSnore, { s: 'cough', r: 12, g: -9, each: 420, on: (w) => 0.4 + 0.6 * w.night }, { s: 'cat', r: 15, g: -7, each: 240, on: (w) => (w.rain ? 0 : 0.35 + 0.65 * w.night) }], flats: [_gcsDoor, { ..._gcsSnore, r: 8 }, { s: 'cough', r: 12, g: -8, each: 260, on: (w) => 0.4 + 0.6 * w.night }],
};
const _gcsSaid = new Set(['home', 'flats', 'bank', 'school', 'library', 'gallery', 'hospital', 'clinic', 'watch-house', 'mission', 'net-loft', 'land-office', 'washhouse', 'laundry', 'pavilion', 'hotel', 'soup-kitchen', 'cinema', 'smokehouse']);
/** Every other house that sells something has a bell on its door, and a till. */
const gcsLot = (use) => GCS_LOT[use] || (_gcsSaid.has(use) ? [_gcsDoor] : [_gcsBell, _gcsTill, { s: 'shutter', r: 17, g: -5, each: 30, on: (w) => Math.max(_gcsSpan(w.h, 8.2, 8.8, 0.1), _gcsSpan(w.h, 18.2, 18.9, 0.1)) }]);
/** What a district adds to its houses: [every how many-th house, row]. */
const GCS_DISTRICT = {
  poor: [[7, { s: 'quarrel', r: 17, g: -3, tell: 1.6, each: 150, on: (w) => _gcsSpan(w.h, 18, 1.5, 1) + 0.25 * GCS_DAY(w) }], [5, { s: 'dog', r: 34, g: -6, each: 90, on: (w) => 0.4 + 0.6 * w.night }], [3, { s: 'cough', r: 14, g: -6, each: 80, on: () => 1 }], [4, { s: 'gutter', r: 9, g: 0, tell: 1.4, on: (w) => (w.snow ? 0 : 0.55 + 0.45 * w.wet) }]],
  lamps: [[3, { s: 'laughter', r: 16, g: -5, each: 40, on: (w) => _gcsSpan(w.h, 19, 3, 1) }], [5, { s: 'piano', r: 18, g: -6, on: (w) => _gcsSpan(w.h, 19, 2, 1) }], [4, { s: 'gutter', r: 8, g: -2, on: (w) => (w.snow ? 0 : 0.3 + 0.7 * w.wet) }]],
  rich: [[9, { s: 'piano', r: 15, g: -7, on: (w) => _gcsSpan(w.h, 15, 18.5, 0.5) }], [11, { s: 'dogsmall', r: 20, g: -7, each: 170, on: GCS_DAY }]],
  village: [[6, { s: 'dog', r: 36, g: -7, each: 200, on: (w) => 0.5 + 0.5 * w.night }], [7, { s: 'hen', r: 14, g: -6, each: 40, on: (w) => _gcsSpan(w.h, 6, 19) }]],
  town: [[13, { s: 'dog', r: 30, g: -9, each: 260, on: () => 1 }], [12, { s: 'dogsmall', r: 22, g: -8, each: 260, on: GCS_DAY }]], quarter: [[14, { s: 'dogsmall', r: 22, g: -8, each: 260, on: GCS_DAY }]],
};
const _gcsBees = (w) => (w.season === 'winter' || w.rain || w.snow ? 0 : _gcsSpan(w.h, 7, 19.5, 2)), _gcsMill = { s: 'windmill', r: 21, g: 1, tell: 1.4, on: (w) => 0.4 + 0.6 * w.wind }, _gcsFire = { s: 'fire', r: 10, g: -1, tell: 1.2, on: () => 1 };
/** Landmarks, things on the map and in your garden, by what their kind is called. The first that fits. */
const GCS_KIND = [
  [/mark-(cable-stop)/, [{ s: 'cable', r: 21, g: -1, tell: 1.4, on: (w) => _gcsSpan(w.h, 6, 23) }]], [/mark-weir|mark-lock/, [{ s: 'weir', r: 26, g: 2, tell: 1.4, on: (w) => (w.snow ? 0.6 : 1) }]], [/saw-shed/, [{ s: 'saw', r: 34, g: 0, each: 9, on: GCS_WORK }]], [/glass-cone|tallow|charcoal-clamp|mark-steam-bath/, [{ s: 'furnace', r: 18, g: -2, on: () => 1 }]],
  [/koi-basin/, [{ s: 'fountain', r: 10, g: -7, on: (w) => (w.snow ? 0 : 1) }]], [/street-pump|mark-well/, [{ s: 'gutter', r: 8, g: -4, on: (w) => (w.snow ? 0 : 1) }]], [/fountain|bird-?bath-spout/, [{ s: 'fountain', r: 17, g: 1, tell: 1.4, on: (w) => (w.season === 'winter' && w.snow ? 0 : 1) }]], [/windmill|^ld-mill/, [_gcsMill]],
  [/brazier|campfire|fire-?pit|bonfire|firebowl/, [_gcsFire]], [/hive|skep|bee-bole/, [{ s: 'bees', r: 7, g: -1, tell: 1.3, on: (w) => _gcsBees(w) }]], [/harp/, [{ s: 'harp', r: 19, g: -1, tell: 1.6, on: (w) => 0.15 + 0.85 * w.wind }]], [/chime/, [{ s: 'chimes', r: 12, g: -4, each: 14, on: (w) => 0.15 + 0.85 * w.wind }]],
  [/hen-?coop|^coop|hen-?house/, [{ s: 'hen', r: 13, g: -4, each: 14, on: (w) => _gcsSpan(w.h, 6, 19) }]], [/^stable|horse-?box|hitching/, [{ s: 'horse', r: 14, g: -3, each: 40, on: () => 1 }]], [/dairy-hut|mountain-hut|cattle-(trough|grid)/, [{ s: 'cowbell', r: 38, g: -4, each: 14, on: (w) => (w.season === 'winter' ? 0 : GCS_DAY(w)) }]],
  [/deer-hide|fallen-giant/, [{ s: 'pecker', r: 44, g: -3, each: 22, on: (w) => (w.rain ? 0 : _gcsSpan(w.h, 6, 18)) }]], [/clock-?shop|grandfather-clock/, [{ s: 'ticks', r: 6, g: -6, on: () => 1 }]],
];
/** Bells that strike the hour: [kind, note, how far, dB, seconds between two strokes]. Each keeps its own time, some seconds off (the tower alone is right). */
const GCS_BELL = [[/clock-tower/, 196, 105, 2, 2.2, 6], [/cathedral|minster/, 98, 150, 3, 3], [/church/, 174.6, 105, 0, 2.4], [/chapel-small|mountain-chapel/, 523.3, 60, -5, 1.6], [/chapel/, 349.2, 75, -3, 1.9], [/abbey-west|cloister/, 146.8, 95, -2, 2.8]];
/** Fields. */
const GCS_FIELD = [[/vines|lavender|wheat|barley|meadow|sunflowers|flax/, { s: 'crickets', r: 13, g: -1, on: (w) => (w.season !== 'summer' && w.season !== 'autumn' || w.rain || w.snow ? 0 : (w.season === 'summer' ? 1 : 0.4) * Math.max(_gcsSpan(w.h, 11, 23.5, 1.5), 0.2)) }], [/lavender|tulips|meadow|sunflowers/, { s: 'bees', r: 8, g: -8, on: (w) => _gcsBees(w) }], [/alpine/, { s: 'cowbell', r: 40, g: -5, each: 20, on: (w) => (w.season === 'winter' ? 0 : GCS_DAY(w)) }]];
/** Walls along water. */
const GCS_WALL = { quay: [{ s: 'quay', r: 15, g: 0, tell: 1.2, on: (w) => (w.season === 'winter' && w.snow ? 0.5 : 0.75 + 0.25 * w.wind) }, { s: 'gull', r: 40, g: -5, each: 55, on: (w) => (w.rain || w.snow ? 0.2 : GCS_DAY(w)) }], canal: [{ s: 'quay', r: 9, g: -6, on: (w) => (w.snow ? 0.2 : 1) }] };
const GCS_CONIFER = /spruce|pine|fir|larch|cypress|yew|cedar|juniper/;

/* ---------- the list of everything that sounds, put together once for a plan, a few at a time ---------- */
const GCS_BOX = 24, _gcsM = { of: null, lay: null, grid: new Map(), bells: [], trees: null, n: 0, job: null, own: [], ownAt: 0 };
const gcsHash = (s) => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h ^ (h >>> 15)) >>> 0; };
function _gcsPut(M, x, y, row, id) { if (!row.r || !Number.isFinite(x + y)) return; const k = Math.floor(x / GCS_BOX) + ',' + Math.floor(y / GCS_BOX), l = M.grid.get(k); const o = { x, z: y * 0.8, row, id: id + ':' + row.s }; if (l) l.push(o); else M.grid.set(k, [o]); M.n++; }
function _gcsKind(M, kind, x, y, id) { const f = GCS_KIND.find(k => k[0].test(kind)); if (f) for (const r of f[1]) _gcsPut(M, x, y, r, id); const b = GCS_BELL.find(k => k[0].test(kind)); if (b) { const h = gcsHash(id || kind + x); M.bells.push({ id, x, z: y * 0.8, hz: b[1] * (1 + ((h >> 5) % 9 - 4) * 0.004), r: b[2], g: b[3], gap: b[4] * (1 + (h % 7 - 3) * 0.02), late: b[5] || h % 105 - 32, h }); } return !!f; }
function* _gcsList(P, L, M) {
  const W = GARDEN_WORLD, TW = Math.ceil(W.cols / 8), TH = Math.ceil(W.rows / 8); M.trees = { w: TW, h: TH, leaf: new Uint8Array(TW * TH), pine: new Uint8Array(TW * TH) }; let n = 0;
  const tree = (k, x, y) => { const i = Math.floor(y / 8) * TW + Math.floor(x / 8), T = GCS_CONIFER.test(k) ? M.trees.pine : M.trees.leaf; if (T[i] < 250) T[i]++; };
  if (P) {
    const dk = new Map(); try { for (const d of civicDistricts()) d.lots.forEach((id, i) => dk.set(id, [d.kind, i])); } catch (e) { /* no districts yet */ }
    for (const l of P.lots || []) {
      const a = l.poly[l.door ? l.door.e : 0], b = l.poly[((l.door ? l.door.e : 0) + 1) % l.poly.length], u = l.door ? l.door.u : 0.5, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
      for (const r of gcsLot(l.use)) _gcsPut(M, x, y, r, l.id); if (l.opts && l.opts.forge && l.use !== 'smithy') for (const r of GCS_LOT.smithy) _gcsPut(M, x, y, r, l.id);
      const d = dk.get(l.id) || ['town', gcsHash(l.id)]; for (const [k, r] of GCS_DISTRICT[d[0]] || []) if (d[1] % k === (k >> 1)) _gcsPut(M, x, y, r, l.id); if ((++n & 7) === 0) yield;
    }
    for (const m of P.marks || []) if (m.at) _gcsKind(M, m.kind, m.at[0], m.at[1], m.id);
    for (const t of P.trees || []) tree(String(t[0]), t[1], t[2]); yield; yield* _gcsPaving(P, M); yield;
    for (const f of P.plants || []) { if (!f.poly || !f.poly.length) continue; let x = 0, y = 0; for (const p of f.poly) { x += p[0]; y += p[1]; } x /= f.poly.length; y /= f.poly.length; let r = 0; for (const p of f.poly) r = Math.max(r, Math.hypot(p[0] - x, (p[1] - y) * 0.8)); for (const [re, row] of GCS_FIELD) if (re.test(f.kind)) _gcsPut(M, x, y, { ...row, r: Math.min(34, row.r + r * 0.7) }, f.id); }
    for (const w of P.walls || []) { const rows = GCS_WALL[w.kind]; if (!rows) continue; let run = 6; for (let i = 0; i < w.line.length - 1; i++) { const a = w.line[i], b = w.line[i + 1], L2 = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; run < L2; run += 12) _gcsPut(M, a[0] + (b[0] - a[0]) * run / L2, a[1] + (b[1] - a[1]) * run / L2, rows[0], w.id + i); run -= L2; if (rows[1] && i % 6 === 3) _gcsPut(M, a[0], a[1], rows[1], w.id + i); } } yield;
  }
  const T = L && L.things; if (T && T.rows) { const K = T.kinds.map(k => (/^tree-(?!bench|grate|swing|dead)|great-oak/.test(k) ? 2 : GCS_KIND.some(q => q[0].test(k)) || GCS_BELL.some(q => q[0].test(k)) ? 1 : 0)); for (const r of T.rows) { const c = K[r[0]]; if (c === 2) tree(T.kinds[r[0]], r[1], r[2]); else if (c === 1) _gcsKind(M, T.kinds[r[0]], r[1], r[2], r[5] || T.kinds[r[0]] + r[1]); if ((++n & 127) === 0) yield; } }
}
/** What the plan paved, a number a cell: 1 stone, 2 boards, 3 gravel. Places over streets, as they are laid. */
const GCS_PAVE = { setts: 1, cobble: 1, flags: 1, boards: 2, gravel: 3, sand: 4 };
function* _gcsPaving(P, M) {
  const W = GARDEN_WORLD, C = W.cols, A = new Uint8Array(C * W.rows); let n = 0;
  for (const s of P.streets || []) { const v = GCS_PAVE[s.floor || s.pave] || 1, h = s.w / 2 + (Number(s.pave) || 0); for (let i = 0; i < s.line.length - 1; i++) { const a = s.line[i], b = s.line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (let u = 0; u <= L; u += 0.8) { const x = a[0] + (b[0] - a[0]) * u / L, y = a[1] + (b[1] - a[1]) * u / L; for (let Y = Math.ceil(y - h / 0.8 - 0.5); Y <= y + h / 0.8 - 0.5; Y++) for (let X = Math.ceil(x - h - 0.5); X <= x + h - 0.5; X++) if (X >= 0 && Y >= 0 && X < C && Y < W.rows && Math.hypot(X + 0.5 - x, (Y + 0.5 - y) * 0.8) <= h) A[Y * C + X] = v; } if ((++n & 3) === 0) yield; } }
  for (const p of P.places || []) { const v = GCS_PAVE[p.floor] || 0, Q = p.poly; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (const q of Q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } for (let Y = Math.max(0, Math.floor(y0)); Y <= Math.min(W.rows - 1, y1); Y++) { const c = Y + 0.5, cut = []; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if ((Q[i][1] > c) !== (Q[j][1] > c)) cut.push(Q[i][0] + (c - Q[i][1]) / (Q[j][1] - Q[i][1]) * (Q[j][0] - Q[i][0])); cut.sort((a, b) => a - b); for (let k = 0; k + 1 < cut.length; k += 2) for (let X = Math.max(0, Math.ceil(cut[k] - 0.5)); X + 0.5 <= cut[k + 1] && X < C; X++) A[Y * C + X] = v; } yield; }
  M.pave = A;
}
/** What sounds around here. Puts the list together first (a slice a call), so the first seconds may be empty. */
function gcsNear(x, z, far, out) {
  const M = _gcsM, P = typeof window !== 'undefined' ? window.GardenCity7 || null : null, L = typeof GardenIslandLayout !== 'undefined' && GardenIslandLayout.data || null; out.length = 0;
  if (M.of !== P || M.lay !== L) { M.of = P; M.lay = L; M.grid = new Map(); M.bells = []; M.n = 0; M.trees = null; M.job = _gcsList(P, L, M); }
  if (M.job) { const V = window.Vale3D, ms = V && V.mayTake ? V.mayTake('city-sound', 1) : 1; if (!ms) return out; const t0 = performance.now(); try { while (performance.now() - t0 < ms) if (M.job.next().done) { M.job = null; break; } } catch (e) { M.job = null; console.error('[city sound]', e); } if (V && V.took) V.took(t0); if (M.job) return out; }
  const y = z / 0.8, a = Math.floor((x - far) / GCS_BOX), b = Math.floor((x + far) / GCS_BOX), c = Math.floor((y - far / 0.8) / GCS_BOX), d = Math.floor((y + far / 0.8) / GCS_BOX);
  for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const l = M.grid.get(i + ',' + j); if (l) for (const o of l) { const q = Math.hypot(o.x - x, o.z - z); if (q < o.row.r) { o.d = q; out.push(o); } } }
  // what stands in the garden itself, looked at again now and then
  const now = performance.now(); if (now - M.ownAt > 12000) { M.ownAt = now; const O = { grid: new Map(), bells: [], n: 0 }; try { for (const p of gardenHere().decor || []) if (p.def && GCS_KIND.some(k => k[0].test(p.def.id))) _gcsKind(O, p.def.id, p.x + 0.5, p.y + 0.5, 'own' + p.uid); } catch (e) { /* no garden to look at */ } M.own = [...O.grid.values()].flat(); }
  for (const o of M.own) { const q = Math.hypot(o.x - x, o.z - z); if (q < o.row.r) { o.d = q; out.push(o); } }
  return out;
}
/** How much wood stands around: { leaf, pine } 0..1. */
function gcsWoods(x, z) { const T = _gcsM.trees; if (!T) return { leaf: 0, pine: 0 }; const cx = x / 8 - 0.5, cy = z / 0.8 / 8 - 0.5; let l = 0, p = 0; for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) { const X = Math.floor(cx) + i, Y = Math.floor(cy) + j; if (X < 0 || Y < 0 || X >= T.w || Y >= T.h) continue; const w = Math.max(0, 1 - Math.hypot(X - cx, Y - cy) / 2); l += T.leaf[Y * T.w + X] * w; p += T.pine[Y * T.w + X] * w; } return { leaf: Math.min(1, l / 9), pine: Math.min(1, p / 9) }; }
