/* ============================================================
   ONE STICK, EVERYBODY'S PETS. (Multiplayer first, 2 Jan 2027.) With a friend about, a stick you throw is for both your pets: they race for it, whoever is there first has it and brings
   it to you. So you can throw for a friend's pet as well as your own.
   WHO DECIDES: the page that throws says where it lands; each page runs its own pet; the host's order says which was first (two rows, both gone by themselves):
     bo.stick.<who>.<n>,<x>,<y>   thrown (tenths of a cell)          sk.<who>-<n>   the slot of whoever's pet has it, plus one; then n + 10 when it has been brought
     gardenStickThrow() -> true when it was one for two      gardenStickFor(P)   is this a friend's pet that would run?      gardenStickGoal(P)   where my pet is going because of it
     gardenSticks()   [{ id, w, x, y, t0, pet: {x, y} | null, home }] for the picture (57i-stick.js in src/vale3d)
   ============================================================ */
const _gstk = { n: 0, at: new Map(), run: null };
const _gstkPet = (w) => { if (w === _gfsSlot()) return gpPetAway() ? null : gpPetMe(); const A = _gll.actors.get(w); return A && A.pp || null; };
coOn('sk', { ok: (t, q, w) => /^\d-\d{1,4}$/.test(t) && q.o === 'set' && (q.n === w + 1 || q.n === w + 11) && !(q.n < 11 && coGet('sk.' + t)) });
function gardenStickFor(P) { if (!coLinked()) return false; for (const A of _gll.actors.values()) if (A.pp === P) return true; return false; }
function gardenStickThrow() {
  if (!coLinked() || _ga.fetch || _gw.boat || _grm.on || ![..._gll.actors.keys()].some(w => _gstkPet(w) && gardenFriendHere(_gll.actors.get(w)))) return false; if (_gstk.at.size && [..._gstk.at.values()].some(s => s.w === _gfsSlot() && performance.now() - s.t0 < 1500)) return true;
  const h = typeof _gmv !== 'undefined' && Number.isFinite(_gmv.h) ? _gmv.h * Math.PI / 180 : 0; let p = null; for (const [r, a] of [[6, 0], [6, .5], [6, -.5], [4, 0], [4, 1], [4, -1], [2.5, 2], [2.5, -2], [2, Math.PI]]) { const x = _gw.px + Math.cos(h + a) * r, y = _gw.py + Math.sin(h + a) * r / .8; if (_ptwFree(x, y) && _gwFree(x, y)) { p = [x, y]; break; } } if (!p) return false;
  const n = _gstk.n = _gstk.n % 9000 + 1, w = _gfsSlot(); try { Vale3D.face('me', p[0], p[1], 1.2); Vale3D.act('throwstick', 1.2); } catch (e) { /* as you stand */ } gardenSfx('swing'); coBoth('stick', [w, n, Math.round(p[0] * 10), Math.round(p[1] * 10)].join(',')); _gstkLand(w, n, p[0], p[1]); return true;
}
function _gstkLand(w, n, x, y) { const id = w + '-' + n, s = { id, w, x, y, t0: performance.now(), home: 0 }; _gstk.at.set(id, s); const P = _gstkPet(_gfsSlot()); if (!P || P.wow || Math.hypot(P.x - x, P.y - y) >= 22) return; _gstk.run = s;
  try { if (P.clipH) P.clipH.stop(true); P.clipH = null; petClipStop(P.root); if (typeof _plPropsDrop === 'function') _plPropsDrop(P); } catch (e) { /* it gets up all the same */ } P.lifeCur = null; P.lifeHold = 0; P.busy = 0; P.cb = null; P.tx = null; P.perch = null; }   // (whatever it was at, it drops it: a stick!)
coBothOn('stick', (v, r) => { const a = String(v).split(',').map(Number); if (a.length === 4 && a.every(Number.isFinite) && a[0] === r.w && !_gstk.at.has(a[0] + '-' + a[1])) _gstkLand(a[0], a[1], a[2] / 10, a[3] / 10); });
const _gstkWho = (w) => (w === _gfsSlot() ? { x: _gw.px, y: _gw.py } : _gll.actors.get(w));
/** My own pet, and the stick it is after: out to it, and when it was first, back to whoever threw. */
function gardenStickGoal(P) {
  const s = _gstk.run; if (!s || !P || !P.me) return null; const now = performance.now(), r = coGet('sk.' + s.id), mine = _gfsSlot() + 1, to = _gstkWho(s.w); if (now - s.t0 > 20000 || !to || r && r.n !== mine) { _gstk.run = null; return null; } if (now - s.t0 < 900) return { x: P.x, y: P.y, near: 10 };
  if (!r) { if (Math.hypot(P.x - s.x, P.y - s.y) < .3) coSet('sk.' + s.id, mine, { ttl: 40 }); return { x: s.x, y: s.y, near: .1, run: true }; }
  if (Math.hypot(P.x - to.x, (P.y - to.y) * .8) < .95) { _gstk.run = null; coSet('sk.' + s.id, mine + 10, { ttl: 12 }); _gstkHome(s, P); return null; } return { x: to.x + .55, y: to.y + .2, near: .12, run: true };
}
/** It is at the feet of whoever threw: a word for everybody, and the day's reward, said by the page whose pet it was. */
function _gstkHome(s, P) {
  try { if (P.root && petClipDef('petted')) petClipRun(P.root, 'petted'); petBondGive('play'); } catch (e) { /* it just sits */ } const who = [..._gll.actors.keys()].filter(w => w === s.w || _gstkPet(w)); gardenWin({ game: 'fetch', round: _gdUid('st'), good: .6, won: true, with: who, tell: true });
}
function gardenSticks() {
  const out = [], now = performance.now(); for (const [id, s] of _gstk.at) { const r = coGet('sk.' + id), age = now - s.t0; if (age > 24000 || s.home && now - s.home > 6000) { _gstk.at.delete(id); continue; } let pet = null; if (r && r.n > 10) { if (!s.home) { s.home = now; const A = _gstkWho(s.w); s.hx = A ? A.x + .35 : s.x; s.hy = A ? A.y + .2 : s.y; } } else if (r) pet = _gstkPet(r.n - 1); out.push({ id, w: s.w, x: s.home ? s.hx : s.x, y: s.home ? s.hy : s.y, age: age / 1000, pet, home: !!s.home }); } return out;
}
