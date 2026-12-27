/* ============================================================
   A NOSE FOR IT (team GROW, Fleetwater 4.0). A pet that sniffs or digs by nature (97-pets-0kit.js persona.acts: a dog, a badger, a pig ...) smells what
   lies in the ground. While you stand or stroll it lifts its head, trots to the place, scratches there and looks back at you. A hidden place it has
   shown is hidden no more. It goes no further than you would call it back from, and not again for a while. By the pet's nature, never by its name.
     gardenNoseFound(key)   has your pet shown you this place today (94-garden-grow-f5dig.js gardenDigSpots asks)
   ============================================================ */
const _gnose = { on: null, cool: 0, seen: new Set(), day: '' };
const GNOSE = Object.freeze({ far: 10, every: 38000, wait: 9000, acts: /^(sniff|dig)$/ });
function gardenNoseFound(key) { return _gnose.seen.has(key); }
function _gnoseKind(P) { const id = (P && P.look && (P.look.species || P.look.sp || P.look.id)) || (P && P.species) || ''; try { const K = typeof petSpecies === 'function' ? petSpecies(id) : typeof PET_SPECIES !== 'undefined' ? PET_SPECIES.find(s => s.id === id) : null; return !!K && ((K.persona && K.persona.acts) || []).some(a => GNOSE.acts.test(a)); } catch (e) { return false; } }
function gardenNoseGoal(P) {
  const now = performance.now(), day = _gdToday(); if (_gnose.day !== day) { _gnose.day = day; _gnose.seen.clear(); } let N = _gnose.on; if (!N && now < _gnose.cool) return null; if (typeof gardenDigSpots !== 'function' || !gardenDigOn() || (typeof _wd !== 'undefined' && _wd.talk)) { _gnose.on = null; return null; }
  const d = (a, x, y) => Math.hypot(a.x - x, (a.y - y) * .8); if (!N) {
    _gnose.cool = now + 1500; if (!_gnoseKind(P)) { _gnose.cool = now + 20000; return null; } let b = null, bd = GNOSE.far; for (const s of gardenDigSpots()) { if (_gnose.seen.has(s.key) && !s.hidden && now < (_gnose.last || 0)) continue; const q = d(s, _gw.px, _gw.py) - (s.hidden ? 3 : 0); if (q < bd && q > 1) { bd = q; b = s; } } if (!b) return null; let way = true; for (let i = 1; i < 12; i++) if (!gardenWalkable(Math.floor(P.x + (b.x - P.x) * i / 12), Math.floor(P.y + (b.y - P.y) * i / 12))) { way = false; break; } if (!way) return null;
    N = _gnose.on = { s: b, t: now + 900, step: 'lift' }; try { _glPetMark(P, 'bang'); } catch (e) { /* the head is enough */ } gardenSfx('petsniff'); return { x: P.x, y: P.y, near: 999 }; }
  const over = () => { _gnose.on = null; _gnose.cool = now + GNOSE.every; _gnose.last = now + 240000; return null; }; if (d(N.s, _gw.px, _gw.py) > GNOSE.far + 5 || _gdigTaken(N.s.key) || _gdig.pits.has(N.s.cx + ',' + N.s.cy)) return over();
  if (N.step === 'lift') { if (now < N.t) return { x: P.x, y: P.y, near: 999 }; N.step = 'go'; N.t = now + 9000; } const side = P.x < N.s.x ? -.55 : .55, at = { x: N.s.x + side, y: N.s.y + .1, near: 10, fast: true };
  if (N.step === 'go') { if (Math.hypot(P.x - at.x, (P.y - at.y) * .8) > .5) { if (now > N.t) return over(); return at; } N.step = 'show'; N.t = now + GNOSE.wait; N.k = 0; _gnose.seen.add(N.s.key); _gdig.nearT = 0; _gdig.at = ''; if (!_gdG().seen['gn.how']) { _gdG().seen['gn.how'] = 1; _gdSaveQuiet(); gardenToast('Your pet smells something in the ground there.', { icon: 'paw-print' }); } }
  if (now > N.t) return over(); if (now > (N.k || 0)) { N.k = now + 2100; try { if (typeof P.setAct === 'function') P.setAct('dig'); else _glPetSniff(P); } catch (e) { /* it only stands there */ } gardenSfx('petscratch'); if (window.Vale3D && Vale3D.fx) try { const V = Vale3D; for (let i = 0; i < 3; i++) setTimeout(() => V.fx('soil', { x: N.s.x + side * .4, y: V.height(N.s.x, N.s.y) + .06, z: N.s.y * .8, n: 5, w: .3, up: 1.6, dir: [side > 0 ? 1 : -1, 0, .2] }), i * 260); } catch (e) { /* no dust */ } }
  return Object.assign(at, { near: 16, fast: false });
}
if (typeof gardenLifePetGoal === 'function') {
  const _gnoseGoal0 = gardenLifePetGoal;
  gardenLifePetGoal = function (P, dt) { const g = _gnoseGoal0(P, dt); if (g) { _gnose.on = null; return g; } if (!P || typeof _gw === 'undefined' || !_gw.on) return null; try { return gardenNoseGoal(P); } catch (e) { if (!_gnose.err) { _gnose.err = 1; console.error('[garden nose]', e); } return null; } };   // eslint-disable-line no-func-assign
}
if (typeof _gsSfx !== 'undefined') Object.assign(_gsSfx, {
  petsniff: (c, o, t, R) => { for (let i = 0; i < 4; i++) _gsHiss(c, o, t + i * .13 + R() * .02, { type: 'bandpass', f: _gsJ(R, 1900, .15), q: 1.2, a: .02, d: .07, peak: .07 }); },
  petscratch: (c, o, t, R) => { for (let i = 0; i < 5; i++) _gsHiss(c, o, t + i * .11 + R() * .03, { type: 'lowpass', f: _gsJ(R, 900, .3), q: 1, a: .004, d: .08, peak: .13 }); },
});
