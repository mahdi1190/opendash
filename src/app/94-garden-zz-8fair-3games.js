/* ============================================================
   THE TRAVELLING FAIR, the quick games (FUN-ROADMAP Phase 7, step 1): played in the world, at the piece, with a small strip at the foot
   of the stage (a meter, a plain line the first time, "Stop playing"). Space or E (hold and let go, or a press), or a pointer press;
   the arrows aim; Escape stops. The fair's own keys take these while a game is on, so walking and the act system never see them.
     the carousel     free, three turns (about 45 s): your figure steps up, and is drawn riding a horse in your own look
     the coconut shy  three balls: pick a coconut, let go in the gold; a good throw knocks it down, a near one makes it wobble
     ring-toss        five rings: a marker swings over the bottles; press over one
     hook-a-duck      one duck: press as one comes under the hook (everybody wins: a number underneath)
     the strength bell one swing: press at the top of the bar; the puck flies up the scale (10 rings the bell)
   PRIZES. The first go of each fair day at each game gives a prize of the tier the go earned (the visit's season set, FAIR_PRIZES), once,
   by ledger key (gpGrant 'fair.<vn>.<game>.<day>': two devices give it once); later goes give 1 XP (inside the day's XP). No coins
   from any game. The first BELL! of a fair gives the bell medal; the first ride with a friend the ride ribbon.
   Everything that moves on its own (the horses, the ducks) comes from the host's shared clock (`ac`), so two screens agree.
   ============================================================ */
const _gfg = { play: null, el: null, keys: false, riding: null, horses: new Map(), nutsDown: 0, nutsAt: 0, nutAnim: new Map(), puck: null, duckLift: null, board: new Map(), booth: null, throwS: null, hold: false };
/* ---------- the shared clock: the host's ambient phase (ms), the same on every screen ---------- */
// (read from the shared clock four times a second and run on between: the horses and ducks ask every frame, and asking makes a new array)
const _gfgCk = { at: -1e9, v: 0, rate: 1 };
function _gfgClock() {
  const now = performance.now();
  if (now - _gfgCk.at < 250) return _gfgCk.v + (now - _gfgCk.at) * _gfgCk.rate;
  let v = now, rate = 1;
  try {
    const m = _gfa.m || gardenHere();
    if (m && m.visit) { const r = typeof _gtr !== 'undefined' ? _gtr.received : null; if (r && r.fid === String(m.visit.fid)) { v = r.phase + (r.rate ? now - r.at : 0); rate = r.rate ? 1 : 0; } }
    else { const L = window.GardenNative && GardenNative.active() && GardenNative.lighting(), c = L && L.ambientClock ? L.ambientClock() : null; if (c) { v = c[0]; rate = c[1] ? 1 : 0; } }
  } catch (e) { /* the page's own */ }
  if (rate) v = gardenSeconds() * 1000;   // (running: the clock both friends share; standing still, for less movement: where it stood)
  _gfgCk.at = now; _gfgCk.v = v; _gfgCk.rate = rate; return v;
}
const GFA_TURN_MS = 15000;
function _gfgAngle() { return (_gfgClock() % GFA_TURN_MS) / GFA_TURN_MS * Math.PI * 2; }
/* ---------- the moving parts' frames (each sprite's update: nothing when you are far off) ---------- */
function gardenFairFrame(dt) { void dt; _gfgPlayFrame(); }
const _gfgHp = { x: 0, y: 0, front: false, dir: 1, a: 0 };   // (one horse's place, reused every frame)
function gardenFairHorseFrame(i, r, S) {
  if (!_gfa.near) return;
  const P = _gfa.P, turning = !!P && P.phase === 'open', ang = turning ? _gfgAngle() : (S._gfgA != null ? S._gfgA : 0.3);
  S._gfgA = ang;
  const h = _gfHorsePos(i, ang, _gfgHp), cw = GARDEN_WORLD.cellW, ch = GARDEN_WORLD.cellH;
  S.x = r.x + h.x / cw; S.y = r.y + h.y / ch;
  S.lift = turning ? Math.round((5 + 5 * Math.sin(ang * 2 + i * Math.PI / 2)) * 10) / 10 : 3;
  // (it faces the way it goes: left across the front, right across the back; a little smaller at the back)
  const k = h.front ? 1 : 0.9, key = (h.dir > 0 ? 2 : 0) + (h.front ? 1 : 0);
  if (S._gfgKey !== key && S.node) { const g = S.node.querySelector('[data-h]'); if (g) { g.setAttribute('transform', `scale(${h.dir > 0 ? -k : k} ${k})`); S._gfgKey = key; } }
  // (its rider, if it has one: just in front of it, on the same lift, turned the same way; its depth taken from the horse's own drawn
  // depth, which moves on only when the horse crosses a third of a row: a depth from the horse's place put the rider behind it)
  const RR = _gfgRiders.size ? _gfgRiders.get(i) : null;
  if (RR) {
    const R = RR.S, W = GARDEN_WORLD, hd = S.node && S.node._native && S.node.target ? S.node.target.depth : NaN;
    R.x = S.x; R.y = S.y + 0.004; R.z = (Number.isFinite(hd) ? (hd - W.sky) / W.cellH : S.y) + 0.03; R.lift = S.lift;
    if (R._gfgKey !== key && R.node) { const g = R.node.querySelector('[data-h]'); if (g) { g.setAttribute('transform', `scale(${h.dir > 0 ? -k : k} ${k})`); R._gfgKey = key; } } }
}
function gardenFairDuckFrame(i, r, S) {
  if (!_gfa.near) return;
  const t = _gfgClock() / 6000 * Math.PI * 2 + i * Math.PI / 3, cw = GARDEN_WORLD.cellW, ch = GARDEN_WORLD.cellH;
  const x = Math.cos(t) * 31, y = -20.6 + Math.sin(t) * 2.2;   // (round the trough, on the water between its back rim and its front rim)
  S.x = r.x + x / cw; S.y = r.y + y / ch;
  S.z = r.y - 0.35 + Math.sin(t) * 0.25;   // (between the water behind and the trough's front wall)
  const up = _gfg.duckLift && _gfg.duckLift.i === i ? Math.max(0, 1 - Math.abs((performance.now() - _gfg.duckLift.t0) / 1000 - 1)) : 0;
  S.lift = Math.round(up * 16 * 10) / 10;
}
function gardenFairPuckFrame(r, S) {
  const B = GFA_BELL, P = _gfg.puck; let h = 0;
  if (P) { const t = (performance.now() - P.t0) / 1000, top = P.n / 10; h = t < 0.5 ? top * Math.sin(t / 0.5 * Math.PI / 2) : t < 1.6 ? top * Math.max(0, 1 - (t - 0.5) / 1.1) : 0; if (t > 1.7) _gfg.puck = null; }
  S.lift = Math.round((-B.scaleBot - 4 + h * (B.scaleBot - B.scaleTop - 6)) * 10) / 10;
  void r;
}
function gardenFairNutFrame(i, r, S) {
  const down = (_gfg.nutsDown >> i) & 1, A = _gfg.nutAnim.get(i);
  let lift = 29, op = 1;
  if (A) { const t = (performance.now() - A.t0) / 1000; if (A.kind === 'fall') { lift = 29 - Math.min(29, t * t * 90); op = t > 1.4 ? 0 : 1; if (t > 1.6) _gfg.nutAnim.delete(i); } else if (t > 0.6) _gfg.nutAnim.delete(i); }
  else if (down) op = 0;
  S.lift = lift;
  const show = op > 0 ? '1' : '0'; if (S.node && S._gfgOp !== show) { S._gfgOp = show; try { if (S.node.target && S.node.target.setAlpha) S.node.target.setAlpha(+show); else S.node.setAttribute('opacity', show); } catch (e) { /* drawn as it is */ } }
  // (a near miss: it rocks in its cup for a moment)
  if (S._gfgX0 == null) S._gfgX0 = S.x;
  const wob = A && A.kind === 'wobble' ? Math.sin((performance.now() - A.t0) / 45) * 0.05 * Math.max(0, 1 - (performance.now() - A.t0) / 600) : 0;
  S.x = S._gfgX0 + wob;
  void r;
}
/* ---------- riders on the horses: you (and friends, -4live.js) ---------- */
function gardenFairRiderOf(i) {
  const slot = _gfg.horses.get(i); if (slot == null) return '';
  let av = null;
  try { if (slot === 'me') av = typeof _gplAvatar === 'function' ? _gplAvatar() : null; else if (typeof _gll !== 'undefined' && _gll.actors) { const A = _gll.actors.get(slot); av = A && A.a; } } catch (e) { av = null; }
  return gardenFairRiderSvg(av);   // (no look saved: the figure's own defaults, as the walker draws it)
}
function gardenFairRiderSig(i) { const s = _gfg.horses.get(i); return s == null ? '' : String(s); }
// A rider is a sprite of its own, made when they get on and following its horse every frame (gardenFairHorseFrame): a horse's drawing is
// made once and changing it later did not show (in the sandbox the rider's markup was in the horse's node, and nothing was drawn).
const _gfgRiders = new Map();   // horse → { S, sig }
// (Where riders cannot be drawn, you and friends stay in sight beside the carousel instead of vanishing: in the native world a rider
// sprite was made in the right place, at the right depth, with the right drawing, and nothing showed. Tried: inside the horse's drawing, the walker's figure, a sprite of its own, its own depth.)
function _gfgRidersDrawn() { return !(window.GardenNative && typeof GardenNative.active === 'function' && GardenNative.active()); }
function _gfgRiderSprite(i) {
  const sig = _gfgRidersDrawn() ? gardenFairRiderSig(i) : '', had = _gfgRiders.get(i);
  if (had && had.sig === sig) return had.S;
  if (had) { try { had.S.remove(); } catch (e) { /* gone */ } _gfgRiders.delete(i); }
  if (!sig) return null;
  const H = _gfaSpr('carousel:horse' + i), R = gardenFairRiderOf(i); if (!H || !R) return null;
  const S = wdSprite({ id: 'gfa-rider' + i, x: H.x, y: H.y + 0.004, still: false, ground: false, hit: 0, svg: `<g data-h="1">${R.body}${R.leg}</g>`, lift: H.lift || 0, update: () => {} });
  _gfgRiders.set(i, { S, sig }); return S;
}
function _gfgRedrawHorse(i) { _gfgRiderSprite(i); }
function _gfgRidersAll() { for (let i = 0; i < 8; i++) _gfgRiderSprite(i); }
function _gfgRidersOff() { for (const R of _gfgRiders.values()) { try { R.S.remove(); } catch (e) { /* gone */ } } _gfgRiders.clear(); }
/** Your own figure out of sight while you ride (it is drawn on the horse): alpha on the walker's node. */
function _gfgMeAlpha(a) { try { const n = _gw && _gw.node; if (!n) return; if (n.target && typeof n.target.setAlpha === 'function') n.target.setAlpha(a); else n.setAttribute('opacity', String(a)); } catch (e) { /* drawn as it is */ } }
/** Which horse is passing the step now (the nearest to the front right of the ring, free). */
function _gfgHorseAtStep() {
  const ang = _gfgAngle(); let best = -1, bd = 9;
  for (let i = 0; i < 8; i++) { if (_gfg.horses.has(i)) continue; const h = _gfHorsePos(i, ang), d = Math.abs(Math.atan2(Math.sin(h.a - Math.PI * 0.38), Math.cos(h.a - Math.PI * 0.38))); if (d < bd) { bd = d; best = i; } }
  return best;
}
function _gfgRideStart(cur, spot) {
  const P = _gfa.P; if (!P || P.phase !== 'open') { wdWhisper('The carousel is shut just now. Rides from ten in the morning.', 4500); return; }
  if (_gfg.riding) return;
  const want = _gfgHorseAtStep(); if (want < 0) { wdWhisper('Every horse is taken! Wait for the next turn.', 4000); return; }
  if (typeof gardenFairLiveRide === 'function' && gardenFairLiveRide(want)) { _gfg.riding = { pending: true, t0: performance.now(), spot }; return; }   // (a friend's garden: the host hands out the horses)
  _gfgRideOn(want, spot);
}
function _gfgRideOn(i, spot) {
  _gfg.riding = { i, t0: performance.now(), spot, turns: FAIR_GAMES.carousel.turns };
  _gfg.horses.set(i, 'me'); _gfgRedrawHorse(i); if (_gfgRidersDrawn()) _gfgMeAlpha(0);
  try { gardenSfx('step'); } catch (e) { /* quiet */ }
  const m = _gfa.m || gardenHere(), W = _wdG(), k = 'fa.ride.' + m.today, n = (Number(W[k]) || 0) + 1; W[k] = n; _wdSave();
  if (n === 1) { try { gpPay('fair-ride', { xp: 1 }); } catch (e) { /* fine */ } }
  // with a friend on the next horse: the ride ribbon, once
  if (typeof _gll !== 'undefined' && _gll.actors && [..._gfg.horses.values()].some(v => v !== 'me')) _gfgPrizeOnce('fair.ride-ribbon', FAIR_MEDALS.ride, 'The first ride with a friend');
  _gfgStrip({ game: 'carousel', title: 'The carousel', how: 'Round three times. Click or press Escape to get off.', noMeter: true });
}
function _gfgRideOff(quiet) {
  const R = _gfg.riding; if (!R) return;
  _gfg.riding = null;
  if (R.i != null) { _gfg.horses.delete(R.i); _gfgRedrawHorse(R.i); }
  _gfgMeAlpha(1);
  if (typeof gardenFairLiveOff === 'function') gardenFairLiveOff(R.i);
  try { if (_ga.cur && _ga.cur.id === 'ride') gartActStop(true); } catch (e) { /* fine */ }
  _gfgStripClose();
  if (!quiet) wdWhisper('Round and round. The horses nod at you as you get off.', 3200);
}
/* ---------- prizes ---------- */
function _gfgVisitKey() { const P = _gfa.P; return P ? 'fair.' + P.vn : 'fair.x'; }
function _gfgPrizeOnce(key, decorId, why) {
  try {
    if (!decorId || typeof gpGrant !== 'function') return false;
    if (!gpGrant(key, { ['decor:' + decorId]: 1 })) return false;
    const d = typeof gardenDecor === 'function' ? gardenDecor(decorId) : null;
    setTimeout(() => { try { gardenToast(`${why}: ${d ? d.name : 'a prize'}. It is in your bag, to put out in your garden.`, { icon: 'gift' }); } catch (e) { /* fine */ } }, 900);
    return true;
  } catch (e) { return false; }
}
/** A go is over: the day's first gives its tier's prize (the visit's season set); later goes 1 XP. Records for you and friends. */
function _gfgGoDone(game, n, V) {
  const m = _gfa.m || gardenHere(), P = _gfa.P; if (!P) return '';
  const W = _wdG(), y = String(m.today).slice(0, 4), tier = fairTier(game, n);
  if (Number(W['fa.rec.' + game] || 0) < n) W['fa.rec.' + game] = n;
  if (Number(W['fa.yr.' + y + '.' + game] || 0) < n) W['fa.yr.' + y + '.' + game] = n;
  W['fa.go.' + P.vn + '.' + game + '.' + m.today] = (Number(W['fa.go.' + P.vn + '.' + game + '.' + m.today]) || 0) + 1;
  _wdSave();
  const set = FAIR_PRIZES[P.v.id] || FAIR_PRIZES.may, got = _gfgPrizeOnce(_gfgVisitKey() + '.' + game + '.' + m.today, set[tier], FAIR_GAMES[game].name);
  const W9 = gardenWin(V && V.both ? { game: 'fair-' + game, good: .5 + tier / 6, won: V.won, with: V.with, round: V.round } : { game: 'fair-' + game, stars: tier, won: tier >= 2 });
  if (game === 'bell' && n >= 10) _gfgPrizeOnce(_gfgVisitKey() + '.bell-medal', FAIR_MEDALS.bell, 'You rang the bell');
  return got ? ['A prize from the bottom shelf!', 'Take one from the second shelf!', 'The third shelf! Well played!', 'The top shelf! The best prize on the stall!'][tier] : `${W9 ? `+${W9.coins} ${W9.coins === 1 ? 'coin' : 'coins'}. ` : ''}The prizes are once a day each; have as many goes as you like.`;
}
/* ---------- the strip at the stage's foot, and the fair's own keys while a game is on ---------- */
function _gfgStrip(o) {
  _gfgStripClose(true);
  const box = typeof _gw !== 'undefined' && _gw.box; if (!box) return null;
  const el = document.createElement('div'); el.className = 'gfa-play'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', o.title);
  el.innerHTML = `<div class="gfa-play-hd"><b></b><span class="gfa-play-left"></span></div><p class="gfa-play-how"></p>${o.noMeter ? '' : '<div class="gfa-meter" aria-hidden="true"><div class="gfa-meter-zone"></div><div class="gfa-meter-fill"></div><div class="gfa-meter-mark"></div></div><div class="gfa-play-row" aria-hidden="true"></div>'}<div class="gfa-play-go"></div>`;
  el.querySelector('b').textContent = o.title; el.querySelector('.gfa-play-how').textContent = o.how || '';
  const go = el.querySelector('.gfa-play-go');
  if (!o.noMeter) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-primary btn-sm'; b.textContent = o.verb || 'Hold, then let go'; b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); _gfgPress(true); }); b.addEventListener('pointerup', (ev) => { ev.preventDefault(); ev.stopPropagation(); _gfgPress(false); }); b.addEventListener('pointerleave', () => { if (_gfg.hold) _gfgPress(false); }); go.appendChild(b); }
  const stop = document.createElement('button'); stop.type = 'button'; stop.className = 'btn btn-ghost btn-sm'; stop.textContent = o.game === 'carousel' ? 'Get off' : 'Stop playing'; stop.onclick = (ev) => { ev.stopPropagation(); _gfgStop(); }; go.appendChild(stop);
  el.addEventListener('pointerdown', (ev) => ev.stopPropagation());
  box.appendChild(el); _gfg.el = el;
  if (!_gfg.keys) { _gfg.keys = true; document.addEventListener('keydown', _gfgKey, true); document.addEventListener('keyup', _gfgKey, true); }
  return el;
}
function _gfgStripClose(quiet) { if (_gfg.el) { try { _gfg.el.remove(); } catch (e) { /* gone */ } _gfg.el = null; } if (!quiet) { _gfg.play = null; _gfg.hold = false; } }
function _gfgKey(ev) {
  if (!_gfg.el || !_gfg.el.isConnected || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const tg = ev.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
  const k = ev.key, down = ev.type === 'keydown';
  let used = false;
  if (k === 'Escape') { if (down) _gfgStop(); used = true; }
  else if (_gfg.riding && (k === 'e' || k === 'E' || k === ' ')) { if (down && !ev.repeat) _gfgRideOff(); used = true; }
  else if (_gfg.play && (k === ' ' || k === 'e' || k === 'E' || k === 'Enter')) { if (!ev.repeat) _gfgPress(down); used = true; }
  else if (_gfg.play && (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'a' || k === 'd' || k === 'A' || k === 'D')) { if (down) _gfgAim(k === 'ArrowLeft' || k === 'a' || k === 'A' ? -1 : 1); used = true; }
  else if (_gfg.play && /^(w|s|W|S|ArrowUp|ArrowDown)$/.test(k)) used = true;   // (no walking off mid-throw)
  if (used) { ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); }
}
function _gfgStop() { if (_gfg.riding) { _gfgRideOff(); return; } const G = _gfg.play, r = G && G.r || _gfg.vs; _gfg.vs = null; _gfgStripClose(); if (r) r.leave(); try { if (_ga.cur && /^(hook|swing|coconuts|rings)$/.test(_ga.cur.id)) gartActStop(true); } catch (e) { /* fine */ } }
/* ---------- against a friend (94-garden-live-9with.js) ----------
   The same stall, side by side, begun at the same moment; each has a go of their own, and what one throws the other sees. Who did better wins, and it pays both. */
const _GFG_NAMES = Object.freeze({ coconut: 'The coconut shy', rings: 'Ring-toss', ducks: 'Hook-a-duck', bell: 'The strength bell' }), _GFG_ACTS = Object.freeze({ coconut: 'coconuts', rings: 'rings', ducks: 'hook', bell: 'swing' });
/** On the way to the stall. Who never gets there keeps nobody waiting: half a minute after it began they are out of it. */
function _gfgCome(r) { if (!gardenFairWalkTo(r.what)) { r.leave(); return; } const tm = setInterval(() => { const at = _gfg.vs === r || _gfg.play && _gfg.play.r === r; if (!r.in || at) { clearInterval(tm); return; } if (r.time() > 30) { clearInterval(tm); r.leave(); } }, 1000); }
withOn('stall', { name: (g) => _GFG_NAMES[g] || 'a stall', ok: (g) => !!_GFG_NAMES[g], open: (r) => _gfgCome(r), ask: (r, who) => `${who} challenges you at the fair: ${(_GFG_NAMES[r.what] || '').replace(/^The/, 'the')}.` });
function _gfgButton(go, label, primary, run) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-sm ' + (primary ? 'btn-primary' : 'btn-ghost'); b.textContent = label; b.onclick = (ev) => { ev.stopPropagation(); run(); }; go.prepend(b); return b; }
/** Both are asked, or on the way: it begins by itself when the second is here, or at once with the button. Nobody has to wait. */
function _gfgWait(r, game, pid, cur, spot) {
  const el = _gfgStrip({ game, title: _GFG_NAMES[game], how: r.words(), noMeter: true }); if (!el) { r.leave(); return; } _gfg.vs = r; const b = _gfgButton(el.querySelector('.gfa-play-go'), 'Begin now', true, () => { b.disabled = true; r.go(); });
  const tm = setInterval(() => {
    if (_gfg.vs !== r || _gfg.el !== el || !el.isConnected) { clearInterval(tm); return; } const t = r.time(); if (spot && spot.stand && Math.hypot(_gw.px - spot.stand.x, _gw.py - spot.stand.y) > 2.4) { clearInterval(tm); _gfgStop(); return; }
    if (t == null) { const w = r.words(); if (w) _gfgSay(w); return; } b.hidden = true; if (t < 0) { _gfgSay(`Together in ${Math.ceil(-t)}.`); return; }
    clearInterval(tm); _gfg.vs = null; if (game === 'coconut' && !(_gfa.m || gardenHere()).visit) { _gfg.nutsDown = 0; _gfg.nutAnim.clear(); gardenFairLiveState(true); } gardenFairPlay(_GFG_ACTS[game], pid, cur, spot, r);
  }, 120);
}
/** What flies from my hand, flies for everybody: 'fair.f<slot>'  n where to, in hundredths of a place along, v '<piece>,<r ring or n ball>,<on or down>,<colour>,<count>'. And a fortune is for both: 'fair.h<slot>', v the hint. */
let _gfgFlyN = 0;
const _gfgTellFly = (G, kind, at, ok) => gpbSet('fair.f' + gpbMe(), Math.round(at * 100), [G.pid, kind, ok ? 1 : 0, G.left % 3, ++_gfgFlyN % 90].join(','), 5);
const _gfgBallSvg = () => GART.P('#e8e0d0', GART.circ(0, -3, 2.6)) + GART.P('#ffffff', GART.circ(-0.8, -3.8, 0.9), 0.8);
gpbOn('fair', (k, q, mine) => {
  if (mine || !q || !_gfa.P) return; const w = Number(k[1]), A = _gll.actors.get(w); if (!A) return;
  if (k[0] === 'f') { const [pid, kind, ok, c] = q.v.split(','), row = _gfa.rows.find(r => r.piece === pid), at = q.n / 100; if (!row || Math.hypot(row.x - _gw.px, row.y - _gw.py) > 16) return; const ring = kind === 'r', to = ring ? { x: row.x + (-38 + 7 + at * 12.6) / GARDEN_WORLD.cellW, y: row.y - .1, lift: ok === '1' ? 28 : 18 } : { x: row.x + (-50 + 13.7 + at * 19) / GARDEN_WORLD.cellW, y: row.y + .02, lift: ok === '1' ? 36 : 54 }; _gfgFly(ring ? _gfRingSvg([GFA_PAL.red, GFA_PAL.gold, GFA_PAL.navy][Number(c) % 3]) : _gfgBallSvg(), { x: A.x, y: A.y }, to, 540, () => { if (ok === '1') try { gpTone([523, 659], { gap: 0.08, len: 0.16, vol: .03 }); } catch (e) { /* quiet */ } }); return; }
  if (k[0] === 'h') { const m = _gfa.m || gardenHere(), W = _wdG(), dk = 'fa.hint.' + _gfa.P.vn + '.' + m.today, H = _gfgHints(m).find(h => h.id === q.v); if (Math.hypot(A.x - _gw.px, A.y - _gw.py) > 9) return; if (H && !W[dk]) { W[dk] = H.id; _wdSave(); } wdWhisper(H ? `Hepzie tells ${gpbName(w)} and you: ${H.words}` : `Hepzie tells ${gpbName(w)} of something you have found already. Show them the way.`, 9000); }
});
/* ---------- a game in progress ---------- */
/** r: a round against a friend that has just begun. */
function gardenFairPlay(act, pid, cur, spot, r) {
  const P = _gfa.P;
  if (act === 'ride') { _gfgRideStart(cur, spot); return; }
  if (!P || P.phase !== 'open') { wdWhisper('Shut just now. The fair opens at ten in the morning.', 4500); try { gartActStop(true); } catch (e) { /* fine */ } return; }
  const game = act === 'coconuts' ? 'coconut' : act === 'rings' ? 'rings' : act === 'hook' ? 'ducks' : act === 'swing' ? 'bell' : ''; if (!game) return;
  if (!r) { const q = withFind('stall', game); if (q && q.in) { _gfgWait(q, game, pid, cur, spot); return; } }
  const G = FAIR_GAMES[game], m = _gfa.m || gardenHere(), first = !_wdG()['fa.how.' + game];
  if (first) { _wdG()['fa.how.' + game] = m.today; _wdSave(); }
  const row = _gfa.rows.find(r => r.piece === pid);
  _gfg.play = { game, pid, row, left: G.goes || 1, got: 0, aim: 2, t0: performance.now(), holdT: 0, val: 0, phase: 'ready', results: [], spot, day: m.today, r: r || null };
  if (r) { const off = r.on((what) => { if (!_gfg.play || _gfg.play.r !== r) { off(); return; } if (what === 'live') _gfgPaintRow(); }); }
  const el = _gfgStrip({ game, title: _GFG_NAMES[game], how: first ? G.how : (game === 'coconut' ? 'Arrows to aim. Hold, then let go in the gold.' : 'Press at the right moment.'), verb: game === 'coconut' ? 'Hold, then let go' : game === 'bell' ? 'Swing!' : game === 'ducks' ? 'Hook it!' : 'Throw!' });
  const near = !r && el ? withNear() : ''; if (near) _gfgButton(el.querySelector('.gfa-play-go'), 'Against ' + near, true, () => { _gfgStripClose(); withStart('stall', game); gardenFairPlay(act, pid, cur, spot); });
  _gfgPaintRow();
}
function _gfgAim(d) { const G = _gfg.play; if (!G || G.game !== 'coconut') return; for (let k = 0; k < 5; k++) { G.aim = (G.aim + d + 5) % 5; if (!((_gfg.nutsDown >> G.aim) & 1)) break; } _gfgPaintRow(); }
function _gfgPress(down) {
  const G = _gfg.play; if (!G || G.phase === 'flying' || G.phase === 'done') return;
  if (G.game === 'coconut') { if (down && !_gfg.hold) { _gfg.hold = true; G.holdT = performance.now(); } else if (!down && _gfg.hold) { _gfg.hold = false; _gfgThrowNut(G); } return; }
  if (!down) return;
  if (G.game === 'rings') _gfgThrowRing(G); else if (G.game === 'ducks') _gfgHook(G); else if (G.game === 'bell') _gfgSwing(G);
}
/** Each frame while a game is on: the meter's marker (transform only), the strip's own small row. */
function _gfgPlayFrame() {
  const G = _gfg.play, el = _gfg.el; if (!G || !el) { if (_gfg.riding && !_gfg.riding.pending) _gfgRideFrame(); return; }
  if (G._el !== el) { G._el = el; G._mark = el.querySelector('.gfa-meter-mark'); G._fill = el.querySelector('.gfa-meter-fill'); G._zone = el.querySelector('.gfa-meter-zone'); G._sweetAim = -1; }
  const now = performance.now(), mark = G._mark, fill = G._fill, zone = G._zone;
  if (!mark) return;
  // (the player walked away: the go ends)
  if (G.spot && G.spot.stand && Math.hypot(_gw.px - G.spot.stand.x, _gw.py - G.spot.stand.y) > 1.6) { _gfgStop(); return; }
  let v = 0, zoneAt = null, zoneW = 0;
  if (G.game === 'coconut') {
    v = _gfg.hold ? _gfgTri((now - G.holdT) / 1400) : 0;
    if (G._sweetAim !== G.aim) { G._sweetAim = G.aim; G._sweet = fairShySpot(gardenHash((_gfa.m || gardenHere()).lh || 'fair'), G.day, G.aim); }
    zoneAt = G._sweet; zoneW = FAIR_GAMES.coconut.win;
  } else if (G.game === 'rings') { v = 0.5 + 0.5 * Math.sin((now - G.t0) / 1000 * 2.3); }
  else if (G.game === 'bell') { v = _gfgTri((now - G.t0) / 1300); zoneAt = 0.95; zoneW = 0.05; }
  else if (G.game === 'ducks') { v = 0.5 + _gfgDuckOff().d * 3; zoneAt = 0.5; zoneW = 0.15; }   // (the nearest duck sweeping under the hook: in the gold, it is right under it)
  G.val = v;
  const key = Math.round(v * 400);
  if (G._mk !== key) { G._mk = key; mark.style.transform = `translateX(${(v * 100).toFixed(1)}%)`; if (fill) fill.style.transform = `scaleX(${(G.game === 'coconut' || G.game === 'bell' ? v : 0).toFixed(3)})`; }
  const zk = zoneAt == null ? -1 : Math.round(zoneAt * 1000) * 8 + (G.aim || 0);
  if (zone && G._zk !== zk) { G._zk = zk; if (zoneAt == null) zone.style.display = 'none'; else { zone.style.display = ''; zone.style.left = ((zoneAt - zoneW) * 100).toFixed(1) + '%'; zone.style.width = (zoneW * 200).toFixed(1) + '%'; } }
}
function _gfgTri(t) { const f = t % 2; return f < 1 ? f : 2 - f; }
function _gfgPaintRow() {
  const G = _gfg.play, el = _gfg.el; if (!G || !el) return;
  const row = el.querySelector('.gfa-play-row'), left = el.querySelector('.gfa-play-left');
  if (left) left.textContent = G.game === 'coconut' ? `Balls: ${'● '.repeat(G.left)}${'○ '.repeat(3 - G.left)}`.trim() : G.game === 'rings' ? `Rings: ${G.left} left` : '';
  if (G.r) { G.r.say(G.got + ',' + G.left); if (left) left.textContent += G.r.others().filter(q => q.st !== 'left' && q.live).map(q => ` ${q.name}: ${q.live.split(',')[0]}`).join(''); }
  if (!row) return;
  if (G.game === 'coconut') row.innerHTML = [0, 1, 2, 3, 4].map(i => `<span class="gfa-nut${(_gfg.nutsDown >> i) & 1 ? ' is-down' : ''}${i === G.aim ? ' is-aim' : ''}"></span>`).join('');
  else if (G.game === 'rings') row.innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<span class="gfa-bottle${(G.ringed || []).includes(i) ? ' is-ringed' : ''}"></span>`).join('');
  else row.innerHTML = '';
}
function _gfgSay(t) { const el = _gfg.el && _gfg.el.querySelector('.gfa-play-how'); if (el) el.textContent = t; }
/** A throw's flight: a small sprite from the hand along an arc to a point (cells), then done(). */
function _gfgFly(svg, from, to, ms, done) {
  const t0 = performance.now(), S = wdSprite({ id: 'gfa-fly', x: from.x, y: from.y, still: false, hit: 0, svg, lift: 34, update(dt, Sp) {
    const k = Math.min(1, (performance.now() - t0) / ms); Sp.x = from.x + (to.x - from.x) * k; Sp.y = from.y + (to.y - from.y) * k; Sp.lift = 34 + (to.lift - 34) * k + Math.sin(k * Math.PI) * 26;
    if (k >= 1) { Sp.remove(); try { done(); } catch (e) { console.error('[fair] throw', e); } }
  } });
  return S;
}
function _gfgThrowNut(G) {
  const v = _gfgTri((performance.now() - G.holdT) / 1400), sweet = fairShySpot(gardenHash((_gfa.m || gardenHere()).lh || 'fair'), G.day, G.aim), off = Math.abs(v - sweet), hit = off <= FAIR_GAMES.coconut.win, fall = off <= FAIR_GAMES.coconut.win * 0.42;
  G.phase = 'flying'; G.left--;
  const r = G.row, i = G.aim, to = { x: r.x + (-50 + 13.7 + i * 19) / GARDEN_WORLD.cellW, y: r.y + 0.02, lift: hit ? 36 : 54 };
  try { if (G.spot) gartActRun('shythrow', Object.assign({}, G.spot, { noProp: true })); } catch (e) { /* fine */ }
  _gfgTellFly(G, 'n', i, hit); _gfgFly(_gfgBallSvg(), { x: _gw.px, y: _gw.py }, to, 520, () => {
    const already = (_gfg.nutsDown >> i) & 1;
    if (hit && fall && !already) { _gfgNutDown(i, true); G.got++; _gfgSay(['Down it goes!', 'Clean off the cup!', 'A coconut thuds into the straw!'][G.got % 3]); try { gpTone([392, 523], { gap: 0.08, len: 0.2 }); } catch (e) { /* quiet */ } }
    else if (hit && !already) { _gfg.nutAnim.set(i, { kind: 'wobble', t0: performance.now() }); _gfgSay('It wobbles… and stays. So close.'); }
    else _gfgSay('Thump, into the back cloth.');
    G.phase = 'ready'; _gfgPaintRow();
    if (G.left <= 0) _gfgEnd(G, G.got, G.got ? `${G.got === 1 ? 'One' : G.got === 2 ? 'Two' : 'Three'} down!` : 'Not one down. The coconuts look smug.');
  });
}
function _gfgNutDown(i, mine) {
  _gfg.nutsDown |= (1 << i); _gfg.nutsAt = performance.now(); _gfg.nutAnim.set(i, { kind: 'fall', t0: performance.now() });
  if (mine && typeof gardenFairLiveThrow === 'function') gardenFairLiveThrow(i, 1);
}
function _gfgThrowRing(G) {
  const v = G.val, pos = v * 5, near = Math.round(pos), ringed = Math.abs(pos - near) < 0.28 && !(G.ringed || []).includes(near);
  G.phase = 'flying'; G.left--;
  const r = G.row, bx = r.x + (-38 + 7 + near * 12.6) / GARDEN_WORLD.cellW;
  try { if (G.spot) gartActRun('shythrow', Object.assign({}, G.spot, { noProp: true })); } catch (e) { /* fine */ }
  const ring = _gfRingSvg([GFA_PAL.red, GFA_PAL.gold, GFA_PAL.navy][G.left % 3]);
  _gfgTellFly(G, 'r', near, ringed); _gfgFly(ring, { x: _gw.px, y: _gw.py }, { x: bx, y: r.y - 0.1, lift: ringed ? 28 : 18 }, 560, () => {
    if (ringed) { (G.ringed = G.ringed || []).push(near); G.got++; _gfgSay('Ringed it! Round the neck, clean as you like.'); try { gpTone([523, 659], { gap: 0.08, len: 0.2 }); } catch (e) { /* quiet */ } }
    else _gfgSay(['Clink, off the bottle.', 'It rolls away under the table.', 'Nearly! It hangs on the edge, then drops.'][G.left % 3]);
    G.phase = 'ready'; _gfgPaintRow();
    if (G.left <= 0) _gfgEnd(G, G.got, G.got ? `${G.got} ringed!` : 'No rings on. The bottles stand firm.');
  });
}
/** The duck nearest the hook (the front of the trough's round, a quarter of the way): { i, d } d its signed share of a round from it. */
function _gfgDuckOff() {
  const ph = ((_gfgClock() / 6000) % 1 + 1) % 1; let best = 0, bd = 9, sd = 0;
  for (let i = 0; i < 6; i++) { let d = ((ph + i / 6) % 1) - 0.25; if (d > 0.5) d -= 1; if (d < -0.5) d += 1; if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; sd = d; } }
  return { i: best, d: sd };
}
function _gfgHook(G) {
  // the duck nearest the hook at the press; within a window it is hooked, else try again (three goes: everybody wins)
  const O = _gfgDuckOff(), best = O.i, bd = Math.abs(O.d);
  G.tries = (G.tries || 0) + 1;
  if (bd > 0.05 && G.tries < 3) { _gfgSay(G.tries === 1 ? 'Missed! Wait for one to come right under the hook.' : 'Nearly! One more go.'); return; }
  const day = (_gfa.m || gardenHere()).today, n = 1 + gardenHash('duck|' + day + '|' + best + '|' + (gardenHash(String((_gfa.m || gardenHere()).lh || ''))) % 6) % 6;
  _gfg.duckLift = { i: best, t0: performance.now() };
  if (typeof gardenFairLiveHook === 'function') gardenFairLiveHook(best);
  G.phase = 'flying';
  setTimeout(() => { _gfgSay(`Hooked! Number ${n} underneath.`); _gfgEnd(G, n, `Number ${n}! Everybody wins.`); }, 900);
}
function _gfgSwing(G) {
  const v = G.val, n = fairBellHeight(v);
  G.phase = 'flying';
  try { if (G.spot) gartActRun('strike', Object.assign({}, G.spot)); } catch (e) { /* fine */ }
  setTimeout(() => {
    _gfg.puck = { n, t0: performance.now() };
    if (typeof gardenFairLiveBell === 'function') gardenFairLiveBell(n);
    _gfg.board.set('me', Math.max(_gfg.board.get('me') || 0, n));
    const word = FAIR_GAMES.bell.words[n];
    setTimeout(() => { if (n >= 10) { try { wdSound([[1046, 1.6, 'sine', 0.06], [1568, 1.2, 'sine', 0.03, 0.02]]); } catch (e) { /* quiet */ } } _gfgEnd(G, n, n >= 10 ? 'BELL! Half the vale looks round.' : `${word}! (${n} of 10)`); }, 600);
  }, 280);
}
function _gfgEnd(G, n, line) {
  G.phase = 'done'; if (G.r) { _gfgSay(line + ' Your friend is still at it.'); G.r.say(n + ',0'); gpbOver(G.r, n, (L, V) => { const more = _gfgGoDone(G.game, n, V); if (_gfg.play === G) { _gfgSay((V.both ? gpbTable(L) : line) + ' ' + more); _gfgAgain(G); } else if (V.both) gpNote(`${_GFG_NAMES[G.game]}: ${gpbTable(L)}`); }); } else { _gfgSay(line + ' ' + _gfgGoDone(G.game, n)); _gfgAgain(G); }
  if (G.game === 'ducks') setTimeout(() => { _gfg.duckLift = null; }, 2000);
}
function _gfgAgain(G) {
  const el = _gfg.el, go = el && el.querySelector('.gfa-play-go');
  if (go) { go.textContent = ''; const again = document.createElement('button'); again.type = 'button'; again.className = 'btn btn-primary btn-sm'; again.textContent = 'Have another go'; again.onclick = (ev) => { ev.stopPropagation(); const s = G.spot, pid = G.pid; _gfgStripClose(); if (G.r && withNear()) withStart('stall', G.game); gardenFairPlay(_GFG_ACTS[G.game], pid, null, s); }; go.appendChild(again); const stop = document.createElement('button'); stop.type = 'button'; stop.className = 'btn btn-ghost btn-sm'; stop.textContent = 'Done'; stop.onclick = (ev) => { ev.stopPropagation(); _gfgStop(); }; go.appendChild(stop); try { again.focus({ preventScroll: true }); } catch (e) { /* fine */ } }
}
/* ---------- the ride's frame: off after three turns ---------- */
function _gfgRideFrame() {
  const R = _gfg.riding; if (!R || R.i == null) return;
  if (performance.now() - R.t0 > R.turns * GFA_TURN_MS) { _gfgRideOff(); return; }
  if (performance.now() - R.t0 > 1500 && !(typeof _ga !== 'undefined' && _ga.cur && _ga.cur.id === 'ride')) { _gfgRideOff(true); return; }   // (you walked off: off the horse)
  const P = _gfa.P; if (!P || P.phase !== 'open') _gfgRideOff(true);
}
/* ---------- the games booth: sit down, and Burr asks which game ---------- */
function gardenFairBooth(cur, spot) {
  const pick = _gfa.after; _gfa.after = '';
  const open = (id) => { const m = _gfa.m || gardenHere(), P = _gfa.P; _gfg.booth = P && P.phase === 'open' ? { game: id, vn: P.vn, day: m.today, base: _gfgBoothCount(id, m.today) } : null; setTimeout(() => { try { gardenPlayOpen(id); } catch (e) { console.error('[fair] booth', e); } }, 200); };
  if (pick) { open(pick); return; }
  const F = FAIR_FOLK.burr, here = _gfa.folk.has('burr');
  // (step 2) a friend in the garden too: four in a row against them, the two stools at the one table (94-garden-zz-8fair-7four.js)
  const friend = typeof gardenFairBoothFriend === 'function' ? gardenFairBoothFriend(spot) : null;
  wdTalk({ name: here ? F.name : 'The games booth', art: here && typeof gardenFairFolkSvg === 'function' ? gardenFairFolkSvg('burr', true) : '', lines: [here ? (friend ? friend.line : 'What’ll it be? The board, the bells or the map?') : 'Burr has left the games out. A card says: “Help yourself. Put the pieces back.”'], at: spot ? { x: spot.x, y: spot.y } : null,
    actions: (friend ? [{ label: friend.label, primary: true, run: () => { wdTalkClose(true); friend.run(); } }] : []).concat([{ label: friend ? 'Four in a row with your pet' : 'Four in a row', primary: !friend, run: () => { wdTalkClose(true); open('four'); } }, { label: 'The bird bells', run: () => { wdTalkClose(true); open('song'); } }, { label: 'The patchwork map', run: () => { wdTalkClose(true); open('map'); } }]), bye: 'Not now' });
}
function _gfgBoothCount(id, day) { try { if (id === 'four') return Number(gpGet('f4.' + day, 0)) || 0; if (id === 'song') return Number(gpGet('sg.' + day, 0)) || 0; if (id === 'map') return gpGet('map.' + day) ? 1 : 0; } catch (e) { /* none */ } return 0; }
/** On a fair day, the first win of the day at each of the booth's games gives a tier-1 prize (polled a second at a time). */
function _gfgBoothCheck() {
  const B = _gfg.booth; if (!B) return;
  const now = _gfgBoothCount(B.game, B.day); if (now <= B.base) return;
  _gfg.booth = null;
  const P = _gfa.P; if (!P || P.vn !== B.vn) return;
  const set = FAIR_PRIZES[P.v.id] || FAIR_PRIZES.may;
  _gfgPrizeOnce('fair.' + P.vn + '.booth-' + B.game + '.' + B.day, set[1], 'A fair prize from Burr’s booth');
}
/* ---------- Old Hepzie: one true thing you have not found yet, for 5 coins, once a fair day ---------- */
function _gfgHints(m) {
  const out = [];
  try { for (const r of GARDEN_EXPLORATION_STOPS) { if (typeof gpGet === 'function' && gpGet('explore.' + r.sight)) continue; if (typeof gardenAreaOpenAt === 'function' && Array.isArray(r.near) && !gardenAreaOpenAt(r.near[0], r.near[1])) continue; out.push({ id: 'trail-' + r.id, words: `${r.name}. ${r.hint}` }); } } catch (e) { /* no trails */ }
  try { for (const d of gardenLandEggs()) { if (gardenLandEggFound(d.id)) continue; if (typeof gardenLandSight === 'function' && !gardenLandSight(d.id)) continue; out.push({ id: 'egg-' + d.id, words: `${d.name} keeps something small. ${d.egg.verb}${d.egg.tod ? ', at ' + d.egg.tod : ''}.` }); } } catch (e) { /* no eggs */ }
  try { for (const s of WD_STARS) { if (s.season !== m.season || (typeof _wdSkyKnown === 'function' && _wdSkyKnown(s.id))) continue; out.push({ id: 'star-' + s.id, words: `On a clear night this ${m.season}, look up for ${s.name}. Nobody has shown it to you yet. Lie on the grass after dark.` }); } } catch (e) { /* no sky */ }
  return out;
}
function gardenFairFortune(spot) {
  const F = FAIR_FOLK.hepzie, m = _gfa.m || gardenHere(), P = _gfa.P, W = _wdG(), art = gardenFairFolkSvg('hepzie', true), at = spot ? { x: spot.x, y: spot.y } : null;
  if (!P || P.phase !== 'open') { wdTalk({ name: F.name, art, lines: ['The tent is shut, dear. Even fortunes sleep. Come back at ten.'], at, bye: 'Good night' }); return; }
  const dk = 'fa.hint.' + P.vn + '.' + m.today;
  if (W[dk]) { wdTalk({ name: F.name, art, lines: [F.done], at, bye: 'Thank you' }); return; }
  const hints = _gfgHints(m), last = Object.keys(W).filter(k => k.startsWith('fa.hint.')).map(k => W[k]);
  if (!hints.length) { wdTalk({ name: F.name, art, lines: [F.hello[0], F.none], at, bye: 'Thank you' }); return; }
  const fresh = hints.filter(h => !last.includes(h.id)), pool = fresh.length ? fresh : hints, H = pool[gardenHash('hepzie|' + m.today + '|' + P.vn) % pool.length];
  const coins = typeof gardenWallet === 'function' ? gardenWallet().coins : 0, cost = FAIR_GAMES.fortune.cost;
  wdTalk({ name: F.name, art, lines: [F.hello[gardenHash(m.today) % F.hello.length], F.ask], at, bye: 'Not today',
    actions: [{ label: coins >= cost ? `Cross her palm (${cost} coins)` : `You need ${cost} coins`, primary: true, run: (T) => {
      if (W[dk]) { T.say(F.done, []); return; }
      if (gardenWallet().coins < cost) { T.say('Ah. The coins come from your real work, dear. Come back when you have done a little.', []); return; }
      const lk = 'b.' + m.today + '.' + _gdUid(''); _gdG().led[lk] = { d: m.today, k: 'b', c: _gdCost(cost), i: {}, n: 1 }; W[dk] = H.id; _wdSave(); try { _gdSave(); } catch (e) { /* saved with the garden */ }
      T.say(`The glass clears… ${H.words}`, []); gpbSet('fair.h' + gpbMe(), 1, H.id, 20);   // (whoever stands by hears it too, and has paid nothing)
    } }] });
}
/* ---------- the souvenir stall: fair things for your garden, for coins your real work earned ---------- */
function gardenFairSouvenirs() {
  const P = _gfa.P;
  if (!P || P.phase !== 'open') { wdWhisper('The souvenir stall is shut just now. It opens at ten.', 4500); return; }
  wdPage({ title: 'The souvenir stall', text: ['Fair things for your garden. Friends see them where you put them.'], width: 520,
    after(el) {
      const grid = _gdpEl('div', 'gp-prizes');
      const paint = () => {
        grid.textContent = '';
        for (const id of FAIR_SOUVENIRS) {
          const d = gardenDecor(id); if (!d) continue;
          const c = _gdpEl('div', 'gp-prize'); c.innerHTML = `<div class="gp-prize-art">${typeof gardenIconSvg === 'function' ? gardenIconSvg(id, { kind: 'decor', px: 72 }) : ''}</div><b>${esc(d.name)}</b><span class="muted">${esc(d.blurb || '')}</span>`;
          c.appendChild(uiButton({ label: `${d.price} coins`, icon: 'shopping-bag', size: 'sm', run: () => { _gfg.buying = true; let r = null; try { r = gardenBuy('decor:' + id); } finally { _gfg.buying = false; } if (r && r.ok === false && r.msg) gardenToast(r.msg); paint(); } }));
          grid.appendChild(c);
        }
        const t = _gdpEl('div', 'gp-prize'); t.innerHTML = `<div class="gp-prize-art">${GART.P('#c8453a', GART.circ(0, 0, 1))}</div><b>${FAIR_TOFFEE.name}</b><span class="muted">Sticky, red, on a stick. Eat it for quick feet.</span>`;
        t.querySelector('.gp-prize-art').innerHTML = `<svg viewBox="-14 -26 28 30" width="56" height="60" aria-hidden="true"><path d="M0 -8v-14" stroke="#8a6a40" stroke-width="1.8"/><circle cx="0" cy="-6" r="7" fill="#a8201a"/><circle cx="-0.6" cy="-6.6" r="6" fill="#d8352a"/><ellipse cx="-2.6" cy="-9" rx="2" ry="1.2" fill="#fff" opacity="0.6"/></svg>`;
        t.appendChild(uiButton({ label: `${FAIR_TOFFEE.price} coins`, icon: 'shopping-bag', size: 'sm', run: () => { _gfgBuyToffee(); paint(); } }));
        grid.appendChild(t);
      };
      paint(); el.appendChild(grid);
    } });
}
function _gfgBuyToffee() {
  const m = gardenModel(), cost = FAIR_TOFFEE.price;
  if (gardenWallet().coins < cost) { gardenToast(`That costs ${cost} coins: you have ${gardenWallet().coins}`); return; }
  const lk = 'b.' + m.today + '.' + _gdUid(''), mark = _gdMark([['led', lk]]);
  _gdG().led[lk] = { d: m.today, k: 'b', c: _gdCost(cost), i: { [FAIR_TOFFEE.item]: 1 }, n: 1 };
  _gdDone(`${FAIR_TOFFEE.name}: it is in your bag`, 'buying a toffee apple', mark, { icon: 'shopping-bag' });
}
/** The souvenir rows are sold only at the stall, while the fair is open (gardenLockOf's unlock.fair, through gardenUnlockCtx). */
function gardenFairStallOpen() { return !!_gfg.buying && !!_gfa.P && _gfa.P.phase === 'open'; }
/* ---------- the module's tick and end ---------- */
function gardenFairGamesTick(m, P) {
  _gfa.m = m;
  _gfgBoothCheck();
  // the shy puts its coconuts back 20 s after the last went down, or after a minute (the host's say on a visit: -4live.js)
  if (_gfg.nutsDown && !(m && m.visit) && performance.now() - _gfg.nutsAt > (_gfg.nutsDown === 31 ? FAIR_CAPS.shyResetMs : FAIR_CAPS.shyIdleMs)) { _gfg.nutsDown = 0; _gfgPaintRow(); if (typeof gardenFairLiveState === 'function') gardenFairLiveState(true); }
  if (_gfg.riding && (!P || P.phase !== 'open')) _gfgRideOff(true);
  if (_gfg.play && (!P || P.phase !== 'open')) _gfgStop();
  if (_gfg.horses.size || _gfgRiders.size) _gfgRidersAll();   // (riders as the horses say: a friend got off or left)
}
function gardenFairGamesEnd() { if (_gfg.riding) _gfgRideOff(true); _gfgStripClose(); _gfg.horses.clear(); _gfgRidersOff(); _gfg.nutsDown = 0; _gfg.puck = null; }
