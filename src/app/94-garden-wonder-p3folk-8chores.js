/* ============================================================
   FOLK TO PLAY WITH, step 8: seasonal chores you can join. On some days of each season one of the folk is busy at a job you can see from
   a way off, with what they need set out beside them. Walk up: E "Lend a hand". A short game, never a fail, better with two (a friend near
   you gets Join in: folk3's engine does the invite, the join, the chip, Leave, the sync and the friendship).
     wall   Bramble, spring, Tue and Fri: at the end of a wall (a `wall` thing nearest his home; with none open within reach, a new bit
            of wall on open ground near his home), a heap of field stones and a new piece of wall growing course by course: a gap
            shows, pick the stone that fits; five courses
     brook  Pip, summer, Mon and Thu mornings: on the bank of flowing water (a river line of the layout's own, never within ten cells of a
            mill), nearest his holt: leaves, twigs and odd things float past; click when one is in front of your net; eight things
     press  Quince, autumn, Mon and Thu afternoons: on open ground by fruit trees nearest her home: a cider press; turn it when the marker is
            in the middle; eight good turns fill the jug
     logs   Hollin (Tam, then Bramble, when he is not about), winter, Tue and Sat mornings: by a log pile near his home, else beside it:
            a log swings over the stack; E drops it; eight logs; it leans, and it never falls down
   Sites are found by kind and terrain (rule 17), one a season per chore, picked once and kept (p3cs.<chore>.<season>).
   Rewards (each person's own computer, once a day a chore): two good stones, two lengths of timber, two apples, leaf mould for the brook;
   +1 friendship and XP (the engine); a new cosy line each round; the first time each, a thing for your garden; the ribbon "Willing hands".
   ============================================================ */
const _p3c = { S: new Map(), sites: new Map() };
const P3_STONES = Object.freeze([
  { k: 'round', label: 'The round one', gap: 'The gap is round, like an egg on its side.' },
  { k: 'flat', label: 'The long flat one', gap: 'The gap is long and flat, a letterbox of a gap.' },
  { k: 'square', label: 'The square one', gap: 'The gap is square. Nearly square. Squarish.' },
]);
const P3_FLOATS = Object.freeze(['leaf', 'leaf', 'twig', 'leaf', 'boot', 'twig', 'bottle', 'leaf', 'duck', 'twig', 'hat', 'leaf']);
/* ---------- who does it today, and where ---------- */
function _p3cDoer(C, m) { const here = typeof _p3fRows === 'function' ? _p3fRows(m) : []; for (const id of [C.who].concat(C.alt || [])) if (here.includes(id)) return id; return ''; }
function _p3cToday(m) { if (!m || m.visit) return null; const C = p3ChoreToday(m.season, p3Weekday(m.today)); if (!C) return null; const who = _p3cDoer(C, m); return who ? { C, who } : null; }
function _p3cHomeDoor(who) { try { const H = _vfr.homes.get(who); if (H && H.kind !== 'road' && !(_vfr.away && _vfr.away.has(who))) return _vfr.ctx && _vfr.ctx.door ? _vfr.ctx.door(H) : _vfrDoorOf(H); } catch (e) { /* none */ } try { const P = p3Square(); if (P) return { x: P.cx, y: P.cy }; } catch (e) { /* none */ } return GARDEN_WORLD.start ? { x: GARDEN_WORLD.start.x + 0.5, y: GARDEN_WORLD.start.y + 0.5 } : null; }
function _p3cMills() { try { return gardenAffordThings().filter(t => t.kind === 'mill'); } catch (e) { return []; } }
function _p3cOpen(x, y) { try { return !gardenZoneLockAt(Math.floor(x), Math.floor(y)); } catch (e) { return true; } }
function _p3cWet(x, y) { try { const t = gardenTerrainAt(x, y); return t === 'water' || t === 'deep'; } catch (e) { return false; } }
/** This season's site for a chore (kept once found, looked at again only when it no longer fits): { x, y (the villager's stand), px, py
 *  (where the props go), face, ... } or null when the layout has nowhere for it. */
function _p3cSite(C, who, m) {
  const key = C.id + '.' + m.season, mem = _p3c.sites.get(key); if (mem !== undefined) return mem;
  const W = _p3W(), saved = W['p3cs.' + key];
  if (saved && Number.isFinite(saved.x) && p3StandOk(saved.x, saved.y)) { _p3c.sites.set(key, saved); return saved; }
  let site = null; const home = _p3cHomeDoor(who);
  try { site = p3NoFolk(() => C.id === 'wall' ? _p3cWallSite(home) : C.id === 'brook' ? _p3cBrookSite(home) : C.id === 'press' ? _p3cPressSite(home) : _p3cLogSite(home)); } catch (e) { site = null; }   // (never where someone happens to be standing)
  _p3c.sites.set(key, site);
  if (site && typeof _vfr !== 'undefined' && _vfr.homes && _vfr.homes.size) { W['p3cs.' + key] = site; _p3Save(); }   // (kept only once the homes are known: found by the doer's own home)
  return site;
}
function _p3cWallSite(home) {
  let best = null, bd = 1e9;
  for (const t of gardenAffordThings()) {
    if (t.kind !== 'wall' || !_p3cOpen(t.x, t.y)) continue;
    let B = { x: t.x, y: t.y, w: t.w || 1 }; try { B = gardenAffordDrawnBase(t) || B; } catch (e) { /* the plan's */ }
    for (const s of [1, -1]) {
      const px = B.x + s * ((B.w || 1) / 2 + 0.75), py = B.y + 0.05, x = px + s * 1.2, y = py + 0.3;
      if (!p3StandOk(x, y) || !(typeof _gwFree !== 'function' || (_gwFree(px, py) && _gwFree(px - 0.4, py) && _gwFree(px + 0.4, py)))) continue;
      const d = home ? Math.hypot(px - home.x, py - home.y) : 0; if (d < bd) { bd = d; best = { x, y, px, py, face: -s, side: s }; }
    }
  }
  if (best && bd < 40) return best;
  // (no wall of the layout's within reach, or none open yet: he builds a new bit of wall on open ground near his home, from nothing,
  // course by course, by terrain alone; the stub stands clear of everything drawn, with room for him on its near side)
  if (!home) return null;
  // (rings outward from his door, the nearer first: a cottage's own garden and its path are not open grass, so a step or two further)
  for (const r of [2.4, 3.2, 4, 5, 6, 7]) for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + 0.26, dx = Math.cos(a) * r, dy = Math.sin(a) * r * 0.75;
    const s = dx >= 0 ? 1 : -1, px = home.x + dx, py = home.y + dy, x = px - s * 1.2, y = py + 0.3;
    if (!_p3cOpen(px, py) || !_p3cGround(px, py) || !_p3cGround(px - 0.6, py) || !_p3cGround(px + 0.6, py) || !_p3cGround(x, y)) continue;
    // (well off any path: the flowers planted along a path's edge are drawn on its grass, and a bed is a bed)
    if ([[-1.6, 0], [1.6, 0], [0, -0.9], [0, 0.9]].some(([ox, oy]) => { try { return gardenTerrainAt(px + ox, py + oy) === 'path'; } catch (e) { return false; } })) continue;
    if (typeof _vfpBedAt === 'function' && (_vfpBedAt(px - 0.7, py) || _vfpBedAt(px + 0.7, py) || _vfpBedAt(px, py))) continue;
    if (!p3StandOk(px - 0.6, py) || !p3StandOk(px + 0.6, py) || !p3StandOk(x, y)) continue;
    return { x, y, px, py, face: s, side: -s };
  }
  return null;
}
function _p3cBrookSite(home) {
  const R = (gardenIslandData().presentation || {}).rivers || {}, mills = _p3cMills();
  let best = null, bd = 1e9;
  for (const rv of Array.isArray(R) ? R : Object.values(R)) {
    const pts = (rv && (rv.line || rv.points || rv.path)) || [], hw = Number(rv && rv.halfWidth) || 1;
    for (let i = 1; i < pts.length; i++) {
      const a = Array.isArray(pts[i - 1]) ? { x: pts[i - 1][0], y: pts[i - 1][1] } : pts[i - 1], b = Array.isArray(pts[i]) ? { x: pts[i][0], y: pts[i][1] } : pts[i];
      const L = Math.hypot(b.x - a.x, b.y - a.y); if (!L) continue;
      const dx = (b.x - a.x) / L, dy = (b.y - a.y) / L, nx = -dy, ny = dx;
      for (const s of [1, -1]) for (const off of [hw + 0.7, hw + 1.1, hw + 1.5]) {
        const x = a.x + nx * s * off, y = a.y + ny * s * off, wx = a.x + nx * s * Math.max(0, hw - 0.4), wy = a.y + ny * s * Math.max(0, hw - 0.4);
        if (!p3StandOk(x, y) || _p3cWet(x, y) || !_p3cWet(wx, wy) || !_p3cOpen(x, y)) continue;
        if (mills.some(t => Math.hypot(t.x - x, t.y - y) < 10)) continue;   // (never near the mill race: FUN-ROADMAP rule 6)
        const d = home ? Math.hypot(x - home.x, y - home.y) : 0; if (d < bd) { bd = d; best = { x, y, px: x - nx * s * 0.2 + dx * 1.3, py: y - ny * s * 0.2 + dy * 1.3, wx, wy, nx: -nx * s, ny: -ny * s, fx: dx, fy: dy, face: (wx > x ? 1 : -1) }; }
        break;
      }
    }
  }
  return best && bd < 50 ? best : null;
}
function _p3cFruitTrees() {
  const out = [];
  try { for (const t of gardenAffordThings()) if (/fruit|apple|pear|plum|cherry|orchard/.test(String(t.kind || '') + ' ' + String(t.id || ''))) out.push({ x: t.x, y: t.y }); } catch (e) { /* none */ }
  try { if (typeof _gwPaintedTrunks === 'function') for (const b of _gwPaintedTrunks(gardenIslandData()) || []) if (/apple|pear|plum|cherry|quince|fruit/.test(String(b.sp || ''))) out.push({ x: (b.x0 + b.x1) / 2, y: b.y1 }); } catch (e) { /* none */ }
  return out;
}
function _p3cGround(x, y) { try { return /^(open-grass|snow)$/.test(gardenTerrainAt(x, y)); } catch (e) { return false; } }
function _p3cPressSite(home) {
  let best = null, bd = 1e9;
  for (const f of _p3cFruitTrees()) for (const [ox, oy] of [[2.2, 0.6], [-2.2, 0.6], [2.6, 1.6], [-2.6, 1.6], [0, 2.4], [3, -0.4], [-3, -0.4]]) {
    const px = f.x + ox, py = f.y + oy, x = px + 1.25, y = py + 0.25;
    if (!_p3cOpen(px, py) || !_p3cGround(px, py) || !_p3cGround(px - 0.6, py) || !_p3cGround(px + 0.6, py)) continue;
    if (!p3StandOk(px, py) || !p3StandOk(px - 0.5, py) || !p3StandOk(px + 0.5, py) || !p3StandOk(x, y)) continue;
    const d = home ? Math.hypot(px - home.x, py - home.y) : 0; if (d < bd) { bd = d; best = { x, y, px, py, face: -1 }; }
  }
  return best && bd < 45 ? best : null;
}
function _p3cLogSite(home) {
  let best = null, bd = 1e9;
  for (const t of gardenAffordThings()) { if (t.kind !== 'log-pile' || !_p3cOpen(t.x, t.y)) continue; const d = home ? Math.hypot(t.x - home.x, t.y - home.y) : 0; if (d > 22) continue; for (const s of [1, -1]) { const px = t.x + s * ((t.w || 1) / 2 + 1.1), py = t.y + 0.2, x = px + s * 1.1, y = py + 0.3; if (p3StandOk(px, py) && p3StandOk(x, y) && d < bd) { bd = d; best = { x, y, px, py, face: -s }; } } }
  if (best) return best;
  if (!home) return null;
  for (const [dx, dy] of [[1.8, 1.2], [-1.8, 1.2], [2.4, 0.4], [-2.4, 0.4], [0, 2.4]]) { const px = home.x + dx, py = home.y + dy, x = px + (dx > 0 ? 1.1 : -1.1), y = py + 0.3; if (p3StandOk(px, py) && p3StandOk(x, y) && _p3cGround(px, py)) return { x, y, px, py, face: dx > 0 ? -1 : 1 }; }
  return null;
}
/* ---------- the planner: the doer at their site in the chore's blocks ---------- */
p3On('things', (m) => {
  const T = _p3cToday(m); if (!T) return [];
  const site = _p3cSite(T.C, T.who, m); if (!site) return [];
  return [p3Place('ch-' + T.C.id, 'c' + T.C.id, T.who, site.x, site.y, { act: 'chore', blocks: T.C.blocks.slice(), w: 14, look: { x: site.px, y: site.py }, p3: { seasons: [T.C.season], pri: 1 } })];
});
function _p3cBlockOn(C, m) { try { const H = VALE_BLOCK_HOURS[m.season] || VALE_BLOCK_HOURS.spring, h = (typeof _vfrMinute === 'function' ? _vfrMinute() : 720) / 60; return C.blocks.some(b => h >= H[b][0] && h < H[b][1]); } catch (e) { return false; } }
/* ---------- the props: still sprites while the chore is on and you are within 30 cells; their stones, things, jug and logs grow ---------- */
function _p3cPropSvg(C, n, side) {
  const A = GART, r = A.rng('p3c' + C.id), wood = _vkTone('#8a6a46'), stone = ['#a8a090', '#868070', '#c8c2b0'];
  let s = '';
  if (C.id === 'wall') {
    // the new piece of dry-stone wall against the wall's own end, one course a round (0 to 5), and a heap of field stones beside it
    s += A.shadow(34, 5) + A.P('#7a6244', A.ell(-4, 1, 34, 3.4), 0.25);
    for (let i = 0; i < 9; i++) { const x = 6 + (i % 5) * 6 + (i > 4 ? 3 : 0), y = -2 - (i > 4 ? 5 : 0), c = stone[i % 3]; s += A.P(A.mix(c, '#2a2a2a', 0.35), A.ell(x + 0.5, y + 0.6, 4, 2.6)) + A.P(c, A.ell(x, y, 3.8, 2.4)) + A.P('#ffffff', A.ell(x - 1, y - 0.8, 1.4, 0.6), 0.4); }
    const k = Math.max(0, Math.min(5, n)), x0 = -32;
    for (let row = 0; row < k; row++) for (let i = 0; i < 4; i++) { const x = x0 + i * 7 + (row & 1) * 3.5, y = -3 - row * 5, c = stone[(i + row) % 3]; s += A.P(A.mix(c, '#2a2a2a', 0.3), A.rrect(x - 3.6, y - 2.6, 7.2, 5, 1.6)) + A.P(c, A.rrect(x - 3.6, y - 3, 6.8, 4.6, 1.6)) + A.P('#ffffff', A.rect(x - 3, y - 2.6, 3, 0.8), 0.35); }
    if (k >= 5) s += A.P('#5e7a40', A.ell(x0 + 11, -29, 13, 2.4), 0.85);
    if (side < 0) s = `<g transform="scale(-1 1)">${s}</g>`;
  } else if (C.id === 'brook') {
    // a heap of what came out of the brook, on the bank, and a few odd things on top
    s += A.shadow(18, 3.6) + A.P('#6a4a2e', A.ell(0, -2, 14 + Math.min(8, n), 4 + Math.min(4, n * 0.5))) + A.P('#8a6a3a', A.ell(-2, -3.2, 10 + Math.min(6, n), 3 + Math.min(3, n * 0.4)));
    for (let i = 0; i < Math.min(10, 3 + n); i++) s += A.P(['#c45a26', '#8e8a3c', '#e0a040', '#7a5a3a'][i % 4], A.ell(-10 + r() * 20, -4 - r() * 4, 2.6, 1.2), 0.9);
    if (n >= 3) s += A.P('#5a3a22', 'M6 -6l6 0l1 -5l-4 -1l-1 3l-2 0z');
    if (n >= 5) s += A.P('#f2c43a', A.ell(-6, -8, 2.6, 1.8)) + A.P('#f2c43a', A.circ(-4.4, -10.4, 1.4));
  } else if (C.id === 'press') {
    // a wooden screw press (1.4 H): a tub on legs, two posts, a beam, the screw and its bar; a basket of apples; the jug fills
    s += A.shadow(30, 5.6) + _vkFoot(52, 'p3cp', true);
    s += A.S(wood[1], 3, 'M-16 0L-14 -14M16 0L14 -14') + A.P(wood[1], A.rrect(-18, -26, 36, 13, 3)) + A.P(wood[0], A.rrect(-18, -26, 33, 11.6, 3)) + A.S(wood[3], 1, 'M-18 -21h36M-18 -16h36', 0.6) + A.P('#8a3a2a', A.ell(0, -26, 16, 3), 0.85);
    s += _vkPole(-14, -58, '#7a5a3a') + _vkPole(14, -58, '#7a5a3a') + A.P(wood[1], A.rrect(-20, -62, 40, 6, 2)) + A.P(wood[0], A.rrect(-20, -62, 38, 4.6, 2));
    s += A.P('#6a5a48', A.rect(-2.4, -56, 4.8, 26)) + A.S('#3a3228', 0.8, 'M-2.4 -52l4.8 3M-2.4 -46l4.8 3M-2.4 -40l4.8 3', 0.7) + A.P(wood[1], A.rrect(-16, -40, 32, 3.4, 1.6)) + A.P(wood[2], A.rect(-16, -40, 32, 1), 0.7);
    s += A.P('#a87a4c', A.ell(30, -6, 10, 6)) + A.P('#c8945a', A.ell(29, -7, 9, 4.6)); for (let i = 0; i < 6; i++) s += A.P(i % 2 ? '#c8402a' : '#8fb04a', A.circ(24 + (i % 3) * 5, -11 - Math.floor(i / 3) * 3, 2.6));
    const fill = Math.max(0, Math.min(1, n / 8));
    s += A.P('#c8b890', 'M-34 0q-3 -9 2 -14h8q5 5 2 14z') + (fill > 0 ? A.P('#e8a028', `M-33.4 0q-2.4 -${(9 * fill).toFixed(1)} 1 -${(13 * fill).toFixed(1)}h7q4 ${(4 * fill).toFixed(1)} 2 ${(13 * fill).toFixed(1)}z`, 0.85) : '') + A.S('#a89870', 1.4, 'M-24 -10q5 1 3 6');
  } else {
    // the log stack: up to eight logs, ends out, each new one set on the last; it leans a little more as it grows (never falls)
    const k = Math.max(0, Math.min(8, n)), lean = Math.min(5, k * 0.6);
    s += A.shadow(26, 5) + _vkFoot(40, 'p3cl', true) + `<g transform="skewX(${(-lean).toFixed(1)})">`;
    const rows = [[3, 0], [3, 1], [2, 2]]; let i = 0;
    for (const [nr, rr] of rows) for (let j = 0; j < nr; j++) { if (i++ >= Math.max(1, k)) break; const x = -((nr - 1) * 11) / 2 + j * 11, y = -6 - rr * 10.2; s += A.P('#5a4028', A.circ(x + 0.6, y + 0.6, 5.6)) + A.P('#c8a878', A.circ(x, y, 5.4)) + A.S('#a08458', 0.6, `M${x - 2.6} ${y}a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0`, 0.7) + A.P('#e2c89a', A.circ(x - 1.6, y - 1.6, 1.4), 0.6); }
    s += '</g>';
  }
  return s;
}
function _p3cProps(m) {
  const T = _p3cToday(m), want = new Map();
  if (T && _p3cBlockOn(T.C, m)) { const site = _p3cSite(T.C, T.who, m); if (site && typeof _gw !== 'undefined' && Math.hypot(_gw.px - site.px, _gw.py - site.py) < 30) want.set(T.C.id, { site, C: T.C }); }
  for (const [k, S] of _p3c.S) if (!want.has(k)) { try { S.remove(); } catch (e) { /* gone */ } _p3c.S.delete(k); _p3c.solidsOn = false; p3SolidsChanged(); }
  for (const [k, o] of want) if (!_p3c.S.has(k)) { try { _p3c.S.set(k, wdSprite({ id: 'p3c-' + k, x: o.site.px, y: o.site.py, still: true, ground: true, hit: 0, svg: _p3cPropSvg(o.C, _p3cDone(o.C), o.site.side || 1), lift: 0, update() { } })); _p3c.solidsOn = true; p3SolidsChanged(); } catch (e) { /* no stage */ } }
}
/** How far the job has got today (the props show it): the round's own count while it plays, else the day's best. */
function _p3cDone(C) { try { const R = _vgm.R; if (R && R.game === C.id && R.data) return R.data.n || 0; } catch (e) { /* none */ } const W = _p3W(), d = W['p3cn.' + C.id]; return d && d.d === _p3Today() ? d.n : 0; }
function _p3cRedraw(C) { const S = _p3c.S.get(C.id); if (S) { try { const m = _p3.m, site = m && _p3c.sites.get(C.id + '.' + m.season); wdArt(S, _p3cPropSvg(C, _p3cDone(C), site && site.side || 1)); } catch (e) { /* drawn next time */ } } }
p3On('solids', () => {
  if (!_p3c.solidsOn) return [];
  const m = _p3.m, T = _p3cToday(m); if (!T) return [];
  const site = _p3c.sites.get(T.C.id + '.' + m.season); if (!site) return [];
  if (T.C.id === 'press') return [{ x0: site.px - 0.42, y0: site.py - 0.3, x1: site.px + 0.42, y1: site.py + 0.04, src: 'the cider press' }];
  if (T.C.id === 'logs') return [{ x0: site.px - 0.4, y0: site.py - 0.3, x1: site.px + 0.4, y1: site.py + 0.04, src: 'the log stack' }];
  if (T.C.id === 'wall') return [{ x0: site.px - 0.74, y0: site.py - 0.18, x1: site.px + 0.74, y1: site.py + 0.04, src: 'the new bit of wall and its heap of stones' }];   // (courses one side, the heap the other: the drawn base, rule 15)
  return [];
});
/* ---------- the row: Lend a hand ---------- */
const P3_CHORE_OF_POSE = Object.freeze({ heave: 'wall', net: 'brook', turn: 'press', stack: 'logs' });
p3On('rows', (px, py) => {
  const m = _p3.m;
  // a friend in your garden: the villager at their chore (their pose word, from your page) can be helped too; their page asks yours to start it
  if (m && m.visit) { if (typeof gardenGameBusy === 'function' && gardenGameBusy()) return []; const out = []; for (const V of (typeof _vfg !== 'undefined' ? _vfg.V.values() : [])) { const c = P3_CHORE_OF_POSE[V.a]; if (!c || !V.S || Math.hypot(V.x - px, (V.y - py) * 1.3) > 2.6) continue; out.push({ key: 'p3c:' + c, act: 'p3', src: 'p3c:' + c, run: () => gardenValeGameStart(c, { by: V.id }), words: 'Lend ' + p3Lower(V.id) + ' a hand', x: V.x, y: V.y, promptY: V.y - 2.4, pri: 0.95 }); } return out; }
  const T = _p3cToday(m); if (!T || typeof gardenGameBusy === 'function' && gardenGameBusy()) return [];
  const V = p3V(T.who); if (!V || !V.S || !V.arrived || !V.entry || V.entry.act !== 'p3:c' + T.C.id + ':' + T.who || V.drive) return [];
  if (Math.hypot(V.x - px, (V.y - py) * 1.3) > 2.6) return [];
  const site = _p3cSite(T.C, T.who, m); if (!site) return [];
  return [{ key: 'p3c:' + T.C.id, act: 'p3', src: 'p3c:' + T.C.id, run: () => gardenValeGameStart(T.C.id, { by: T.who, folk: [T.who], at: { x: site.px, y: site.py + 0.9 } }), words: 'Lend ' + p3Lower(T.who) + ' a hand', x: V.x, y: V.y, promptY: V.y - 2.4, pri: 0.95 }];
});
p3On('talk', (row, F, m, lines) => {
  const T = _p3cToday(m); if (!T || T.who !== row.id || !_p3cBlockOn(T.C, m)) return;
  const W = _p3W(), k = 'p3cl.' + row.id; if (W[k] === m.today) return; W[k] = m.today; _p3Save();
  lines.push(P3_CHORE_WORDS[T.C.id].at + ' You could lend a hand, if you like.');
});
/* ---------- the four games (folk3's engine: valeGameAdd) ---------- */
function _p3cWords(C) { return P3_CHORE_WORDS[C.id]; }
function _p3cSay(R, line) { if (!line) return; try { wdAmbient(`${p3Name(R.folk[0] || R.by)}: “${line}”`, 3600, 'folk'); } catch (e) { /* quiet */ } }
function _p3cScore(R, w, good) { const p = R.people.get(w); if (!p) return; if (good) { p.score = (p.score || 0) + 1; R.data.n++; } p.n = (p.n || 0) + 1; R.dirty = true; _p3cRedraw(R.C); }
function _p3cImpl(C) {
  const words = P3_CHORE_WORDS[C.id];
  const impl = {
    can(at) { const m = _p3M(), T = _p3cToday(m); return T && T.C.id === C.id ? '' : 'Not today.'; },
    setup(R, done) { R.C = C; R.data = { n: 0, need: C.n, meterT0: 0, gap: 0, items: [], spawnT: 0, k: 0 }; const m = _p3M(), T = _p3cToday(m); R.site = T ? _p3cSite(C, T.who, m) : null; done(!!R.site, 'There is nowhere to do it just here.'); },
    gather(R) { return R.site ? [{ x: R.site.x, y: R.site.y }] : null; },
    ready(R) { const V = p3V(R.folk[0]); if (V && V.drive) { V.drive.pose = C.pose; V.drive.face = { x: R.site.px, y: R.site.py }; V.drawn = ''; } },
    go(R) { R.data.meterT0 = performance.now(); R.data.gap = p3Seed(R.i, 0) % 3; if (C.id === 'wall') _p3cWallCard(R); },
    tick(R, dt, now) { if (C.id === 'brook') _p3cBrookTick(R, now); },
    done(R) { return R.data.n >= R.data.need || !!R.giveUp; },
    result(R) { const out = []; for (const p of R.people.values()) if (!p.left) out.push({ w: p.w, score: p.score || 0, place: 1, tie: true, words: (p.score || 0) + ' ' + VALE_GAMES[C.id].unit }); for (const id of R.folk) out.push({ v: id, place: 1, tie: true, score: 0 }); const W = _p3W(), d = W['p3cn.' + C.id]; W['p3cn.' + C.id] = { d: _p3Today(), n: Math.max(R.data.n, d && d.d === _p3Today() ? d.n : 0) }; _p3Save(); _p3cRedraw(C); return out; },
    clear(R) { for (const it of R.data.items || []) { try { it.S.remove(); } catch (e) { /* gone */ } } R.data.items = []; try { if (C.id === 'wall' && typeof _wd !== 'undefined' && _wd.talk && _wd.talk.o && _wd.talk.o.p3wall) wdTalkClose(true); } catch (e) { /* closed */ } },
    line(R) { const left = Math.max(0, R.data.need - R.data.n); return C.id === 'wall' ? `${P3_STONES[R.data.gap].gap} ${left} to go.` : C.id === 'brook' ? `Click when something floats in front of your net. ${left} to go.` : C.id === 'press' ? `Turn when the marker is in the middle. ${left} to go.` : `Drop the log when it is over the stack. ${left} to go.`; },
    big(R) { return R.data.n ? String(R.data.n) : ''; },
    meter(R) { return C.id === 'press' || C.id === 'logs' ? R.data.meterT0 : 0; },
    rows(R, px, py, me) {
      if (C.id === 'wall') return [{ key: 'p3c-wall', act: 'game', src: 'p3cg', run: () => _p3cWallCard(R), words: 'Look at the gap', x: R.site.px, y: R.site.py, pri: 3 }];
      const w = { brook: 'Net it', press: 'Turn the press', logs: 'Drop the log' }[C.id];
      return [{ key: 'p3c-go', act: 'game', src: 'p3cg', run: () => _p3cMove(R, me, null), words: w, x: px, y: py, pri: 3 }];
    },
    act(R, w, ev) { return _p3cMove(R, w, ev); },
    folkWord(R) { return R.folk.slice(0, 4).join('_') || 'none'; },
    doneLine(R) { const L = words.done; return L[(p3Seed(C.id, _p3Today()) + (Number(_p3W()['p3cr.' + C.id]) || 0)) % L.length]; },
    doneWords() { return 'All done. Thank you!'; },
    reward(mine) {
      const W = _p3W(), today = _p3Today(), first = !W['p3ch.' + C.id];
      W['p3ch.' + C.id] = W['p3ch.' + C.id] || today; W['p3cr.' + C.id] = (Number(W['p3cr.' + C.id]) || 0) + 1;
      const gift = C.id === 'press' ? { 'crop:apple': 2 } : Object.assign({}, C.gift);
      let got = false; try { got = typeof _grGive === 'function' && _grGive('p3c.' + C.id, gift); } catch (e) { got = false; }
      const thing = first && p3Grant('chore-' + C.id, { ['decor:' + C.first]: 1 }); _p3Save();
      if (thing) setTimeout(() => p3Toast(`A thing for your garden: ${p3DecorName(C.first).toLowerCase()}. It is in your bag.`, 'gift'), 1800);
      void mine;
      return got ? { wall: 'two good stones', brook: 'a bag of leaf mould', press: 'two apples', logs: 'two lengths of timber' }[C.id] : '';
    },
    // a friend's screen: the same moves, sent to the host (gm|act: n the stone, or how good the turn was out of 100, or the thing netted)
    gStart(G) { G.data = { meterT0: performance.now(), n: 0 }; },
    gState(G) { const me = (G.people || []).find(r => r[0] === _vgMeSlot()); void me; },
    gRows(G, px, py) { const w = { wall: 'Pick a stone', brook: 'Net it', press: 'Turn the press', logs: 'Drop the log' }[C.id]; return [{ key: 'p3c-g', act: 'game', src: 'p3cg', run: () => _p3cGuestMove(G), words: w, x: px, y: py, pri: 3 }]; },
    gMeter(G) { return C.id === 'press' || C.id === 'logs' ? G.data && G.data.meterT0 : 0; },
    gLine() { return VALE_GAMES[C.id].rule; },
    words(score) { return score + ' ' + VALE_GAMES[C.id].unit; },
  };
  return impl;
}
/** A move: a stone picked, a thing netted, a turn of the press, a log dropped (yours, or a friend's sent to the host). */
function _p3cMove(R, w, ev) {
  const C = R.C, words = P3_CHORE_WORDS[C.id], now = performance.now();
  if (C.id === 'press' || C.id === 'logs') {
    const q = ev && Number.isFinite(ev.n) ? ev.n / 100 : (typeof _vgtQuality === 'function' ? _vgtQuality(R.data.meterT0) : 0.8);
    const good = C.id === 'logs' ? true : q > 0.66;
    _p3cScore(R, w, good);
    R.data.meterT0 = now;
    if (C.id === 'press') _p3cSay(R, good ? words.right[Math.min(7, R.data.n - 1)] : words.wrong[p3Seed('pw', now) % words.wrong.length]);
    else _p3cSay(R, q > 0.6 ? words.right[R.data.n % words.right.length] : words.wrong[R.data.n % words.wrong.length]);
    try { wdSound([[good ? 523 : 330, 0.14, 'triangle', 0.03]]); } catch (e) { /* quiet */ }
    return true;
  }
  if (C.id === 'brook') {
    const it = (R.data.items || []).find(o => !o.got && Math.hypot(o.S.x - R.site.wx, (o.S.y - R.site.wy) * 1.2) < 1.2);
    if (!it) { _p3cScore(R, w, false); _p3cSay(R, words.wrong[p3Seed('bw', now) % words.wrong.length]); return true; }
    it.got = true; try { _glFx(it.S.x, it.S.y, 'sparkle', { lift: 8 }); it.S.remove(); } catch (e) { /* gone */ }
    _p3cScore(R, w, true); _p3cSay(R, words.right[R.data.n % words.right.length]);
    return true;
  }
  if (C.id === 'wall') {
    const pick = ev && Number.isFinite(ev.n) ? ev.n : -1; if (pick < 0) return false;
    if (pick === R.data.gap) { _p3cScore(R, w, true); _p3cSay(R, words.right[R.data.n % words.right.length]); R.data.gap = p3Seed(R.i, R.data.n) % 3; }
    else { _p3cScore(R, w, false); _p3cSay(R, words.wrong[p3Seed('ww', now) % words.wrong.length]); }
    return true;
  }
  return false;
}
/** The wall: a card with the gap and the three stones (a click or Enter takes the one in focus; Tab moves along). */
function _p3cWallCard(R) {
  if (_vgm.R !== R || R.phase !== 'play') return;
  const me = _vgMeSlot();
  try { wdTalk({ name: 'Mending the wall', art: p3Art(R.folk[0] || 'bramble'), lines: [P3_STONES[R.data.gap].gap + ' Which stone?'], at: null, bye: 'Step back', p3wall: 1, actions: P3_STONES.map((s, k) => ({ label: s.label, primary: k === 0, run: () => { _p3cMove(R, me, { n: k }); if (_vgm.R === R && R.phase === 'play' && R.data.n < R.data.need) setTimeout(() => _p3cWallCard(R), 700); else wdTalkClose(true); } })) }); if (_wd.talk) _wd.talk.o.p3wall = 1; } catch (e) { /* the prompt still works */ }
}
function _p3cGuestMove(G) {
  const C = P3_CHORES[G.game]; if (!C) return;
  if (C.id === 'press' || C.id === 'logs') { const q = typeof _vgtQuality === 'function' ? _vgtQuality(G.data.meterT0) : 0.8; G.data.meterT0 = performance.now(); try { gardenLiveFx('gm', 'act', { i: G.i, n: Math.round(q * 100) }); } catch (e) { /* alone */ } return; }
  if (C.id === 'wall') { try { wdTalk({ name: 'Mending the wall', lines: ['Which stone for the gap?'], at: null, bye: 'Step back', actions: P3_STONES.map((s, k) => ({ label: s.label, run: () => { gardenLiveFx('gm', 'act', { i: G.i, n: k }); wdTalkClose(true); } })) }); } catch (e) { /* quiet */ } return; }
  try { gardenLiveFx('gm', 'act', { i: G.i, n: 1 }); } catch (e) { /* alone */ }
}
/** The brook: something floats past every couple of seconds, from upstream, by the net (still sprites moved a little a tick). */
function _p3cBrookTick(R, now) {
  const s = R.site; if (!s) return;
  if (now - (R.data.spawnT || 0) > 2300 && (R.data.items || []).filter(o => !o.got).length < 3) {
    R.data.spawnT = now; const k = P3_FLOATS[R.data.k++ % P3_FLOATS.length];
    const x = s.wx - s.fx * 4, y = s.wy - s.fy * 4;
    // (moved every frame from the time since it was set on the water: numbers only, nothing made per frame)
    try { const t0 = now, S = wdSprite({ id: 'p3cf-' + R.data.k, x, y, still: false, ground: true, hit: 0, svg: _p3cFloatSvg(k), lift: 0, update(dt, Sp) { const a = (performance.now() - t0) / 1000; Sp.x = s.wx - s.fx * 4 + s.fx * a * 1.05; Sp.y = s.wy - s.fy * 4 + s.fy * a * 1.05 + Math.sin(a * 2) * 0.05; Sp.lift = Math.sin(a * 3) * 0.6; } }); R.data.items.push({ S, k, t0 }); } catch (e) { /* no stage */ }
  }
  for (const o of R.data.items) { if (o.got) continue; if ((now - o.t0) / 1000 > 8.5) { o.got = true; try { o.S.remove(); } catch (e) { /* gone */ } } }
  R.data.items = R.data.items.filter(o => !o.got);
}
function _p3cFloatSvg(k) {
  const A = GART;
  if (k === 'leaf') return A.P('#c45a26', 'M-5 0q5 -5 10 0q-5 3 -10 0z') + A.S('#8a3a1a', 0.5, 'M-4 0h8') + A.P('#2a3a4a', A.ell(0, 1.4, 7, 1.4), 0.2);
  if (k === 'twig') return A.S('#6a4a2e', 1.6, 'M-7 0l14 -1.6M2 -1l3 -3') + A.P('#2a3a4a', A.ell(0, 1.4, 8, 1.4), 0.2);
  if (k === 'boot') return A.P('#4a3020', 'M-5 -8h5v5h6q2 0 2 3h-13z') + A.P('#6a4a30', 'M-5 -8h3v6h-3z', 0.7) + A.P('#2a3a4a', A.ell(0, 1.4, 9, 1.6), 0.22);
  if (k === 'bottle') return A.P('#5a8a6a', 'M-6 -1q0 -3 3 -3h6l2 1.4h2v1.4h-2l-2 1.2h-6q-3 0 -3 -1z', 0.85) + A.P('#ffffff', A.rect(-4, -3.4, 5, 0.8), 0.5) + A.P('#2a3a4a', A.ell(0, 1.2, 8, 1.4), 0.2);
  if (k === 'duck') return A.P('#f2c43a', A.ell(0, -2, 5, 3)) + A.P('#f2c43a', A.circ(3.4, -5.4, 2.4)) + A.P('#e8602a', 'M5.4 -5.4l2.6 .4l-2.6 1z') + A.P('#1a1a10', A.circ(4, -6, 0.5)) + A.P('#2a3a4a', A.ell(0, 1.4, 7, 1.4), 0.2);
  return A.P('#8a5a3a', A.ell(0, -1, 7, 2)) + A.P('#a86a3e', A.ell(0, -3, 4, 2.6)) + A.P('#d8453a', A.rect(-4, -2.6, 8, 1), 0.8) + A.P('#2a3a4a', A.ell(0, 1.4, 8, 1.4), 0.2);
}
for (const id of P3_CHORE_IDS) valeGameAdd(id, _p3cImpl(P3_CHORES[id]));
p3On('tick', (m, n) => { if (m.visit) return; if (n % 3 === 0) { try { _p3cProps(m); } catch (e) { console.error('[p3folk] chores', e); } } });
p3On('end', () => { for (const S of _p3c.S.values()) { try { S.remove(); } catch (e) { /* gone */ } } _p3c.S.clear(); _p3c.sites.clear(); if (_p3c.solidsOn) { _p3c.solidsOn = false; p3SolidsChanged(); } });
p3On('facts', () => { const W = _p3W(); return { p3Chore: P3_CHORE_IDS.filter(id => W['p3ch.' + id]).length }; });
p3On('dev', (id) => {
  const m = _p3M(), T = _p3cToday(m);
  if (id === 'sites') { const out = {}; for (const cid of P3_CHORE_IDS) { const C = P3_CHORES[cid], who = _p3cDoer(C, m) || C.who; const s = p3NoFolk(() => { const home = _p3cHomeDoor(who); try { return cid === 'wall' ? _p3cWallSite(home) : cid === 'brook' ? _p3cBrookSite(home) : cid === 'press' ? _p3cPressSite(home) : _p3cLogSite(home); } catch (e) { return String(e); } });   /* (looked for afresh and only shown: the kept sites stay as they are) */ out[cid] = s && typeof s === 'object' ? { x: +s.x.toFixed(2), y: +s.y.toFixed(2), px: +s.px.toFixed(2), py: +s.py.toFixed(2) } : s; } return JSON.stringify(out); }
  return JSON.stringify({ today: T ? T.C.id + ' by ' + T.who : 'no chore today', on: T ? _p3cBlockOn(T.C, m) : false, site: T ? _p3cSite(T.C, T.who, m) : null });
}, 'chores');
