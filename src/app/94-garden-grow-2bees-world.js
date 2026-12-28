/* ============================================================
   GROW SOMETHING NEW, bees you can see (FUN-ROADMAP Phase 5, G1). At dawn and by day, spring to autumn, when it is not raining:
     at a hive   up to three bees each (eight in all, the hives nearest you first) loop from its entrance to a flower in bloom in reach
                 and back, a slight wobble, a pause at each end
     with you    on a visit, when you keep a hive with bees at home, three of your bees go with you (your look carries `bz`, so
                 everyone draws them round you); a friend's bees go round them on your screen the same way
     pollen      on a visit, stand by a flower of a kind the bees can mix, in bloom, for a moment: a bee darts to it and back, and its
                 pollen goes home with you (wd 'gw.po.<friend key>.<day>', kept three days) for that night's crossing
     the ring    "Look in on the bees" shows how far they fly: a faint dashed ring on the grass for a few seconds
   One frame hook (gardenGrowFrame, H18b, throttled inside). Sprites are pooled, their positions written in place; the walker culls
   what is off screen, and nothing runs while the garden is hidden. A friend key never leaves this device.
   ============================================================ */
const _gwbw = { pool: [], used: 0, at: 0, sig: '', hives: [], follow: [], ring: null, ringT: 0, pol: { at: 0, near: '', since: 0, took: new Set(), visit: '', said: '' }, ph: 0 };
const GWBW_BEE = '<g class="gw-bee" transform="scale(1.2)"><ellipse cx="-1.5" cy="-3.9" rx="1.7" ry="1.1" fill="#eef6fa" opacity=".88"/><ellipse cx="1.4" cy="-4" rx="1.5" ry="1" fill="#eef6fa" opacity=".8"/><ellipse cx="0" cy="-1.7" rx="2.7" ry="1.75" fill="#e8a628"/><rect x="-1" y="-3.4" width=".85" height="3.5" fill="#2c2520"/><rect x=".7" y="-3.3" width=".75" height="3.3" fill="#2c2520"/><circle cx="-2.3" cy="-1.9" r=".9" fill="#2c2520"/><ellipse cx="-.6" cy="-2.6" rx="1" ry=".45" fill="#fff6c8" opacity=".55"/></g>';
function _gwbwWeather(m) { return !!m && GROW_BEES.seasons.includes(m.season) && GROW_BEES.tods.includes(m.tod) && !(m.rain && (m.rain.now || m.rain.snow)); }
function _gwbwIdle(S) { S.st = 'idle'; S.x = -99; S.y = -99; S.lift = 0; S.z = null; }
/** A bee sprite from the pool (made once, reused). */
function _gwbwBee() {
  let S = _gwbw.pool.find(b => b.st === 'idle' && !b.own);
  if (!S) {
    if (_gwbw.pool.length >= GROW_BEES.max + 12) return null;
    S = gardenWorldAdd({ svg: GWBW_BEE, x: -99, y: -99, lift: 0, hit: 0, ground: false, update: _gwbwStep, nodeAttrs: { 'pointer-events': 'none' } });
    S.ph = (_gwbw.pool.length * 2.399) % 6.283; _gwbw.pool.push(S);
  }
  S.st = 'in'; S.t = 0; S.dur = 0; S.own = true; S.z = null;   // (its depth is its ground row: it changes only when it crosses a third of a cell, never every frame)
  return S;
}
function _gwbwFree(S) { S.own = false; S.role = ''; S.hive = null; S.who = null; _gwbwIdle(S); }
/** One bee, once a frame: out to a flower, a hover, back to the entrance, a rest; or round the person it follows. */
function _gwbwStep(dt, S) {
  if (!S.own || S.st === 'idle') return;
  S.t += dt;
  const W = GARDEN_WORLD;
  if (S.role === 'follow') {
    const P = S.who && S.who(); if (!P) { _gwbwFree(S); return; }
    if (S.dart) {   // to a flower and back
      const D = S.dart, k = Math.min(1, S.t / D.dur), u = k < 0.5 ? k * 2 : (1 - k) * 2, ease = u * u * (3 - 2 * u);
      S.x = P.x + (D.x - P.x) * ease; S.y = P.y - 0.15 + (D.y - P.y) * ease; S.lift = 30 + (D.lift - 30) * ease + Math.sin(S.t * 17 + S.ph) * 1.2;
      if (k >= 1) S.dart = null;
      return;
    }
    const a = S.t * 2.1 + S.ph, r = 0.42 + Math.sin(S.t * 0.7 + S.ph) * 0.08;
    S.x = P.x + Math.cos(a) * r; S.y = P.y - 0.15 + Math.sin(a) * r * 0.45; S.lift = 31 + Math.sin(S.t * 3.3 + S.ph) * 3;
    return;
  }
  const H = S.hive; if (!H) { _gwbwFree(S); return; }
  {   // one round of nine seconds by the shared clock: in the hive, out to a flower, there, and home (so a friend sees the same bee at the same flower)
    const c = coSlot('bee|' + H.ex.toFixed(1) + ',' + H.ey.toFixed(1) + '|' + (S.ord || 0), 9), R = (k) => coRand('bee|' + (S.ord || 0) + k, c.i), n = H.flowers.length;
    if (S.leg !== c.i || !S.to || S.fl !== H.flowers) { S.leg = c.i; S.fl = H.flowers; S.go = n ? H.flowers[Math.floor(R('f') * n)] : { x: H.ex + (R('x') - 0.5) * 2.4, y: H.ey + (R('y') - 0.3) * 1.4, lift: 12 }; }
    const f = S.go, home = { x: H.ex, y: H.ey, lift: H.el }, fly = Math.min(2.8, Math.max(0.9, Math.hypot(f.x - H.ex, (f.y - H.ey) * 1.3) / 1.7)), at = 1.2 + R('d') * 1.6, t = c.t - (9 - at - 2 * fly) * .5;
    if (t < 0 || t >= at + 2 * fly) S.st = 'in'; else if (t < fly) { S.st = 'out'; S.from = home; S.to = f; S.dur = fly; } else if (t < fly + at) { S.st = 'at'; S.to = f; } else { S.st = 'back'; S.from = f; S.to = home; S.dur = fly; }
    S.t = S.st === 'out' ? t : S.st === 'back' ? t - fly - at : c.t; if (S.st === 'in') S.to = S.to || home;
  }
  if (S.st === 'in') { S.x = H.ex + Math.sin(S.t * 5 + S.ph) * 0.06; S.y = H.ey; S.lift = H.el + 1 + Math.sin(S.t * 7 + S.ph) * 1.2; return; }
  if (S.st === 'at') { const T = S.to; S.x = T.x + Math.sin(S.t * 3.1 + S.ph) * 0.12; S.y = T.y; S.lift = T.lift + 3 + Math.sin(S.t * 6.3 + S.ph) * 2; return; }
  const k = Math.min(1, S.t / S.dur), A = S.from, B = S.to, arc = Math.sin(k * Math.PI) * (10 + Math.hypot(B.x - A.x, B.y - A.y) * 3);
  S.x = A.x + (B.x - A.x) * k + Math.sin(S.t * 9 + S.ph) * 0.05; S.y = A.y + (B.y - A.y) * k; S.lift = A.lift + (B.lift - A.lift) * k + arc + Math.sin(S.t * 13 + S.ph) * 1.1;
  void W;
}
/** Where the bees of a hive go: up to twelve flowers in bloom in its reach (those nearest it), with how high their blooms stand. */
function _gwbwFlowers(m, h) {
  const R = GROW_BEES.reach, cx = h.x + h.w / 2, cy = h.y + h.h / 2, out = [];
  for (const p of m.plants || []) {
    if (p.stage < 4 || !['flower', 'wild', 'water', 'exotic', 'herb'].includes(p.def.cat)) continue;
    const fx = p.x + (p.fp || 1) / 2, fy = p.y + (p.fp || 1) + 0.06; if (Math.max(Math.abs(fx - cx), Math.abs(fy - cy)) > R) continue;   // (just in front of its foot: a bee at a bloom is drawn over it, not behind it)
    out.push({ x: fx, y: fy, lift: Math.max(14, 64 * 0.75 * ((p.def.look && p.def.look.h) || 0.7) * 0.78 + 6), d: Math.hypot(fx - cx, fy - cy), p });
  }
  out.sort((a, b) => a.d - b.d);
  return out.slice(0, 12);
}
/** The hives on screen now, the nearest you first, with the entrance each bee starts from (relative to the decoration's own footprint). */
function _gwbwHivesNow(m) {
  const out = [];
  for (const d of m.decor || []) {
    if (!d.def.effect || d.def.effect.kind !== 'hive') continue;
    const h = { uid: d.uid, x: d.x, y: d.y, w: d.def.w || 1, h: d.def.h || 1, at: Number(d.at) || 0 };
    if (!m.visit && !gardenGrowHiveReady(h, m.now)) continue;
    const ex = d.x + h.w / 2, ey = d.y + h.h + 0.06;   // (just in front of its foot, the entrance's height above that: drawn over the hive, not behind it)
    if (typeof _gwInView === 'function' && !_gwInView(ex, ey, 3)) continue;
    out.push(Object.assign(h, { ex, ey, el: d.def.id === 'bee-skep' ? 7 : 8.5, dist: Math.hypot(ex - _gw.px, ey - _gw.py) }));
  }
  if (!m.visit) for (const h of gardenGrowHivesOwn(m)) if (h.kind === 'feature') { const ex = h.x + h.w / 2, ey = h.y + h.h + 0.06; if (typeof _gwInView === 'function' && !_gwInView(ex, ey, 3)) continue; out.push(Object.assign({}, h, { ex, ey, el: 5, dist: Math.hypot(ex - _gw.px, ey - _gw.py) })); }
  out.sort((a, b) => a.dist - b.dist);
  return out;
}
/** Do your bees follow you here? On a visit, with a hive of your own that has bees, in bee weather where you stand. */
function gardenGrowFollowing() {
  try {
    if (!(typeof gardenVisitOn === 'function' && gardenVisitOn())) return false;
    const here = gardenHere(); if (!here || !here.visit || !_gwbwWeather(here)) return false;
    const home = gardenModel(); return gardenGrowHivesOwn(home).some(h => gardenGrowHiveReady(h, home.now));
  } catch (e) { return false; }
}
/** (H36) what you carry: your bees, while they follow you. */
function gardenGrowGearLook(out) { if (out && _gwbw.followMe) out.bz = 1; }
/* where each person a bee follows stands, one point each, written in place (a bee asks every frame: nothing new is made) */
const _gwbwPts = new Map();
function _gwbwPt(key) { let p = _gwbwPts.get(key); if (!p) { p = { x: 0, y: 0 }; _gwbwPts.set(key, p); if (_gwbwPts.size > 16) _gwbwPts.delete(_gwbwPts.keys().next().value); } return p; }
function _gwbwPeople(m) {
  const out = [];
  if (_gwbw.followMe) { const P = _gwbwPt('me'); out.push({ key: 'me', at: () => { if (typeof _gw === 'undefined' || !_gw.on) return null; P.x = _gw.px; P.y = _gw.py; return P; } }); }
  try {
    if (typeof _gll !== 'undefined' && _gll.actors && _gwbwWeather(m)) for (const A of _gll.actors.values()) if (!A.me && A.g && A.g.bz === 1 && out.length < 4) { const P = _gwbwPt('a' + A.w); out.push({ key: 'a' + A.w, at: () => { if (_gll.actors.get(A.w) !== A) return null; P.x = A.x; P.y = A.y; return P; } }); }
  } catch (e) { /* no friends here */ }
  return out;
}
/** Once a frame (H18b): every 400 ms the hives on screen and who has bees with them are looked at again; the bees move themselves. */
function gardenGrowFrame(now) {
  if (typeof _gw === 'undefined' || !_gw.on || (typeof document !== 'undefined' && document.hidden)) return;
  // (G2) the wildflower patches drawn near you (one small bake a frame at most), and mowing with the shears out: each throttles itself
  const flat = !(window.GardenVale3D && GardenVale3D.on());   // (the 3D world grows its own patches, jars and dishes: nothing to bake)
  try { if (flat && typeof GardenGrowPatchArt !== 'undefined') GardenGrowPatchArt.frame(now); if (typeof gardenGrowMowFrame === 'function') gardenGrowMowFrame(now); if (typeof gardenGrowHomesFrame === 'function') gardenGrowHomesFrame(now); } catch (e) { if (!_gwbw.failed2) { _gwbw.failed2 = 1; console.error('[garden grow] wild', e); } }
  // (G3) jars on shelves, the cask's card, bunches on the rack, dishes on the cloth (one small bake a frame at most); who comes to a picnic: each throttles itself
  try { if (flat && typeof GardenGrowLarderArt !== 'undefined') GardenGrowLarderArt.frame(now); if (typeof gardenGrowPicnicFrame === 'function') gardenGrowPicnicFrame(now); } catch (e) { if (!_gwbw.failed3) { _gwbw.failed3 = 1; console.error('[garden grow] larder', e); } }
  if (now - _gwbw.at < 400) return;
  _gwbw.at = now;
  try { _gwbwLook(now); } catch (e) { if (!_gwbw.failed) { _gwbw.failed = 1; console.error('[garden grow] bees', e); } }   // (it runs inside the walker's frame: never let it stop the prompts)
  try { if (typeof gardenGrowCornerFrame === 'function') gardenGrowCornerFrame(gardenHere()); } catch (e) { /* a wild corner is a nicety */ }
}
function _gwbwLook(now) {
  let m = null; try { m = gardenHere(); } catch (e) { return; }
  if (!m || m.worldPending) return;
  _gwbw.followMe = gardenGrowFollowing();
  const fun = typeof gardenFun === 'function' ? gardenFun() : 'subtle', on = fun !== 'off' && _gwbwWeather(m);
  // the bees at the hives
  const hives = on ? _gwbwHivesNow(m) : [], want = new Map();
  let left = GROW_BEES.max;
  for (const h of hives) { const n = Math.min(GROW_BEES.perHive, left); if (n <= 0) break; left -= n; want.set(h.uid, { h, n }); }
  const flowerKey = (m.visit ? m.visit.key : (typeof _gd !== 'undefined' ? _gd.memoKey : '')) + '|' + hives.map(h => h.uid).join(',');
  for (const S of _gwbw.pool) {
    if (!S.own || S.role !== 'hive') continue;
    const w = S.hive && want.get(S.hive.uid);
    if (!w || w.n <= 0) { _gwbwFree(S); continue; }
    w.n--; if (_gwbw.sig !== flowerKey) { const H = w.h; H.flowers = _gwbwFlowers(m, H); S.hive = H; }
  }
  for (const w of want.values()) { if (!w.h.flowers) w.h.flowers = _gwbwFlowers(m, w.h); while (w.n-- > 0) { const S = _gwbwBee(); if (!S) break; S.role = 'hive'; S.hive = w.h; { const had = new Set(_gwbw.pool.filter(b => b !== S && b.own && b.hive === w.h).map(b => b.ord)); let o = 0; while (had.has(o)) o++; S.ord = o; S.ph = (o * 2.399) % 6.283; } S.x = w.h.ex; S.y = w.h.ey; S.lift = w.h.el; } }
  _gwbw.sig = flowerKey;
  // the bees that go with people
  const people = on ? _gwbwPeople(m) : [], keys = new Set(people.map(p => p.key));
  for (const S of _gwbw.pool) if (S.own && S.role === 'follow' && !keys.has(S.fkey)) _gwbwFree(S);
  for (const p of people) {
    const have = _gwbw.pool.filter(S => S.own && S.role === 'follow' && S.fkey === p.key).length;
    for (let i = have; i < GROW_BEES.follow; i++) { const S = _gwbwBee(); if (!S) break; S.role = 'follow'; S.fkey = p.key; S.who = p.at; S.ph = i * 2.094 + (p.key.length * 0.7); S.t = i; }
  }
  if (_gwbw.followMe) _gwbwPollen(m, now);
  if (_gwbw.ring && now > _gwbw.ringT) { try { _gwbw.ring.remove(); } catch (e) { /* gone */ } _gwbw.ring = null; _gwbwPipsOff(); }
  _gwbwGlints(m, fun === 'off' ? [] : on ? hives : _gwbwHivesNow(m));   // (a jar can be ready in any weather)
}
/** A jar is ready: the hive's roof glints (your own hives on screen, three at most). */
const GWBW_GLINT = '<g class="gw-glint" pointer-events="none"><circle r="5.5" fill="#fff2b8" opacity=".35"/><path d="M0 -6.5L1.3 -1.3L6.5 0L1.3 1.3L0 6.5L-1.3 1.3L-6.5 0L-1.3 -1.3Z" fill="#fff6d0"/><circle r="1.3" fill="#ffffff"/></g>';
function _gwbwGlints(m, hives) {
  if (!_gwbw.glints) _gwbw.glints = [];
  const ready = m.visit ? [] : hives.filter(h => { if (h.kind === 'feature') return false; const d = gardenDecorById(m, h.uid); const i = d && gardenGrowHiveInfo(d, m); return !!(i && i.ready); }).slice(0, 3);
  while (_gwbw.glints.length < ready.length) { const S = gardenWorldAdd({ svg: GWBW_GLINT, x: -99, y: -99, lift: 0, hit: 0, ground: false, nodeAttrs: { 'pointer-events': 'none' }, update(dt, S2) { if (!S2.h) { S2.x = -99; S2.y = -99; return; } S2.t = (S2.t || 0) + dt; S2.x = S2.h.ex + 0.08; S2.y = S2.h.ey + 0.05; S2.lift = S2.top + Math.sin(S2.t * 1.7) * 1.6; S2.z = S2.h.ey + 0.06; } }); _gwbw.glints.push(S); }
  _gwbw.glints.forEach((S, i) => { const h = ready[i] || null; S.h = h; if (h) S.top = h.el + (h.id === 'bee-skep' ? 22 : 30); });
}
/** On a visit with your bees: the flower you stand by, in bloom, a kind they can mix: after a moment, its pollen goes home with you. */
function _gwbwPollen(m, now) {
  const P = _gwbw.pol, fid = m.visit && m.visit.fid; if (!fid) return;
  if (P.visit !== fid) { P.visit = fid; P.took = new Set(); P.near = ''; P.said = ''; }
  if (now - P.at < 500) return; P.at = now;
  let best = null, bd = GROW_BEES.pollenR;
  for (const p of m.plants || []) { if (p.stage < 4 || !gardenGrowCrossable(p.def)) continue; const d = Math.hypot(p.x + 0.5 - _gw.px, (p.y + 0.85 - _gw.py) * 1.3); if (d < bd) { bd = d; best = p; } }
  const key = best ? best.x + ',' + best.y : '';
  if (key !== P.near) { P.near = key; P.since = now; return; }
  if (!best || P.took.has(key) || now - P.since < GROW_BEES.pollenHold * 1000) return;
  P.took.add(key);
  const hue = best.bred || gardenGrowHueOf(best.def, best.variant, ''), g = _gdG(), today = _gdToday(), fk = gardenHash('gw|' + fid).toString(36), wk = 'gw.po.' + fk + '.' + today;
  const list = Array.isArray(g.wd[wk]) ? g.wd[wk].slice() : [];
  const fresh = !list.some(r => Array.isArray(r) && r[0] === best.def.id && r[1] === hue);
  if (fresh && list.length < GROW_BEES.pollenPerDay) { list.push([best.def.id, hue]); g.wd[wk] = list; }
  // a bee darts to it and back
  const S = _gwbw.pool.find(b => b.own && b.role === 'follow' && b.fkey === 'me' && !b.dart);
  if (S) { S.dart = { x: best.x + 0.5, y: best.y + 1.06, lift: Math.max(14, 64 * 0.75 * ((best.def.look && best.def.look.h) || 0.7) * 0.78 + 6), dur: 1.6 }; S.t = 0; }
  if (typeof gardenLiveFx === 'function') gardenLiveFx('grow', 'pollen', { p: best.def.id, x: best.x, y: best.y });
  const xk = 'gw.' + today + '.po.' + fk;
  if (fresh && !g.led[xk]) g.led[xk] = { d: today, k: 'gw', x: _gwcXp(g, today, GROW_ECON.pollen), n: 1 };
  if (fresh) _gdSaveQuiet();
  if (fresh && P.said !== fid) { P.said = fid; const who = m.visit.name ? String(m.visit.name).split(/\s+/)[0] : 'your friend'; gardenMessage(`Your bees have pollen from ${who}’s ${String(best.def.name).toLowerCase().replace(/^the /, '')}. Tonight, at home, it may give you a colour of its own.`, { ambient: true, source: 'gw-pollen', icon: 'flower' }); }
}
/** The bees' reach, for a few seconds: a faint dashed ring on the grass round the hive. */
function gardenGrowReachRing(x, y) {
  if (typeof _gw === 'undefined' || !_gw.on) return;
  const W = GARDEN_WORLD, rx = (GROW_BEES.reach + 0.5) * W.cellW, ry = (GROW_BEES.reach + 0.5) * W.cellH;
  if (_gwbw.ring) { try { _gwbw.ring.remove(); } catch (e) { /* gone */ } }
  _gwbw.ring = gardenWorldAdd({ svg: `<g class="gw-ring" pointer-events="none"><ellipse cx="0" cy="0" rx="${rx.toFixed(0)}" ry="${ry.toFixed(0)}" fill="#fff6c8" fill-opacity=".07" stroke="#fff6c8" stroke-opacity=".75" stroke-width="2.4" stroke-dasharray="10 9"/><ellipse cx="0" cy="0" rx="${(rx - 3).toFixed(0)}" ry="${(ry - 2).toFixed(0)}" fill="none" stroke="#6a4a14" stroke-opacity=".22" stroke-width="1.2" stroke-dasharray="10 9"/></g>`, x, y, lift: 0, hit: 0, ground: false, z: -50 });
  _gwbwRingFix(_gwbw.ring, y);
  _gwbw.ringT = performance.now() + GROW_BEES.ringMs;
  // close in, the ring is wider than the view: the flowers the bees visit are marked too, a soft gold ring at each foot
  if (!_gwbw.pips) _gwbw.pips = [];
  let flowers = [];
  try { const m = gardenHere(), d = (m.decor || []).find(q => q.def.effect && q.def.effect.kind === 'hive' && Math.abs(q.x + (q.def.w || 1) / 2 - x) < 0.6 && Math.abs(q.y + (q.def.h || 1) / 2 - y) < 0.6); if (d) flowers = _gwbwFlowers(m, { x: d.x, y: d.y, w: d.def.w || 1, h: d.def.h || 1 }); } catch (e) { flowers = []; }
  while (_gwbw.pips.length < flowers.length) _gwbw.pips.push(gardenWorldAdd({ svg: GWBW_PIP, x: -99, y: -99, lift: 0, hit: 0, ground: false, nodeAttrs: { 'pointer-events': 'none' } }));
  _gwbw.pips.forEach((S, i) => { const f = flowers[i]; if (f) { S.x = f.x; S.y = f.y - 0.12; S.z = f.y - 0.12; } else { S.x = -99; S.y = -99; S.z = null; } });
}
const GWBW_PIP = '<g class="gw-pip" pointer-events="none"><ellipse rx="15" ry="5.2" fill="#ffe9a0" fill-opacity=".32" stroke="#e8b830" stroke-opacity=".9" stroke-width="1.6" stroke-dasharray="3.4 2.6"/></g>';
function _gwbwRingFix(S, y) { S.update = () => { S.z = -50; S.y = y; }; }
function _gwbwPipsOff() { for (const S of _gwbw.pips || []) { S.x = -99; S.y = -99; S.z = null; } }
/** You do something of this part of the garden: the body's own pose for a moment, the 3D world told (document event 'opendash:grow'
    {do, x, y, id, me}), and friends here shown it. o: {x, y} the thing's cell, id what with; quiet: friends hear of it another way. */
function gardenGrowDo(kind, ms, o) {
  o = o || {};
  try { if (typeof gartPlayerAct === 'function') gartPlayerAct('pick', ms || 800); } catch (e) { /* a pose is a nicety */ }
  try { document.dispatchEvent(new CustomEvent('opendash:grow', { detail: { do: kind, x: o.x, y: o.y, id: o.id || '', me: true } })); } catch (e) { /* old browser */ }
  try { if (!o.quiet && typeof gardenLiveFx === 'function') { const b = { p: kind }; if (Number.isFinite(o.x) && Number.isFinite(o.y)) { b.x = Math.floor(o.x); b.y = Math.floor(o.y); } gardenLiveFx('grow', 'do', b); } } catch (e) { /* only a flourish */ }
}
/** A friend did something you can see (fx 'grow'): their bee darts to a flower, a brush's dab. */
function gardenGrowFx(A, ev) {
  if (!A || !ev) return;
  { const what = ev.e === 'do' ? ev.p : ev.e === 'brush' || ev.e === 'sow' ? ev.e : ''; if (what) { try { document.dispatchEvent(new CustomEvent('opendash:grow', { detail: { do: String(what), x: ev.x, y: ev.y, id: ev.e === 'sow' ? String(ev.p || '') : '', who: A.w } })); } catch (e) { /* old browser */ } } }
  if (ev.e === 'do') return;
  if (ev.e === 'pollen' && Number.isInteger(ev.x) && Number.isInteger(ev.y)) {
    const S = _gwbw.pool.find(b => b.own && b.role === 'follow' && b.fkey === 'a' + A.w && !b.dart);
    const p = typeof gardenPlant === 'function' ? gardenPlant(ev.p) : null;
    if (S) { S.dart = { x: ev.x + 0.5, y: ev.y + 1.06, lift: Math.max(14, 64 * 0.75 * ((p && p.look && p.look.h) || 0.7) * 0.78 + 6), dur: 1.6 }; S.t = 0; }
    return;
  }
  if (ev.e === 'brush' && Number.isInteger(ev.x) && Number.isInteger(ev.y) && typeof _gllFloat === 'function') { try { _gllFloat(_gw.svg, ev.x, ev.y, '✨', A.n || ''); } catch (e) { /* only a flourish */ } }
  // (G2) a friend throws wildflower seed: the spray from their hand to where it lands
  if (ev.e === 'sow' && Number.isInteger(ev.x) && Number.isInteger(ev.y) && typeof _gwmThrow === 'function') { try { const d = typeof gardenPlant === 'function' ? gardenPlant(ev.p) : null; if (d) _gwmThrow(ev.x + 0.5, ev.y + 0.5, d, { x: A.x, y: A.y, face: A.face || 1, quiet: true }); } catch (e) { /* only a flourish */ } }
}
