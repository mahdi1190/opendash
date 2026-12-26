/* ============================================================
   POLISH 1: LAID PATHS AND GROUND, PAINTED LIKE THE VALE'S OWN (polish lane, item 1, 28 Nov 2026). What the path kit and the hoe
   laid was drawn by the old designer's flat painters (two or three flat strokes for a path, a 50 px dot a square for ground: big
   flat blobs on the painted lawn). Now every ground a player lays is painted by the vale's own paint kit
   (94-garden-paint-ground-0kit.js): the same stones, edges, wear, grass growing in, light and season as the roads and the ground
   they lie on, chunk by chunk, a slice at a time, behind the old picture.

   One painter and a style table (data): each of the design's style numbers (the wire's, unchanged) is painted as parts of the kit
   (cobbles, gravel, a trodden earth bed, boards) plus, for the looks the kit has no surface for, a polish op (flags, bricks, old
   sleepers, bark, shells, stepping stones, moon stones; beds with their rim, a veg bed's boards, flowers, clover, moss, slate).
   Nothing is named (rule 17): a path is a design row, ground is a design row of cells. Where a laid path meets a road or a plaza of
   the layout it runs into the road's own soft edge (the laid layer is cut wherever the layout's routes and plaza shapes are
   painted), two laid paths meet with the kit's own fillet (they are painted in one paths() call), and nothing laid is painted on
   the water (the layer keeps to the land's outline, less the inland waters).

     gardenLaidPaint(scene, parent, sc)  the design on screen (sc.dz) painted into one chunked layer at -9345.5: over the vale's ground,
                                         water and places (-9346), under the tide's finds (-9345), the ground decorations and the cast
                                         shadows (-9342, -9340) and everything that stands. false while the painted world is off (the
                                         old drawing stays then: the plain stage, an older layout).
     gardenLaidPreview(L)                the path or the patch being laid, marked out on the ground (a band in the stones' colour, a
                                         string line on pegs; a dashed outline over a pale fill): it stays until the layer has painted
                                         what was laid, then fades, so there is never a moment with nothing shown.
     gardenLaidSwatch(kind, i)           a painted sample of a style (the same ops on a small canvas), made on idle, for the ring's slot
     gardenLaidDetach(scene)             the world is going: the layer lets go
     GardenLaidPaint.status()            on, chunks, live, MB, worst slice, ops, last error

   Friends: they see your paths and ground painted the same (they come in your design, dz, in the snapshot and live, gl:dz); an older
   app draws them the old way. Speed: the kit's own sliced bake from the shared frame budget (gardenBakeRoom), each chunk's ops
   split so no op runs long; a new path or patch repaints only the chunks it touches, behind the old picture (layer.set); a 16 MB
   texture budget; nothing per frame; no layer at all while nothing is laid.
   ============================================================ */
window.GardenLaidPaint = (function () {
  'use strict';
  const G = () => window.GardenPaintGround;
  const DEPTH = -9345.5, CH = 256, PAD = 2, MB = 16;
  const S = { scene: null, parent: null, L: null, serial: 0, chunks: new Map(), done: new Map(), empty: 0, ops: 0, rebuilt: 0, paints: 0, lastError: null, land: null, landOf: null, roads: null, roadsKey: '', kinds: null, kindsKey: '', prev: null, settle: null, model: null, ms: 0 };
  const ok = f => { try { return f(); } catch (e) { S.lastError = String(e && e.stack || e); return null; } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const KYof = () => GARDEN_WORLD.cellH / GARDEN_WORLD.cellW;   // (.625: the ground seen at a slant, a cell 48 wide and 30 deep)
  const scaleOf = cx => { const m = cx.getTransform(); return Math.hypot(m.a, m.b) || 1; };

  /* ---------- the style table: the design's style rows (by their id, so a row added later still finds its look) ---------- */
  // paths: kit: the kit's surface under it (null: none, the stones lie in the grass); w: painted width, px (a lane is .75 to .9 H);
  // op: the polish op laid over it
  const PATHS = {
    stone: { kit: 'earth', w: 30, op: 'flags' },        // flagstones: big irregular flags in courses along the line, set in a trodden bed
    cobble: { kit: 'cobble', w: 32 },                   // the vale's own cobbles
    plank: { kit: 'boardwalk', w: 26 },                 // the vale's own boards
    step: { kit: null, w: 26, op: 'step' },             // stepping stones in the grass, each with its trodden ring
    gravel: { kit: 'gravel', w: 30 },                   // the vale's own gravel
    bark: { kit: 'earth', w: 28, op: 'bark' },          // bark chips over a trodden bed
    sleeper: { kit: 'gravel', w: 32, op: 'sleepers' },  // heavy old timbers across a gravel bed
    brick: { kit: 'earth', w: 28, op: 'brick' },        // red brick in running bond, edged, worn paler down the middle
    shell: { kit: 'gravel', w: 28, op: 'shell' },       // crushed shell over gravel, and the odd whole shell
    moon: { kit: null, w: 26, op: 'moon' },             // stepping stones in blue-grey with pale flecks
  };
  const PATH_ANY = { kit: 'gravel', w: 28 };
  // ground: kind: the kit's ground kind it is painted as; edge: 'soft' (a soft broken edge, as the kit's kinds meet) | 'bed' (a dug
  // bed with the village beds' own dark rim) | 'boards' (a raised veg bed's board edging); extra: what lies over the kind
  const GROUND = {
    grass: { kind: 'lawn', edge: 'soft' },
    flowers: { kind: 'meadow', edge: 'soft', extra: 'flowers' },
    bed: { kind: 'soil', edge: 'bed' },
    veg: { kind: 'soil', edge: 'boards', extra: 'ridges' },
    bark: { kind: 'forest', edge: 'soft', extra: 'bark' },
    sand: { kind: 'sand', edge: 'soft' },
    moss: { kind: 'oldwood', edge: 'soft', extra: 'moss' },
    clover: { kind: 'lawn', edge: 'soft', extra: 'clover' },
    slate: { kind: 'shingle', edge: 'soft', extra: 'slate' },
  };
  const GROUND_ANY = { kind: 'lawn', edge: 'soft' };
  const pathStyle = st => { const row = typeof GDZ_PATHS !== 'undefined' ? GDZ_PATHS[st] : null; return row ? PATHS[row.id] || PATH_ANY : null; };
  const groundStyle = st => { const row = typeof GDZ_GROUND !== 'undefined' ? GDZ_GROUND[st] : null; return row ? Object.assign({ c: row.c }, GROUND[row.id] || GROUND_ANY) : null; };

  /* ---------- reading the design ---------- */
  function routesOf(d) {
    const out = [], seen = new Set(), W = GARDEN_WORLD;
    for (const row of (d && d.p) || []) {
      const sty = pathStyle(row[0]); if (!sty || row.length < 5) continue;
      const key = 'p' + row[0] + ':' + G().hashStr(row.join(',')).toString(36); if (seen.has(key)) continue; seen.add(key);
      const pts = []; let x = 0, y = 0; for (let i = 1; i + 1 < row.length; i += 2) { x += row[i]; y += row[i + 1]; pts.push({ x: x / 10 * W.cellW, y: W.sky + y / 10 * W.cellH }); }
      if (pts.length < 2) continue;
      const r = { key, st: row[0], sty, width: sty.w, points: pts, salt: G().hashStr(key) };
      r.line = G().centreLine(pts, sty.w, false); r.len = r.line[r.line.length - 1].d;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of r.line) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
      r.bb = [x0 - sty.w, y0 - sty.w, x1 + sty.w, y1 + sty.w];
      out.push(r);
    }
    return out;
  }
  /** Ground rows as patches: four-way connected cells of one style, each with its outline (px loops, dug by hand: rounded and a
   *  little uneven), its box and a key that changes when its cells do. */
  function patchesOf(d) {
    const W = GARDEN_WORLD, C = W.cols, byCell = new Map();
    for (const row of (d && d.g) || []) { if (!groundStyle(row[0])) continue; for (let i = 1; i + 1 < row.length; i += 2) for (let c = row[i]; c < row[i] + row[i + 1]; c++) byCell.set(c, row[0]); }
    const out = [], seen = new Set();
    for (const [c0, st] of byCell) {
      if (seen.has(c0)) continue;
      const cells = [], stack = [c0]; seen.add(c0);
      while (stack.length) { const i = stack.pop(); cells.push(i); const x = i % C, y = (i - x) / C; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= C || ny >= W.rows) continue; const j = ny * C + nx; if (!seen.has(j) && byCell.get(j) === st) { seen.add(j); stack.push(j); } } }
      cells.sort((a, b) => a - b);
      const sty = groundStyle(st), set = new Set(cells), key = 'g' + st + ':' + G().hashStr(cells.join(',')).toString(36);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const i of cells) { const x = i % C, y = (i - x) / C; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1); }
      const loops = cellLoops(set, C).map(l => l.map(([x, y]) => ({ x: x * W.cellW, y: W.sky + y * W.cellH })));
      const soft = sty.edge === 'boards' ? loops.map(l => softLoop(inset(l, 3), 7, .5)) : loops.map(l => softLoop(inset(l, sty.edge === 'bed' ? 3 : 1), sty.edge === 'bed' ? 20 : 22, sty.edge === 'bed' ? 2 : 1.6));
      const path = new Path2D(); for (const l of soft) { if (l.length < 3) continue; path.moveTo(l[0].x, l[0].y); for (let i = 1; i < l.length; i++) path.lineTo(l[i].x, l[i].y); path.closePath(); }
      out.push({ key, st, sty, cells: set, loops: soft, path, bb: [x0 * W.cellW - 10, W.sky + y0 * W.cellH - 10, x1 * W.cellW + 10, W.sky + y1 * W.cellH + 10], salt: G().hashStr(key) });   // (room for the rim's shadow and the grass at the edge)
    }
    return out;
  }
  /** The outline of a set of cells as closed loops of cell corners (clockwise on screen: the cells on the right of each edge
   *  as it is walked; a hole comes out the other way round), with straight runs merged. */
  function cellLoops(set, C) {
    const has = (x, y) => x >= 0 && y >= 0 && x < C && set.has(y * C + x), next = new Map(), add = (ax, ay, bx, by) => { const k = ax + ',' + ay; let l = next.get(k); if (!l) next.set(k, l = []); l.push([bx, by]); };
    for (const i of set) { const x = i % C, y = (i - x) / C; if (!has(x, y - 1)) add(x, y, x + 1, y); if (!has(x + 1, y)) add(x + 1, y, x + 1, y + 1); if (!has(x, y + 1)) add(x + 1, y + 1, x, y + 1); if (!has(x - 1, y)) add(x, y + 1, x, y); }
    const loops = [];
    for (const [k0, l0] of next) {
      while (l0.length) {
        const start = k0.split(',').map(Number), pts = [start]; let cur = l0.pop(), guard = 0;
        while (guard++ < 20000) { const k = cur[0] + ',' + cur[1]; if (cur[0] === start[0] && cur[1] === start[1]) break; pts.push(cur); const l = next.get(k); if (!l || !l.length) break; cur = l.pop(); }
        const merged = []; for (let i = 0; i < pts.length; i++) { const a = pts[(i - 1 + pts.length) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length]; if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) !== 0) merged.push(b); }
        if (merged.length >= 3) loops.push(merged);
      }
    }
    return loops;
  }
  // a loop moved inward by d px (a cell outline is square-cornered, so the mitre is simple)
  function inset(l, d) {
    const n = l.length, out = [];
    for (let i = 0; i < n; i++) { const a = l[(i - 1 + n) % n], b = l[i], c = l[(i + 1) % n], e1 = norm(b.x - a.x, b.y - a.y), e2 = norm(c.x - b.x, c.y - b.y), n1x = -e1[1], n1y = e1[0], n2x = -e2[1], n2y = e2[0], k = 1 + n1x * n2x + n1y * n2y || 1; out.push({ x: b.x + (n1x + n2x) * d / k, y: b.y + (n1y + n2y) * d / k }); }
    return out;
  }
  const norm = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  // corners rounded and the line a little uneven by a fixed wobble along it: dug by hand, never ruled (as the village's own beds)
  function softLoop(l, cut, wob) {
    let p = l; for (let k = 0; k < 2; k++) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = Math.hypot(b.x - a.x, b.y - a.y), d = Math.min(cut / (k + 1), L * .32) / (L || 1); o.push({ x: a.x + (b.x - a.x) * d, y: a.y + (b.y - a.y) * d }, { x: b.x - (b.x - a.x) * d, y: b.y - (b.y - a.y) * d }); } p = o; }
    const out = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.round(L / 12)), nx = -(b.y - a.y) / (L || 1), ny = (b.x - a.x) / (L || 1); for (let j = 0; j < n; j++) { const t = j / n, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, w = (Math.sin(x * .13 + y * .07) + Math.sin(x * .049 - y * .11 + 1.7)) * wob * .5; out.push({ x: x + nx * w, y: y + ny * w }); } }
    return out;
  }

  /* ---------- what the layout itself paints: the land (less its waters) and the roads and plazas laid paths run into ---------- */
  function landPath(model) {
    let water = []; try { water = typeof gardenOtherWaterLoops === 'function' ? gardenOtherWaterLoops(model) || [] : []; } catch (e) { water = []; }
    if (S.land && S.landOf === water) return S.land;
    const W = GARDEN_WORLD, P = new Path2D(), geo = typeof gardenIslandGeometry === 'function' ? gardenIslandGeometry() : null;
    const smoothL = l => window.GardenPaintVale && GardenPaintVale.smoothLoop ? GardenPaintVale.smoothLoop(l) : l;
    const loop = l => { if (!l || l.length < 3) return; P.moveTo(l[0].x, l[0].y); for (let i = 1; i < l.length; i++) P.lineTo(l[i].x, l[i].y); P.closePath(); };
    if (geo && geo.land && geo.land.length) for (const l of geo.land) loop(smoothL(l.map(q => ({ x: q[0] * W.cellW, y: W.sky + q[1] * W.cellH }))));
    else P.rect(-99, -99, W.cols * W.cellW + 198, W.sky + W.rows * W.cellH + 198);
    for (const l of water) loop(l);
    S.land = P; S.landOf = water; return P;
  }
  function roadsNow() {
    const key = typeof GardenIslandLayout !== 'undefined' ? String(GardenIslandLayout.fingerprint) : '';
    if (S.roads && S.roadsKey === key) return S.roads;
    const W = GARDEN_WORLD, D = typeof GardenIslandLayout !== 'undefined' ? GardenIslandLayout.data : null, out = { lines: [], areas: [] };
    if (D) {
      // every route the vale paints as a surface, at its painted width; not the woodland's deer track (grass trodden flat)
      const laid = G().layoutPaths(W, D, { plazas: true, skip: r => !!(r.track && r.zone === 1 && r.id !== 'wren-log') });
      // (an earth trail is cut only as wide as the size standard paints a trail: its authored width is the ground it may wander over, and
      // where the vale's planting lies over its sides a laid path cut at that width stopped a stride short of the worn line, 28 Nov 2026)
      const trail = (G().ROUTE_WIDTH && G().ROUTE_WIDTH.earth || 22) + 4;
      for (const r of laid.routes) { const line = G().centreLine(r.points, r.width || 26, r.closed); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, wm = 0; for (const p of line) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); wm = Math.max(wm, p.w); } out.lines.push({ line, bb: [x0 - wm, y0 - wm, x1 + wm, y1 + wm], cap: r.kind === 'earth' ? trail : 0 }); }
      for (const a of laid.areas) { if (!a.points || a.points.length < 3) continue; const p = new Path2D(); p.moveTo(a.points[0].x, a.points[0].y); for (let i = 1; i < a.points.length; i++) p.lineTo(a.points[i].x, a.points[i].y); p.closePath(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of a.points) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); } out.areas.push({ path: p, bb: [x0, y0, x1, y1] }); }
    }
    S.roads = out; S.roadsKey = key; return out;
  }
  function kindsNow() {
    const key = typeof GardenIslandLayout !== 'undefined' ? String(GardenIslandLayout.fingerprint) : '';
    if (S.kinds && S.kindsKey === key) return S.kinds;
    S.kinds = typeof GardenIslandLayout !== 'undefined' ? G().layoutKinds(GARDEN_WORLD, GardenIslandLayout.data) : null; S.kindsKey = key; return S.kinds;
  }
  const meets = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

  /* ---------- the polish ops: stones laid along a path's own line, in the ground's slant ---------- */
  // a point of the line at distance d (clamped), into out
  function at(L, d, out) {
    let lo = 0, hi = L.length - 1; d = clamp(d, 0, L[hi].d);
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m].d < d) lo = m; else hi = m; }
    const a = L[lo], b = L[hi], t = b.d > a.d ? (d - a.d) / (b.d - a.d) : 0;
    out.x = a.x + (b.x - a.x) * t; out.y = a.y + (b.y - a.y) * t; out.w = a.w + (b.w - a.w) * t; return out;
  }
  const P1 = {}, P2 = {}, P3 = {};
  /** The frame of a course at distance d: the cx is moved there, squashed to the ground's slant and turned along the path, so a stone
   *  is drawn in ground units (u along the path, v across it). -> { gw: the path's width across, in ground units, f: screen px a
   *  ground unit along the path, lx, ly: the way to the screen's upper left (where the light comes from), in the frame } */
  function frame(cx, L, d, KY) {
    at(L, d, P1); at(L, d - 5, P2); at(L, d + 5, P3);
    const ga = Math.atan2((P3.y - P2.y) / KY, P3.x - P2.x), c = Math.cos(ga), s = Math.sin(ga), f = Math.sqrt(c * c + KY * KY * s * s);
    cx.translate(P1.x, P1.y); cx.scale(1, KY); cx.rotate(ga);
    const ux = -1, uy = -1 / KY, lx = c * ux + s * uy, ly = -s * ux + c * uy, ll = Math.hypot(lx, ly) || 1;
    return { x: P1.x, y: P1.y, gw: P1.w * f / KY, f, lx: lx / ll, ly: ly / ll };
  }
  const near = (p, cb, m) => p.x > cb[0] - m && p.x < cb[2] + m && p.y > cb[1] - m && p.y < cb[3] + m;
  // a stone lying flat in the frame: its shadow to the screen's lower right, its face, a light over its upper left, the odd crack
  function slab(cx, Fr, u0, v0, du, dv, rad, face, shade, a) {
    if (du < 1.2 || dv < 1.2) return;
    cx.globalAlpha = .5 * (a == null ? 1 : a); cx.fillStyle = shade; cx.beginPath(); cx.roundRect(u0 - Fr.lx * 1.1, v0 - Fr.ly * 1.1, du, dv, rad); cx.fill();
    cx.globalAlpha = a == null ? 1 : a; cx.fillStyle = face; cx.beginPath(); cx.roundRect(u0, v0, du, dv, rad); cx.fill();
    const mx = u0 + du / 2, my = v0 + dv / 2, R = Math.max(du, dv) * .6, g = cx.createLinearGradient(mx + Fr.lx * R, my + Fr.ly * R, mx - Fr.lx * R, my - Fr.ly * R);
    g.addColorStop(0, 'rgba(255,250,232,.34)'); g.addColorStop(.45, 'rgba(255,250,232,0)'); g.addColorStop(1, 'rgba(48,40,28,.2)');
    cx.fillStyle = g; cx.beginPath(); cx.roundRect(u0, v0, du, dv, rad); cx.fill(); cx.globalAlpha = 1;
  }
  const FLAG = ['#c9c3b6', '#bbb4a6', '#d2ccbe', '#c2b79f', '#b3aea4', '#cdbfa4'], FLAG_DK = '#7d776b', MOSS = ['#7d8f4e', '#93a252', '#6f8a44'];
  function layFlags(cx, r, cb, season) {
    const L = r.line, D = r.len, KY = KYof(), Rr = G().rng, H = G().hash, winter = season === 'winter';
    let d = 1.5, k = 0;
    while (d < D - 1.5 && k < 2000) {
      const q = Rr(H(r.salt, k, 211) | 1), ds = 11.5 + q() * 5.5, dm = Math.min(D - 1, d + ds / 2); at(L, dm, P1);
      if (near(P1, cb, 40)) {
        cx.save(); const Fr = frame(cx, L, dm, KY), gw = Fr.gw * .9, du = (ds - 1.1) / Fr.f, end = Math.min(dm, D - dm) < ds;
        // the course across: one, two or three flags, the joints moved course to course
        const n = gw > 30 ? (q() < .55 ? 2 : 3) : q() < .3 ? 1 : 2, cuts = [-gw / 2]; for (let j = 1; j < n; j++) cuts.push(-gw / 2 + gw * (j + (q() - .5) * .5) / n); cuts.push(gw / 2);
        for (let j = 0; j < n; j++) {
          const edge = j === 0 || j === n - 1, t = q(), sunk = edge && t < .1, gone = edge && t > .965; if (gone) continue;
          const patch = G().noise(P1.x / 140, P1.y / 100, 307), tone = FLAG[Math.floor(q() * FLAG.length)], face = patch > .62 ? G().mix(tone, '#a9a59c', .35) : patch < .36 ? G().mix(tone, '#c8b48e', .3) : tone;
          const v0 = cuts[j] + .65, v1 = cuts[j + 1] - .65, sh = sunk ? 1.4 : 0, rad = [1 + q() * 2.2, 1 + q() * 2.2, 1 + q() * 2.2, 1 + q() * 2.2];
          slab(cx, Fr, -du / 2 + .55 + sh, v0 + sh, du - 1.1 - sh * 2, v1 - v0 - sh * 2, rad, sunk ? G().mix(face, '#6e6a5e', .35) : face, FLAG_DK);
          if (q() < .07) { cx.globalAlpha = .35; cx.strokeStyle = '#7a7466'; cx.lineWidth = .55; cx.beginPath(); cx.moveTo(-du / 2 + du * (.2 + q() * .3), v0 + .8); cx.lineTo(-du / 2 + du * (.4 + q() * .3), (v0 + v1) / 2); cx.lineTo(-du / 2 + du * (.3 + q() * .5), v1 - .8); cx.stroke(); cx.globalAlpha = 1; }
          // grass and moss in the joints, thicker towards the edges and at the ends of the path
          if (!winter && (edge || q() < .3)) { const mv = edge ? (j === 0 ? v0 : v1) : v1, n2 = 1 + Math.floor(q() * 2); for (let m = 0; m < n2; m++) { cx.globalAlpha = .75; cx.fillStyle = MOSS[Math.floor(q() * 3)]; cx.beginPath(); cx.ellipse(-du / 2 + q() * du, mv + (q() - .5) * .8, 1.6 + q() * 1.8, .9 + q() * .6, 0, 0, 6.283); cx.fill(); } }
          if (winter && q() < .6) { cx.globalAlpha = .7; cx.fillStyle = '#f2f6f8'; cx.beginPath(); cx.ellipse(-du / 2 + q() * du, v0 + q() * (v1 - v0), 1.4 + q() * 1.6, .7 + q() * .5, 0, 0, 6.283); cx.fill(); }
        }
        cx.globalAlpha = 1; if (end) { /* (the last course is shorter, as if laid to fit) */ }
        cx.restore();
      }
      d += ds; k++;
    }
  }
  const BRICK = ['#b5573a', '#a84e34', '#c46848', '#9a4630', '#b9603f'];
  function layBricks(cx, r, cb, season) {
    const L = r.line, D = r.len, KY = KYof(), Rr = G().rng, H = G().hash, winter = season === 'winter';
    let d = 1, k = 0;
    while (d < D - 1 && k < 4000) {
      const q = Rr(H(r.salt, k, 223) | 1), ds = 5.2, dm = Math.min(D - .5, d + ds / 2); at(L, dm, P1);
      if (near(P1, cb, 40)) {
        cx.save(); const Fr = frame(cx, L, dm, KY), gw = Fr.gw * .94, du = ds / Fr.f, bl = 10.2, off = (k % 2) * bl / 2;
        // the edging: a brick laid along each side; the body: bricks across the path in running bond, paler where feet go
        if (k % 2 === 0) for (const sd of [-1, 1]) { const v0 = sd < 0 ? -gw / 2 : gw / 2 - 4.4; slab(cx, Fr, -du / 2 + .3, v0 + .3, du * 2 - .6, 4.4 - .6, .8, G().mix(BRICK[Math.floor(q() * BRICK.length)], '#5e2c1e', .18), '#4e2418'); }   // (each edging brick lies along two courses)
        const inner = gw - 9, n = Math.max(1, Math.round(inner / bl)), w = inner / n;
        for (let j = -1; j <= n; j++) {
          let v0 = -gw / 2 + 4.4 + j * w - off, v1 = v0 + w; v0 = Math.max(v0, -gw / 2 + 4.4); v1 = Math.min(v1, gw / 2 - 4.4); if (v1 - v0 < 1.4) continue;
          const mid = Math.abs((v0 + v1) / 2) / (gw / 2), worn = smooth(.55, 0, mid) * .3, patch = G().noise(P1.x / 120, P1.y / 84, 463), t = q();
          let tone = G().mix(BRICK[Math.floor(q() * BRICK.length)], '#d9a184', worn); if (patch > .62) tone = G().mix(tone, '#8a6a5a', (patch - .62) * 1.4); if (t < .06) tone = G().mix(tone, '#5a2a1e', .45);   // (weathered greyer in patches; the odd overburnt brick)
          if (mid > .7 && t > .97) continue;   // (a brick gone at the edge, the bed showing)
          slab(cx, Fr, -du / 2 + .35, v0 + .35, du - .7, v1 - v0 - .7, .7, tone, '#5a2a1c');
          if (!winter && q() < (mid > .6 ? .22 : .05)) { cx.globalAlpha = .75; cx.fillStyle = MOSS[Math.floor(q() * 3)]; cx.beginPath(); cx.ellipse(-du / 2 + .4, v0 + q() * (v1 - v0), 1.5 + q(), .7, 0, 0, 6.283); cx.fill(); cx.globalAlpha = 1; }
          if (winter && q() < .25) { cx.globalAlpha = .65; cx.fillStyle = '#f2f6f8'; cx.fillRect(-du / 2 + .4, v0 + .4, du * .5, (v1 - v0) * .4); cx.globalAlpha = 1; }
        }
        cx.restore();
      }
      d += ds; k++;
    }
  }
  const TIMBER = ['#5e432b', '#6f5035', '#4e3826', '#66503a'];
  function laySleepers(cx, r, cb, season) {
    const L = r.line, D = r.len, KY = KYof(), Rr = G().rng, H = G().hash, winter = season === 'winter';
    let d = 4, k = 0;
    while (d < D - 3 && k < 2000) {
      const q = Rr(H(r.salt, k, 229) | 1), ds = 10.5 + q() * 2, dm = Math.min(D - 2, d + 3); at(L, dm, P1);
      if (near(P1, cb, 44)) {
        cx.save(); const Fr = frame(cx, L, dm, KY), len = Fr.gw * (1.02 + q() * .08), th = 6.4 / Fr.f, sk = (q() - .5) * .07, old = q() < .15;
        cx.rotate(sk); const tone = old ? '#6e6656' : TIMBER[Math.floor(q() * TIMBER.length)], v0 = -len / 2 + (q() - .5) * 2;
        slab(cx, Fr, -th / 2, v0, th, len, 1.1, tone, '#2e2216');
        cx.globalAlpha = .55; cx.fillStyle = old ? '#8a8270' : '#8a6a46'; cx.fillRect(-th / 2 + .3, v0 + 1, th * .26, len - 2);
        cx.globalAlpha = .4; cx.strokeStyle = '#3a2a1c'; cx.lineWidth = .45; for (let g = 0; g < 3; g++) { const u = -th / 2 + th * (.3 + q() * .5), a0 = v0 + 2 + q() * len * .4; cx.beginPath(); cx.moveTo(u, a0); cx.lineTo(u + (q() - .5) * .6, a0 + 4 + q() * len * .4); cx.stroke(); }
        cx.globalAlpha = .9; cx.fillStyle = '#2a2420'; for (const e of [v0 + 3, v0 + len - 3]) { cx.beginPath(); cx.arc(0, e, .75, 0, 6.283); cx.fill(); }
        if (!winter && q() < .5) { cx.globalAlpha = .75; cx.fillStyle = MOSS[Math.floor(q() * 3)]; cx.beginPath(); cx.ellipse(th / 2, v0 + q() * len, 2 + q() * 2, .9, 0, 0, 6.283); cx.fill(); }
        if (winter) { cx.globalAlpha = .6; cx.fillStyle = '#f2f6f8'; cx.fillRect(-th / 2, v0 + 1, th * .45, len - 2); }
        cx.globalAlpha = 1; cx.restore();
      }
      d += ds; k++;
    }
  }
  const BARK = ['#6a4c30', '#a47e56', '#7a5636', '#bf9868', '#5a3e26'];
  function layChips(cx, r, cb, season, cols, n0, sizes, shells) {
    const L = r.line, D = r.len, KY = KYof(), Rr = G().rng, H = G().hash;
    let d = 0, k = 0;
    while (d < D && k < 4000) {
      const q = Rr(H(r.salt, k, shells ? 233 : 239) | 1), ds = 6; at(L, Math.min(D, d + 3), P1);
      if (near(P1, cb, 36)) {
        cx.save(); const Fr = frame(cx, L, Math.min(D, d + 3), KY), gw = Fr.gw * .88, du = ds / Fr.f;
        for (let i = 0; i < n0; i++) {
          const u = (q() - .5) * du * 1.2, v = (q() - .5) * gw * (q() < .3 ? 1 : .8), a = q() * 3.14, l = sizes[0] + q() * sizes[1], c = cols[Math.floor(q() * cols.length)];
          if (shells) { cx.globalAlpha = .95; cx.fillStyle = c; cx.beginPath(); cx.ellipse(u, v, l * .5, l * .34, a, 0, 6.283); cx.fill(); continue; }
          cx.globalAlpha = .9; cx.strokeStyle = c; cx.lineWidth = 1.3 + q() * 1.1; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(u - Math.cos(a) * l / 2, v - Math.sin(a) * l / 2); cx.lineTo(u + Math.cos(a) * l / 2, v + Math.sin(a) * l / 2); cx.stroke();
          if (q() < .3) { cx.globalAlpha = .5; cx.strokeStyle = '#d8b88a'; cx.lineWidth = .5; cx.beginPath(); cx.moveTo(u - Math.cos(a) * l / 2 + Fr.lx * .5, v - Math.sin(a) * l / 2 + Fr.ly * .5); cx.lineTo(u + Math.cos(a) * l / 2 + Fr.lx * .5, v + Math.sin(a) * l / 2 + Fr.ly * .5); cx.stroke(); }
        }
        // a whole shell now and then: a little fan with its ribs, lit on its upper left
        if (shells && q() < .35) { const u = (q() - .5) * du, v = (q() - .5) * gw * .6, s = 2.2 + q() * 1.2, a = q() * 6.28; cx.save(); cx.translate(u, v); cx.rotate(a); cx.globalAlpha = .95; cx.fillStyle = q() < .5 ? '#f4dccc' : '#f6ece0'; cx.beginPath(); cx.moveTo(0, s * .55); cx.lineTo(-s, -s * .1); cx.quadraticCurveTo(0, -s * 1.1, s, -s * .1); cx.closePath(); cx.fill(); cx.globalAlpha = .55; cx.strokeStyle = '#c89a8a'; cx.lineWidth = .35; for (let rb = -2; rb <= 2; rb++) { cx.beginPath(); cx.moveTo(0, s * .5); cx.lineTo(rb * s * .4, -s * .5); cx.stroke(); } cx.restore(); }
        if (season === 'winter') { cx.globalAlpha = .6; cx.fillStyle = '#f2f6f8'; for (let i = 0; i < 2; i++) { cx.beginPath(); cx.ellipse((q() - .5) * du, (q() - .5) * gw * .7, 1.6, .8, 0, 0, 6.283); cx.fill(); } }
        cx.globalAlpha = 1; cx.restore();
      }
      d += ds; k++;
    }
  }
  // a bark path: the trodden bed darkened to a mulch along the line (one soft band), then flakes over it out to near the edge
  function layBark(cx, r, cb, season) {
    const L = r.line, K = scaleOf(cx), near0 = [cb[0] - 40, cb[1] - 40, cb[2] + 40, cb[3] + 40];
    cx.save(); cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#5a3e26'; cx.globalAlpha = .62; cx.filter = 'blur(' + (1.6 * K).toFixed(1) + 'px)';
    for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i]; if (Math.max(p.x, q.x) < near0[0] || Math.min(p.x, q.x) > near0[2] || Math.max(p.y, q.y) < near0[1] || Math.min(p.y, q.y) > near0[3]) continue; cx.lineWidth = (p.w + q.w) / 2 * .84; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke(); }
    cx.restore(); cx.filter = 'none';
    // the flakes: only where the band lies (a mask of the line, so they keep to the path)
    cx.save(); cx.beginPath(); for (let i = 0; i < L.length; i += 2) { const p = L[i]; if (p.x < near0[0] || p.x > near0[2] || p.y < near0[1] || p.y > near0[3]) continue; cx.moveTo(p.x + p.w * .42, p.y); cx.ellipse(p.x, p.y, p.w * .42, p.w * .42, 0, 0, 6.283); } cx.clip();
    const bx = [Math.max(cb[0], r.bb[0]), Math.max(cb[1], r.bb[1]), Math.min(cb[2], r.bb[2]), Math.min(cb[3], r.bb[3])];   // (only the tiles the path can reach in this chunk)
    if (bx[2] > bx[0] && bx[3] > bx[1]) flakes(cx, bx, 409 + (r.salt % 7), 14, season === 'winter'); cx.restore(); cx.globalAlpha = 1;
  }
  const STEP = ['#b9b2a4', '#a39b8c', '#c6bfb0', '#aea694'], MOON = ['#8494b2', '#7686a6', '#97a6c2', '#6c7c9c'];
  function layStones(cx, r, cb, season, moon) {
    const L = r.line, D = r.len, KY = KYof(), Rr = G().rng, H = G().hash, winter = season === 'winter', tones = moon ? MOON : STEP;
    let d = 9, k = 0;
    while (d < D - 4 && k < 1000) {
      const q = Rr(H(r.salt, k, moon ? 241 : 251) | 1), ds = 26 + q() * 4; at(L, d, P1);
      if (near(P1, cb, 40)) {
        // (u along the path, v across it: each stone a little to one side and then the other, as a stride falls)
        cx.save(); const Fr = frame(cx, L, d, KY), sv = (k % 2 ? 1 : -1) * Fr.gw * (.06 + q() * .08), su = (q() - .5) * 2, ru = 9 + q() * 2.4, rv = 8 + q() * 2.2, rq = Rr(H(r.salt, k, 257) | 1);
        // the ground trodden bare round it, a contact shadow under its lower right edge, the stone, its light, moss at its foot
        cx.globalAlpha = winter ? .2 : .34; cx.fillStyle = winter ? '#8a8a7a' : '#8c8456'; cx.fill(new Path2D(sceneDraw.blob(rq, su, sv, ru + 4.5, rv + 4, 9, .35)));
        cx.globalAlpha = .4; cx.fillStyle = '#3a3a26'; cx.fill(new Path2D(sceneDraw.blob(rq, su - Fr.lx * 1.4, sv - Fr.ly * 1.4, ru + .6, rv + .6, 9, .2)));
        const shape = new Path2D(sceneDraw.blob(rq, su, sv, ru, rv, 9, .2)), face = tones[Math.floor(q() * tones.length)];
        cx.globalAlpha = 1; cx.fillStyle = face; cx.fill(shape);
        const g = cx.createLinearGradient(su + Fr.lx * ru, sv + Fr.ly * rv, su - Fr.lx * ru, sv - Fr.ly * rv); g.addColorStop(0, moon ? 'rgba(236,244,255,.42)' : 'rgba(255,250,232,.38)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(36,40,40,.22)'); cx.fillStyle = g; cx.fill(shape);
        if (moon) { cx.fillStyle = '#eef4fc'; for (let i = 0; i < 6; i++) { cx.globalAlpha = .55 + q() * .4; cx.beginPath(); cx.arc(su + (q() - .5) * ru * 1.3, sv + (q() - .5) * rv * 1.2, .5 + q() * .6, 0, 6.283); cx.fill(); } }
        if (!winter && q() < .7) { cx.globalAlpha = .8; cx.fillStyle = MOSS[Math.floor(q() * 3)]; cx.beginPath(); cx.ellipse(su - Fr.lx * ru * .7, sv - Fr.ly * rv * .7, 2.4 + q() * 1.6, 1 + q() * .6, 0, 0, 6.283); cx.fill(); }
        if (winter) { cx.globalAlpha = .75; cx.fillStyle = '#f4f8fa'; cx.beginPath(); cx.ellipse(su + Fr.lx * ru * .2, sv + Fr.ly * rv * .2, ru * .55, rv * .4, 0, 0, 6.283); cx.fill(); }
        cx.globalAlpha = 1; cx.restore();
      }
      d += ds; k++;
    }
  }
  const POLISH_ORDER = ['flags', 'brick', 'sleepers', 'bark', 'shell', 'step', 'moon'];
  function polishOp(name, routes, season, land) {
    return { seed: 900 + POLISH_ORDER.indexOf(name), name, draw(B, r0, cb) {
      const cx = B.cx; cx.save(); if (land) cx.clip(land, 'evenodd');
      for (const r of routes) {
        if (!meets(r.bb, [cb[0] - 30, cb[1] - 30, cb[2] + 30, cb[3] + 30])) continue;
        if (name === 'flags') layFlags(cx, r, cb, season);
        else if (name === 'brick') layBricks(cx, r, cb, season);
        else if (name === 'sleepers') laySleepers(cx, r, cb, season);
        else if (name === 'bark') layBark(cx, r, cb, season);
        else if (name === 'shell') layChips(cx, r, cb, season, ['#f8f4ea', '#e8dcc8', '#efd2c2', '#d8cdb8', '#fbf8f0'], 12, [1.4, 1.6], true);
        else if (name === 'step' || name === 'moon') layStones(cx, r, cb, season, name === 'moon');
      }
      cx.restore(); cx.globalAlpha = 1;
    } };
  }

  /* ---------- ground patches: the kit's own kinds through the patch's shape ---------- */
  // a soft broken mask of a patch over a box (world px): its outline filled, blurred a little and cut with noise (the edge wanders a
  // few px either way, never the cell grid, never a ruled line); sample(x, y) reads it
  function softMask(p, box, feather, amp, seed) {
    const Sx = 3, mx0 = Math.floor(box[0] / Sx), my0 = Math.floor(box[1] / Sx), mw = Math.max(1, Math.ceil(box[2] / Sx) - mx0), mh = Math.max(1, Math.ceil(box[3] / Sx) - my0);
    const a = G().scratch('gplMaskA', mw, mh, { willReadFrequently: true }), b = G().scratch('gplMaskB', mw, mh, { willReadFrequently: true });
    a.cx.setTransform(1 / Sx, 0, 0, 1 / Sx, -mx0, -my0); a.cx.fillStyle = '#000'; a.cx.fill(p.path, 'evenodd'); a.cx.setTransform(1, 0, 0, 1, 0, 0);
    b.cx.filter = 'blur(' + (feather / Sx).toFixed(2) + 'px)'; b.cx.drawImage(a.c, 0, 0); b.cx.filter = 'none';
    const img = b.cx.getImageData(0, 0, mw, mh), d = img.data, vals = new Float32Array(mw * mh);
    for (let j = 0, i = 0, q = 3; j < mh; j++) for (let x = 0; x < mw; x++, i++, q += 4) { const m = d[q] / 255; if (m <= 0) continue; const X = (mx0 + x) * Sx, Y = (my0 + j) * Sx, nz = (G().fbm(X / 34, Y / 24, seed) - .5) * amp; const v = smooth(.36, .64, m + nz * 4 * m * (1 - m)); vals[i] = v; d[q] = Math.round(v * 255); }
    b.cx.putImageData(img, 0, 0);
    return { c: b.c, x: mx0 * Sx, y: my0 * Sx, w: mw * Sx, h: mh * Sx, sample(x, y) { const i = Math.floor(x / Sx) - mx0, j = Math.floor(y / Sx) - my0; return i < 0 || j < 0 || i >= mw || j >= mh ? 0 : vals[j * mw + i]; } };
  }
  // paint fn into a scratch over box (world px), keep it only where the mask is, and lay it on the chunk (inside the land)
  function through(B, box, mask, land, paint, clip) {
    const cx = B.cx, c = cx.canvas, T = cx.getTransform(), x0 = Math.max(0, Math.floor(T.a * box[0] + T.e) - 2), x1 = Math.min(c.width, Math.ceil(T.a * box[2] + T.e) + 2), y0 = Math.max(0, Math.floor(T.d * box[1] + T.f) - 2), y1 = Math.min(c.height, Math.ceil(T.d * box[3] + T.f) + 2);
    if (x1 <= x0 || y1 <= y0) return;
    const s = G().scratch('gplKind', Math.ceil((x1 - x0) / 64) * 64, Math.ceil((y1 - y0) / 64) * 64); s.cx.setTransform(T.a, T.b, T.c, T.d, T.e - x0, T.f - y0); paint(s.cx);
    s.cx.setTransform(T.a, T.b, T.c, T.d, T.e - x0, T.f - y0); s.cx.globalAlpha = 1; s.cx.globalCompositeOperation = 'destination-in'; s.cx.imageSmoothingEnabled = true; s.cx.imageSmoothingQuality = 'high';
    if (mask) s.cx.drawImage(mask.c, mask.x, mask.y, mask.w, mask.h); s.cx.globalCompositeOperation = 'source-over';
    cx.save(); if (land) cx.clip(land, 'evenodd'); if (clip) { cx.beginPath(); cx.rect(clip[0], clip[1], clip[2] - clip[0], clip[3] - clip[1]); cx.clip(); } cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(s.c, 0, 0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); cx.restore();
  }
  const blade = (cx, x, y, lx, h, col, w, a) => { cx.globalAlpha = a; cx.strokeStyle = col; cx.lineWidth = w; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + lx * .35, y - h * .6, x + lx, y - h); cx.stroke(); };
  // bark flakes lying every way, close enough to make a mulch: each a small irregular flake in one of the bark's tones, some lit along an edge
  function flakes(cx, box, salt, n, winter) {
    const K = G();
    K.tiles(box, 14, 4, salt, (tx, ty, r) => { for (let i = 0; i < n; i++) { const x = tx + r() * 14, y = ty + r() * 14, a = r() * 3.14, l = 1.4 + r() * 1.9, w = .7 + r() * .7, c = BARK[Math.floor(r() * BARK.length)]; cx.globalAlpha = .95; cx.fillStyle = c; cx.beginPath(); cx.ellipse(x, y, l, w, a, 0, 6.283); cx.fill(); if (r() < .3) { cx.globalAlpha = .45; cx.fillStyle = '#d8b88a'; cx.beginPath(); cx.ellipse(x - .3, y - .35, l * .7, w * .35, a, 0, 6.283); cx.fill(); } } if (winter && r() < .5) { cx.globalAlpha = .6; cx.fillStyle = '#f2f6f8'; cx.beginPath(); cx.ellipse(tx + r() * 14, ty + r() * 14, 1.8, .8, 0, 0, 6.283); cx.fill(); } });
    cx.globalAlpha = 1;
  }
  // what lies over a kind: flowers in drifts, bark chips, moss cushions, clover, slate chips (tiles hashed by place: chunks agree)
  function extras(cx, sty, box, season, salt) {
    const K = G(), winter = season === 'winter', far = scaleOf(cx) < 1; cx.lineCap = 'round';
    if (sty.extra === 'flowers' && !winter) {
      const cols = season === 'autumn' ? ['#e0a040', '#e8dcc0', '#c86a3a', '#d8b858'] : ['#f2cc2a', '#f8f6ee', '#e05a8a', '#8aa0e8'], P = K.palette('meadow', season);
      K.tiles(box, 26, 8, 401, (tx, ty, r) => { const n = 4 + Math.floor(r() * 4), c0 = cols[Math.floor(r() * cols.length)]; for (let i = 0; i < n; i++) { const x = tx + r() * 26, y = ty + r() * 26, h = 3 + r() * 5, col = r() < .7 ? c0 : cols[Math.floor(r() * cols.length)]; blade(cx, x, y, (r() - .5) * 1.6, h, P.lo, .8, .8); if (r() < .4) blade(cx, x + .8, y, 1.2, h * .6, P.mid, .7, .7); K.flower(cx, x + .2, y - h, (1.5 + r() * .8) * (far ? 1.3 : 1), col, col === '#f8f6ee' ? '#e6b436' : K.mix(col, '#3a2a1a', .35), P); } });
    }
    if (sty.extra === 'bark') { cx.globalAlpha = .5; cx.fillStyle = '#5e4128'; cx.fillRect(box[0], box[1], box[2] - box[0], box[3] - box[1]); flakes(cx, box, 409, 16, winter); }   // (a mulch: the floor darkened, then flakes lying every way)
    if (sty.extra === 'moss') {
      // a low carpet of moss over the old floor (big even round cushions read as green coins, or lily pads): the floor greened all
      // over, a fine close texture of tiny cushions in four greens, soft low swells where it grows thick, and the odd fleck of light
      const M4 = winter ? ['#5e6e56', '#6f7f64', '#839278', '#4e5c48'] : ['#4a6e34', '#5f8a40', '#76a04c', '#3e5c2c'];
      cx.globalAlpha = .44; cx.fillStyle = winter ? '#6f7f62' : '#5a7f3e'; cx.fillRect(box[0], box[1], box[2] - box[0], box[3] - box[1]);
      K.tiles(box, 10, 3, 413, (tx, ty, r) => { for (let i = 0; i < 9; i++) { const x = tx + r() * 10, y = ty + r() * 10, s2 = .8 + r() * 1.6; cx.globalAlpha = .45 + r() * .4; cx.fillStyle = M4[Math.floor(r() * 4)]; cx.beginPath(); cx.ellipse(x, y, s2, s2 * .7, r() * 3, 0, 6.283); cx.fill(); } });
      K.tiles(box, 40, 12, 417, (tx, ty, r) => { for (let i = 0; i < 3; i++) { const x = tx + r() * 40, y = ty + r() * 40, f = K.fbm(x / 60, y / 42, 419), s2 = 5 + r() * 7; if (f < .5) { r(); continue; } cx.globalAlpha = .2; cx.fillStyle = '#2e4422'; cx.fill(new Path2D(sceneDraw.blob(r, x + 1, y + 1.3, s2, s2 * .42, 8, .5))); cx.globalAlpha = .26; cx.fillStyle = winter ? '#a8b49c' : '#8ab45a'; cx.fill(new Path2D(sceneDraw.blob(r, x - s2 * .2, y - s2 * .12, s2 * .6, s2 * .2, 7, .5))); } });
      if (!winter) K.tiles(box, 16, 2, 421, (tx, ty, r) => { for (let i = 0; i < 2; i++) { cx.globalAlpha = .75; cx.fillStyle = '#c8d870'; cx.beginPath(); cx.arc(tx + r() * 16, ty + r() * 16, .55, 0, 6.283); cx.fill(); } });
    }
    if (sty.extra === 'clover') K.tiles(box, 22, 6, 419, (tx, ty, r) => { for (let i = 0; i < 9; i++) { const x = tx + r() * 22, y = ty + r() * 22, c = r() < .5 ? '#7fae58' : '#5b8a3e'; cx.globalAlpha = .9; cx.fillStyle = c; for (let k = 0; k < 3; k++) { const a = k * 2.094 + r() * .4; cx.beginPath(); cx.ellipse(x + Math.cos(a) * 1.3, y + Math.sin(a) * .85, 1.25, .95, a, 0, 6.283); cx.fill(); } } if (!winter) for (let i = 0; i < 2; i++) { if (r() < .35) continue; const x = tx + r() * 22, y = ty + r() * 22; cx.globalAlpha = .4; cx.fillStyle = '#2e4020'; cx.beginPath(); cx.ellipse(x + .6, y + .7, 1.9, .9, 0, 0, 6.283); cx.fill(); cx.globalAlpha = 1; cx.fillStyle = '#f4f0e2'; cx.beginPath(); cx.arc(x, y - 1, 1.6, 0, 6.283); cx.fill(); cx.fillStyle = '#e8b8c8'; cx.globalAlpha = .7; cx.beginPath(); cx.arc(x + .5, y - .6, .7, 0, 6.283); cx.fill(); } });
    if (sty.extra === 'slate') {
      cx.save(); cx.globalCompositeOperation = 'color'; cx.globalAlpha = .75; cx.fillStyle = '#5f6b7c'; cx.fillRect(box[0], box[1], box[2] - box[0], box[3] - box[1]); cx.restore();
      K.tiles(box, 22, 5, 421, (tx, ty, r) => { for (let i = 0; i < 9; i++) { const x = tx + r() * 22, y = ty + r() * 22, w = 1.8 + r() * 2.4, a = (r() - .5) * .9, col = ['#6c7480', '#828a96', '#4b525c', '#747c88'][Math.floor(r() * 4)]; cx.globalAlpha = .45; cx.fillStyle = '#2e333a'; cx.beginPath(); cx.moveTo(x - w + .6, y + a + .7); cx.lineTo(x + w * .6 + .6, y - 1.2 + .7); cx.lineTo(x + w + .6, y + .6 - a + .7); cx.lineTo(x - w * .4 + .6, y + 1.4 + .7); cx.closePath(); cx.fill(); cx.globalAlpha = 1; cx.fillStyle = col; cx.beginPath(); cx.moveTo(x - w, y + a); cx.lineTo(x + w * .6, y - 1.2); cx.lineTo(x + w, y + .6 - a); cx.lineTo(x - w * .4, y + 1.4); cx.closePath(); cx.fill(); cx.globalAlpha = .5; cx.strokeStyle = '#b4bcc6'; cx.lineWidth = .4; cx.beginPath(); cx.moveTo(x - w, y + a); cx.lineTo(x + w * .6, y - 1.2); cx.stroke(); } });
    }
    if (sty.extra === 'ridges') {
      // a veg bed's ridges: earthed-up rows, lit on their upper side, a dark furrow below, and a little straw
      const y0 = Math.floor(box[1] / 10) * 10; for (let y = y0; y < box[3] + 10; y += 10) { cx.globalAlpha = .5; cx.strokeStyle = '#3e2a1a'; cx.lineWidth = 2.4; cx.beginPath(); for (let x = Math.floor(box[0] / 12) * 12; x <= box[2] + 12; x += 12) { const yy = y + 3 + (K.noise(x / 50, y / 9, 7) - .5) * 1.6; x === Math.floor(box[0] / 12) * 12 ? cx.moveTo(x, yy) : cx.lineTo(x, yy); } cx.stroke(); cx.globalAlpha = .38; cx.strokeStyle = '#a8805a'; cx.lineWidth = 1.4; cx.beginPath(); for (let x = Math.floor(box[0] / 12) * 12; x <= box[2] + 12; x += 12) { const yy = y - .5 + (K.noise(x / 50, y / 9, 7) - .5) * 1.6; x === Math.floor(box[0] / 12) * 12 ? cx.moveTo(x, yy) : cx.lineTo(x, yy); } cx.stroke(); }
      K.tiles(box, 40, 4, 427, (tx, ty, r) => { for (let i = 0; i < 3; i++) { const x = tx + r() * 40, y = ty + r() * 40, a = r() * 3; cx.globalAlpha = .55; cx.strokeStyle = '#d8c07a'; cx.lineWidth = .6; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + Math.cos(a) * 3, y + Math.sin(a) * 1.6); cx.stroke(); } });
    }
    cx.globalAlpha = 1;
  }
  // a bed dug and raked by hand: the kit's furrows settled into the soil (they read as ruled stripes on an empty bed), the rake's short
  // uneven strokes, clods and a little dry earth on top (tiles hashed by place: chunks agree)
  function rakedSoil(cx, box) {
    const K = G(); cx.globalAlpha = .38; cx.fillStyle = '#7a5a3e'; cx.fillRect(box[0] - 2, box[1] - 2, box[2] - box[0] + 4, box[3] - box[1] + 4); cx.lineCap = 'round';
    K.tiles(box, 26, 8, 451, (tx, ty, r) => { for (let i = 0; i < 4; i++) { const x = tx + r() * 26, y = ty + r() * 26, l = 8 + r() * 12, b = (r() - .5) * 2.4; cx.globalAlpha = .34; cx.strokeStyle = '#4e3622'; cx.lineWidth = 1.3; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + l / 2, y + b, x + l, y + (r() - .5) * 1.2); cx.stroke(); cx.globalAlpha = .3; cx.strokeStyle = '#ad8a64'; cx.lineWidth = .9; cx.beginPath(); cx.moveTo(x + .4, y - 1.3); cx.quadraticCurveTo(x + l / 2, y + b - 1.3, x + l - .4, y - 1.3); cx.stroke(); } });
    K.tiles(box, 18, 4, 457, (tx, ty, r) => { for (let i = 0; i < 5; i++) { const x = tx + r() * 18, y = ty + r() * 18, s2 = .8 + r() * 1.4, dk = r() < .55; cx.globalAlpha = dk ? .55 : .45; cx.fillStyle = dk ? '#4a3220' : '#b08c66'; cx.beginPath(); cx.ellipse(x, y, s2, s2 * .62, 0, 0, 6.283); cx.fill(); } });
    cx.globalAlpha = 1;
  }
  // grass growing in over a soft patch's edge (the lawn's own blades), and the odd tuft: the patch lies in the lawn, not on it
  function edgeGrass(cx, mask, box, season, salt) {
    if (season === 'winter') return; const K = G(), P = K.palette('lawn', season); cx.lineCap = 'round';
    K.tiles(box, 14, 4, salt, (tx, ty, r) => { for (let i = 0; i < 6; i++) { const x = tx + r() * 14, y = ty + r() * 14, v = mask.sample(x, y); if (v < .18 || v > .62) continue; const n = 2 + Math.floor(r() * 3); for (let b = 0; b < n; b++) blade(cx, x + b * .8, y + 1, (r() - .5) * 3, 2.4 + r() * 3.8, r() < .5 ? P.lo : P.mid, 1, .78); } });
    cx.globalAlpha = 1;
  }
  /** One patch over one band of one chunk: the kind through the patch's shape, what lies over it, its edge. */
  function patchOp(p, band, season, land) {
    return { seed: 600 + p.st, name: 'ground ' + p.st, draw(B, r0, cb) {
      const box = [Math.max(p.bb[0], cb[0], band[0]), Math.max(p.bb[1], cb[1], band[1]), Math.min(p.bb[2], cb[2], band[2]), Math.min(p.bb[3], cb[3], band[3])]; if (box[2] <= box[0] || box[3] <= box[1]) return;
      const cx = B.cx, sty = p.sty, K = G(), T = cx.getTransform(), snap = v => (Math.round(T.d * v + T.f) - T.f) / T.d, clip = [box[0], snap(box[1]), box[2], snap(box[3])];   // (a band's edges on whole canvas pixels: two bands meet without a line)
      if (sty.edge === 'soft') {
        const mask = softMask(p, [box[0] - 14, box[1] - 14, box[2] + 14, box[3] + 14], 7, .55, 431 + p.st);
        through(B, box, mask, land, sx => { K.paintKind(sx, sty.kind, [box[0] - 4, box[1] - 4, box[2] + 4, box[3] + 4], season); extras(sx, sty, [box[0] - 4, box[1] - 4, box[2] + 4, box[3] + 4], season, p.salt); }, clip);
        cx.save(); if (land) cx.clip(land, 'evenodd'); cx.beginPath(); cx.rect(clip[0], clip[1], clip[2] - clip[0], clip[3] - clip[1]); cx.clip(); edgeGrass(cx, mask, box, season, 437 + p.st); cx.restore();
        return;
      }
      // a dug bed: the village beds' own look (a soft shadow, the dark edging, raked soil, a pale inner line); a veg bed: darker soil,
      // ridged rows and an edging of boards with a shadow to the lower right
      cx.save(); if (land) cx.clip(land, 'evenodd'); cx.beginPath(); cx.rect(clip[0], clip[1], clip[2] - clip[0], clip[3] - clip[1]); cx.clip(); cx.lineJoin = 'round';
      const boards = sty.edge === 'boards';
      cx.globalAlpha = boards ? .32 : .22; cx.strokeStyle = '#3c4a28'; cx.lineWidth = boards ? 8 : 7; cx.save(); cx.translate(boards ? 1.8 : 1, boards ? 2.6 : 1.4); cx.stroke(p.path); cx.restore();
      cx.save(); cx.clip(p.path, 'evenodd'); K.paintKind(cx, 'soil', [box[0] - 2, box[1] - 2, box[2] + 2, box[3] + 2], season); if (boards) { cx.globalAlpha = .26; cx.fillStyle = '#2e1e12'; cx.fillRect(box[0] - 2, box[1] - 2, box[2] - box[0] + 4, box[3] - box[1] + 4); cx.globalAlpha = 1; } else rakedSoil(cx, box); extras(cx, sty, box, season, p.salt);
      cx.globalAlpha = boards ? .2 : .24; cx.strokeStyle = '#3a2616'; cx.lineWidth = 9; cx.stroke(p.path); cx.globalAlpha = 1;   // (the soil sits down inside its edge: a soft shade all round)
      if (season === 'winter') K.tiles(box, 20, 4, 443, (tx, ty, r) => { for (let i = 0; i < 3; i++) { cx.globalAlpha = .7; cx.fillStyle = '#eef3f4'; cx.beginPath(); cx.ellipse(tx + r() * 20, ty + r() * 20, 1.6 + r() * 2, .7 + r() * .5, 0, 0, 6.283); cx.fill(); } });
      cx.restore();
      if (boards) {
        // the boards: a timber edging all round, lit along its top, a joint every arm's length, a peg at each corner of the run
        cx.globalAlpha = 1; cx.strokeStyle = '#7a5a38'; cx.lineWidth = 5; cx.stroke(p.path); cx.globalAlpha = .7; cx.strokeStyle = '#a8845a'; cx.lineWidth = 1.6; cx.save(); cx.translate(-.6, -.9); cx.stroke(p.path); cx.restore(); cx.globalAlpha = .8; cx.strokeStyle = '#4a3420'; cx.lineWidth = .8; cx.save(); cx.translate(.5, 1.8); cx.stroke(p.path); cx.restore();
        for (const l of p.loops) { let acc = 0; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length], L = Math.hypot(b.x - a.x, b.y - a.y); acc += L; if (acc > 44) { acc = 0; const nx = -(b.y - a.y) / (L || 1), ny = (b.x - a.x) / (L || 1); cx.globalAlpha = .75; cx.strokeStyle = '#3e2a18'; cx.lineWidth = .9; cx.beginPath(); cx.moveTo(b.x + nx * 2.5, b.y + ny * 2.5); cx.lineTo(b.x - nx * 2.5, b.y - ny * 2.5); cx.stroke(); } } }
      } else {
        cx.globalAlpha = 1; cx.strokeStyle = '#6a5034'; cx.lineWidth = 4.6; cx.stroke(p.path); cx.globalAlpha = .8; cx.strokeStyle = '#a8845a'; cx.lineWidth = 1.3; cx.save(); cx.translate(-.4, -.6); cx.stroke(p.path); cx.restore();
        // turf lapping the rim here and there
        if (season !== 'winter') { const P = K.palette('lawn', season); for (const l of p.loops) for (let i = 0; i < l.length; i += 2) { const a = l[i]; if (a.x < box[0] - 6 || a.x > box[2] + 6 || a.y < box[1] - 6 || a.y > box[3] + 6) continue; const q = K.rng(K.hash(Math.round(a.x * 4), Math.round(a.y * 4), 449) | 1); if (q() < .45) continue; const n = 2 + Math.floor(q() * 3); for (let b = 0; b < n; b++) blade(cx, a.x + (q() - .5) * 4, a.y + 1.6, (q() - .5) * 3, 2.6 + q() * 3.2, q() < .5 ? P.lo : P.mid, 1, .8); } }   // (a rng of the point's own place: the two chunks either side of a seam draw the same tuft)
      }
      cx.restore(); cx.globalAlpha = 1;
    } };
  }

  /* ---------- the roads' own soft edge: whatever is laid stops where the layout's routes and plazas are painted ---------- */
  function cutOp(roads, areas) {
    return { seed: 980, name: 'cut', draw(B, r0, cb) {
      const cx = B.cx, c = cx.canvas, K = scaleOf(cx), s = G().scratch('gplCut', c.width, c.height); s.cx.setTransform(cx.getTransform()); s.cx.fillStyle = '#000'; s.cx.strokeStyle = '#000'; s.cx.lineCap = 'round'; s.cx.lineJoin = 'round';
      const near = [cb[0] - 30, cb[1] - 30, cb[2] + 30, cb[3] + 30];
      for (const rd of roads) { const L = rd.line; for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i], m = Math.max(p.w, q.w); if (Math.max(p.x, q.x) < near[0] - m || Math.min(p.x, q.x) > near[2] + m || Math.max(p.y, q.y) < near[1] - m || Math.min(p.y, q.y) > near[3] + m) continue; s.cx.lineWidth = rd.cap ? Math.min((p.w + q.w) / 2 * .98, rd.cap) : (p.w + q.w) / 2 * .98; s.cx.beginPath(); s.cx.moveTo(p.x, p.y); s.cx.lineTo(q.x, q.y); s.cx.stroke(); } }
      for (const a of areas) s.cx.fill(a.path);
      cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'destination-out'; cx.filter = 'blur(' + Math.max(1, Math.round(5 * K)) + 'px)'; cx.drawImage(s.c, 0, 0); cx.restore(); cx.filter = 'none'; cx.globalCompositeOperation = 'source-over';
    } };
  }

  /* ---------- the layer: one per scene, ops a chunk at a time, only what changed painted again ---------- */
  const BOX = () => { const W = GARDEN_WORLD; return { x: 0, y: W.sky, w: W.cols * W.cellW, h: W.rows * W.cellH }; };
  const chunkOf = (B, x, y) => [Math.floor((x - B.x) / CH), Math.floor((y - B.y) / CH)];
  function coreBB(B, i, j) { const x0 = B.x + i * CH, y0 = B.y + j * CH, x1 = Math.min(B.x + B.w, x0 + CH), y1 = Math.min(B.y + B.h, y0 + CH); return [x0 + PAD + .5, y0 + PAD + .5, x1 - PAD - .5, y1 - PAD - .5]; }
  function markChunks(B, x0, y0, x1, y1, fn) { const i0 = Math.max(0, Math.floor((x0 - B.x) / CH)), j0 = Math.max(0, Math.floor((y0 - B.y) / CH)), i1 = Math.min(Math.ceil(B.w / CH) - 1, Math.floor((x1 - B.x) / CH)), j1 = Math.min(Math.ceil(B.h / CH) - 1, Math.floor((y1 - B.y) / CH)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(i, j); }
  function newLayer(scene, parent) {
    S.serial++; S.chunks = new Map(); S.done = new Map(); S.empty = 0;
    S.L = G().layer(scene, parent, [], { key: 'gpl-laid-' + S.serial, box: BOX(), chunk: CH, depth: DEPTH, budgetMB: MB, slice: 8, lazy: true, maxK: 3 });
    S.parent = parent; S.rebuilt++;
  }
  // now: the pictures go at once (nothing is laid any more, or the scene is gone); else they stay under a new layer until it has painted
  function dropLayer(now) { if (S.L) { const L = S.L; S.L = null; if (now) ok(() => L.detach()); ok(() => L.destroy()); } S.chunks = new Map(); S.done = new Map(); S.empty = 0; }
  function paintedOn() { return !!(window.GardenNativePainted && GardenNativePainted.wanted() && GardenNativePainted.ready() && typeof gardenIslandActive === 'function' && gardenIslandActive() && typeof sceneDraw !== 'undefined' && typeof Path2D === 'function' && G() && G().layer && G().paths); }

  function paint(scene, parent, sc) {
    if (!scene || !parent || !paintedOn()) return false;
    const t0 = performance.now(); let done = false;
    try { sync(scene, parent, sc); done = true; } catch (e) { S.lastError = String(e && e.stack || e); }
    S.ms = Math.round(performance.now() - t0); S.paints++;
    return done;
  }
  function sync(scene, parent, sc) {
    const W = GARDEN_WORLD, season = (sc && sc.season) || 'summer', d = sc ? sc.dz : null;
    if (S.scene !== scene) { dropLayer(true); S.scene = scene; S.land = null; S.landOf = null; S.dsig = ''; }
    // (the world syncs on every change in the garden: when the design, the season and the waters are as they were and the layer is up, nothing to do)
    let model0 = null; try { model0 = typeof gardenHere === 'function' ? gardenHere() : null; } catch (e) { model0 = null; }
    const land0 = landPath(model0), dsig = season + '|' + (d ? JSON.stringify([d.p || [], d.g || []]) : '');
    if (dsig === S.dsig && S.landOf === S.dsigLand && (!S.L ? !(d && ((d.p && d.p.length) || (d.g && d.g.length))) : S.attached && S.parent === parent)) return;
    S.dsig = dsig; S.dsigLand = S.landOf; void land0;
    const routes = routesOf(d), patches = patchesOf(d);
    if (!routes.length && !patches.length) { dropLayer(true); settleNow([]); return; }
    let model = null; try { model = typeof gardenHere === 'function' ? gardenHere() : null; } catch (e) { model = null; }
    const land = landPath(model), roads = roadsNow(), B = BOX();
    if (!S.L) newLayer(scene, parent); else if (S.parent !== parent || !S.attached) { S.L.attach(parent); S.parent = parent; }
    S.attached = true;
    // which chunks each thing reaches (a path: its line, its width and its grass; a patch: its cells and its soft edge)
    const want = new Map(), slot = (i, j) => { const id = i + ',' + j; let w = want.get(id); if (!w) want.set(id, w = { i, j, routes: new Set(), patches: new Set() }); return w; };
    for (const r of routes) { const L = r.line; for (let k = 0; k < L.length; k += 3) { const p = L[k], m = p.w / 2 + 26; markChunks(B, p.x - m, p.y - m, p.x + m, p.y + m, (i, j) => slot(i, j).routes.add(r)); } const e = L[L.length - 1], m = e.w / 2 + 26; markChunks(B, e.x - m, e.y - m, e.x + m, e.y + m, (i, j) => slot(i, j).routes.add(r)); }
    for (const p of patches) for (const c of p.cells) { const x = c % W.cols, y = (c - x) / W.cols, px = x * W.cellW, py = W.sky + y * W.cellH; markChunks(B, px - 22, py - 22, px + W.cellW + 22, py + W.cellH + 22, (i, j) => slot(i, j).patches.add(p)); }
    const sigOf = w => season + '|' + [...w.routes].map(r => r.key).sort().join(';') + '|' + [...w.patches].map(p => p.key).sort().join(';') + '|' + S.roadsKey + '|' + (S.landOf ? S.landOf.length : 0);
    // the kit's paths, all laid paths in one call (so they fillet where they meet), only when a chunk with a path changed
    let kit = null; const kitOps = () => {
      if (kit) return kit; kit = new Map(); const kr = routes.filter(r => r.sty.kit);
      if (!kr.length) return kit;
      const kinds = kindsNow(), groundAt = new Map(); for (const p of patches) for (const c of p.cells) groundAt.set(c, p.sty.kind);
      const kindAt = (px, py) => { const x = Math.floor(px / W.cellW), y = Math.floor((py - W.sky) / W.cellH), g = groundAt.get(y * W.cols + x); if (g) return g; const v = kinds ? kinds.at(x, y) : 0; return v ? G().KINDS[v - 1] : 'lawn'; };
      const ops = G().paths({ routes: kr.map(r => ({ id: r.key, kind: r.sty.kit, width: r.width, points: r.points, closed: false })), areas: [], season, within: land, kindAt, box: B });
      for (const o of ops) { const kind = o.name ? String(o.name).split(' ')[0] : 'planks', list = kit.get(kind) || []; list.push(o); kit.set(kind, list); }
      return kit;
    };
    const changed = [];
    for (const [id, w] of want) {
      const sig = sigOf(w), old = S.chunks.get(id); if (old && old.sig === sig) continue;
      const bb = coreBB(B, w.i, w.j), ops = [];
      // 1. the ground patches, in a steady order, each in bands a few strides deep (one op of a whole chunk would run too long)
      // (the bands cover the chunk's whole canvas, its bleed too: the first opens upward and the last downward, so no strip at a seam is left out)
      for (const p of [...w.patches].sort((a, b) => a.st - b.st || (a.key < b.key ? -1 : 1))) { const y0 = Math.max(bb[1] - 2 * PAD - 1, p.bb[1]), y1 = Math.min(bb[3] + 2 * PAD + 1, p.bb[3]); if (y1 <= y0) continue; const n = Math.max(1, Math.ceil((y1 - y0) / 96)); for (let b = 0; b < n; b++) ops.push(patchOp(p, [-1e9, b ? y0 + (y1 - y0) * b / n : -1e9, 1e9, b < n - 1 ? y0 + (y1 - y0) * (b + 1) / n : 1e9], season, land)); }
      // 2. the kit's surfaces for the paths here, in the kit's own order; 3. the polish ops laid over them
      const kinds = new Set([...w.routes].map(r => r.sty.kit).filter(Boolean)), planks = kinds.has('boardwalk') || kinds.has('steps');
      if (kinds.size) for (const [kind, list] of kitOps()) if (kinds.has(kind) || (kind === 'planks' && planks)) for (const o of list) ops.push({ seed: o.seed, name: o.name || kind, draw: o.draw });
      for (const name of POLISH_ORDER) { const rs = [...w.routes].filter(r => r.sty.op === name); if (rs.length) ops.push(polishOp(name, rs, season, land)); }
      // 4. the cut where the layout's own roads and plazas are painted; 5. a mark that the chunk's picture is done
      const near = [bb[0] - 60, bb[1] - 60, bb[2] + 60, bb[3] + 60], rl = roads.lines.filter(q => meets(q.bb, near)), ra = roads.areas.filter(q => meets(q.bb, near));
      if (rl.length || ra.length) ops.push(cutOp(rl, ra));
      ops.push({ seed: 1, name: 'mark', draw() { S.done.set(id, performance.now()); } });
      // the chunk's old ops go and its new ones come in order, so it is painted once, behind its old picture
      if (old) for (const t of old.tags) S.L.set(t, null);
      const tags = ops.map((o, k) => 'c' + id + '#' + k + ':' + o.name);
      ops.forEach((o, k) => { o.bb = bb; S.L.set(tags[k], o, sig); });
      S.chunks.set(id, { sig, tags }); changed.push(id);
    }
    for (const [id, old] of S.chunks) if (!want.has(id)) { for (const t of old.tags) S.L.set(t, null); S.chunks.delete(id); S.empty++; }   // (a chunk with nothing left has no mark to wait for)
    S.ops = 0; for (const c of S.chunks.values()) S.ops += c.tags.length;
    // chunks that were laid and are bare now still hold a picture: past a few, a new layer (the old one's pictures stay until it is whole)
    if (S.empty > 6) { dropLayer(); newLayer(scene, parent); S.attached = true; S.dsig = ''; return sync(scene, parent, sc); }
    settleNow(changed);
  }
  function detach(scene) { if (S.L && (!scene || S.scene === scene)) { ok(() => S.L.detach()); S.attached = false; } previewGone(true); }
  function status() { const L = S.L; return { on: !!L, chunks: S.chunks.size, live: L ? L.live : 0, pending: L ? L.pending : 0, inView: L ? L.pendingInView() : 0, softInView: L ? L.softInView() : 0, MB: L ? L.MB : 0, level: L ? L.level : 0, worstSliceMs: L ? L.sliceWorstMs : 0, worstChunkMs: L ? L.worstMs : 0, baked: L ? L.baked : 0, ops: S.ops, paints: S.paints, syncMs: S.ms, layers: S.rebuilt, slow: G() ? G().status().slow : null, lastError: S.lastError }; }

  /* ---------- marking out what is being laid (the old drawing's flat strokes are gone from here too) ---------- */
  function previewHost() { const svg = typeof _gdp !== 'undefined' && _gdp.svg ? _gdp.svg : null; return svg ? svg.querySelector('.gd-dz') || svg.querySelector('.gd-ui') : null; }
  function previewNode() {
    let P = S.prev; if (P && P.node && P.node.isConnected) return P.node;
    const host = previewHost(); if (!host || typeof gardenSceneElement !== 'function') return null;
    const g = gardenSceneElement('g'); g.setAttribute('class', 'gpl-laying'); g.setAttribute('pointer-events', 'none'); host.appendChild(g);
    S.prev = P = { node: g, html: '', at: 0, settle: null, timer: 0 }; return g;
  }
  const f1 = v => (Math.round(v * 10) / 10).toString();
  function preview(L) {
    if (!L || !paintedOn() || typeof GARDEN_WORLD === 'undefined' || typeof _gw === 'undefined') return false;
    const W = GARDEN_WORLD; let html = '';
    if (L.kind === 'path') {
      const sty = pathStyle(L.st) || PATH_ANY, pts = L.pts.concat([[_gw.px, _gw.py]]).map(([x, y]) => ({ x: x * W.cellW, y: W.sky + y * W.cellH }));
      if (pts.length > 1 && Math.hypot(pts[pts.length - 1].x - pts[0].x, pts[pts.length - 1].y - pts[0].y) > 2) {
        const line = G().centreLine(pts, sty.w, false), hw = sty.w / 2, le = [], re = [], pegs = [];
        let next = 0;   // (the way across from eight points of the line: a tight bend does not fold the string back on itself)
        for (let i = 0; i < line.length; i++) { const a = line[Math.max(0, i - 4)], b = line[Math.min(line.length - 1, i + 4)], n = norm(-(b.y - a.y), b.x - a.x), p = line[i]; le.push([p.x + n[0] * hw, p.y + n[1] * hw]); re.push([p.x - n[0] * hw, p.y - n[1] * hw]); if (p.d >= next) { pegs.push(le[le.length - 1], re[re.length - 1]); next = p.d + 46; } }
        const e = line[line.length - 1], pl = l => 'M' + l.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L'), mid = 'M' + line.map(q => f1(q.x) + ' ' + f1(q.y)).join('L');
        pegs.push(le[le.length - 1], re[re.length - 1]);
        const bed = sty.op === 'step' ? '#bdb6a6' : sty.op === 'moon' ? '#8a9ab8' : sty.op === 'brick' ? '#b5603f' : sty.op === 'sleepers' ? '#6a5038' : sty.op === 'bark' ? '#8a6642' : sty.op === 'shell' ? '#efe6d4' : sty.kit === 'cobble' ? '#aaa496' : sty.kit === 'boardwalk' ? '#a8865c' : '#cdbb92';
        html = `<path d="${mid}" fill="none" stroke="#3a3322" stroke-opacity="0.16" stroke-width="${sty.w + 6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${mid}" fill="none" stroke="${bed}" stroke-opacity="0.42" stroke-width="${sty.w}" stroke-linecap="round" stroke-linejoin="round"/>`
          + `<path d="${pl(le)}M${pl(re).slice(1)}" fill="none" stroke="#fffaf0" stroke-opacity="0.9" stroke-width="1.2" stroke-dasharray="5 3"/>`
          // (the pegs in three paths, not three shapes a peg: the preview is drawn again up to seven times a second while you walk)
          + `<path d="${pegs.map(([x, y]) => `M${f1(x + 3.4)} ${f1(y + .6)}a2.4 1 0 1 0 -4.8 0a2.4 1 0 1 0 4.8 0`).join('')}" fill="#2a2418" fill-opacity="0.3"/>`
          + `<path d="${pegs.map(([x, y]) => `M${f1(x)} ${f1(y)}v-8`).join('')}" stroke="#7a5a34" stroke-width="2.2" stroke-linecap="round"/><path d="${pegs.map(([x, y]) => `M${f1(x - .5)} ${f1(y - 1)}v-6`).join('')}" stroke="#b08a5a" stroke-width=".7" stroke-linecap="round"/>`
          + `<circle cx="${f1(e.x)}" cy="${f1(e.y)}" r="3" fill="#fffaf0" fill-opacity="0.9"/>`;
      }
    } else {
      const rub = L.st < 0, cells = new Set();
      if (rub) { const was = typeof _gb2lDec === 'function' ? _gb2lDec(L.d && L.d.g) : new Map(); for (const c of was.keys()) if (!L.cells.has(c)) cells.add(c); } else for (const c of L.added) cells.add(c);
      if (cells.size) {
        const sty = rub ? null : groundStyle(L.st), enough = rub || L.added.size >= (typeof GDZ_STRICT !== 'undefined' ? GDZ_STRICT.ground.patchMin : 5);
        const loops = cellLoops(cells, W.cols).map(l => softLoop(inset(l.map(([x, y]) => ({ x: x * W.cellW, y: W.sky + y * W.cellH })), 2), 16, 1.2));
        const d = loops.map(l => 'M' + l.map(q => f1(q.x) + ' ' + f1(q.y)).join('L') + 'Z').join('');
        const fill = rub ? '#f2ece0' : sty && sty.c ? sty.c : '#c8b48a', line = enough ? '#fffaf0' : '#f8d0c4';
        html = `<path d="${d}" fill="${fill}" fill-opacity="${rub ? 0.3 : 0.4}" fill-rule="evenodd" stroke="#3a3322" stroke-opacity="0.3" stroke-width="3"/><path d="${d}" fill="none" stroke="${line}" stroke-opacity="0.95" stroke-width="1.5" stroke-dasharray="6 4"/>` + (enough ? '' : `<path d="${d}" fill="#d0402c" fill-opacity="0.14" fill-rule="evenodd"/>`);
      }
    }
    const g = previewNode(); if (!g) return false;
    const P = S.prev; P.settle = null; P.at = performance.now(); if (g.target && g.target.setAlpha) g.target.setAlpha(1);
    if (P.html !== html) { g.innerHTML = html; P.html = html; }
    watch();
    return true;
  }
  // while a preview is up: when the laying stops it goes (Esc: at once; a path or patch laid: once the layer has painted it, softly)
  function watch() {
    const P = S.prev; if (!P || P.timer) return;
    const step = () => {
      P.timer = 0; if (S.prev !== P || !P.node || !P.node.isConnected) return;
      const now = performance.now(), laying = typeof _gb2l !== 'undefined' && !!_gb2l.lay;
      if (laying) { P.timer = setTimeout(step, 150); return; }
      if (!P.settle) { if (now - P.at > 400) { previewGone(true); return; } P.timer = setTimeout(step, 100); return; }
      const ready = P.settle.ids.every(id => (S.done.get(id) || 0) > P.settle.at) || now - P.settle.at > 6000;
      if (!ready) { P.timer = setTimeout(step, 100); return; }
      previewGone(false);
    };
    P.timer = setTimeout(step, 100);
  }
  function settleNow(ids) { const P = S.prev; if (!P || !P.node || (typeof _gb2l !== 'undefined' && _gb2l.lay)) return; P.settle = { ids: ids.slice(), at: performance.now() }; P.at = performance.now(); watch(); }
  function previewGone(now) {
    const P = S.prev; if (!P) return; S.prev = null; clearTimeout(P.timer);
    const g = P.node; if (!g) return;
    const scene = typeof GardenNative !== 'undefined' && GardenNative.scene ? GardenNative.scene() : null;
    if (!now && scene && scene.tweens && g.target && g.isConnected) { ok(() => scene.tweens.add({ targets: g.target, alpha: 0, duration: 320, delay: 120, onComplete: () => ok(() => g.remove()) })); return; }
    ok(() => g.remove());
  }

  /* ---------- a painted sample of each style, for the ring ---------- */
  const SW = new Map(); let swQueue = [], swBusy = false;
  function swatch(kind, i) {
    if (!paintedOn() || typeof document === 'undefined') return null;
    let season = 'summer'; try { season = gardenHere().season || 'summer'; } catch (e) { season = 'summer'; }
    const key = kind + '|' + i + '|' + season, got = SW.get(key);
    if (got) return got.url ? `<img class="gpl-swatch" src="${got.url}" alt="" draggable="false">` : null;
    SW.set(key, { url: '' }); swQueue.push({ key, kind, i, season }); if (!swBusy) { swBusy = true; (window.requestIdleCallback || (f => setTimeout(f, 60)))(swRun, { timeout: 900 }); }
    return null;
  }
  function swRun() {
    swBusy = false; const job = swQueue.shift(); if (!job) return;
    const url = ok(() => swBake(job.kind, job.i, job.season)); if (url) { SW.get(job.key).url = url; if (SW.size > 60) SW.delete(SW.keys().next().value); try { if (typeof _gb2RingPaint === 'function') _gb2RingPaint(); } catch (e) { /* no ring */ } }
    if (swQueue.length) { swBusy = true; (window.requestIdleCallback || (f => setTimeout(f, 60)))(swRun, { timeout: 900 }); }
  }
  function swBake(kind, i, season) {
    const K = G(), c = document.createElement('canvas'), N = 96, ox = 2400, oy = 1500, span = 66, k = N / span; c.width = c.height = N;
    const cx = c.getContext('2d'); cx.setTransform(k, 0, 0, k, -ox * k, -oy * k);
    const brush = window.GardenPaintTerrainKit ? GardenPaintTerrainKit.brush(cx) : { cx }, cb = [ox - 2, oy - 2, ox + span + 2, oy + span + 2];
    K.paintKind(cx, 'lawn', [ox - 10, oy - 10, ox + span + 10, oy + span + 10], season);
    if (kind === 'path') {
      const sty = pathStyle(i) || PATH_ANY, pts = [{ x: ox - 6, y: oy + 54 }, { x: ox + 20, y: oy + 40 }, { x: ox + 42, y: oy + 30 }, { x: ox + span + 8, y: oy + 14 }];
      const r = { key: 'swatch' + i, st: i, sty, width: sty.w, points: pts, salt: K.hashStr('swatch' + i) }; r.line = K.centreLine(pts, sty.w, false); r.len = r.line[r.line.length - 1].d; r.bb = [ox - 40, oy - 40, ox + span + 40, oy + span + 40];
      if (sty.kit) for (const o of K.paths({ routes: [{ id: r.key, kind: sty.kit, width: sty.w, points: pts, closed: false }], areas: [], season, kindAt: () => 'lawn', box: { x: ox - 64, y: oy - 64, w: span + 128, h: span + 128 } })) { cx.save(); o.draw(brush, K.rng(o.seed || 1), cb); cx.restore(); }
      if (sty.op) { cx.save(); polishOp(sty.op, [r], season, null).draw(brush, K.rng(1), cb); cx.restore(); }
    } else if (i >= 0) {
      const sty = groundStyle(i); if (!sty) return '';
      const loop = softLoop([{ x: ox + 6, y: oy + 12 }, { x: ox + span - 6, y: oy + 12 }, { x: ox + span - 6, y: oy + span - 10 }, { x: ox + 6, y: oy + span - 10 }], sty.edge === 'boards' ? 7 : 16, sty.edge === 'soft' ? 1.6 : 1.2), path = new Path2D(); path.moveTo(loop[0].x, loop[0].y); for (const q of loop) path.lineTo(q.x, q.y); path.closePath();
      const p = { st: i, sty, path, loops: [loop], bb: [ox, oy + 6, ox + span, oy + span - 4], salt: K.hashStr('swatchg' + i) };
      cx.save(); patchOp(p, [-1e9, -1e9, 1e9, 1e9], season, null).draw(brush, K.rng(1), cb); cx.restore();
    } else return '';
    return c.toDataURL('image/png');
  }

  return { paint, detach, preview, swatch, status, previewGone, styles: () => ({ PATHS, GROUND }) };
})();

/** The design on screen painted by the vale's own kit (94-garden-native-world.js asks first; false: the old drawing). */
function gardenLaidPaint(scene, parent, sc) { return GardenLaidPaint.paint(scene, parent, sc); }
/** The path or patch being laid, marked out on the ground (94-garden-zz-8build2-land.js _gb2lLiveDraw asks first). */
function gardenLaidPreview(L) { try { return GardenLaidPaint.preview(L); } catch (e) { return false; } }
/** A painted sample of a path or ground style for the ring, or null until it is made (on idle). */
function gardenLaidSwatch(kind, i) { try { return GardenLaidPaint.swatch(kind, i); } catch (e) { return null; } }
/** The world is going (94-garden-native-world.js destroy): the laid layer lets go of the stage. */
function gardenLaidDetach(scene) { try { GardenLaidPaint.detach(scene); } catch (e) { /* gone with the scene */ } }
