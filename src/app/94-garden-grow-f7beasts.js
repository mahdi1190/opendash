/* ============================================================
   ANIMALS THAT KNOW YOU (team GROW, Fleetwater 4.0): hens at a coop, goats at a goat shed, two cows at a byre. How they look: src/vale3d/65k-grow-beasts.js.
     gardenBeasts()             the animals of the garden you stand in: { id 'uid.i', kind, K, name, coat, fav, home, x, y, yaw, sp, about 'walk|graze|stand|lie|milk' }
     gardenBeastFrame(dt)       moves them (the 3D world calls it each frame)
     gardenBeastRec(b)          { trust, lv 0-3, fed, brushed, milked, treated } today
     gardenBeastDo(b, what)     feed | brush | stroke | treat:<plant> | milk
     gardenBeastKey(ev, down)   while you milk, every press is a squeeze
     gardenBeastRows(px, py)    what E can do near an animal or its house
   WHERE: from the clock, the animal and the ground round its house alone, so they stand in the same place on every screen. One that is fond of you leaves its
   round and comes over when you stop near it.
   CARE: once a day each: feed, then milk (cow and goat), brush, a treat from your bag. Each adds trust; nothing is ever lost, and nobody falls ill.
   Milk is squeezed in time: a ring closes over the pail, press when it meets the rim. Milk keeps; three milk set in the house become a cheese that ages.
   SAVED in garden.wd: 'fa.<uid>.<i>' = [trust, day fed, day brushed, day milked, day treated], 'fa.c.<uid>' the cheese, 'fa.k.<uid>' the day it was mucked out.
   ============================================================ */
const GBEA = Object.freeze({ near: 1.5, come: 5.2, lv: [0, 3, 8, 18], beat: 660, lead: 900, fill: 7, good: .17, fair: .33, cheese: 3, words: ['keeps an eye on you', 'is used to you', 'is fond of you', 'would follow you anywhere'] });
const GBEA_KINDS = Object.freeze({
  hen: { n: 3, one: 'hen', slot: 8, speed: .62, run: 1.7, roam: [.7, 3.2], r: .13, half: .12, feed: 'a handful of grain', likes: ['sweetcorn', 'wheat', 'barley', 'lettuce', 'pea', 'strawberry'], coats: 4,
    names: [['Agnes', 'Has a grudge, and a spreadsheet for it.'], ['The Colonel', 'Was never in the army. Nobody dares to ask.'], ['Paprika', 'Named by somebody who was hungry.'], ['Mrs Pike', 'Widowed twice. The fox sends a card.'], ['Brenda', 'Thinks the sun comes up because she tells it to.'], ['Saffron', 'Lays when she feels appreciated.'], ['Doctor Bell', 'Looks into your mouth when you speak.'], ['Ruth', 'Quiet. Sees everything.']] },
  goat: { n: 2, one: 'goat', slot: 15, speed: .85, run: 2.3, roam: [1.3, 4.6], r: .2, half: .36, milk: 1, feed: 'an armful of hay', likes: ['carrot', 'rose', 'apple', 'cabbage', 'ivy', 'beetroot', 'pear', 'mint'], coats: 4,
    names: [['Vesper', 'Has eaten two hats and a will.'], ['Gossip', 'Stands very close when people talk.'], ['Barrister', 'Never once admitted to the washing line.'], ['Clove', 'Climbs what she should not, then looks at you for help.'], ['Madame', 'Came with papers. Ate the papers.'], ['Figaro', 'Sings at five. Nobody has asked.'], ['Lucrezia', 'Do not leave a drink near her.'], ['Moss', 'Mostly beard.']] },
  cow: { n: 2, one: 'cow', slot: 26, speed: .46, run: 1.25, roam: [1.8, 5.6], r: .36, half: .62, milk: 2, feed: 'an armful of hay', likes: ['apple', 'cabbage', 'carrot', 'pumpkin', 'clover', 'sweetcorn', 'pear', 'beetroot'], coats: 5,
    names: [['Marguerite', 'Retired from the stage. Still expects an audience.'], ['Ottoline', 'Sighs before she sits down, and after.'], ['Duchess', 'Has the good manners of somebody with four stomachs.'], ['Bess', 'Leans on whoever she likes. Mind your feet.'], ['Philippa', 'Was sold once. Walked back.'], ['Number Nine', 'Never got a name. It is too late now, she likes it.'], ['Harriet', 'Watches the road as if somebody owed her a letter.'], ['Old Tuesday', 'Will not be hurried, least of all on a Tuesday.']] },
});
const _gbea = { list: [], key: '', at: 0, spots: new Map(), pos: new Map(), guest: new Map(), milk: null, said: '', wait: 0 };
function gardenBeastKind(d) { const e = d && d.def && d.def.effect; return !e ? '' : e.kind === 'coop' ? 'hen' : e.kind === 'beasts' && GBEA_KINDS[e.of] ? e.of : ''; }
function _gbeaDay() { return Math.floor(Date.parse(gardenDay() + 'T12:00:00Z') / 864e5); }
function _gbeaSay(t, icon) { gardenToast(t, { icon: icon || 'paw-print' }); }
function gardenBeastOn() { return !!(window.Vale3D && Vale3D.height) && typeof _gw !== 'undefined' && _gw.on && _gw.px < GARDEN_ROOM_X && !(typeof gardenLayer === 'function' && gardenLayer()) && gardenFun() !== 'off'; }

/* ---------- who there is ---------- */
/** A yard's own name, the same on both pages: a guest's page names things by their cell, so the garden's page says which yard stands there (fu.<x>_<y>). The animals' names, coats and care hang on it. */
function _gbeaUid(d, m) { const k = 'fu.' + d.x + '_' + d.y, r = coGet(k); if (m.visit) return r && r.v || d.uid; if (/^[A-Za-z0-9_-]{1,40}$/.test(d.uid) && !(r && r.v === d.uid)) coSet(k, 1, { v: d.uid }); return d.uid; }
function gardenBeasts() {
  const now = performance.now(); if (now - _gbea.at < 900) return _gbea.list; _gbea.at = now; let m = null; try { m = gardenHere(); } catch (e) { return _gbea.list; } if (!m || m.worldPending) return _gbea.list;
  const homes = (m.decor || []).filter(gardenBeastKind), uid = (d) => _gbeaUid(d, m), key = (m.visit ? 'v' : 'o') + homes.map(d => uid(d) + ':' + d.x + ',' + d.y).join('|'); if (key === _gbea.key) { for (const b of _gbea.list) b.m = m; return _gbea.list; }
  _gbea.key = key; _gbea.spots.clear(); const used = new Set(), out = [];
  for (const d of homes) { const kind = gardenBeastKind(d), K = GBEA_KINDS[kind]; for (let i = 0; i < K.n; i++) {
    const id = uid(d) + '.' + i, h = gardenHash('beast|' + id); let q = h % K.names.length; for (let j = 0; j < K.names.length && used.has(kind + q); j++) q = (q + 1) % K.names.length; used.add(kind + q); const likes = K.likes.filter(p => gardenPlant(p));
    out.push({ id, uid: d.uid, i, kind, K, name: K.names[q][0], line: K.names[q][1], coat: (h >>> 5) % K.coats, seed: h, fav: likes.length ? likes[(h >>> 9) % likes.length] : '', home: d, m }); } }
  for (const id of [..._gbea.pos.keys()]) if (!out.some(b => b.id === id)) _gbea.pos.delete(id); return _gbea.list = out;
}
/* The animals know both of you: what is done for one is done for it in the garden it lives in, whoever did it ('fa.<animal>': its trust and the days of its care;
   'fc.<yard>': the cheese that ripens there, n = the minute it was set; a yard is mucked out once a day by whoever comes first). */
coOn('fu', { ok: () => false });   // (only the garden's own page names its yards)
const _gbeaCo = (id) => { const r = _owAway() && _ow.ready ? coGet('fa.' + id) : null; return r ? r.co || (r.co = r.v.split(',').slice(0, 5).map(Number)) : null; };
coWorld('fa', { ok: (k, q) => /^[\w-]{1,40}\.\d$/.test(k) && (q.o === 'del' ? false : /^\d{1,2}(,\d{1,6}){4}$/.test(q.v || '')), list: () => Object.entries(_gdG().wd).filter(([k, v]) => k.startsWith('fa.') && Array.isArray(v)).map(([k, v]) => [k.slice(3), 0, [0, 1, 2, 3, 4].map(i => Math.max(0, Math.round(Number(v[i]) || 0))).join(',')]),
  give(k, r) { if (_owAway()) return; const a = r.v.split(',').map(Number), was = _gdG().wd['fa.' + k], t = Array.isArray(was) ? Number(was[0]) || 0 : 0; a[0] = Math.max(t, Math.min(99, t + 12, a[0])); _gdG().wd['fa.' + k] = a; _gdSaveQuiet(); } });
coWorld('fc', { ok: (k, q) => /^[\w-]{1,40}$/.test(k) && (q.n === 0 || /^[a-z]{2,12}$/.test(q.v || '')), list: () => Object.entries(_gdG().wd).filter(([k, v]) => k.startsWith('fa.c.') && v && v.at).map(([k, v]) => [k.slice(5), Math.floor(v.at / 6e4), String(v.of || '')]), give(k, r) { if (_owAway()) return; _gdG().wd['fa.c.' + k] = r.n > 0 ? { at: Math.min(r.n * 6e4, _gdNow()), of: r.v } : 0; _gdSaveQuiet(); } });
coFindOn('fk.', { had: (k) => { const m = /^fk\.(\d+)\.(.+)$/.exec(k); return !!m && _gdG().wd['fa.k.' + m[2]] === Number(m[1]); }, list: () => Object.entries(_gdG().wd).filter(([k, v]) => k.startsWith('fa.k.') && v === _gbeaDay()).map(([k, v]) => 'fk.' + v + '.' + k.slice(5)), give(k, own, E) { const m = /^fk\.(\d+)\.(.+)$/.exec(k); if (!m) return false; if (!_owAway()) _gdG().wd['fa.k.' + m[2]] = Number(m[1]); _gsoLed('fa.k', { i: E.i, x: E.x, n: 1 }); } });
const _gbeaMucked = (d) => coFound('fk.' + _gbeaDay() + '.' + d.uid, () => _gdG().wd['fa.k.' + d.uid] === _gbeaDay());
function _gbeaCheeseSet(uid, v) { if (!_owAway()) _gdG().wd['fa.c.' + uid] = v; coSet('fc.' + uid, v ? Math.floor(v.at / 6e4) : 0, { v: v ? v.of : '' }); }
function gardenBeastRec(b) {
  const r = b.m && b.m.visit ? _gbeaCo(b.id) || _gbea.guest.get(b.id) || [4] : _gdG().wd['fa.' + b.id], a = Array.isArray(r) ? r : [0], t = Number(a[0]) || 0, day = _gbeaDay(); let lv = 0; for (let i = 0; i < GBEA.lv.length; i++) if (t >= GBEA.lv[i]) lv = i;
  return { trust: t, lv, fed: a[1] === day, brushed: a[2] === day, milked: a[3] === day, treated: a[4] === day, raw: a };
}
/** One more thing done for an animal today. slot 1 fed, 2 brushed, 3 milked, 4 treated. Returns true when that was the first time today. */
function _gbeaNote(b, slot, add) {
  const day = _gbeaDay(), was = gardenBeastRec(b), a = [0, 0, 0, 0, 0].map((_, i) => Number(was.raw[i]) || 0); if (a[slot] === day) return false; a[slot] = day; a[0] = Math.min(99, a[0] + add * (typeof gardenSetOn === 'function' && gardenSetOn('beasts') ? 2 : 1));
  coSet('fa.' + b.id, 0, { v: a.map(q => Math.max(0, Math.round(q))).join(',') }); if (b.m && b.m.visit) _gbea.guest.set(b.id, a); else { _gdG().wd['fa.' + b.id] = a; _gdSaveQuiet(); }
  const lv = gardenBeastRec(b).lv; if (lv > was.lv) { b.up = performance.now(); setTimeout(() => { _gbeaSay(`${b.name} ${GBEA.words[lv]}.`, 'heart'); gardenSfx('digclean'); }, 1500); } return true;
}

/* ---------- where they are ---------- */
function _gbeaYard(d) { return [d.x + (d.def.w || 1) / 2, d.y + (d.def.h || 1) + .75]; }
function _gbeaClear(a, b) { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .35)); for (let i = 0; i <= n; i++) if (!gardenWalkable(Math.floor(a[0] + (b[0] - a[0]) * i / n), Math.floor(a[1] + (b[1] - a[1]) * i / n))) return false; return true; }
/** The places round a house where its animals like to stand: open ground, not your beds, no step up or down on the way. */
function _gbeaSpots(b) {
  const d = b.home, had = _gbea.spots.get(d.uid), now = performance.now(); if (had && now - had.t < 20000) return had.L; const K = b.K, Y = _gbeaYard(d), L = [], H = typeof gardenFarmHeight === 'function' ? gardenFarmHeight : () => 0, h0 = H(Y[0], Y[1]), R = Math.ceil(K.roam[1]);
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const px = Math.floor(Y[0]) + x, py = Math.floor(Y[1]) + y, c = [px + .5, py + .5], q = Math.hypot(c[0] - Y[0], c[1] - Y[1]); if (q < K.roam[0] || q > K.roam[1] || !gardenWalkable(px, py) || K.half > .5 && !(gardenWalkable(px - 1, py) && gardenWalkable(px + 1, py) && gardenWalkable(px, py - 1) && gardenWalkable(px, py + 1)) || gardenSoilTilled(px, py) || Math.abs(H(c[0], c[1]) - h0) > .3 + q * .28) continue; if (typeof gardenHouseNear === 'function' && gardenHouseNear(c[0], c[1], .5)) continue; const direct = _gbeaClear(Y, c); if (direct) L.push(c); }
  if (!L.length) L.push(Y); _gbea.spots.set(d.uid, { t: now, L }); return L;
}
const _gbeaP = { x: 0, y: 0, about: 'stand', dx: 0, dy: 0, sp: 0 };
/** Where its round has it at a moment. */
function _gbeaRound(b, now) {
  const K = b.K, out = _gbeaP, tod = b.m && b.m.tod, Y = _gbeaYard(b.home); out.sp = 0; if (tod === 'night') { const gap = K.half * 1.5 + .22; out.x = Y[0] + (b.i - (K.n - 1) / 2) * gap * 1.25; out.y = Y[1] + .2 + (b.i % 2) * gap * .5; out.about = 'lie'; return out; }
  const L = _gbeaSpots(b), T = K.slot * 1000 * (.85 + (b.seed % 97) / 97 * .4), t = now + b.seed % 100000, k = Math.floor(t / T), u = (t - k * T) / 1000, pick = (n) => L[gardenHash(b.id + '|' + n) % L.length]; let A = pick(k - 1), B = pick(k);
  const via = _gbeaClear(A, B) ? null : Y, d1 = via ? Math.hypot(via[0] - A[0], via[1] - A[1]) : 0, d2 = via ? Math.hypot(B[0] - via[0], B[1] - via[1]) : Math.hypot(B[0] - A[0], B[1] - A[1]); let s = u * K.speed; if (s < d1 + d2) { const P = via && s < d1 ? A : via || A, Q = via && s < d1 ? via : B, D = via && s < d1 ? d1 : d2; if (via && s >= d1) s -= d1; const q = D ? s / D : 1; out.x = P[0] + (Q[0] - P[0]) * q; out.y = P[1] + (Q[1] - P[1]) * q; out.about = 'walk'; out.sp = K.speed; return out; }
  out.x = B[0]; out.y = B[1]; const w = gardenHash(b.id + '~' + k) % 10; out.about = w < 6 ? 'graze' : w === 9 && K.half > .3 ? 'lie' : 'stand'; return out;
}
function gardenBeastPos(b) { return _gbea.pos.get(b.id) || null; }
function gardenBeastFrame(dt) {
  if (!gardenBeastOn()) return; const L = gardenBeasts(), now = performance.now(), clock = typeof _gdNow === 'function' ? _gdNow() : Date.now(); if (!L.length) return;
  for (const b of L) {
    const R = _gbeaRound(b, clock); let p = _gbea.pos.get(b.id); if (!p) _gbea.pos.set(b.id, p = { x: R.x, y: R.y, yaw: (b.seed % 63) / 10, sp: 0, about: R.about, pin: 0, came: 0, stay: 0 });
    let tx = R.x, ty = R.y, about = R.about, max = Math.max(R.sp * 1.5, b.K.speed * 1.7), face = null; const pd = Math.hypot(_gw.px - p.x, (_gw.py - p.y) * .8), asleep = R.about === 'lie' && b.m.tod === 'night';
    if (now < p.pin) { tx = p.x; ty = p.y; about = p.pinAbout || 'stand'; face = p.face; const room = b.K.half + .42; if (face && pd < room && pd > .01) { const k = (room - pd) * Math.min(1, dt * 2.2) / pd, ax = p.x + (p.x - _gw.px) * k, ay = p.y + (p.y - _gw.py) * k; if (gardenWalkable(Math.floor(ax), Math.floor(ay))) { p.x = tx = ax; p.y = ty = ay; } } }   // (it turns its head to your hand: a step back, not through you)
    else if (!asleep && !_gw.moving && pd < GBEA.come && pd > b.K.half + .75 && gardenBeastRec(b).lv >= 2 && now > p.came && L.every(q => q === b || !(_gbea.pos.get(q.id) || {}).coming)) { const k = (b.K.half + .55) / Math.max(.01, pd), gx = _gw.px + (p.x - _gw.px) * k, gy = _gw.py + (p.y - _gw.py) * k; if (p.coming || _gbeaClear([p.x, p.y], [gx, gy])) { p.coming = now; tx = gx; ty = gy; max = b.K.run; about = 'walk'; } }
    else if (!p.coming && !asleep && pd < b.K.half + 1 && now > (p.off || 0)) { if (!p.stay) p.stay = now; if (now - p.stay < 11000) { tx = p.x; ty = p.y; about = R.about === 'walk' ? 'greet' : R.about; } else { p.stay = 0; p.off = now + 9000; } }   // (somebody beside it: it waits to see what you want)
    else if (p.coming) { if (!_gw.moving && pd <= b.K.half + .8 && now - p.coming < 9000) { tx = p.x; ty = p.y; about = 'greet'; face = [_gw.px, _gw.py]; } else { p.coming = 0; p.came = now + 45000; } }
    if (pd > b.K.half + 1.3) p.stay = 0; if (now >= p.pin) for (const q of L) { if (q === b) continue; const o = _gbea.pos.get(q.id); if (!o) continue; const ax = p.x - o.x, ay = (p.y - o.y) * .8, gap = (b.K.half + q.K.half) * .92, a = Math.hypot(ax, ay); if (a < gap && a > .001) { const k = (gap - a) * Math.min(1, dt * 1.6) / a; if (gardenWalkable(Math.floor(p.x + ax * k), Math.floor(p.y + ay * k / .8))) { p.x += ax * k; p.y += ay * k / .8; } if (Math.hypot(tx - o.x, (ty - o.y) * .8) < gap) { tx = p.x; ty = p.y; if (about === 'walk') about = 'stand'; } } }
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy * .8), far = Math.hypot(p.x - _gw.px, p.y - _gw.py) > 30; if (far || d > 9) { p.x = tx; p.y = ty; p.sp = 0; p.about = about; continue; }
    const v = Math.min(max, d / Math.max(dt, .001)); if (d > .004 && v > .02) { const k = Math.min(1, v * dt / d); p.x += dx * k; p.y += dy * k; const yaw = Math.atan2(dx, dy * .8), w = Math.atan2(Math.sin(yaw - p.yaw), Math.cos(yaw - p.yaw)); if (v > .08) p.yaw += w * (1 - Math.exp(-dt * 4)); p.sp += (v - p.sp) * (1 - Math.exp(-dt * 8)); p.about = 'walk'; }
    else { p.sp *= Math.exp(-dt * 9); p.about = about; if (face) { const yaw = typeof face === 'number' ? face : Math.atan2(face[0] - p.x, (face[1] - p.y) * .8), w = Math.atan2(Math.sin(yaw - p.yaw), Math.cos(yaw - p.yaw)); p.yaw += w * (1 - Math.exp(-dt * 3)); } }
  }
  _gbeaMilkFrame(now);
}
/** A goat and a cow are something you walk round (hens get out of the way). */
function gardenBeastBlocks(x, y) {
  for (const b of _gbea.list) { if (b.K.half < .3) continue; const p = _gbea.pos.get(b.id); if (!p) continue; const hit = (X, Y) => { const dx = X - p.x, dy = (Y - p.y) * .8; if (dx * dx + dy * dy > 1) return false; const s = Math.sin(p.yaw), c = Math.cos(p.yaw), f = dx * s + dy * c, l = dx * c - dy * s; return (f / (b.K.half + .12)) ** 2 + (l / (b.K.r + .1)) ** 2 < 1; }; if (hit(x, y) && !hit(_gw.px, _gw.py)) return true; }
  return false;
}
function _gbeaPin(b, ms, about, face) { const p = _gbea.pos.get(b.id); if (p) { p.pin = performance.now() + ms; p.pinAbout = about; p.face = face == null ? null : face; } }

/* ---------- what you do for them ---------- */
function _gbeaTreat(b) { const I = gardenWallet().items || {}; if (b.fav && I['crop:' + b.fav] >= 1) return b.fav; const l = b.K.likes.filter(p => I['crop:' + p] >= 1); return l.length ? l[gardenHash(b.id + _gdToday()) % l.length] : ''; }
function gardenBeastDo(b, what) {
  const p = _gbea.pos.get(b.id); if (!p || _gbea.milk) return false; const now = performance.now(); if (now < _gbea.wait) return true; const [w, arg] = String(what).split(':'), first = gardenBeastRec(b).trust === 0 && !(b.m && b.m.visit); _gbea.b = b; _gbea.what = w; _gbea.arg = arg || '';
  try { _gw.path = []; Vale3D.face('me', p.x, p.y, 1.2); } catch (e) { /* as you stand */ } const o = { x: p.x, y: p.y, id: b.id + (arg ? ':' + arg : '') };
  if (w === 'milk') return _gbeaMilk(b);
  if (w === 'feed') { _gbea.wait = now + 1500; const flock = b.kind === 'hen' ? _gbea.list.filter(q => q.uid === b.uid) : [b]; for (const q of flock) { _gbeaPin(q, b.kind === 'hen' ? 5200 : 6000, 'eat', q === b ? [_gw.px, _gw.py] : null); _gbeaNote(q, 1, 1); } gardenGrowDo('beastfeed', 1300, o); gardenSfx(b.kind === 'hen' ? 'grain' : 'hay'); setTimeout(() => gardenSfx(b.kind), 1300); _gsoLed('fa.x', { x: 1, n: 1 }); }
  else if (w === 'brush') { _gbea.wait = now + 2300; _gbeaPin(b, 3600, 'greet'); _gbeaNote(b, 2, 1); gardenGrowDo('beastbrush', 2200, o); for (let i = 0; i < 4; i++) setTimeout(() => gardenSfx('brushing'), 150 + i * 480); setTimeout(() => gardenSfx(b.kind), 2300); _gsoLed('fa.x', { x: 1, n: 1 }); }
  else if (w === 'treat') { if (!(gardenHas('crop:' + arg) >= 1)) return true; _gbea.wait = now + 1700; const love = arg === b.fav, fresh = _gbeaNote(b, 4, love ? 2 : 1); _gsoLed('fa.x', { i: { ['crop:' + arg]: -1 }, x: 1, n: 1 }); _gbeaPin(b, 4200, 'eat', [_gw.px, _gw.py]); gardenGrowDo('beasttreat', 1500, o); setTimeout(() => gardenSfx('munch'), 700); if (love && fresh) setTimeout(() => _gbeaSay(`${b.name} stops chewing to look at you. ${String(gardenPlant(arg).name)} it is, from now on.`, 'heart'), 1500); }
  else { _gbea.wait = now + 1300; _gbeaPin(b, 2600, 'greet'); gardenGrowDo('beaststroke', 1300, o); gardenSfx(b.kind); }
  if (first) setTimeout(() => _gbeaSay(`${b.name}. ${b.line}`), 1700); return true;
}
/* ---------- milking: in time with the ring ---------- */
function _gbeaMilk(b) {
  const p = _gbea.pos.get(b.id), now = performance.now(), s = Math.sin(p.yaw), c = Math.cos(p.yaw), Q = gardenMilkMate(b.id), at = (x, y) => (x - p.x) * c - (y - p.y) * .8 * s > 0 ? 1 : -1, side = Q ? -at(Q.A.x, Q.A.y) : at(_gw.px, _gw.py), back = -b.K.half * .32, off = b.K.r + .3;
  const x = p.x + s * back + c * side * off, y = p.y + (c * back - s * side * off) / .8, px = p.x + s * back + c * side * b.K.r * .75, py = p.y + (c * back - s * side * b.K.r * .75) / .8;
  _gbea.milk = { b, t0: now + GBEA.lead, last: 0, n: 0, good: 0, fill: Q ? Q.fill : 0, mate: Q ? Q.w : null, mateAt: now, x, y, px, py, side, bad: 0, hit: 0, q: 0 }; gardenMilkTell(_gbea.milk); try { if (_gwFree(x, y)) { _gw.px = x; _gw.py = y; } Vale3D.face('me', px, py, 60); } catch (e) { /* from here then */ }
  { const a = Math.atan2(x - px, (y - py) * .8) - side * 1.05; try { Vale3D.camSet({ yaw: a, pitch: .34 }); } catch (e) { /* the view as it is */ } } _gbeaPin(b, 60000, 'milk'); gardenGrowDo('beastmilk', 900, { x: p.x, y: p.y, id: b.id }); gardenSfx('pail'); if (!_gdG().seen['fa.how']) { _gdG().seen['fa.how'] = 1; _gbeaSay('Click each time the ring meets the pail.', 'droplet'); } return true;
}
/** How far the ring is from closing: 1 open .. 0 shut, and past it. */
function gardenBeastBeat(now) { const M = _gbea.milk; if (!M) return null; const u = ((now || performance.now()) - M.t0) / GBEA.beat; return u < -1 ? 1 : 1 - (u - Math.floor(u)); }
function _gbeaSqueeze() {
  const M = _gbea.milk, now = performance.now(); if (!M || now < M.t0 - 420) return; if (now - M.last < 210) { M.bad++; return; } M.last = now; const u = (now - M.t0) / GBEA.beat, e = Math.abs(u - Math.round(u)), good = e <= GBEA.good, fair = e <= GBEA.fair; M.n++; M.q = good ? 2 : fair ? 1 : 0; M.hit = now; M.fill = Math.min(1, M.fill + (good ? 1 : fair ? .75 : .35) / GBEA.fill); if (good) { M.good++; M.bad = 0; } else if (!fair) M.bad++; gardenMilkTell(M);
  gardenGrowDo('beastsqueeze', 260, { x: M.px, y: M.py, id: String(M.q), quiet: M.n % 3 !== 1 }); gardenSfx(M.q === 2 ? 'squirt' : 'squirtlow'); if (M.bad === 3) { gardenSfx(M.b.kind); _gbeaSay(`${M.b.name} looks round at you. Slower, on the beat.`); M.bad = 0; }
  if (M.fill >= .995) _gbeaMilkDone(true);
}
function _gbeaMilkDone(full) {
  const M = _gbea.milk; if (!M) return; _gbea.milk = null; const b = M.b; if (!full && !gardenMilkMate(b.id)) coDel('mk.' + b.id); if (full === 'mate') { _gbeaNote(b, 3, 1); gardenSfx('pailfull'); _gbea.wait = performance.now() + 900; } _gbeaPin(b, 1800, 'greet'); try { Vale3D.face('me', b.home.x, b.home.y, .1); Vale3D.camSet({ pitch: null }); } catch (e) { /* free */ } if (!full || full === 'mate') { gardenGrowDo('beastup', 300, { x: M.px, y: M.py, quiet: true }); return; }
  const r = gardenBeastRec(b), sweet = M.good / Math.max(1, M.n) >= .7, n = b.K.milk + (sweet ? 1 : 0) + (r.lv >= 2 ? 1 : 0), item = 'milk:' + b.kind; _gbeaNote(b, 3, sweet ? 2 : 1); _gsoLed('fa.m', { i: { [item]: n }, x: 2, n }); _gdSave(); gardenMilkPaid(M, { [item]: n });
  gardenGrowDo('beastpail', 900, { x: M.px, y: M.py, id: b.kind }); gardenSfx('pailfull'); _gbea.wait = performance.now() + 900; _gbeaSay(`${n} ${b.kind === 'cow' ? '' : 'goat’s '}milk from ${b.name}${sweet ? '. She hardly noticed you.' : '.'}`, 'droplet');
}
function _gbeaMilkFrame(now) { const M = _gbea.milk; if (!M) return; const p = _gbea.pos.get(M.b.id); if (!p || Math.hypot(_gw.px - M.x, _gw.py - M.y) > .75 || now - Math.max(M.last, M.t0) > 7000) _gbeaMilkDone(false); }
function gardenBeastKey(ev, down) {
  const k = ev.key; if (!_gbea.milk) return false; if (k === 'Escape') { if (down) _gbeaMilkDone(false); ev.preventDefault(); return true; } if (k !== 'e' && k !== 'E' && k !== ' ') return false; ev.preventDefault(); if (down && !ev.repeat) _gbeaSqueeze(); return true;
}

/* ---------- the house: muck, milk and cheese ---------- */
const GBEA_CHEESE = Object.freeze({ days: [1, 3, 8], cow: ['Fresh curd cheese', 'Farmhouse cheese', 'Old crumbling cheese'], goat: ['Soft goat’s cheese', 'Goat’s cheese in ash', 'Hard old goat’s cheese'], price: { cow: [30, 46, 78], goat: [34, 52, 88] } });
function gardenBeastCheese(d) { const q = _owAway() ? coGet('fc.' + d.uid) : null, r = _owAway() ? q && q.n > 0 ? { at: q.n * 6e4, of: q.v } : null : _gdG().wd['fa.c.' + d.uid]; if (!r || !r.at) return null; const days = gardenPaceCaskDays(_gdNow() - r.at); let age = -1; GBEA_CHEESE.days.forEach((n, i) => { if (days >= n) age = i; }); return { of: r.of, days, age, name: age < 0 ? '' : GBEA_CHEESE[r.of][age] }; }
function _gbeaSet(d) { const of = gardenBeastKind(d), g = _gdG(); if (gardenHas('milk:' + of) < GBEA.cheese) return true; _gbeaCheeseSet(d.uid, { at: _gdNow(), of }); _gsoLed('fa.c', { i: { ['milk:' + of]: -GBEA.cheese }, n: 1 }); _gdSave(); gardenGrowDo('beastcheese', 1100, { x: d.x + (d.def.w || 1) / 2, y: d.y + (d.def.h || 1) }); gardenSfx('pailfull'); _gbeaSay('Three milk, warmed, pressed and wrapped. A fresh cheese tomorrow, a better one if you can wait.', 'package'); return true; }
function _gbeaTake(d) { const c = gardenBeastCheese(d); if (!c || c.age < 0) return true; _gbeaCheeseSet(d.uid, 0); _gsoLed('fa.c', { i: { [`cheese:${c.of}-${c.age}`]: 1 }, x: 2 + c.age * 2, n: 1 }); _gdSave(); gardenGoodsShare({ [`cheese:${c.of}-${c.age}`]: 1 }, d.x, d.y); gardenGrowDo('beastcheese', 1100, { x: d.x + (d.def.w || 1) / 2, y: d.y + (d.def.h || 1), id: 'take' }); gardenSfx('digfind'); _gbeaSay(`${c.name}, ${c.days} days old. ${['Still weeping a little. Eat it today.', 'It has found its opinion.', 'It smells of cellars and patience.'][c.age]}`, 'package'); return true; }
function _gbeaMuck(d) { const g = _gdG(), day = _gbeaDay(); if (_gbeaMucked(d)) return true; if (!_owAway()) g.wd['fa.k.' + d.uid] = day; coFind('fk.' + day + '.' + d.uid, null, { i: { fertiliser: 2 }, x: 1 }); _gsoLed('fa.k', { i: { fertiliser: 2 }, x: 1, n: 1 }); _gdSave(); gardenGrowDo('beastmuck', 1500, { x: d.x + (d.def.w || 1) / 2, y: d.y + (d.def.h || 1) }); gardenSfx('dig'); setTimeout(() => gardenSfx('hay'), 700); _gbeaSay('Clean straw down. Two bags of compost for the beds.', 'recycle'); return true; }

/* ---------- E ---------- */
function gardenBeastRows(px, py) {
  if (!gardenBeastOn()) return []; const out = [], M = _gbea.milk; if (M) return [{ key: 'beast:milk', act: 'beast', words: 'Squeeze, on the beat', name: M.b.name, icon: 'droplet', src: 'beast:' + M.b.id, x: px, y: py, pri: 9, run: () => { _gbeaSqueeze(); return true; } }];
  let b = null, bd = 9;
  for (const q of gardenBeasts()) { const p = _gbea.pos.get(q.id); if (!p) continue; const dx = px - p.x, dy = (py - p.y) * .8, s = Math.sin(p.yaw), c = Math.cos(p.yaw), f = Math.max(0, Math.abs(dx * s + dy * c) - q.K.half * .8), l = Math.max(0, Math.abs(dx * c - dy * s) - q.K.r * .6), d = Math.hypot(f, l); if (d < bd && d < GBEA.near - .55) { bd = d; b = q; } }
  if (b) {
    const p = _gbea.pos.get(b.id), r = gardenBeastRec(b), row = (what, words, icon, pri) => out.push({ key: 'beast:' + b.id + ':' + what, act: 'beast', words, name: b.name, icon, src: 'beast:' + b.id, x: p.x, y: p.y, promptY: p.y - (b.kind === 'cow' ? 1.9 : b.kind === 'goat' ? 1.4 : .9), pri, run: () => gardenBeastDo(b, what) });
    let pri = 2.4; const put = (what, words, icon) => { row(what, words, icon, pri); pri -= .35; }; if (!r.fed) put('feed', b.kind === 'hen' ? 'Scatter some grain' : `Feed ${b.name}`, 'wheat'); if (b.K.milk && gardenMilkMate(b.id)) row('milk', `Milk ${b.name} from the other side`, 'droplet', 3); else if (b.K.milk && r.fed && !r.milked) put('milk', `Milk ${b.name}`, 'droplet'); if (!r.brushed && b.kind !== 'hen') put('brush', `Brush ${b.name}`, 'sparkles'); if (!r.treated) { const t = _gbeaTreat(b); if (t) put('treat:' + t, `Give ${b.name} ${_gdA(String(gardenPlant(t).name).toLowerCase())}`, 'apple'); } put('stroke', `Stroke ${b.name}`, 'hand');
  }
  const vis = _gbea.list.length && _gbea.list[0].m && _gbea.list[0].m.visit; if (!vis) { const seen = new Set(); for (const q of _gbea.list) { const d = q.home; if (seen.has(d.uid)) continue; seen.add(d.uid); const w = d.def.w || 1, fx = d.x + w / 2, fy = d.y + (d.def.h || 1); if (Math.hypot(Math.max(0, Math.abs(fx - px) - w / 2 + .3), (fy - py) * 1.1) > 1.15) continue; let pri = b ? .3 : 1.2;
    const row = (k, words, icon, run) => { out.push({ key: 'beasth:' + d.uid + k, act: 'beast', words, icon, src: 'b2:' + d.uid, x: fx, y: fy, pri, run }); pri -= .3; }, of = q.kind;
    if (of === 'hen') { const ci = gardenCollectInfo(d.uid, q.m); if (ci && ci.ready) row('egg', 'Collect the eggs', 'egg', () => { gardenGrowDo('pick', 700, { x: fx, y: fy }); gardenSfx('hen'); const r = gardenCollect(d.uid); if (r && r.msg) _gbeaSay(r.msg + '.', 'egg'); return true; }); }
    else { const c = gardenBeastCheese(d); if (c && c.age >= 0) row('take', `Take the cheese (${c.days} days old)`, 'package', () => _gbeaTake(d)); else if (c) row('see', 'The cheese is setting', 'package', () => { _gbeaSay('Wrapped in a cloth on the shelf. Tomorrow.', 'package'); return true; }); else if (gardenHas('milk:' + of) >= GBEA.cheese) row('set', 'Set three milk for cheese', 'package', () => _gbeaSet(d)); }
    if (!_gbeaMucked(d)) row('muck', 'Muck out', 'recycle', () => _gbeaMuck(d)); } }
  return out;
}
/* a friend did something for one of them: the same animal stands still here, and at home it counts */
if (typeof document !== 'undefined') document.addEventListener('opendash:grow', (e) => { const d = e.detail; if (!d || d.me || !/^beast/.test(String(d.do)) || !gardenBeastOn()) return; let b = null, bd = 2.6; for (const q of gardenBeasts()) { const p = _gbea.pos.get(q.id); if (!p) continue; const h = Math.hypot(p.x - d.x - .5, p.y - d.y - .5); if (h < bd) { bd = h; b = q; } } if (!b) return;
  const w = String(d.do).slice(5); _gbeaPin(b, w === 'milk' || w === 'squeeze' ? 4000 : 3200, w === 'feed' || w === 'treat' ? 'eat' : w === 'milk' || w === 'squeeze' ? 'milk' : 'greet'); if (b.m && b.m.visit) return; if (w === 'feed') _gbeaNote(b, 1, 1); else if (w === 'brush') _gbeaNote(b, 2, 1); else if (w === 'treat') _gbeaNote(b, 4, 1); });

/* ---------- milk and cheese as things ---------- */
function gardenBeastItemName(item) { const s = String(item || ''); if (s === 'milk:cow') return 'Pail of milk'; if (s === 'milk:goat') return 'Pail of goat’s milk'; const q = /^cheese:(cow|goat)-([012])$/.exec(s); return q ? GBEA_CHEESE[q[1]][+q[2]] : ''; }
function gardenBeastItemPrice(item) { const s = String(item || ''); if (s === 'milk:cow') return 8; if (s === 'milk:goat') return 10; const q = /^cheese:(cow|goat)-([012])$/.exec(s); return q ? GBEA_CHEESE.price[q[1]][+q[2]] : 0; }
function gardenBeastItemSvg(item, px) {
  const s = String(item || ''), open = `<svg class="gd-ico" viewBox="-20 -34 40 38" width="${px || 40}" height="${px || 40}" aria-hidden="true" focusable="false"><ellipse cx="0" cy="-1" rx="16" ry="3" fill="#3a2a18" opacity=".2"/>`;
  if (/^milk:(cow|goat)$/.test(s)) return open + `<path d="M-13 -24L-10 -2Q0 1 10 -2L13 -24Z" fill="#a9b2b5"/><path d="M5 -25L4 -.6Q8 -1 10 -2L13 -24Z" fill="#7f8a8f"/><path d="M-12.4 -19Q0 -16 12.4 -19M-11 -8Q0 -5 11 -8" stroke="#6d777c" stroke-width="1.4" fill="none"/><ellipse cx="0" cy="-24" rx="13" ry="3.6" fill="#8b969b"/><ellipse cx="0" cy="-23.4" rx="11" ry="2.7" fill="${s === 'milk:goat' ? '#fbf6ea' : '#f8efd6'}"/><path d="M-13 -25Q0 -42 13 -25" stroke="#6d777c" stroke-width="1.6" fill="none"/><circle cx="-4" cy="-23.6" r="1" fill="#fff"/><circle cx="2" cy="-23" r="1.3" fill="#fff"/></svg>`;
  const q = /^cheese:(cow|goat)-([012])$/.exec(s); if (!q) return ''; const a = +q[2], g = q[1] === 'goat', rind = g ? ['#f7f1e2', '#8e8f8c', '#b9a98a'][a] : ['#f6ecd0', '#d9a441', '#9a6a3a'][a], cut = g ? ['#fffaf0', '#fbf6ea', '#efe2c0'][a] : ['#fff8e4', '#f3cf78', '#e6b45c'][a];
  return open + `<path d="M-15 -16V-6Q-15 0 0 0T15 -6V-16Z" fill="${rind}"/><ellipse cx="0" cy="-16" rx="15" ry="5.6" fill="${rind}"/><path d="M0 -16L15 -16V-6Q14 -2 6 -.6Z" fill="#2a1c10" opacity=".12"/><path d="M0 -17L13 -20.4Q16 -17.500 14.600 -14.500L14.600 -5L0 -8Z" fill="${cut}"/><path d="M0 -17L14.800 -15" stroke="#7a5a2c" stroke-width=".5" opacity=".5"/>${a ? `<circle cx="7" cy="-11.500" r="1.300" fill="${rind}"/><circle cx="11" cy="-8.500" r=".9" fill="${rind}"/>` : '<path d="M-13 -12Q-6 -8 0 -9" stroke="#d8cba8" stroke-width="1" fill="none"/>'}</svg>`;
}
if (typeof gardenB2PocketAdd === 'function') { gardenB2PocketAdd({ c: 'fa-milk', re: /^milk:(cow|goat)$/, tab: 'food', stack: 20 }); gardenB2PocketAdd({ c: 'fa-cheese', re: /^cheese:(cow|goat)-[012]$/, tab: 'food', stack: 10 }); }
if (typeof _gsSfx !== 'undefined') Object.assign(_gsSfx, {
  hen: (c, o, t, R) => { let u = t; for (let i = 0; i < 3 + (R() * 3 | 0); i++) { _gsTone(c, o, u, { type: 'sawtooth', f: _gsJ(R, 620, .12), f2: 430, d: .06, a: .006, peak: .05, lp: 1900 }); u += .11 + R() * .07; } _gsTone(c, o, u, { type: 'sawtooth', f: _gsJ(R, 700, .1), f2: 980, d: .2, a: .02, peak: .06, lp: 2300 }); },
  goat: (c, o, t, R) => { const f = _gsJ(R, 330, .12); for (let i = 0; i < 9; i++) _gsTone(c, o, t + i * .062, { type: 'sawtooth', f: f * (1 + (i % 2) * .09 - i * .012), d: .06, a: .008, peak: .075 * (1 - i * .07), lp: 1500 }); },
  cow: (c, o, t, R) => { const f = _gsJ(R, 118, .08); _gsTone(c, o, t, { type: 'sawtooth', f: f * .86, f2: f * 1.22, d: .55, a: .14, peak: .1, lp: 520 }); _gsTone(c, o, t + .5, { type: 'sawtooth', f: f * 1.22, f2: f * .8, d: .75, a: .05, peak: .11, lp: 640 }); _gsTone(c, o, t, { type: 'triangle', f: f * .5, d: 1.2, a: .2, peak: .06 }); },
  hay: (c, o, t, R) => { for (let i = 0; i < 4; i++) _gsHiss(c, o, t + i * .11 + R() * .03, { type: 'highpass', f: _gsJ(R, 2600, .25), q: .5, a: .02, d: .12, peak: .06 }); },
  grain: (c, o, t, R) => { for (let i = 0; i < 16; i++) _gsTone(c, o, t + .22 + R() * .4, { type: 'triangle', f: _gsJ(R, 2300, .4), d: .014, a: .001, peak: .025 }); },
  brushing: (c, o, t, R) => { _gsHiss(c, o, t, { type: 'bandpass', f: _gsJ(R, 1700, .15), f2: 1100, q: .5, a: .08, d: .26, peak: .07 }); },
  munch: (c, o, t, R) => { for (let i = 0; i < 5; i++) _gsHiss(c, o, t + i * .24, { type: 'lowpass', f: _gsJ(R, 1500, .3), q: .9, a: .004, d: .07, peak: .1 }); },
  pail: (c, o, t) => { for (const [f, p] of [[640, .1], [1510, .06], [2380, .03]]) _gsTone(c, o, t, { f, d: .35, a: .001, peak: p }); },
  squirt: (c, o, t, R) => { const u = _gbea.milk ? _gbea.milk.fill : .5; _gsHiss(c, o, t, { type: 'bandpass', f: 3600 - u * 1700, f2: 2300 - u * 1100, q: 1.2, a: .012, d: .15, peak: .13 }); if (u < .5) _gsTone(c, o, t + .05, { f: _gsJ(R, 1500, .02), d: .16, a: .002, peak: .045 * (1 - u * 2) }); },
  squirtlow: (c, o, t) => { _gsHiss(c, o, t, { type: 'bandpass', f: 1300, f2: 700, q: .9, a: .02, d: .1, peak: .08 }); },
  pailfull: (c, o, t, R) => { for (let i = 0; i < 3; i++) _gsHiss(c, o, t + i * .13, { type: 'lowpass', f: _gsJ(R, 700, .2), f2: 300, q: 2, a: .03, d: .16, peak: .12 }); _gsTone(c, o, t + .1, { f: 420, d: .3, a: .002, peak: .05 }); },
});
