/* ============================================================
   THE CITY'S BOOKS, SEEN FROM THE STREET. What the five numbers of a quarter look like when you walk through it, and the people who come with them.
     V.district(id)      -> { id, name, kind, homes, light, health, safety, trust, looks }      V.districtAt(x, y) (cells) -> id or ''
     looks, steps 0..4: lamps, boards, washing, plants, paint, rubbish, fires, people, patrol (cvLooks, src/app/94-garden-civic-0rules.js)
   Dressing (washing across the lanes, sacks and broken things, tubs of flowers, barrels with a fire in them, lamps that are lit or not) stands at doors and over streets of the plan,
   always the same thing at the same door; a step up or down adds or takes the next few. PROPS' things (V.streetAdd) do the drawing, so a hundred of them are a few calls.
   People: whoever works on a project, warms their hands, walks a beat, or is in the middle of today's trouble. At most MAXFOLK of them, the nearest first.
   ============================================================ */
{
const { sin, cos, PI, hypot, atan2, floor, max, min } = Math, app = (f, d) => { try { return f(); } catch (e) { return d; } };
const CVS = V.civic = { on: new Map(), plan: null, slots: null, looks: '', lookAt: 0, jobs: [], folk: new Map(), lamps: new Set(), at: 0 }, SEE = 62, LEAVE = 78, FOLK = 30, H = (s) => cvHash('3d|' + s), roll = (s) => (H(s) % 1000) / 1000;
const MAXFOLK = () => ({ low: 4, medium: 8, high: 13, ultra: 16 })[V.gfx && V.gfx.at] || 9;
V.district = (id) => { const D = civicDistrict(id); if (!D) return null; const S0 = civicState(), di = S0.di[id] || cvFirst(D); return { id, name: D.name, kind: D.kind, homes: di.h, light: di.l, health: di.m, safety: di.s, trust: di.t, looks: cvLooks(di, D, civicRows()) }; };
V.districtAt = (x, y) => app(() => civicDistrictAt(x, y), '');
const gh = (x, z) => V.stand(x, z / ZS, 0), free = (x, z, r) => { for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (V.cityAt && V.cityAt(x + a, z + b)) return false; return true; };

/* ---------- two things of our own: a red lamp over a door, a bill pasted to a wall. Backs at z = 0 ---------- */
if (V.street && V.street.kind) {
  const K = V.street.kind;
  K('cv-redlamp', '.3 .5 2.4 wall free', { bend: 0 }, (k) => { k.as('iron', () => { k.box(.09, .2, .02, '#26282a', { y: 2.12, z: .01 }); k.rod([0, 2.2, 0], [0, 2.26, .34], .012, '#26282a'); k.rod([0, 2.26, .34], [0, 2.18, .34], .008, '#26282a'); k.turn([[.02, .13], [.13, .02], [.125, 0], [.09, 0]], '#26282a', { y: 2.06, z: .34, seg: 12 }); k.cyl(.06, .05, .02, '#26282a', { y: 1.8, z: .34, seg: 10 }); }); k.as('glass', () => k.turn([[0, 0], [.055, .005], [.095, .09], [.1, .17], [.085, .24], [0, .25]], '#d32a1e', { y: 1.82, z: .34, seg: 14, glow: 1.15, keep: 1 })); });
  K('cv-bill', '.32 .03 .46 wall free', { v: 3, n: 3, bend: .01 }, (k, o) => k.as('paper', () => { const c = ['#e6d8ae', '#d8c48f', '#d08a5e'][o.v], S = (w, h, y, x, q) => k.brick(w, h, .004, q || '#2c1d15', { x: x || 0, y, z: .012, keep: 1 }); k.box(.3, .43, .008, c, { y: .02, z: .006, rz: (o.n - 1) * .03, keep: 1 }); if (o.v === 1) { S(.24, .05, .37, 0, '#8e2a1e'); S(.14, .13, .2); S(.24, .03, .07); } else { S(.25, .065, .355); S(.19, .04, .285, 0, o.v ? '#2c1d15' : '#8e2a1e'); } k.near(() => { if (o.v !== 1) for (let i = 0; i < 6; i++) S(.24 - (i * 7 % 3) * .03, .012, .07 + i * .031, 0, '#5a4636'); for (const x of [-.13, .13]) S(.012, .012, .425, x, '#6d6a62'); }); }));
}

/* ---------- the places things may stand, once for a plan. In units: x, z, ry (which way its front looks) ---------- */
function slotsOf() {
  const P = window.GardenCity7, out = []; if (!P || !civicOnMap()) return out; const add = (o) => { out.push(o); return o; };
  for (const D of civicDistricts()) {
    const mine = civicDoors().filter(d => d.at === D.id), rough = D.kind === 'poor' || D.kind === 'lamps';
    for (const d of mine) {
      const l = hypot(d.nx, d.ny * ZS) || 1, nx = d.nx / l, nz = d.ny * ZS / l, X = d.wx, Z = d.wy * ZS, ry = atan2(nx, nz), tx = nz, tz = -nx, q = d.lot, side = H(q + 'side') % 2 ? 1 : -1, at = (s, o) => ({ lot: o < .1 ? q : '', x: X + tx * s + nx * o, z: Z + tz * s + nz * o, ry });
      if (rough || roll(q + 'pl') < .45) { add(Object.assign(at(side * .95, .34), { d: D.id, look: 'plants', step: 1 + H(q + 'a') % 4, kind: 'planter-tub', v: H(q) % 4, r: .3 })); }
      if (rough) { const b = at(-side * 1.15, .42), K = ['sacks', 'crate-stack', 'sacks', 'repair-heap', 'barrel', 'crates-empty'][H(q + 'k') % 6]; add(Object.assign(b, { ry: ry + (roll(q + 'r') - .5) * .8, d: D.id, look: 'rubbish', step: 1 + H(q + 'b') % 4, kind: K, v: H(q + 'v') % 3, r: .4 })); add(Object.assign(at(-side * 1.75, .5), { ry: ry + roll(q) * 3, d: D.id, look: 'rubbish', step: 2 + H(q + 'c') % 3, kind: H(q) % 2 ? 'baskets' : 'yard-sacks', v: 0, r: .35 })); }
      if (rough) add(Object.assign(at(side * .56, .02), { d: D.id, look: 'rubbish', step: 1 + H(q + 'y') % 4, kind: 'cv-bill', v: H(q + 'yv') % 3, up: .95, r: 0 }));
      if (d.use === 'red-house') add(Object.assign(at(-side * .78, .02), { d: D.id, look: 'always', step: 0, kind: 'cv-redlamp', lamp: [.34, 1.95, '#ff2f1c', 4.6], r: 0 }));
      if (rough && H(q + 'l') % 3 === 0) add(Object.assign(at(side * 1.3, .02), { d: D.id, look: 'lamps', step: 1 + H(q + 'lp') % 4, kind: 'wall-lamp', v: 1, lamp: [.45, 2.2], r: 0 }));
    }
    /* over and along the streets: washing between the walls, a barrel with a fire at a corner */
    if (rough) for (const s of P.streets || []) { let run = 0; for (let i = 0; i < s.line.length - 1; i++) { const a = s.line[i], b = s.line[i + 1], ax = a[0], az = a[1] * ZS, dx = b[0] - ax, dz = b[1] * ZS - az, L = hypot(dx, dz); for (let u = 1.4 - run % 1; u < L - 1; u += 3.1) { const x = ax + dx * u / L, z = az + dz * u / L; if (V.districtAt(x, z / ZS) !== D.id) continue; const key = s.id + i + '|' + u.toFixed(1), nx = -dz / L, nz = dx / L; let w1 = 0, w2 = 0; for (let k = .4; k < 4; k += .15) { if (!w1 && V.cityAt(x + nx * k, z + nz * k)) w1 = k; if (!w2 && V.cityAt(x - nx * k, z - nz * k)) w2 = k; } if (w1 && w2 && w1 + w2 < 5.6 && w1 + w2 > 1.3 && roll(key) < .72) { const c = (w1 - w2) / 2; add({ d: D.id, look: 'washing', step: 1 + H(key) % 4, kind: 'laundry-line', x: x + nx * c, z: z + nz * c, ry: atan2(dx, dz), w: w1 + w2, v: H(key + 'v') % 2, up: .25 + roll(key + 'u') * .7, r: 0 }); } else if (w1 && H(key + 'f') % 5 === 0) add({ d: D.id, look: 'fires', step: 1 + H(key + 'g') % 4, kind: 'brazier-street', x: x + nx * max(0, w1 - .75), z: z + nz * max(0, w1 - .75), ry: 0, lamp: [0, .8, '#ff8a3a', 5], fire: 1, r: .3, key }); } run += L; } }
  } return out;
}
/* what a finished or half-finished project adds: kind of place -> things at the first free doors of the quarter */
const DONE = { pump: [['street-pump', 1.6]], school: [['sign-school', 0]], library: [['sign-library', 0]], clinic: [['iron-bench', .5], ['planter-tub', .4]], refuge: [['iron-bench', .5]], playground: [['bench', 1.4], ['chess-table', 2]], trees: [['tree-bench', 1.9], ['planter-long', .6], ['planter-long', .6], ['planter-long', .6], ['planter-long', .6]], bridge: [['bridge-lamp', .5]], rule: [['planter-tub', .4]], roofs: [], lamps: [], sewers: [['drinking-fountain', .5]] };
const roomy = new Map(); function spotFor(id, key, r) { const k = id + '|' + key; if (roomy.has(k)) return roomy.get(k); const L = civicDoors().filter(d => d.at === id), n = L.length; let out = null; for (let i = 0; i < n && !out; i++) { const d = L[(H(k) + i * 7) % n], l = hypot(d.nx, d.ny * ZS) || 1, nx = d.nx / l, nz = d.ny * ZS / l; const x = d.wx + nx * (r + .25) + nz * 1.5, z = d.wy * ZS + nz * (r + .25) - nx * 1.5; if (free(x, z, max(.2, r * .8))) out = { x, z, ry: atan2(nx, nz), wx: d.wx + nz * 1.5, wz: d.wy * ZS - nx * 1.5, nx, nz, lot: d.lot }; } roomy.set(k, out); return out; }
function projectSlots() {
  const out = []; for (const k of civicKeys('pj.')) { const [, p, at] = k.split('.'), r = civicGet(k); if (!r.st) continue; const id = at === 'city' ? '' : at; if (!id) continue; if (r.st === 1) { const s = spotFor(id, 'work' + p, .55); if (s) { out.push({ id: k + 'sc', kind: 'scaffold', lot: s.lot, x: s.wx + s.nx * .06, z: s.wz + s.nz * .06, ry: s.ry }, { id: k + 'ct', kind: 'hand-cart', v: H(k) % 3, x: s.x + s.nx * .9 + s.nz * 1.6, z: s.z + s.nz * .9 - s.nx * 1.6, ry: s.ry + 1.2 }, { id: k + 'hp', kind: 'repair-heap', x: s.x + s.nx * .5 - s.nz * 1.5, z: s.z + s.nz * .5 + s.nx * 1.5, ry: s.ry }); } } else (DONE[p] || []).forEach(([kind, r2], i) => { const s = spotFor(id, p + i, r2); if (s) out.push({ id: k + i, kind, x: r2 ? s.x : s.wx, z: r2 ? s.z : s.wz, ry: s.ry, v: i, name: '' }); }); } return out;
}

/* ---------- setting out and taking in, a few a frame ---------- */
const nameOf = (s) => s.id || (s.id = s.look + '|' + s.kind + '|' + s.x.toFixed(1) + '|' + s.z.toFixed(1));
function put(s) { const y = gh(s.x, s.z) + (s.up || 0), h = V.streetAdd(s.kind, { x: s.x, y, z: s.z, ry: s.ry, w: s.w, v: s.v, name: s.name, id: 'cv' + H(nameOf(s)) }); if (!h) return null; let lamp = null; if (s.lamp && V.lamp) { lamp = V.lamp(s.x + sin(s.ry) * s.lamp[0], (s.z + cos(s.ry) * s.lamp[0]) / ZS, s.lamp[1], s.lamp[2] || '#ffb65c', s.lamp[3] || 5.5); if (lamp) lamp.civic = 1; } return { h, lamp, s }; }
/** What hangs on a house goes with it when the camera opens that house. */
function withHouse() { const X = V.camBoxes && V.camBoxes.map; if (!X) return; for (const q of CVS.on.values()) if (q.s.lot && q.h.show) { const B = X.get('lot:' + q.s.lot), hid = !!(B && B.k > .12); if (hid !== !!q.hid) { q.hid = hid; q.h.show(!hid); } } }
/** The share of a house's windows that are nailed up: by the quarter's step, never a shop's front, and some houses more than others. */
const BOARDS = [0, .1, .24, .42, .62], wearing = new Map(); V.lotWear = (id) => wearing.get(id) || 0;
function nailUp() { for (const D of civicDistricts()) { if (D.kind !== 'poor' && D.kind !== 'lamps') continue; const n = BOARDS[V.district(D.id).looks.boards] || 0; for (const id of D.lots) { const w = n * (roll(id + 'wear') < .3 ? 0 : .6 + roll(id + 'wr') * .9); if (Math.abs(w - (wearing.get(id) || 0)) > .004) { wearing.set(id, w); if (V.cityRedo) V.cityRedo(id); } } } }
function drop(q) { q.h.drop(); if (q.lamp && V.lamps) { const i = V.lamps.indexOf(q.lamp); if (i >= 0) V.lamps.splice(i, 1); } }
function plan() {
  const f = U.uFocus.value, want = new Map(), L = new Map(), looks = (id) => { if (!L.has(id)) L.set(id, app(() => V.district(id).looks, null)); return L.get(id); };
  for (const s of CVS.slots) { const d = hypot(s.x - f.x, s.z - f.z), k = nameOf(s); if (d > (CVS.on.has(k) ? LEAVE : SEE)) continue; const l = looks(s.d); if (l && (s.look === 'always' || l[s.look] >= s.step)) want.set(k, s); } for (const s of projectSlots()) if (hypot(s.x - f.x, s.z - f.z) < SEE) want.set(s.id, s);
  CVS.jobs = []; for (const k of CVS.on.keys()) if (!want.has(k)) CVS.jobs.push([0, k]); for (const [k, s] of want) if (!CVS.on.has(k)) CVS.jobs.push([1, k, s]); CVS.jobs.sort((a, b) => a[0] - b[0] || hypot(a[2] ? a[2].x - f.x : 0, a[2] ? a[2].z - f.z : 0) - hypot(b[2] ? b[2].x - f.x : 0, b[2] ? b[2].z - f.z : 0));
}
function work(n) { while (n-- > 0 && CVS.jobs.length) { const [on, k, s] = CVS.jobs.shift(); if (!on) { const q = CVS.on.get(k); if (q) drop(q); CVS.on.delete(k); } else if (!CVS.on.has(k)) { const q = s.look && s.r && !free(s.x, s.z, s.r * .5) ? { h: { drop() {} }, s } : app(() => put(s), null); if (q) CVS.on.set(k, q); else CVS.on.set(k, { h: { drop() {} }, s }); } } }
CVS.clear = () => { for (const q of CVS.on.values()) drop(q); CVS.on.clear(); CVS.jobs = []; for (const q of CVS.folk.values()) q.a.remove(); CVS.folk.clear(); };

/* ---------- people. want: [key, wear, x, z, yaw, pose, speed, more]. Where somebody walks is a function of the clock, the same on every screen ---------- */
const clock = () => Date.now() / 1000, day = () => { const h = V.clock == null ? app(() => _gsHour(), 12) : V.clock; return h; };
const along = (line, s) => { let L = 0; const seg = []; for (let i = 0; i < line.length - 1; i++) { const l = hypot(line[i + 1][0] - line[i][0], (line[i + 1][1] - line[i][1]) * ZS); seg.push(l); L += l; } let u = s % (2 * L), back = u > L; if (back) u = 2 * L - u; for (let i = 0; i < seg.length; i++) { if (u <= seg[i] || i === seg.length - 1) { const k = clamp(u / seg[i], 0, 1), a = line[i], b = line[i + 1], x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k) * ZS, y = atan2(b[0] - a[0], (b[1] - a[1]) * ZS); return { x, z, yaw: back ? y + PI : y }; } u -= seg[i]; } return null; };
const beats = () => { if (CVS.beats) return CVS.beats; const P = window.GardenCity7, m = new Map(); for (const s of P.streets || []) { if (s.line.length < 2 || (s.w || 3) < 1.5) continue; const q = s.line[floor(s.line.length / 2)], id = V.districtAt(q[0], q[1]); if (id) { if (!m.has(id)) m.set(id, []); m.get(id).push(s); } } return CVS.beats = m; };
/** Who stands where in a piece of trouble: [who, wear, along the wall, out from it, yaw (0 looks at the wall), pose]. */
const CAST = {
  burglary: [['shop', 'fine', .5, .7, 0, 'sweep']], fight: [['a', 'poor', -.45, 1.2, PI / 2, 'argue'], ['b', 'poor', .45, 1.2, -PI / 2, 'argue'], ['c', 'poor', -1.1, 1.9, 2.4, 'cheer'], ['d', 'watch', 1.2, 1.8, -2.5, 'clap']], cart: [['a', 'poor', 0, 1.2, PI, 'shrug']],
  search: [['dav', 'dav', 0, .42, 0, 'handswall'], ['dray', 'dray', .75, .75, -1.1, 'search'], ['w', 'watch', -.95, 1.35, .5, 'armscrossed']], bribe: [['dray', 'dray', -.35, .65, .9, 'handcover'], ['m', 'fine', .4, .45, -1.4, 'give']],
  raid: [['w1', 'watch', -.6, 1.7, 0, 'lantern'], ['w2', 'watch', .6, 1.8, 0, 'lantern'], ['w3', 'watch', 1.5, 2.3, -.3, 'armscrossed'], ['mag', 'magda', 0, .4, PI, 'armscrossed']], eviction: [['b', 'fine', 1.2, 1.1, -1.4, 'jot'], ['a', 'poor', -.5, 1.0, PI, 'comfort'], ['c', 'poor', -1.15, 1.1, 1.6, 'hunch']],
  lost: [['a', 'poor', 0, .9, PI, 'lookaway']], busker: [['a', 'poor', 0, .8, PI, 'play'], ['b', 'poor', -1.2, 2.2, -.4, 'clap']], pickpocket: [['a', 'fine', .6, .9, PI, 'search']],
};
const THINGS = { eviction: [['crate-stack', -1.9, 1.1], ['sacks', 2.1, .8]], cart: [['crates-empty', 1.1, .8]], burglary: [['repair-heap', -.6, .6]], busker: [['buskers-pitch', .5, .8]], raid: [], fight: [], search: [], bribe: [], lost: [], pickpocket: [] };
const WEAR = { dav: () => ({ skin: 's9', hair: 'crop', hairCol: 'h1', eyes: 'almond', brows: 'soft', mouth: 'neutral', build: 'slim', top: 'henley', topCol: 'grey', outer: 'denim', outerCol: 'chocolate', bottom: 'trousers', bottomCol: 'charcoal', shoes: 'boot', shoesCol: 'black' }), magda: () => ({ skin: 's6', hair: 'wavy', hairCol: 'h3', lips: 'red', earrings: 'drops', eyes: 'almond', brows: 'arched', mouth: 'smirk', build: 'broad', top: 'blouse', topCol: 'burgundy', bottom: 'midi', bottomCol: 'black', outer: 'cape', outerCol: 'plum', shoes: 'heels', shoesCol: 'black' }), thief: () => ({ skin: 's1', hair: 'curly', hairCol: 'h3', eyes: 'round', brows: 'thin', mouth: 'small', build: 'slim', top: 'shirt', topCol: 'cream', bottom: 'trousers', bottomCol: 'chocolate', shoes: 'shoe', shoesCol: 'tan', hat: 'flatcap', hatCol: 'grey', scarf: 'plain', scarfCol: 'rust' }) };
const wear = (w, key) => WEAR[w] ? WEAR[w]() : CV_CAST[w] || civicWear(w, key);
if (!V.POSES.handswall) V.pose('handswall', { still: 1, ex: 'wary', set: { tx: .32, hx: .1, R: [-.17, .44, .3], L: [.17, .46, .3], eR: -.4, eL: .4, lLx: .12, lRx: .1, lLz: .2, lRz: -.2 }, f(A, t) { A.hy = sin(t * .7) * .35; A.tx += sin(t * 1.4) * .012; } });
if (!V.POSES.sweep) V.pose('sweep', { ex: 'calm', set: { tx: .22, R: [-.02, .3, .22], L: [.1, .14, .26], eR: -.4, eL: .4, gR: .9, gL: .9 }, f(A, t) { const q = sin(t * 2.4); A.ty = q * .28; A.hipX = q * .015; } });
function wanted(f) {
  const out = [], T = clock(), h = day(), night = h >= 19.5 || h < 6.5, late = h >= 23 || h < 6, R = civicRows(), see = (x, z) => hypot(x - f.x, z - f.z) < FOLK, add = (...a) => { if (see(a[2], a[3])) out.push(a); };
  /* today's trouble */
  for (const s of app(() => civicStreetNow(), [])) { if (!see(s.wx, s.wy * ZS)) continue; const l = hypot(s.nx, s.ny * ZS) || 1, nx = s.nx / l, nz = s.ny * ZS / l, X = s.wx, Z = s.wy * ZS, ry = atan2(nx, nz) + PI, ch = _cvs.chase && _cvs.chase.id === s.id; for (const [w, wr, u, o, yaw, pose] of CAST[s.k] || []) add('in' + s.id + w, wr, X + nz * u + nx * o, Z - nx * u + nz * o, ry - yaw, pose, 0); if (s.k === 'pickpocket' && !ch) add('in' + s.id + 'thief', 'thief', X - nz * 1.5 + nx * 1.4, Z + nx * 1.5 + nz * 1.4, ry + 1.6, 'sneak', 0); }
  const C = app(() => _cvs.chase, null); if (C) out.push(['in' + C.id + 'thief', 'thief', C.x, C.y * ZS, C.got ? atan2(_gw.px - C.x, (_gw.py - C.y) * ZS) : C.yaw, C.got ? 'winded' : 'idle', C.got ? 0 : C.speed * .9]);
  /* men at work on what was paid for, in daylight */
  if (h > 7 && h < 18.5) for (const k of civicKeys('pj.')) { const r = civicGet(k), [, p, at] = k.split('.'); if (r.st !== 1 || at === 'city') continue; const s = spotFor(at, 'work' + p, .55); if (!s) continue; const o = floor(T / 40 + H(k)) % 3; add('wk' + k + 'a', 'poor', s.x + s.nx * .75, s.z + s.nz * .75, s.ry + PI, ['build', 'build', 'lookup'][o], 0); add('wk' + k + 'b', 'poor', s.x + s.nx * .75 - s.nz * 1.1, s.z + s.nz * .75 + s.nx * 1.1, o === 1 ? s.ry + PI / 2 : s.ry + PI, ['dig', 'drink', 'dig'][o], 0); }
  /* two or three round a barrel, when it is dark or cold */
  if (night || U.uSnow.value > .3) for (const q of CVS.on.values()) if (q.s.fire && see(q.s.x, q.s.z)) { const n = late ? 1 : 2 + H(q.s.key) % 2, a0 = roll(q.s.key) * TAU; for (let i = 0; i < n; i++) { const a = a0 + i * 1.9, x = q.s.x + sin(a) * .72, z = q.s.z + cos(a) * .72; if (free(x, z, .15)) add('fi' + q.s.key + i, 'poor', x, z, a + PI, i % 2 && !late ? 'talk' : 'warm', 0); } }
  /* the Watch: a pair on its beat; where, is what the city decided */
  for (const [id, L] of beats()) { const D = app(() => V.district(id), null); if (!D) continue; const n = D.looks.patrol; for (let i = 0; i < min(2, n); i++) { const s = L[(H(id + 'beat' + i) + floor(T / 900)) % L.length], lag = H(s.id) % 60, p = along(s.line, T * .95 + lag), q = along(s.line, T * .95 + lag + 30000); if (!p) continue; void q; const side = min(.45, (s.w || 3) * .18); add('wa' + id + i + 'a', 'watch', p.x + cos(p.yaw) * side, p.z - sin(p.yaw) * side, p.yaw, night ? 'lantern' : 'idle', .95); add('wa' + id + i + 'b', 'watch', p.x - cos(p.yaw) * side, p.z + sin(p.yaw) * side, p.yaw, 'idle', .95); } }
  /* people in the street: as many as feel like being there */
  if (!late) for (const [id, L] of beats()) { const D = civicDistrict(id); if (!D || D.kind !== 'poor' && D.kind !== 'lamps') continue; const n = (V.district(id).looks.people + (D.kind === 'lamps' && night ? 2 : 1)) * 2; for (let i = 0; i < n; i++) { const s = L[H(id + 'w' + i) % L.length], v = .7 + roll(id + i) * .5, p = along(s.line, T * v + H(id + i) % 200); if (!p) continue; const o = (roll('o' + id + i) - .5) * (s.w || 2) * .55; add('pe' + id + i, 'poor', p.x + cos(p.yaw) * o, p.z - sin(p.yaw) * o, p.yaw, 'idle', v); } }
  /* a speech on the square: a ring of people who had meant to go home */
  const K = app(() => _cvh.crowd, null); if (K) for (let i = 0; i < 12; i++) { const a = -1.15 + (i % 6) * .46 + (i > 5 ? .2 : 0), r = i > 5 ? 3.5 : 2.5, x = K.x + sin(a) * r, z = K.y * ZS + cos(a) * r; add('cr' + i, i % 3 ? 'poor' : 'fine', x, z, a + PI, ['idle', 'armscrossed', 'clap', 'idle', 'talk', 'shrug'][(i + floor(T / 6)) % 6], 0); }
  out.sort((a, b) => hypot(a[2] - f.x, a[3] - f.z) - hypot(b[2] - f.x, b[3] - f.z)); return out.slice(0, MAXFOLK());
}
let trouble = ''; const things = [];
function troubleThings() { const L = app(() => civicStreetNow(), []).filter(s => THINGS[s.k]), k = L.map(s => s.id).join(); if (k === trouble) return; trouble = k; for (const h of things.splice(0)) h.drop(); for (const s of L) { const l = hypot(s.nx, s.ny * ZS) || 1, nx = s.nx / l, nz = s.ny * ZS / l; for (const [kind, u, o] of THINGS[s.k]) { const x = s.wx + nz * u + nx * o, z = s.wy * ZS - nx * u + nz * o, h = free(x, z, .2) && V.streetAdd(kind, { x, y: gh(x, z), z, ry: atan2(nx, nz) + (roll(s.id + kind) - .5), id: 'cvt' + s.id + kind }); if (h) things.push(h); } } }
let made = 0;
function people(f, dt, t) {
  if (t - CVS.at > .4 || !CVS.want) { CVS.at = t; CVS.want = app(() => wanted(f), []); } else if (CVS.want.some(w => w[6])) CVS.want = app(() => wanted(f), CVS.want); const seen = new Set(); made = 0;
  for (const w of CVS.want) { const [k, wr, x, z, yaw, pose, sp] = w; seen.add(k); let q = CVS.folk.get(k); if (!q) { if (made++) continue; const a = app(() => new V.Actor(V.personSpec(wear(wr, k))), null); if (!a) continue; const s = .95 + roll(k) * .1; a.root.scale.setScalar(a.root.scale.x * s); if (!a.root.parent) S.actors.add(a.root); q = { a, x, z, yaw }; CVS.folk.set(k, q); } const dx = x - q.x, dz = z - q.z, d = hypot(dx, dz); if (d > 2.5) { q.x = x; q.z = z; } else { const e = 1 - Math.exp(-dt * 9); q.x += dx * e; q.z += dz * e; } let dy = yaw - q.yaw; dy = atan2(sin(dy), cos(dy)); q.yaw += dy * (1 - Math.exp(-dt * 8)); q.a.set({ x: q.x, y: q.z / ZS, yaw: q.yaw, speed: sp || 0, pose: V.POSES[pose] ? pose : 'idle', ground: gh(q.x, q.z), lift: 0 }); q.a.frame(dt, t); }
  for (const [k, q] of CVS.folk) if (!seen.has(k)) { q.a.remove(); CVS.folk.delete(k); break; }
}
V.parts.push({ name: 'civic', build() { CVS.clear(); CVS.slots = null; CVS.plan = null; CVS.beats = null; roomy.clear(); trouble = ''; things.length = 0; },
  frame(dt, t) {
    if (V.inside && V.inside.on || V.underground || typeof civicReady !== 'function' || !app(() => civicOnMap() && civicReady(), false)) return; const P = window.GardenCity7; if (CVS.plan !== P || !CVS.slots) { if (!V.cityAt || !V.streetAdd) return; CVS.plan = P; CVS.beats = null; roomy.clear(); CVS.clear(); CVS.slots = app(slotsOf, []); CVS.next = 0; }
    const f = U.uFocus.value; if (t > (CVS.next || 0) || CVS.fresh) { CVS.next = t + 1.1; CVS.fresh = 0; plan(); app(nailUp); troubleThings(); } work(2); if (V.frame % 4 === 0) withHouse(); people(f, dt, t);
  } });
if (typeof document !== 'undefined') document.addEventListener('opendash:civic', (e) => { const k = e.detail && e.detail.kind; if (k === 'looks' || k === 'rows' || k === 'begun' || k === 'day') CVS.fresh = 1; });
}
