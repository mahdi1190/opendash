/* ============================================================
   THE TOWNS DRESSED FOR THE SEASON. Lights over the streets in winter, coloured ones in autumn, bunting in spring and summer; from the first of December to Twelfth Night a great
   lit fir where each town gathers, with a fire to stand at. All of it hangs between two house fronts that really face each other, found on the plan (window.GardenCity7), so any town
   gets it, a founded one too. A poor quarter hangs what its own lamps allow (V.district: looks.lamps).
     V.feast.trees()    -> [{ x, z, town }] of the firs that stand now       V.feast.want   what hangs now
   PROPS' things do the drawing (V.streetAdd): a string is one instance of a shared shape.
   ============================================================ */
{
const { sin, cos, hypot, atan2, max, min, round } = Math, F = V.feast = { on: new Map(), slots: null, plan: null, jobs: [], next: 0, season: '', want: [] }, SEE = 66, LEAVE = 80;
const app = (f, d) => { try { return f(); } catch (e) { return d; } }, H = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h ^ h >>> 13) >>> 0; };
const GAP = { main: 7.5, street: 10, lane: 15 }, WIDE = 11;
/** The month and day by the player's own clock; F.day ('12-24') overrides it. */
const today = () => { if (F.day) return F.day; return gardenDay().slice(5, 10); };
F.midwinter = () => { const d = today(); return d >= '12-01' || d <= '01-06'; };

/* ---------- where: in units ---------- */
function wall(x, z, nx, nz) { for (let k = .8; k < WIDE; k += .4) if (V.cityAt(x + nx * k, z + nz * k)) { for (let q = k - .3; q < k; q += .1) if (V.cityAt(x + nx * q, z + nz * q)) return q; return k; } return 0; }
function* slotsOf(P) {
  const out = [], taken = []; let n = 0;
  for (const s of P.streets || []) {
    const gap = GAP[s.kind]; if (!gap) continue; let left = 2;
    for (let i = 0; i < s.line.length - 1; i++) {
      const a = s.line[i], b = s.line[i + 1], ax = a[0], az = a[1] * ZS, dx = b[0] - ax, dz = b[1] * ZS - az, L = hypot(dx, dz); let u = left, hung = 0;
      for (; u < L; u += hung ? gap : 2) { hung = 0;
        const x = ax + dx * u / L, z = az + dz * u / L, nx = -dz / L, nz = dx / L, w1 = wall(x, z, nx, nz), w2 = w1 && wall(x, z, -nx, -nz); if (++n % 6 === 0) yield; if (!w1 || !w2 || w1 + w2 < 2.4 || w1 + w2 > WIDE) continue;
        const c = (w1 - w2) / 2, q = { k: 'over', x: x + nx * c, z: z + nz * c, y: a[2] + (b[2] - a[2]) * u / L, ry: atan2(dx, dz), w: round((w1 + w2) * 2) / 2, tier: s.kind }; if (taken.some(t => hypot(t.x - q.x, t.z - q.z) < 5)) continue; q.id = 'fe' + s.id + i + '.' + round(u * 10); q.h = H(q.id); q.d = V.districtAt ? V.districtAt(q.x, q.z / ZS) : ''; taken.push(q); out.push(q); hung = 1;
      } left = u - L;
    }
  }
  for (const t0 = V.t; !boards() && V.t - t0 < 30;) yield 'later';   // (the boards have their places first)
  /* one gathering place for each town: the widest, and free of houses and of everything that is in the way of feet */
  const FEET = [...V.stands || []].map(s => { s.node.updateWorldMatrix(true, false); const e = s.node.matrixWorld.elements; return [e[12], e[14], e[0], e[2], e[8], e[10], e[0] * e[0] + e[2] * e[2] || 1, s.spec.foot || [-1, 1, -1, 1]]; }), apart = (x, z, r) => FEET.every(([ex, ez, a, b, c, d, k, f]) => { const u = ((x - ex) * a + (z - ez) * b) / k, v = ((x - ex) * c + (z - ez) * d) / k; return hypot(max(f[0] - u, u - f[1], 0), max(f[2] - v, v - f[3], 0)) * Math.sqrt(k) > r; });   // (clear of every landmark's own ground: one can stand in a basin and on a bandstand, but no fir does)
  const best = new Map(); for (const s of P.spots || []) { if (s.kind !== 'gathering' && s.kind !== 'stage' || !(s.r >= 1.3)) continue; const at = s.at || [s.x, s.y], x = at[0], z = at[1] * ZS, t = s.town || ((P.lots || []).some(l => !l.town && hypot(l.poly[0][0] - x, l.poly[0][1] * ZS - z) < 15) ? 'city' : ''); if (!t) continue; const o = best.get(t); if (!o || s.r > o.r) best.set(t, { r: s.r, x, z, t }); }
  for (const q of best.values()) { yield; let p = null; for (let r = 0; r < 11 && !p; r += r < 3.4 ? .4 : .8) { if (r > 3) yield; for (let a = 0; a < 6.28 && !p; a += r ? r > 3.4 ? 1.6 / r : .5 : 9) { const x = q.x + sin(a) * r, z = q.z + cos(a) * r; if (rails(x, z) > 4 && apart(x, z, 1.35) && clear(x, z, 1.15)) p = [x, z]; } } if (!p) continue; const id = 'fetree' + q.t; out.push({ k: 'tree', x: p[0], z: p[1], id, h: H(id), town: q.t, d: V.districtAt ? V.districtAt(p[0], p[1] / ZS) : '' }); for (const a of [.9, 4.1, 2.5, 5.7, 0, 1.7, 3.3, 4.9]) { const x = p[0] + sin(a) * 2.7, z = p[1] + cos(a) * 2.7; if (rails(x, z) > 2.1 && apart(x, z, .5) && clear(x, z, .45)) { out.push({ k: 'fire', x, z, id: id + a, h: H(id + a), town: q.t, d: '' }); break; } } }
  return out;
}
/** How far the nearest rails are, tram or train: a great tree's branches keep out of the way of what runs on them. */
const rails = (x, z) => { const M = window.GardenIslandLayout && window.GardenIslandLayout.data || {}; let d = 99; for (const L of [M.tram && M.tram.line, M.rail && M.rail.line]) for (let i = 1; L && i < L.length; i++) { const ax = L[i - 1][0], az = L[i - 1][1] * ZS, bx = L[i][0] - ax, bz = L[i][1] * ZS - az, u = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1))); d = Math.min(d, hypot(ax + bx * u - x, az + bz * u - z)); } return d; };
const clear = (x, z, r) => { for (let i = 0; i < 9; i++) { const a = i * .785, q = i === 8 ? 0 : r; if (V.cityAt(x + sin(a) * q, z + cos(a) * q)) return false; } return app(() => still0(x, z, r + 1.6).every(b => hypot(b.x - x, b.z - z) > r + (b.round ? max(b.hx, b.hz) : hypot(b.hx || 0, b.hz || 0) * .8)), true); };
/** What stands near by the map itself, and each town's play board and rack: the same for everybody. Not what has been put up near this player or moved by hand (gardenPhysSolids knows those too): two would see the fir in two places. */
const still0 = (x, z, r) => { const A = _m6Data().at[0], W = GARDEN_WORLD, o = new Set(); for (let y = max(0, Math.floor((z - r) / ZS)); y <= min(W.rows - 1, Math.floor((z + r) / ZS)); y++) for (let c = max(0, Math.floor(x - r)); c <= min(W.cols - 1, Math.floor(x + r)); c++) for (const b of A[y * W.cols + c] || []) if (b.kind !== 'built' || /^fo\.play\./.test(b.id)) o.add(b); return [...o]; };
const boards = () => typeof playTowns !== 'function' || app(() => (playTowns(), !!_play.C), true);

/* ---------- what: by season, day and how the quarter is doing ---------- */
function kindOf(s) {
  const mid = F.midwinter(), se = F.season; if (s.k !== 'over') return se === 'winter' && mid ? s.k === 'tree' ? ['great-tree', 0] : ['brazier-street', 0] : null;
  if (s.d && V.district) { const D = app(() => V.district(s.d), null); if (D && D.kind === 'poor' && (D.looks.lamps < 1 + s.h % 4)) return null; }
  if (se === 'winter') return s.tier === 'lane' && !mid ? null : ['fairy-lights', 0]; if (se === 'autumn') return s.tier === 'lane' || s.h % 3 === 0 ? null : ['fairy-lights', 1];
  return s.tier === 'lane' || se === 'spring' && s.h % 2 ? null : ['bunting', se === 'spring' ? 2 : s.h % 2];
}
function put(s, kind, v) {
  const g = V.stand(s.x, s.z / ZS, 0), y = s.k === 'over' ? s.y + (s.tier === 'main' ? 1 : .5) : g, o = V.streetAdd(kind, { x: s.x, y, z: s.z, ry: s.ry || 0, w: s.w, v, id: s.id }); if (!o) return null; const L = [], lamp = (h, c, r) => { const q = V.lamp(s.x, s.z / ZS, h, c, r); if (q) { q.feast = 1; L.push(q); } };
  if (kind === 'fairy-lights') lamp(3, v ? '#ff9f62' : '#ffc478', 5.5); if (kind === 'great-tree') lamp(2.4, '#ffc478', 9.5); if (kind === 'brazier-street') lamp(.9, '#ff8a3a', 5);
  const still = s.k === 'over' || typeof gardenPhysStill !== 'function' ? null : Object.assign(gardenPhysStill({ x: s.x, z: s.z, h0: g - .5, h1: g + (s.k === 'tree' ? 5 : .8), round: s.k === 'tree' ? .85 : .3, mat: 'wood' }), { feast: 1 }); const fir = kind === 'great-tree' && V.forest ? V.forest.add('feast-fir', s.x, s.z / ZS, { age: 'grown', h: y, tint: 1 }) : null; if (fir) fir.hung = true; if (s.k !== 'over') V.found.streetBody('feast.' + s.id, kind, s.x, s.z, s.ry); return { o, L, still, s, kind, fir };
}
const drop = (q) => { q.o.drop(); if (q.s.k !== 'over') V.found.streetBody('feast.' + q.s.id); if (q.fir && V.forest) V.forest.drop(q.fir); for (const l of q.L) { const i = V.lamps.indexOf(l); if (i >= 0) V.lamps.splice(i, 1); } };
function plan() {
  const f = U.uFocus.value, want = new Map(); for (const s of F.slots) { const d = hypot(s.x - f.x, s.z - f.z); if (d > (F.on.has(s.id) ? LEAVE : SEE)) continue; const k = kindOf(s); if (k) want.set(s.id + k.join(), [s, k, d]); }
  F.want = [...want.keys()]; F.jobs = []; for (const k of F.on.keys()) if (!want.has(k)) F.jobs.push([0, k]); for (const [k, w] of want) if (!F.on.has(k)) F.jobs.push([1, k, w]); F.jobs.sort((a, b) => a[0] - b[0] || (a[0] ? a[2][2] - b[2][2] : 0));
}
F.trees = () => [...F.on.values()].filter(q => q.s.k === 'tree').map(q => ({ x: q.s.x, z: q.s.z, town: q.s.town })); F.stills = () => { const L = []; for (const q of F.on.values()) if (q.still) L.push(q.still); return L; };
F.clear = () => { for (const q of F.on.values()) drop(q); F.on.clear(); F.jobs = []; };
if (window.GardenPhysSolids) { const L0 = window.GardenPhysSolids, wall = (x, z, r, s) => { if (s) return null; let L = null; for (const q of F.on.values()) if (q.still && hypot(q.still.x - x, q.still.z - z) < r + q.still.round + .4) (L || (L = [])).push(q.still); return L; }; L0.push(wall); V.leave(() => { const i = L0.indexOf(wall); if (i >= 0) L0.splice(i, 1); }); }
let find = null;
V.parts.push({ name: 'feast', build() { F.clear(); F.slots = null; F.plan = null; find = null; }, season(n) { F.season = n; F.next = 0; },
  frame(dt, t) {
    const P = window.GardenCity7; if (!P || !V.cityAt || !V.streetAdd || V.inside && V.inside.on || V.underground) return; if (F.plan !== P) { F.plan = P; F.clear(); F.slots = null; find = slotsOf(P); } if (!F.season) F.season = V.stage.season || 'summer';
    if (find) { const ms = V.mayTake('feast', 1.5); if (!ms) return; const t0 = performance.now(); let q; do q = find.next(); while (!q.done && !q.value && performance.now() - t0 < ms); V.took(t0); if (!q.done) return; F.slots = q.value; find = null; F.next = 0; }
    if (!F.slots) return; if (t > F.next) { F.next = t + 1.3; plan(); } for (let n = 2; n-- && F.jobs.length;) { const [on, k, w] = F.jobs.shift(); if (!on) { const q = F.on.get(k); if (q) drop(q); F.on.delete(k); } else if (!F.on.has(k)) { const q = app(() => put(w[0], ...w[1]), null); if (q) F.on.set(k, q); } }
  } });
}
