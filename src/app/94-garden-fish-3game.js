/* ============================================================
   GARDEN, fishing and bug catching: THE PLAY (2.22). The page's side of 94-garden-fish-2core.js, driven by the world loop
   (94-garden-world-0walk.js). There are no tools for them: you just click the water, or the bug.

   FISHING (2.34: every bite comes from a fish you can see in the water, 94-garden-fish-6school.js):
     1. click the water near a shadow: you walk to a spot the rod reaches, turn to face it and cast
     2. the bobber floats; a fish near it may notice, swim over and nibble. Wait: strike on a nibble and it bolts. Cast right on top of one, or stomp along the bank above one, and it bolts too. It bites with a plunge, ripples and a "!" over your head
     3. strike in time (click, Space or E): a fish that is hard to land starts the reel (how hard: the kind of fish, how big this one is, against your rod)
     4. the reel: a bar and a fish on a track. HOLD (the mouse, Space, E or Up) to lift the bar, let go to let it fall; keep
        the fish inside the bar to fill the meter. Fill it and the fish is yours; let it empty and the fish is gone
        (a perfect reel, never losing the fish, lands a better one).
     Junk and treasure need no reel. Press Esc, move or change tool to wind the line in. Casting is free; bait is spent when a fish bites.
   BUGS, a gentle Animal Crossing:
     click a bug: you creep up on it (slowly: run at a bug and it bolts), and swing when you are in reach.
     Resting bugs are easy to net; ones in the air dodge. Space / E swings at the nearest one.

   Everything drawn here goes into the scene's 'actors' layer (<g class="gd-actors">), which the scene patch never touches; the reel
   is an HTML panel over the stage. State: _gw.fishing, _gw.reel, _gw.netting, _gw.bugs (94-garden-world-0walk.js declares _gw).
   ============================================================ */
let _gwFishHudNode = null;   // presentation only; never part of a fishing plan or snapshot
function _gwActors() { if (_grm.on && _grm.game) return _grm.game; return _gw.svg ? _gw.svg.querySelector('.gd-actors') : null; }
function _gwEl(tag, attrs) { return gardenSceneElement(tag, attrs); }
function _gwPx(x, y) { if (x >= GARDEN_ROOM_X) return gardenRoomPx(x, y); const W = GARDEN_WORLD; return [x * W.cellW, W.sky + y * W.cellH]; }
function _gwFeet() { if (_grm.on && _grm.me) return [_grm.me.x / GRW.k, _grm.me.y / GRW.k]; return _gwPx(_gw.px, _gw.py); }

/* ---------- the catch card (what you got, for a few seconds) ---------- */
function _gwCatchCard(o) {
  const box = _gdgBox(); if (!box) return;
  let c = box.querySelector('.gd-catchcard'); if (c) { gardenUiGone(c); c.remove(); }
  c = document.createElement('div'); c.className = 'gd-catchcard' + (o.isNew ? ' is-new' : '') + (o.rare ? ' is-rare' : '');
  c.setAttribute('role', 'status');
  const stars = o.q ? `<b class="gd-stars q${o.q}" title="${esc(gardenQuality(o.q).label)}">${gardenQuality(o.q).stars}</b>` : '';
  c.innerHTML = `<div class="gd-cc-art">${o.svg}</div><div class="gd-cc-txt"><b>${esc(o.name)}</b>${stars}<span>${esc(o.sub)}</span>${o.newV ? '<em>A new variant!</em>' : o.isNew ? '<em>New in your book!</em>' : o.record ? '<em>A new record!</em>' : ''}</div>`;
  c.onclick = () => { c.classList.add('is-out'); setTimeout(() => c.remove(), 220); if (o.open) gardenCatchOpen(o.open); };
  if (typeof gardenB2CatchCard === 'function') { try { gardenB2CatchCard(c, o); } catch (e) { /* the card as it was */ } }   // (build2) let it go, new for the museum (94-garden-build2-2catch.js)
  { const top = gardenMessageHost() || box; top.insertBefore(c, top.querySelector(':scope > .gd-msg')); }   // (over the message line, never on top of it)
  clearTimeout(_gw.cardT); _gw.cardT = setTimeout(() => { c.classList.add('is-out'); setTimeout(() => { gardenUiGone(c); c.remove(); }, 300); }, o.ms || 4200);
}
function _gwHeldUp(svgFrag, ms) {
  // the catch held up over your head for a moment
  const a = _gwActors(); if (!a || !gardenMotionOn()) return;
  const [x, y] = _gwFeet();
  const g = _gwEl('g', { class: 'gd-held', transform: `translate(${x.toFixed(1)} ${(y - 78 * GARDEN_ACTOR_SCALE).toFixed(1)})` });
  g.innerHTML = `<g transform="scale(${0.62 * GARDEN_ACTOR_SCALE})">${svgFrag}</g>`;
  a.appendChild(g); setTimeout(() => g.remove(), ms || 1400);
}

/* ---------- fishing: the line, the bobber, the state machine ---------- */
/** The garden was drawn again with a line out (the state arrived from another tab or the server): put the line, the reel and the lock-in back. */
function _gwFishResume() {
  const F = _gw.fishing; if (!F || F.state === 'idle') return;
  _gwFishClearFx();   // retained outdoor and room layers can both still contain the previous rig
  _gwFx(); _gwFishFocus(true);
  const R = _gw.reel, box = _gdgBox();
  if (R && box) { box.appendChild(R.el); box.addEventListener('pointerdown', R.down, true); box.focus({ preventScroll: true }); }
}
function _gwFishBusy() { return !!(_gw.fishing && _gw.fishing.state !== 'idle'); }
function _gwFishReset() { if (typeof gardenHelpInviteClear === 'function') gardenHelpInviteClear(); if (_gwFishBusy() && typeof gardenLiveFx === 'function') gardenLiveFx('fish', 'in'); _gwFishClearFx(); _gw.fishing = null; _gwReelClose(); _gwFishFocus(false); }
/** Fishing locks you in: the camera closes in on you, nothing under the pointer lights up, the toolbar rests; a little bar says what to do. */
function _gwFishFocus(on) {
  if (!on) { _gwFishHudNode = null; gardenMessageDrop('fish'); }
  if (!_gdp.root) return;
  _gdp.root.classList.toggle('is-fishing', !!on);
  const box = _gdgBox();
  if (box) { box.dataset.fishing = on ? '1' : ''; if (on) box.dataset.hover = ''; }
  if (on) { try { _gdpHighlight(null); _gdpGhostClear(); gardenHoverCardHide(); } catch (e) { /* nothing was lit */ } }
  else if (box) { const h = box.querySelector('.gd-fishhud'); if (h) h.remove(); }
  _gw.cam.dirty = true; _gw.cam.snap = false;
}
const _GW_FISH_SAY = { cast: 'Casting…', wait: 'Waiting for a fish…', bite: 'Now! Click or press Space', reel: 'Hold to lift the bar', land: '', help: 'You have the second line. Hold to lift the bar.' };
function _gwFishHud(F) {
  const box = _gdgBox(); if (!box) { _gwFishHudNode = null; return; }
  // what is going on is the message line; while the reel is up it says what it is doing (94-garden-fish-8reel.js). Down here only the button
  if (!_gw.reel) {
    const say = F.state === 'wait' ? F.mood || _GW_FISH_SAY.wait : _GW_FISH_SAY[F.state] || '';
    gardenMessageHold('fish', say, F.state === 'bite' ? { urgent: true, tone: 'now' } : { urgent: F.state === 'reel' || F.state === 'help' });
  }
  let h = _gwFishHudNode;
  if (!h || h.parentNode !== box) h = box.querySelector('.gd-fishhud');
  if (!h) {
    h = document.createElement('div'); h.className = 'gd-fishhud';
    h.innerHTML = '<button type="button" class="gd-fishhud-b">Reel in <kbd>Esc</kbd></button>';
    h.querySelector('button').onclick = (ev) => { ev.stopPropagation(); _gwFishCancel('You wound the line in.'); };
    box.appendChild(h);
  }
  _gwFishHudNode = h;
  h.hidden = F.state === 'land' || F.state === 'reel';
}
function _gwFishClearFx() { if (_gw.fx) { for (const k of ['line', 'rod', 'bob', 'bubble', 'wake', 'ring', 'reel', 'floatRoot']) if (_gw.fx[k] && _gw.fx[k].remove) _gw.fx[k].remove(); if (_gw.fx.skin) _gw.fx.skin.g.remove(); } _gw.fx = null; }
function gardenFishFloatSvg(bob) {
  bob = bob || { c: '#d8452a', c2: '#fbfbf2' };
  return `<path d="M0 -7C4.5 -7 5.2 -3.7 4.1 -0.6Q2.8 2.8 0 3Q-2.8 2.8 -4.1 -0.6C-5.2 -3.7 -4.5 -7 0 -7Z" fill="${bob.c}" stroke="#303c35" stroke-width="0.9"/><path d="M-4.3 -3.4Q-4.6 -7 0 -7Q4.6 -7 4.3 -3.4Z" fill="${bob.c2}"/><path d="M-2.1 -4.5Q-3 -2.6 -2.1 -0.5" fill="none" stroke="#fffdf1" stroke-width="1.2" stroke-opacity="0.9" stroke-linecap="round"/><path d="M0 -7V-11" stroke="#fff9da" stroke-width="1.1" stroke-linecap="round"/><circle cy="-11" r="1.2" fill="${bob.c2}" stroke="#303c35" stroke-width="0.55"/>`;
}
function gardenFishFloatWakeSvg() {
  return '<ellipse cy="1.5" rx="5.4" ry="1.6" fill="#204e54" fill-opacity="0.2"/><ellipse rx="7.6" ry="2.3" fill="none" stroke="#f2f8e4" stroke-width="0.75" stroke-opacity="0.75"/><path d="M-11 0.8Q-9.5 3.5 -5 3.6M5 -3.1Q9.3 -2.8 10.8 -0.8" fill="none" stroke="#e9f5db" stroke-width="0.65" stroke-opacity="0.45" stroke-linecap="round"/>';
}
function _gwFx() {
  if (_gw.fx && _gw.fx.rod && _gw.fx.rod.isConnected) return _gw.fx;
  const a = _gwActors(); if (!a) return null;
  _gwFishClearFx();
  const bob = gardenBobber(), rodL = gardenRodLook(gardenRod().id);
  const fx = {
    layer: a,
    line: _gwEl('path', { class: 'gd-line', fill: 'none', stroke: '#fbfbf2', 'stroke-opacity': '0.85', 'stroke-width': '0.9', 'stroke-linecap': 'round' }),
    rod: _gwEl('path', { class: 'gd-rod', fill: 'none', stroke: rodL.c, 'stroke-width': String(rodL.w), 'stroke-linecap': 'round' }),
    bob: _gwEl('g', { class: 'gd-bobber' }),
    bubble: _gwEl('g', { class: 'gd-bite' }),
    wake: _gwEl('g', { class: 'gd-float-wake' }),
    ring: _gwEl('g', { class: 'gd-rings' }),
  };
  fx.bob.innerHTML = gardenFishFloatSvg(bob);
  fx.wake.innerHTML = gardenFishFloatWakeSvg();
  fx.bubble.innerHTML = '<ellipse cx="0" cy="0" rx="9" ry="9.6" fill="#fff6c8" stroke="#d89a1a" stroke-width="1.6"/><path d="M-1.6 -5.4h3.2l-0.6 6.2h-2z" fill="#d8301a"/><circle cx="0" cy="4.4" r="1.5" fill="#d8301a"/>';
  fx.bubble.setAttribute('visibility', 'hidden'); fx.bob.setAttribute('visibility', 'hidden'); fx.line.setAttribute('visibility', 'hidden'); fx.wake.setAttribute('visibility', 'hidden');
  a.append(fx.ring, fx.wake, fx.rod, fx.line, fx.bob, fx.bubble);
  if (typeof gardenLookRodSkin === 'function') fx.skin = gardenLookRodSkin(gardenLookWorn('rod'), fx.rod, a);   // the look of your rod over the rod itself
  if (typeof gardenTackleOnLine === 'function') gardenTackleOnLine(fx, a);   // the colour of your line, your lure under the float, your reel on the rod
  _gw.fx = fx;
  return fx;
}
/** Settled floats sort by their water contact, independently of the hand rig.
 * The peer rig uses actor-relative coordinates; keep that origin when moving
 * its bob and wake into the outdoor native object layer. */
function gardenFishFloatDepth(fx, layer, F, originX = 0, originY = 0) {
  const world = window.GardenNative && GardenNative.active() && GardenNative.world();
  const onWater = F.state !== 'cast' && F.state !== 'land';
  if (!onWater || F.bx >= GARDEN_ROOM_X || !layer || !layer._native || !world || !world.rootNode.contains(layer)) {
    if (fx.floatRoot && fx.bob.parentNode === fx.floatRoot) {
      layer.insertBefore(fx.wake, fx.rod); layer.insertBefore(fx.bob, fx.bubble || fx.bub);
    }
    return;
  }
  let surface = fx.floatRoot, reorder = false;
  if (!surface || !surface.isConnected) {
    surface = fx.floatRoot = _gwEl('g', { class: 'gd-float-surface', 'pointer-events': 'none', 'aria-hidden': 'true' });
    world.objectsNode.appendChild(surface); reorder = true;
    // Repaints and peer departure can destroy the rig without its FX clear.
    fx.rod.target.once('destroy', () => { surface.remove(); if (fx.floatRoot === surface) fx.floatRoot = null; });
  }
  if (fx.bob.parentNode !== surface) surface.append(fx.wake, fx.bob);
  const transform = 'translate(' + originX.toFixed(1) + ' ' + originY.toFixed(1) + ')';
  if (surface.getAttribute('transform') !== transform) surface.setAttribute('transform', transform);
  const depth = GARDEN_WORLD.sky + F.by * GARDEN_WORLD.cellH;
  if (surface.target.depth !== depth) { surface.target.setDepth(depth); reorder = true; }
  if (reorder) world.depthChanged();
}

/** Project the current drawn hand into this rig's coordinates, for owner and
 * peers alike. A retained but hidden earlier pose must never own the grip. */
function gardenFishHandAnchor(fx, owner, layer) {
  if (!fx || !owner || !layer || !layer._native || !window.GardenNativeArt) return null;
  const body = owner._nativePlayerCurrent && owner._nativePlayerCurrent.node || owner;
  if (fx.handBody !== body || !fx.hand || !fx.hand.isConnected) {
    fx.handBody = body; fx.hand = body.querySelector('.gpl-fs');
    const origin = fx.hand && /transform-origin:\s*([\d.-]+)px\s+([\d.-]+)px/.exec(fx.hand.getAttribute('style') || '');
    fx.handPoint = origin ? { x: Number(origin[1]) + Math.sin(70 * Math.PI / 180) * 19.1 * _GPL_KY * _GPL_S, y: Number(origin[2]) + Math.cos(70 * Math.PI / 180) * 19.1 * _GPL_KY * _GPL_S } : null;
  }
  if (!fx.handPoint || !fx.hand || !fx.hand._inner || !layer._inner) return null;
  const A = GardenNativeArt, p = A.point(fx.hand._inner.getWorldTransformMatrix(), fx.handPoint.x, fx.handPoint.y);
  return A.point(A.inverse(layer._inner.getWorldTransformMatrix()), p.x, p.y);
}
function _gwFishHand(fx) {
  const room = _grm.on && window.GardenNativeRooms ? GardenNativeRooms.current() : null;
  const person = room && room.people.get(_grm.me), body = person && person.active;
  const owner = body ? body.rootNode : _gw.node && (_gw.node.querySelector('.gd-pl-in') || _gw.node);
  return gardenFishHandAnchor(fx, owner, fx && fx.layer);
}
function _gwRodPoints(fx) {
  // the hand and the tip of the rod, in stage units, for how the player is standing
  const [x, y] = _gwFeet(), f = _gw.face;
  const F = _gw.fishing, motion = gardenMotionOn();
  const k = GARDEN_ACTOR_SCALE;   /* (the rod is the figure's size) */
  let tipX = x + f * 34 * k, tipY = y - 62 * k, hx = x + f * 8 * k, hy = y - 30 * k;
  if (F && F.state === 'cast') { const u = Math.min(1, F.t / 0.28); tipX = x + f * (-18 + 52 * u) * k; tipY = y - (78 - 16 * u) * k; }
  else if (F && (F.state === 'wait' || F.state === 'bite')) { tipX = x + f * 38 * k; tipY = y - 56 * k + (F.state === 'bite' && motion ? Math.sin(F.t * 22) * 1.1 : 0); }
  else if (F && (F.state === 'reel' || F.state === 'land')) { tipX = x + f * 30 * k; tipY = y - 68 * k + (motion ? Math.sin(F.t * 12) * 0.8 : 0); }
  const hand = _gwFishHand(fx);
  if (hand && Number.isFinite(hand.x) && Number.isFinite(hand.y)) { tipX += hand.x - hx; tipY += hand.y - hy; hx = hand.x; hy = hand.y; }
  return { hx, hy, tipX, tipY };
}
function _gwFishFrame(dt) {
  if (typeof _gfsFrame === 'function') _gfsFrame(dt);
  const F = _gw.fishing;
  if (!F || F.state === 'idle') { if (_gw.fx) _gwFishClearFx(); return; }
  const fx = _gwFx(); if (!fx) return;
  F.t += dt;
  _gwFishHud(F);
  const prior = F.state, motion = gardenMotionOn(), contactFish = _gfsMine(), contact = _gfsFloatContact(contactFish);
  const [tx, ty] = _gwPx(F.bx, F.by);
  const R = _gwRodPoints(fx);
  let bx = tx, by = ty, sag = 8;
  if (F.state === 'cast') {
    const u = Math.max(0, Math.min(1, (F.t - 0.22) / 0.5));
    if (F.t >= 0.22 && !fx.castFrom) fx.castFrom = { x: R.tipX, y: R.tipY };
    const from = fx.castFrom || { x: R.tipX, y: R.tipY }, arc = Math.max(16, Math.min(46, Math.hypot(tx - from.x, ty - from.y) * 0.18));
    bx = from.x + (tx - from.x) * u; by = from.y + (ty - from.y) * u - Math.sin(u * Math.PI) * (motion ? arc : 0);
    sag = 2 + 6 * u;
    if (F.t >= 0.75) { F.state = 'wait'; F.t = 0; _gwRing(tx, ty); if (typeof gardenSfx === 'function') gardenSfx('plop'); }
  } else if (F.state === 'wait') {
    by = ty + (motion ? Math.sin(F.t * 2.6) * 0.65 : 0); sag = 6;
    // what happens to the float is what the fish at it does: nothing else can make it dip
    const mine = contactFish;
    const nope = _gfs.refused && performance.now() - _gfs.refused.at < 4000 ? _gfs.refused : null;
    F.mood = !mine ? (nope ? nope.name + ' is looking. ' + nope.why : (typeof gardenLineMood === 'function' && gardenLineMood(F)) || (F.t > 7 ? 'Nothing near your float: cast closer to a shadow' : '')) : mine.st === GF_ST.come ? (mine.z === 1 ? 'Wait. You know this one…' : 'A fish is coming…') : mine.st === GF_ST.nibble ? 'Wait for it…' : '';
    if (mine && mine.st === GF_ST.nibble && mine.n !== F.nibN) { F.nibN = mine.n; F.nibble = 0.35; if (typeof gardenSfx === 'function') gardenSfx('nibble'); }
    if (F.nibble > 0) { F.nibble -= dt; if (!contact) by += motion ? Math.sin(F.nibble * 28) * 1.2 : 0; }
    if (!mine && typeof gardenChestWait === 'function' && gardenChestWait(F)) { F.state = 'bite'; F.t = 0; if (!(typeof gardenSfx === 'function' && gardenSfx('bite')) && typeof _fxSound === 'function') _fxSound('splash'); }
    else if (mine && mine.st === GF_ST.bite) {
      gardenFishBite(F.plan, mine); F.fu = mine.u;
      F.state = 'bite'; F.t = 0; if (typeof gardenLiveFx === 'function') gardenLiveFx('fish', 'bite');
      if (!(typeof gardenSfx === 'function' && gardenSfx('bite')) && typeof _fxSound === 'function') _fxSound('splash');
    } else if (!mine && F.t > GF_SCHOOL.idle) { _gwFishCancel(); _gdpSay({ ok: false, msg: 'Nothing came. Cast closer to a shadow in the water.' }); return; }
  } else if (F.state === 'bite') {
    by = ty + 3.4 + (motion ? Math.sin(F.t * 20) * 1.15 : 0); sag = 2;
    if (F.t >= F.plan.strike) { _gfsSay('free', F.fu); _gwFishLost('It got away: too slow.'); return; }
  } else if (F.state === 'reel') {
    by = ty + (motion ? Math.sin(F.t * 12) * 0.9 : 0); bx = tx + (motion ? Math.sin(F.t * 9) * 1.2 : 0); sag = 0.6;
    _gwReelStep(dt);
    if (_gw.fishing !== F || F.state !== 'reel') return;
  } else if (F.state === 'land') {
    const t = Math.min(1, F.t / 0.5), u = 1 - (1 - t) * (1 - t); bx = tx + (R.tipX - tx) * u; by = ty + (R.tipY - ty) * u - Math.sin(u * Math.PI) * (motion ? 20 : 0); sag = 0.8;
    if (F.t >= 0.5) { _gwFishFinish(); return; }
  } else if (F.state === 'help') {
    by = ty + (motion ? Math.sin(F.t * 12) * 0.9 : 0); sag = 0.6;
    if (typeof gardenHelpReelStep === 'function') gardenHelpReelStep(dt);   // (2.74.1) the second line's own bar
    if (F.t > 90) { _gwFishCancel(); return; }
  }
  if (contact && ['wait', 'bite', 'reel'].includes(F.state)) { bx = tx + (motion ? contact.tugX : 0); by = ty + contact.dip + (motion ? contact.tugY + (F.state === 'wait' ? Math.sin(F.t * 2.6) * .45 * (1 - contact.pulse) : 0) : 0); }
  if (prior === 'wait' && F.state === 'bite' && !contactFish) _gwRing(tx, ty, 1.2);
  if (fx.reel) { fx.reel.setAttribute('visibility', 'visible'); fx.reel.setAttribute('transform', `translate(${(R.hx + (R.tipX - R.hx) * 0.14).toFixed(1)} ${(R.hy + (R.tipY - R.hy) * 0.14 + 2.6).toFixed(1)})`); }
  fx.rod.setAttribute('visibility', 'visible'); fx.rod.setAttribute('d', `M${R.hx.toFixed(1)} ${R.hy.toFixed(1)}L${R.tipX.toFixed(1)} ${R.tipY.toFixed(1)}`); if (fx.skin) gardenLookRodSkinAt(fx.skin, R.hx, R.hy, R.tipX, R.tipY);
  const tilt = motion ? contact && ['wait', 'bite', 'reel'].includes(F.state) ? contact.tilt + (F.state === 'wait' ? Math.sin(F.t * 2.6) * 1.5 * (1 - contact.pulse) : 0) : F.state === 'bite' ? Math.sin(F.t * 20) * 9 : F.state === 'reel' ? Math.sin(F.t * 9) * 7 : F.state === 'wait' ? Math.sin(F.t * 2.6) * 3 : 0 : 0;
  fx.line.setAttribute('visibility', 'visible'); fx.line.setAttribute('d', `M${R.tipX.toFixed(1)} ${R.tipY.toFixed(1)}Q${((R.tipX + bx) / 2).toFixed(1)} ${((R.tipY + by - 7) / 2 + sag).toFixed(1)} ${(bx + Math.sin(tilt * Math.PI / 180) * 7).toFixed(1)} ${(by - Math.cos(tilt * Math.PI / 180) * 7).toFixed(1)}`);
  fx.bob.setAttribute('visibility', 'visible'); fx.bob.setAttribute('transform', `translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${tilt.toFixed(1)})`);
  const onWater = F.state !== 'cast' && F.state !== 'land', wakeK = 1 + (motion ? Math.sin(F.t * 3) * 0.08 + (contact ? contact.pulse * .14 : 0) : 0);
  gardenFishFloatDepth(fx, fx.layer, F);
  // Keep the two local action centres for the painted crowns' existing fade
  // pass. These are presentation positions, never fish or catch state.
  const canopy = fx.canopyPoints || (fx.canopyPoints = []); canopy.length = 0;
  if (onWater && fx.layer && fx.layer._native && F.bx < GARDEN_ROOM_X) {
    const angle = tilt * Math.PI / 180;
    canopy.push({ x: bx + Math.sin(angle) * 2, y: by - Math.cos(angle) * 2, depth: ty });
    if (contactFish && contactFish.seen && contactFish.st >= GF_ST.come && contactFish.st <= GF_ST.hooked && _gfs.layer && _gfs.layer.target) canopy.push({ x: contactFish.drawX, y: contactFish.drawY, depth: _gfs.layer.target.depth });
  }
  fx.wake.setAttribute('visibility', onWater ? 'visible' : 'hidden');
  if (onWater) {
    // Follow the surface tug, excluding the float's downward dip.
    const wakeY = ty + (motion && contact && (F.state === 'wait' || F.state === 'bite' || F.state === 'reel') ? contact.tugY : 0);
    fx.wake.setAttribute('transform', `translate(${bx.toFixed(1)} ${wakeY.toFixed(1)}) scale(${wakeK.toFixed(2)} 1)`);
  }
  fx.bubble.setAttribute('visibility', F.state === 'bite' ? 'visible' : 'hidden');
  if (F.state === 'bite') fx.bubble.setAttribute('transform', `translate(${bx.toFixed(1)} ${(ty - 28 - (motion ? Math.abs(Math.sin(F.t * 7)) * 2 : 0)).toFixed(1)})`);   // stays over the surface while the float dips
}
function _gwRing(x, y, k) {
  if (!gardenMotionOn()) return;
  const water = window.GardenNative && GardenNative.active() && GardenNative.water();
  if (water) { const scale = _grm.on ? GRW.k : 1; water.effect('ripple', x * scale, y * scale, { scale: k || 1 }); return; }
  const layer = _gw.fx && _gw.fx.ring && _gw.fx.ring.isConnected ? _gw.fx.ring : _gwActors(); if (!layer) return;
  const g = _gwEl('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
  g.innerHTML = `<ellipse class="gd-ring" cx="0" cy="0" rx="${(8 * (k || 1)).toFixed(1)}" ry="${(2.6 * (k || 1)).toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-opacity="0.9"/>`;
  layer.appendChild(g); setTimeout(() => g.remove(), 1500);
}
function _gwFishCancel() {
  if (typeof gardenHelpInviteClear === 'function') gardenHelpInviteClear();
  // you wound it in yourself: that is not a mistake, so nothing is said
  if (!_gwFishBusy()) return;
  if (typeof gardenSfx === 'function') gardenSfx('reelin');
  if (typeof gardenLiveFx === 'function') gardenLiveFx('fish', 'in');
  _gw.fishing.state = 'idle'; _gwReelClose(); _gwFishClearFx(); _gwFishFocus(false);
}
function _gwFishCancelWalkAway() { if (_gwFishBusy() && _gw.fishing.state !== 'cast') _gwFishCancel(''); }
function _gwFishLost(msg) {
  if (typeof gardenSfx === 'function') gardenSfx('lost');
  if (typeof gardenLiveFx === 'function') gardenLiveFx('fish', 'lost');
  _gw.fishing.state = 'idle'; _gwReelClose(); _gwFishClearFx(); _gwFishFocus(false);
  if (msg && _grm.on) _grmSay(msg);
  else if (msg) { const s = _ghProject(_gw.fishing.bx, _gw.fishing.by), r = _gw.box && _gw.box.getBoundingClientRect(); gameDeny(null, { at: s && r ? { x: r.left + s.x, y: r.top + s.y } : null, say: msg }); }
  if (gardenMotionOn()) { const [x, y] = _gwPx(_gw.fishing.bx, _gw.fishing.by); _gwRing(x, y, 1.2); }
  if (msg && !_grm.on && !_gw.boat && gardenMotionOn() && typeof gartEmoteRun === 'function') setTimeout(() => { if (_gw.on && !_gwFishBusy() && !_gw.keys.size && !_gw.path.length) gartEmoteRun('shrug'); }, 350);   // (it got away: you say so with your shoulders)
  _gdpRefreshChromeSoon();
}

/** A stone overhang can cover wet water. Keep the cast centre off its opaque
 * painted faces without changing the shared water or standing support. */
function _gwFishStoneCovered(x, y) {
  if (GARDEN_WORLD.v < 5 || x >= GARDEN_ROOM_X || typeof gardenIslandCrossingGeometry !== 'function') return false;
  const W = GARDEN_WORLD, px = x * W.cellW, py = W.sky + y * W.cellH;
  // the gorge's far wall and near lip are painted over the edge of its water: a float there sat on the stone bank (the verifier, 18 Nov 2026)
  if (window.GardenPaintedTerrain && GardenPaintedTerrain.gorgeCovers && GardenPaintedTerrain.gorgeCovers(x, y)) return true;
  for (const c of gardenIslandCrossingGeometry()) {
    if (c.kind === 'footbridge' || c.kind === 'hump-bridge') {
      // A bridge's boards, rails and stonework are drawn over the water they span, and stand up from it: a float at a
      // cell centre under the deck, behind a rail or on the bridge's downstream wall sat on the bridge itself
      // (18 Nov 2026). Covered: any point whose spot on the deck, up to a rail's height above it or a wall's drop
      // below it, lies in the deck's band.
      const ux = (c.b.x - c.a.x) / c.length, uy = (c.b.y - c.a.y) / c.length, lift = c.kind === 'hump-bridge' ? 17 : 19, drop = c.kind === 'hump-bridge' ? 27 : 5, reach = (c.halfWidth || 17) + 3;
      for (let l = -drop; l <= lift; l += 3) { const dx = px - c.a.x, dy = py + l - c.a.y, along = dx * ux + dy * uy, across = -dx * uy + dy * ux; if (along >= -8 && along <= c.length + 8 && Math.abs(across) <= reach) return true; }
      continue;
    }
    if (c.kind !== 'stepping-stones' || !c.stones) continue;
    const { count, alongRadius, acrossRadius } = c.stones, ux = (c.b.x - c.a.x) / c.length, uy = (c.b.y - c.a.y) / c.length;
    const dx = px - c.a.x, dy = py - c.a.y, along = dx * ux + dy * uy, across = -dx * uy + dy * ux;
    if (across < -acrossRadius || across > acrossRadius + 2) continue;
    // Match the top ellipse and its two-pixel lower face in the stone painter.
    const top = across / acrossRadius, face = (across - 2) / acrossRadius;
    for (let i = 0; i < count; i++) {
      const u = (along - (i + .5) * c.length / count) / alongRadius;
      if (u * u + top * top <= 1 || u * u + face * face <= 1) return true;
    }
  }
  return false;
}

/**
 * Is a float at (x, y) in open water: in the water and at least GW_FLOAT_CLEAR world px from its edge all round? The
 * banks, reed beds and rims are painted a few px inside the water's edge, and a cell middle closer than that put the
 * float on the drawn bank or in the reeds (20 such cells across the map: the collision audit and the verifier, 19 Nov
 * 2026). A narrow brook still has open water down its middle.
 */
const GW_FLOAT_CLEAR = 10;
/** Is this water under something you stand on: a pier you have built, a jetty, a bridge, a weir walk? */
function gardenFishUnderDeck(x, y) {
  try { if (typeof _gfsPierBlocks === 'function' && typeof _gardenPierDecksNow === 'function' && _gfsPierBlocks(_gardenPierDecksNow(), x, y)) return true; if (typeof _ghtDeck === 'function' && _ghtDeck(x, y)) return true; if (typeof GARDEN_MAP6 !== 'undefined' && GARDEN_MAP6 && typeof _ghtAbove === 'function' && gardenWaterContainsPoint(x, y) && _ghtAbove(x, y, x, y) > .12) return true; /* (whatever the drawn world stands over the water: a long pier, a quay, a landing) */ } catch (e) { return false; }
  return false;
}
function gardenFishOpenAt(x, y) {
  if (typeof gardenWaterContainsPoint !== 'function') return true;
  if (!gardenWaterContainsPoint(x, y)) return false;
  if (x < GARDEN_ROOM_X && gardenFishUnderDeck(x, y)) return false;   // (the water under a pier or a bridge: the float lay on the boards)
  if (GARDEN_WORLD.v < 5 || x >= GARDEN_ROOM_X) return true;
  // (water in mountain country is ringed with a stony rim painted over the layout's edge: the float stays further clear of
  // it there, or it sat on the drawn rocks of the tarn and the gorge; read from the region's theme, not a named place)
  let k0 = 1; try { const b = typeof gardenIslandBaseCell === 'function' ? gardenIslandBaseCell(x, y) : null, rg = b && b.region && ((gardenIslandData() || {}).regions || []).find(r => r.id === b.region); if (rg && rg.theme === 'mountain') k0 = 1.9; } catch (e) { k0 = 1; }
  const W = GARDEN_WORLD, rx = GW_FLOAT_CLEAR * k0 / W.cellW, ry = GW_FLOAT_CLEAR * k0 / W.cellH;
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; if (!gardenWaterContainsPoint(x + Math.cos(a) * rx, y + Math.sin(a) * ry)) return false; }
  return true;
}
/** Keep river clicks and their cell-centred floats in the same open water. */
function _gwFishTarget(pt, m) {
  const cell = { x: Math.floor(pt.x), y: Math.floor(pt.y) }, centre = { x: cell.x + .5, y: cell.y + .5 };
  if (typeof gardenWaterContainsPoint !== 'function') return centre;
  if (GARDEN_WORLD.v < 4 || pt.x >= GARDEN_ROOM_X || typeof _gfsIslandComponentAt !== 'function') return gardenWaterContainsPoint(centre.x, centre.y) ? centre : null;
  // A wet centre can still lie beyond a bridge or a closed regional boundary.
  // Give it the same body, access and clear-segment checks as nearby centres.
  const body = _gfsIslandComponentAt(pt.x, pt.y), region = gardenZoneOf(pt.x, pt.y);
  if (!body) return null;
  const candidates = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const q = { x: centre.x + dx, y: centre.y + dy }, d = Math.hypot(q.x - pt.x, q.y - pt.y);
    if (d > 1.5 || !gardenFishOpenAt(q.x, q.y) || _gwFishStoneCovered(q.x, q.y) || gardenZoneOf(q.x, q.y) !== region || gardenWaterNo(q.x, q.y, m)) continue;
    const other = _gfsIslandComponentAt(q.x, q.y);
    if (!other || other.id !== body.id || !_gfsIslandShapeSegment(body.shape, pt, q)) continue;
    // The contour check keeps the segment in this basin; point checks also exclude live supports/ice.
    let clear = true;
    for (let i = 1; i < 16; i++) if (!gardenWaterContainsPoint(pt.x + (q.x - pt.x) * i / 16, pt.y + (q.y - pt.y) * i / 16)) { clear = false; break; }
    if (clear) candidates.push({ x: q.x, y: q.y, d });
  }
  candidates.sort((a, b) => a.d - b.d);
  return candidates[0] || null;
}

/** Click water (with any tool): cast at its nearest usable cell centre. If the rod does not reach from where you stand, you walk to the nearest place it does and cast from there. */
function gardenFishClickPt(pt, m) {
  if (typeof gardenHeightSwimming === 'function' && gardenHeightSwimming()) { _gdpSay({ ok: false, msg: 'Not while you are swimming: climb out on the bank first.' }); return true; }
  const cell = { x: Math.floor(pt.x), y: Math.floor(pt.y) };
  if (typeof gardenWaterContainsPoint === 'function' ? !gardenWaterContainsPoint(pt.x, pt.y) : !gardenIsWater(cell.x, cell.y)) return false;
  const zone = gardenWaterZone(cell.x, cell.y);
  { const no = gardenWaterNo(cell.x, cell.y, m); if (no) { _gdpSay({ ok: false, msg: no }); return true; } }
  pt = _gwFishTarget(pt, m);   // plan the walk for the same cell-centred float everyone sees
  if (!pt) { _gdpSay({ ok: false, msg: 'Too close to the bank. Try a little farther into the water.' }); return true; }
  const rod = gardenRod(), reach = rod.st.range, W = GARDEN_WORLD;
  const dist = (x, y) => Math.hypot(x - pt.x, y - pt.y);
  const d0 = dist(_gw.px, _gw.py);
  if (_gwFree(_gw.px, _gw.py) && d0 <= reach && d0 >= 0.6) { _gw.path = []; _gwFishCast(pt); return true; }
  // the nearest place on the shore or the pier from which the rod reaches it
  const cands = [];
  for (let y = pt.y - reach; y <= pt.y + reach; y += 0.25) for (let x = pt.x - reach; x <= pt.x + reach; x += 0.25) {
    const d = dist(x, y);
    if (d > reach - 0.12 || d < 0.9 || !_gwFree(x, y)) continue;
    cands.push({ x, y, d: Math.hypot((x - _gw.px) * W.cellW, (y - _gw.py) * W.cellH) });
  }
  cands.sort((a, b) => a.d - b.d);
  let best = null, bl = 1e9;
  for (const c of cands.slice(0, 12)) {
    // (speed pass) a walk is never shorter than the straight line (c.d), and the spots come nearest first: once the best walk found
    // is shorter than this spot's straight line, no spot left can win. The same spot is chosen, from one or two route searches
    // instead of twelve (each a search of the whole map, up to a tenth of a second on one click).
    if (c.d > bl + 1e-6) break;
    const r = _gwRoute({ x: _gw.px, y: _gw.py }, c); if (!r) continue;
    let len = 0, at = { x: _gw.px, y: _gw.py }; for (const w of r) { len += Math.hypot((w.x - at.x) * W.cellW, (w.y - at.y) * W.cellH); at = w; }
    if (len < bl) { bl = len; best = c; }
  }
  if (!best) { _gdpSay({ ok: false, msg: `Out of reach for the ${rod.name.toLowerCase()}. ${zone === 'deep' ? 'Walk out to the end of the pier, or get a better rod.' : 'Try the pier.'}` }); return true; }
  gardenWalkToPoint(best, () => { _gwFacePt(pt); _gwFishCast(pt); });
  return true;
}
function gardenFishClick(cell, m) { return gardenFishClickPt({ x: cell.x + 0.5, y: cell.y + 0.5 }, m); }
function _gwFishCast(pt0) {
  if (typeof gardenHeightSwimming === 'function' && gardenHeightSwimming()) { _gdpSay({ ok: false, msg: 'Not while you are swimming: climb out on the bank first.' }); return; }   // (every way of casting comes through here: E with the rod out was still let through)
  const pt = { x: Math.floor(pt0.x) + 0.5, y: Math.floor(pt0.y) + 0.5 };   // the middle of the cell: that is what everyone else is told
  if (!gardenFishOpenAt(pt.x, pt.y) || _gwFishStoneCovered(pt.x, pt.y)) { _gdpSay({ ok: false, msg: 'Too close to the bank. Try a little farther into the water.' }); return; }
  _gwFacePt(pt);
  const plan = gardenFishPlan(Math.floor(pt.x), Math.floor(pt.y));
  if (!plan.ok) { _gdpSay(plan); return; }
  if (typeof gardenHelpInviteClear === 'function') gardenHelpInviteClear();
  if (typeof _gmo !== 'undefined' && _gmo.g) gardenMomentEnd();
  if (typeof _gfsTooClose === 'function' && _gfsDecides() && _gfsTooClose(pt)) _gdpSay({ ok: false, msg: 'Too close! Your float landed on it and scared it. Cast just in front of a shadow.' });
  if (typeof gardenSfx === 'function') gardenSfx('cast');
  _gw.fishing = { state: 'cast', t: 0, plan, bx: pt.x, by: pt.y, nibN: 0, nibble: 0, hold: false, fu: null, mood: '' };
  if (typeof gardenCatchCast === 'function') gardenCatchCast(_gw.fishing);   // chum at a spot feeds it; the cross on your map
  _gwFishClearFx(); _gwFx(); _gwBody(); _gwFishFocus(true);
  if (typeof gardenLiveFx === 'function') gardenLiveFx('fish', 'cast', { x: Math.floor(pt.x), y: Math.floor(pt.y), i: plan.baitDef.id });
  _gdpRefreshChromeSoon(); if (typeof _gdpPaintSide === 'function') _gdpPaintSide(gardenModel());
}
/** On the big map: the water your line would go to from here, the way you face first, then round to either side; a good way out, not at
 *  your toes. {x, y} (the middle of a cell the float can sit in) or null when no open water is in reach of this rod. */
function gardenFishAhead() {
  if (typeof _gwFree !== 'function' || !_gwFree(_gw.px, _gw.py)) return null;
  const m = gardenHere(), reach = gardenRod().st.range, q = typeof _GPL !== 'undefined' ? (_GPL.yaw == null ? gplDirYaw(_GPL.dir) : _GPL.yaw) : 0, a0 = q / 180 * Math.PI * (_gw.face < 0 ? -1 : 1);
  // the line goes over your own bank and the water, never through a bridge, nor across a quay or a spit of land, between you and the float
  const clear = (t) => { const n = Math.ceil(Math.hypot(t.x - _gw.px, t.y - _gw.py) * 3); let off = !!_gw.boat || typeof _gsea !== 'undefined' && !!_gsea.me, wet = off, open = false; /* (in a boat you are over the water already) */ const L6 = GARDEN_MAP6 && typeof _m6Sdf === 'function' ? _m6Data().full : null; for (let i = 1; i <= n; i++) { const qx = _gw.px + (t.x - _gw.px) * i / n, qy = _gw.py + (t.y - _gw.py) * i / n, deck = typeof _ghtDeck6 === 'function' && _ghtDeck6(qx, qy) || gardenFishUnderDeck(qx, qy); if (!deck) off = true; else if (off || i === n) return false; if (!deck) { if (gardenWaterContainsPoint(qx, qy)) wet = true; else if (wet) return false; if (L6) { const s = _m6Sdf(L6, qx, qy); if (s < -.75) open = true; else if (open && s > -.55) return false; } } } return true; };
  const at = (x, y) => { if (!gardenIsWater(Math.floor(x), Math.floor(y)) || gardenWaterNo(Math.floor(x), Math.floor(y), m) || !gardenWaterContainsPoint(x, y)) return null; const t = _gwFishTarget({ x, y }, m), far = t && Math.hypot(t.x - _gw.px, t.y - _gw.py); return t && far <= reach && far >= .9 && clear(t) ? { x: t.x, y: t.y } : null; };
  // a fish you are looking towards comes first: the float goes down a little short of it, near enough to be noticed and not on its head
  if (typeof _gfs !== 'undefined') {
    const near = [..._gfs.list.values()].filter(f => f.st === GF_ST.swim && f.to == null).map(f => { const x = f.sx == null ? f.x : f.sx, y = f.sy == null ? f.y : f.sy, dx = x - _gw.px, dy = y - _gw.py, d = Math.hypot(dx, dy); let e = Math.atan2(dx, dy * .8) - a0; e = Math.abs(Math.atan2(Math.sin(e), Math.cos(e))); return { x, y, dx, dy, d, e }; }).filter(q => q.d > 2 && q.d < Math.min(reach, 7) + 1.2 && q.e < .8).sort((p, q) => p.d + p.e * 4 - q.d - q.e * 4);
    for (const q of near) { const k = (q.d - 1.4) / q.d, t = at(_gw.px + q.dx * k, _gw.py + q.dy * k); if (t && Math.hypot(t.x - q.x, t.y - q.y) > .9) return t; }
  }
  // out on the ice: the hole you face, or the nearest one
  if (gardenIceAt(_gw.px, _gw.py)) {
    const holes = [], R = Math.ceil(reach), cx = Math.floor(_gw.px), cy = Math.floor(_gw.py);
    for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) { if (!gardenIsWater(x, y)) continue; const dx = x + .5 - _gw.px, dy = y + .5 - _gw.py, d = Math.hypot(dx, dy); if (d > reach) continue; const e = Math.atan2(dx, dy * .8) - a0; holes.push({ x: x + .5, y: y + .5, s: d + Math.abs(Math.atan2(Math.sin(e), Math.cos(e))) * 1.5 }); }
    for (const h of holes.sort((p, q) => p.s - q.s)) { const t = at(h.x, h.y); if (t) return t; }
  }
  const far = Math.min(reach * .8, 4.6);   // (a longer throw is a click on the water)
  for (const D of [[far, far * .75, far * 1.25, far * .5], [reach * .95, 1.3]]) for (const da of [0, .25, -.25, .5, -.5, .8, -.8, 1.15, -1.15, 1.6, -1.6, 2.1, -2.1, 2.6, -2.6, 3.14]) {
    const dx = Math.sin(a0 + da), dy = Math.cos(a0 + da) / .8;
    for (const d of D) { const t = at(_gw.px + dx * d, _gw.py + dy * d); if (t) return t; }
  }
  return null;
}
/** Space / E with a rod and nothing out: cast at the water in front of you. */
function gardenFishFront() {
  if (typeof GARDEN_MAP6 !== 'undefined' && GARDEN_MAP6 && _gw.px < GARDEN_ROOM_X) { const t = gardenFishAhead(); if (t) { _gw.path = []; _gwFishCast(t); } else _gdpSay({ ok: false, msg: 'No open water in reach. Walk to the bank, or click the water.' }); return; }
  const W = GARDEN_WORLD, m = gardenHere(), px = Math.floor(_gw.px), py = Math.floor(_gw.py), rod = gardenRod();
  const wet = (x, y) => x >= 0 && x < W.cols && y >= 0 && y < W.rows && (typeof gardenWaterContainsPoint === 'function' ? gardenWaterContainsPoint(x + .5, y + .5) : gardenIsWater(x, y)) && !gardenWaterNo(x, y, m);   // (only water that is open: shut water is not "in front of you")
  for (let r = 2; r <= rod.st.range; r++) {
    const x = px + _gw.face * r, y = py + 1;
    if (wet(x, y)) { gardenFishClick({ x, y }, m); return; }
  }
  for (let r = 1; r <= rod.st.range; r++) for (const dy of [1, 0, -1]) { const x = px + _gw.face * r, y = py + dy; if (wet(x, y)) { gardenFishClick({ x, y }, m); return; } }
  for (let r = 1; r <= rod.st.range; r++) { const y = py + r; if (wet(px, y)) { gardenFishClick({ x: px, y }, m); return; } }
  _gdpSay({ ok: false, msg: 'No water in front of you: walk to the lake, or click the water.' });
}
/** A click while a line is out: strike on a bite, reel in early while waiting. */
function _gwFishClick() { _gwFishPress(true); return true; }
function _gwFishPress(fromClick) {
  const F = _gw.fishing; if (!F) return;
  if (F.state === 'bite') { _gwFishStrike(); if (!fromClick && _gw.reel) _gw.reel.hold = true; return; }
  if (F.state === 'help') { if (_gw.reel) _gw.reel.hold = true; return; }
  if (F.state === 'wait') {   // locked in: a click while you wait does nothing (Esc or the Reel in button winds the line in), but strike on a nibble and the fish bolts
    const mine = _gfsMine();
    if (mine && mine.st === GF_ST.nibble) { _gfsSay('free', mine.u); _gwFishLost('Too soon! It got a fright. Wait for the big splash.'); }
    return;
  }
  if (F.state === 'reel' && _gw.reel) _gw.reel.hold = true;
}
function _gwFishRelease() { if (_gw.reel) _gw.reel.hold = false; }
function _gwFishStrike() {
  const F = _gw.fishing, plan = F.plan;
  F.state = 'reel'; F.t = 0; if (typeof gardenLiveFx === 'function') gardenLiveFx('fish', 'reel'); if (typeof gardenSfx === 'function') gardenSfx('strike');
  _gfsSay('hook', F.fu);
  if (!plan.diff) { _gwFishLand({ perfect: false, easy: true }); return; }   // junk and treasure just come in
  _gwReelOpen(plan);
}
function _gwFishLand(res) {
  const F = _gw.fishing; F.state = 'land'; F.t = 0; F.res = res; _gwReelClose(); if (typeof gardenSfx === 'function') gardenSfx('splash'); if (typeof gardenLiveFx === 'function') gardenLiveFx('fish', 'land');
  if (gardenMotionOn()) { const [x, y] = _gwPx(F.bx, F.by); _gwRing(x, y, 1.6); }
}
function _gwFishFinish() {
  const F = _gw.fishing, plan = F.plan;
  F.state = 'idle'; _gwFishClearFx(); _gwFishFocus(false);
  if (plan.chest && typeof gardenChestLanded === 'function') { gardenChestLanded(plan); return; }
  if (_gfsLostIt(F.fu)) { _gdpSay({ ok: false, msg: 'It slipped the hook.' }); return; }   // the host says it is not on your line: no catch
  _gfsSay('land', F.fu);
  const r = gardenCatchFish(plan, F.res || {});
  if (!r.ok) { _gdpSay(r); return; }
  const d = r.def;
  const held = gardenCatchMoment('fish', d.id, { cm: r.cm, q: r.q, isNew: r.isNew, record: r.record, contest: !!r.contest, v: r.v });   // held up over your head, and told to the others
  if (!held) _gwHeldUp(gardenFishArt(d.id, { uid: 'held', v: r.v }), 1500);
  const rare = ['rare', 'epic', 'legendary'].includes(d.rarity) || gardenVariantRank(r.v) >= 2;
  if (typeof gardenSfx === 'function') gardenSfx('catch', { rare: rare || !!r.isNew || !!r.record });
  let sub, name = r.v ? gardenSpecName('fish', d.id, r.v) : d.name;
  if (r.contest) sub = d.cat === 'fish' ? `${r.cm} cm · ${gardenQuality(r.q).label} · let go` : 'Let go again';
  else if (d.cat === 'fish') sub = `${r.cm} cm${r.q ? ' · ' + gardenQuality(r.q).label : ''}${r.perfect ? ', a perfect reel' : ''}`;
  else if (r.coins) { sub = `${r.coins} coins inside`; name = 'A coin purse'; }
  else if (r.items) { const k = Object.keys(r.items)[0], pl = gardenPlant(String(k).replace('seed:', '')); sub = pl ? `A ${pl.name.toLowerCase()} seed packet and 10 coins` : 'A seed packet'; }
  else sub = d.cat === 'junk' ? 'Junk, but the market takes it' : 'Treasure!';
  if (r.spec) sub += ` · ${gardenSpecWeight('fish', r.spec.rec.g)} · No. ${r.spec.rec.n}`;
  if (r.story) sub = `${sub}. ${r.story}`;   // the one that got away, a job for the old angler, a piece of a map
  // always said in words too, where nothing covers it: what you caught, and a line about it
  _gwCatchCard({ svg: gardenCatchSvg('fish', d.id, 64, { uid: 'cc', v: r.v }), newV: !!(r.spec && r.spec.newVariant), name: `You ${d.cat === 'fish' ? 'caught' : 'fished up'} ${_gscA(name.toLowerCase())}!`, sub: d.blurb ? `${sub}. ${d.blurb}` : sub, q: r.q, isNew: r.isNew, record: r.record, rare, open: r.v ? 'best' : 'fish', ms: r.v ? 7000 : 5200, item: !r.contest && d.cat === 'fish' ? gardenFishKey(d.id, r.q || 0) : '' });
  if (typeof gardenFloat === 'function' && !r.contest) gardenFloat(d.cat === 'fish' ? `+${(_GC_XP[d.rarity] || 1)} XP` : '', Math.floor(_gw.px), Math.floor(_gw.py) - 1, 1, 1, 'is-xp');
  _gdpRefreshChromeSoon();
}

/* ---------- the reel ---------- */
function _gwReelOpen(plan) {
  const box = _gdgBox(); if (!box) { _gwFishLand({ perfect: false }); return; }
  _gwReelClose();
  const el = document.createElement('div'); el.className = 'gd-reel'; el.setAttribute('role', 'application'); el.setAttribute('aria-label', 'Reeling in a fish. Hold the mouse button, Space or E to lift the bar.');
  el.innerHTML = `<div class="gd-reel-head"><b>${esc(plan.vWords || (plan.def.cat !== 'fish' ? 'Reeling in' : plan.cm >= 100 || plan.diff >= 8 ? 'A monster! Hold on!' : plan.diff >= 5 ? 'Something big!' : 'A fish on the line'))}</b></div><div class="gd-reel-body"><div class="gd-reel-track"><div class="gd-reel-bar"></div><div class="gd-reel-fish">${gardenCatchSvg('fish', plan.id, 30, { uid: 'rf' })}</div></div><div class="gd-reel-prog"><i></i></div></div><div class="gd-reel-hint">Hold to lift the bar · keep the fish inside · Esc lets go</div>`;
  // the fish's real name only after it is landed: a dark shape while you fight it
  el.querySelector('.gd-reel-fish').classList.add('is-hidden');
  box.appendChild(el);
  const barH = plan.bar, beh = plan.beh, diff = plan.diff;
  _gw.reel = { el, bar: el.querySelector('.gd-reel-bar'), fish: el.querySelector('.gd-reel-fish'), prog: el.querySelector('.gd-reel-prog i'),
    b: 0.05, vb: 0, f: 0.5, vf: 0, target: 0.5, tt: 0, p: 0.3, barH, beh, diff, line: plan.line, hold: false, lostFor: 0, everLost: false, t: 0, perfect: true };
  if (typeof gardenReelSetup === 'function') gardenReelSetup(_gw.reel, plan);   // darts, sulks, runs and leaps, line tension, rounds: 94-garden-fish-8reel.js
  // holding the mouse on the stage lifts the bar
  const down = (ev) => { if (_gw.reel) { _gw.reel.hold = true; ev.preventDefault(); } };
  const up = () => { if (_gw.reel) _gw.reel.hold = false; };
  _gw.reel.down = down; _gw.reel.up = up;
  box.addEventListener('pointerdown', down, true); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  box.focus({ preventScroll: true });
}
function _gwReelClose() {
  const R = _gw.reel; if (!R) return;
  const box = _gdgBox();
  if (box && R.down) box.removeEventListener('pointerdown', R.down, true);
  if (R.up) { window.removeEventListener('pointerup', R.up); window.removeEventListener('pointercancel', R.up); }
  if (R.el && R.el.parentNode) R.el.remove();
  _gw.reel = null;
}
function _gwReelStep(dt) {
  const R = _gw.reel; if (!R) return;
  if (typeof gardenReelStep === 'function') { gardenReelStep(R, dt); return; }
  R.t += dt;
  // the bar: lifted while held, falls when let go
  const acc = R.hold ? 3.1 : -2.3;
  R.vb = Math.max(-1.25, Math.min(1.25, R.vb + acc * dt)); R.b += R.vb * dt;
  if (R.b < 0) { R.b = 0; R.vb = R.vb < -0.5 ? -R.vb * 0.28 : 0; }
  const top = 1 - R.barH; if (R.b > top) { R.b = top; R.vb = 0; }
  // the fish picks a place to be, by how it swims
  R.tt -= dt;
  const spd = 0.22 + 0.075 * R.diff, jump = 0.14 + 0.05 * R.diff;
  if (R.tt <= 0) {
    const beh = R.beh === 'mixed' ? ['smooth', 'dart', 'floater', 'sinker'][Math.floor(Math.random() * 4)] : R.beh;
    R.cur = beh;
    if (beh === 'smooth') { R.target = Math.max(0.06, Math.min(0.94, R.f + (Math.random() - 0.5) * 2 * jump * 2)); R.tt = 0.8 + Math.random() * 1.2; R.sp = spd; }
    else if (beh === 'dart') { R.target = 0.06 + Math.random() * 0.88; R.tt = 0.45 + Math.random() * 0.8; R.sp = spd * 2.6; }
    else if (beh === 'floater') { R.target = Math.min(0.94, R.f + 0.12 + Math.random() * 0.3); if (R.f > 0.8) R.target = 0.2 + Math.random() * 0.3; R.tt = 0.7 + Math.random() * 1.1; R.sp = spd * 0.9; }
    else { R.target = Math.max(0.06, R.f - 0.12 - Math.random() * 0.3); if (R.f < 0.2) R.target = 0.6 + Math.random() * 0.3; R.tt = 0.7 + Math.random() * 1.1; R.sp = spd * 0.9; }
  }
  const d = R.target - R.f, step = Math.sign(d) * Math.min(Math.abs(d), (R.sp || spd) * dt * (0.5 + Math.min(1, Math.abs(d) * 3)));
  R.f += step;
  // the meter
  const inBar = R.f >= R.b - 0.015 && R.f <= R.b + R.barH + 0.015;
  if (inBar) { R.p += 0.2 * dt; R.lostFor = 0; } else { R.p -= 0.13 * (R.line || 1) * dt; R.lostFor += dt; if (R.lostFor > 0.3) R.perfect = false; }
  R.p = Math.max(0, Math.min(1, R.p));
  R.bar.style.bottom = (R.b * 100).toFixed(2) + '%'; R.bar.style.height = (R.barH * 100).toFixed(2) + '%';
  R.fish.style.bottom = `calc(${(R.f * 100).toFixed(2)}% - 15px)`;
  R.prog.style.height = (R.p * 100).toFixed(1) + '%';
  R.el.classList.toggle('is-in', inBar);
  if (R.p >= 1) { const perfect = R.perfect; _gwFishLand({ perfect }); }
  else if (R.p <= 0) { _gfsSay('free', _gw.fishing.fu); _gwFishLost('It slipped the hook.'); }
}

/* ---------- bugs: they live in the actors layer and wander by themselves ---------- */
const GW_BUG_SCALE = 0.4 * GARDEN_ACTOR_SCALE;   // a butterfly (36 units of art) comes out about 14 units across: smaller than the gardener's head (about 22), and a beetle smaller still
function _gwBugsLayer() { return _gw.svg ? _gw.svg.querySelector('.gd-objects') : null; }   // 2.23: a bug is drawn in its row: it goes behind a tree and in front of a bench
function _gwBugsReset() { if (_gw.bugs) for (const b of _gw.bugs.values()) if (b.node && b.node.remove) b.node.remove(); _gw.bugs = new Map(); _gw.bugsAt = 0; _gw.netting = null; }
/** Bring the bugs on the stage in line with the ones about now (after a paint, and every so often). */
function _gwBugsSync(m) {
  if (!_gw.bugs) _gw.bugs = new Map();
  const layer = _gwBugsLayer(); if (!layer) return;
  const now = gardenBugsNow(m).filter(s => !(_gw.goneKeys && _gw.goneKeys.has(s.key))), keep = new Set();   // (one a friend netted is gone for you too)
  // (speed3) a new hour brings a new set of creatures (the moths and glow-worms of the night): about 6 ms of them a call, the rest a
  // moment later, so their drawing never adds a long task to the repaint that brought them
  const t0 = performance.now(); let owed = false;
  for (const s of now) {
    keep.add(s.key);
    if (_gw.bugs.has(s.key)) continue;
    if (performance.now() - t0 > 6) { owed = true; continue; }
    const def = gardenBugDef(s.id); if (!def) continue;
    const node = _gwEl('g', { class: 'gd-bug', 'data-bk': s.key, 'data-live': '1', 'data-z': String(s.y) });
    node.innerHTML = `<g class="gb-sh"><ellipse cx="0" cy="0" rx="${(GW_BUG_SCALE * 9 * def.size).toFixed(1)}" ry="${(GW_BUG_SCALE * 3 * def.size).toFixed(1)}" fill="#1a2a14" fill-opacity="0.18"/></g><g class="gb-lift"><g class="gb-in" transform="scale(${(GW_BUG_SCALE * def.size).toFixed(2)})">${s.wild && window.Vale3D && window.Vale3D.playing ? '' : gardenBugArt(s.id, { uid: 'bg' + (gardenHash(s.key) % 9999).toString(36), v: s.v })}</g></g>`;
    _gwPlace(node, s.y);
    const b = { key: s.key, id: s.id, v: s.v || '', def, x: s.x, y: s.y, tx: s.x, ty: s.y, state: 'rest', timer: 0.6 + (s.t || 0) * 4, lift: s.perch ? s.perch.l0 : def.rest === 'crawl' ? 0 : 5, perch: s.perch || null, restLift: s.perch ? s.perch.l0 + (s.t || 0) * (s.perch.l1 - s.perch.l0) : 0, face: 1, node, liftEl: node.querySelector('.gb-lift'), inEl: node.querySelector('.gb-in'), fleeT: 0, hab: s.hab, beach: !!s.beach && gardenBugBeachCell(s.x, s.y), seed: s.t || Math.random(), anchor: { x: s.x, y: s.y } }; if (s.wild) for (const k of ['wild', 'at', 'layer', 'orbit', 'bark', 'h', 'big', 'up', 'cover', 'asleep']) if (s[k] != null) b[k] = s[k];
    _gw.bugs.set(s.key, b);
  }
  for (const [k, b] of _gw.bugs) if (!keep.has(k)) { if (b.node && b.node.remove) b.node.remove(); _gw.bugs.delete(k); }
  _gw.bugsAt = performance.now();
  if (owed && !_gw.bugsOwed) _gw.bugsOwed = setTimeout(() => { _gw.bugsOwed = 0; if (_gw.on && _gwBugsLayer()) _gwBugsSync(gardenHere()); }, 40);
}
function _gwBugBeachRoute(ax, ay, bx, by) {
  const W = GARDEN_WORLD, steps = Math.max(1, Math.ceil(Math.hypot((bx - ax) * W.cellW, (by - ay) * W.cellH) / 8));
  for (let i = 1; i <= steps; i++) { const t = i / steps, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; if (!gardenBugBeachCell(x, y) || !gardenWorldFree(x, y, .08)) return false; }
  return true;
}
function _gwBugPick(b, far) {
  // somewhere to go: near its anchor (a flower, a log), or well away when it bolts
  const W = GARDEN_WORLD;
  if (b.perch && !far) { const P = b.perch; b.restLift = P.l0 + Math.random() * (P.l1 - P.l0); return { x: P.x0 + Math.random() * (P.x1 - P.x0), y: P.y }; }   // (after dark: a moth on a moth sheet flits about the sheet, 94-garden-zz-afterdark-4moths.js)
  for (let i = 0; i < 10; i++) {
    const ang = Math.random() * Math.PI * 2, r = far ? 3.5 + Math.random() * 3 : 0.5 + Math.random() * (b.def.rest === 'crawl' ? 1.2 : 2.6);
    const base = far ? { x: b.x, y: b.y } : b.anchor;
    const x = Math.max(0.5, Math.min(W.cols - 0.5, base.x + Math.cos(ang) * r)), y = Math.max(0.8, Math.min(W.rows - 0.4, base.y + Math.sin(ang) * r * 0.7));
    const water = gardenIsWater(Math.floor(x), Math.floor(y)), flyer = b.def.rest !== 'crawl';
    if (b.hab === 'water' || b.def.hab.includes('water') && Math.random() < 0.5) { if ((water || y >= 20) && !gardenAreaAt(Math.floor(x), Math.floor(Math.max(y, 20.4)), 99).startsWith('locked')) return { x, y: Math.max(y, 20.4) }; continue; }
    if (flyer ? !!gardenPropAt(Math.floor(x), Math.floor(y)) || gardenAreaAt(Math.floor(x), Math.floor(y), 99).startsWith('locked') : !gardenWalkable(Math.floor(x), Math.floor(y))) continue;
    if (!flyer && water) continue;
    if (b.beach && (!gardenBugBeachCell(x, y) || !_gwBugBeachRoute(b.x, b.y, x, y))) continue;
    return { x, y };
  }
  return b.beach ? { x: b.x, y: b.y } : { x: b.anchor.x, y: b.anchor.y };
}
/* a fish leaps out of the lake somewhere in view now and then, with a splash: just for life (never while you fish, never with motion off) */
function _gwLeapFrame(dt) {
  if (_grm.on || !gardenMotionOn() || gardenFun() === 'off') return;
  _gw.leapT = (_gw.leapT == null ? 12 + Math.random() * 20 : _gw.leapT) - dt;
  if (_gw.leapT > 0) return;
  _gw.leapT = 30 + Math.random() * 45;
  const m = gardenHere(); if (m.tod === 'night' && Math.random() < 0.5) return;
  if (_gwFishBusy()) return;
  const a = _gwActors(); if (!a) return;
  const W = GARDEN_WORLD, wa = gardenArea('lake').water;
  // one of the fish that really is there, in view (each screen picks its own moment: only for life)
  void W; void wa;
  const lf = _gfsLeaper(); if (!lf) return;
  const f = lf.def;
  const [x, y] = _gwPx(lf.sx, lf.sy), dir = Math.random() < 0.5 ? 1 : -1;
  const g = _gwEl('g', { class: 'gd-leapfish', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
  g.innerHTML = `<g class="gd-leap-x" style="--lx:${28 * dir}px"><g class="gd-leap-y"><g class="gd-leap-r" style="transform-box:fill-box;transform-origin:50% 50%"><g transform="scale(${(0.3 * dir).toFixed(2)} 0.3)">${gardenFishArt(f.id, { uid: 'lp' + Math.floor(Math.random() * 1e6).toString(36), v: lf.v })}</g></g></g></g>`;
  a.appendChild(g);
  _gwRing(x, y, 1); setTimeout(() => _gwRing(x + 28 * dir, y, 1.2), 780);
  setTimeout(() => g.remove(), 900);
}
function _gwBugsFrame(dt) {
  _gwLeapFrame(dt);
  if (typeof gardenWildWalk === 'function') gardenWildWalk();
  if (!_gw.bugs || !_gw.bugs.size) { _gwNetFrame(dt); return; }
  const W = GARDEN_WORLD, pxx = _gw.px, pyy = _gw.py, motion = gardenMotionOn();
  if (performance.now() - (_gw.bugsAt || 0) > 25000) _gwBugsSync(gardenHere());
  const moving = _gw.moving, sneaking = _gw.sneak || !!_gw.netting;
  let busy = false;
  for (const b of _gw.bugs.values()) {
    if (b.wild && motion) { if (gardenBugLive(b, dt)) busy = true; _gwBugDraw(b, b.state !== 'rest'); continue; }   // (4.0) 94-garden-grow-f3bugs.js
    // with motion off a bug stays where it is: you can still creep up and net it
    if (!motion) { if (b.state !== 'rest') b.state = 'rest'; _gwBugDraw(b, false); continue; }
    const d = Math.hypot((b.x - pxx) * W.cellW, (b.y - pyy) * W.cellH) / 40;   // in "cell-ish" units
    const skitR = 0.9 + 0.38 * b.def.skit;
    // do you scare it? running at it does; creeping or standing still hardly does
    if (b.state !== 'flee' && motion) {
      const r = moving && !sneaking ? skitR : sneaking && moving ? skitR * 0.42 : skitR * 0.28;
      if (d < r && (Math.random() < dt * (moving && !sneaking ? 9 : 1.1 * b.def.skit / 3))) { b.state = 'flee'; b.fleeT = 1.6 + Math.random() * 1.2; const p = _gwBugPick(b, true); b.tx = p.x; b.ty = p.y; }
    }
    b.timer -= dt;
    if (_gw.netting && _gw.netting.actor === b && b.state === 'rest' && _gwBugDist(b) < 4) b.timer = Math.max(b.timer, 0.5);   // it sits still while you creep up
    const crawl = b.def.rest === 'crawl';
    if (b.state === 'rest') {
      if (b.timer <= 0) { const p = _gwBugPick(b, false); b.tx = p.x; b.ty = p.y; b.state = 'fly'; b.timer = 3; }
      b.lift += ((crawl ? 0 : b.perch ? b.restLift : 5 + (b.def.rest === 'hover' ? 7 : 0)) - b.lift) * Math.min(1, dt * 5);
    } else {
      const sp = (b.state === 'flee' ? 3.3 : crawl ? 0.55 : b.def.rest === 'hover' ? 1.8 : 1.4) * (motion ? 1 : 0.6);
      const dx = b.tx - b.x, dy = b.ty - b.y, dist = Math.hypot(dx * W.cellW, dy * W.cellH) / 40;
      if (dist < 0.15 || b.timer < -6) { b.state = 'rest'; b.timer = crawl ? 0.8 + Math.random() * 2.4 : 2 + Math.random() * 4.5; }
      else {
        const wob = !crawl && motion ? Math.sin(_gw.t * 6 + b.seed * 9) * 0.25 : 0;
        const nx = b.x + dx / dist * sp * dt * (1 + wob * 0.2), ny = b.y + dy / dist * sp * dt * 0.7;
        // what crawls keeps to the same ground you do (the one collision map); what flies goes over it
        if (crawl && (!gardenWorldFree(nx, ny, 0.08) || b.beach && !gardenBugBeachCell(nx, ny))) { b.state = 'rest'; b.timer = 0.6 + Math.random() * 2; }
        else { b.x = nx; b.y = ny; }
        if (Math.abs(dx) > 0.05) b.face = dx > 0 ? 1 : -1;
        b.lift += ((crawl ? 0 : (b.perch && b.state !== 'flee' ? b.restLift + 4 : 13) + Math.sin(_gw.t * 5 + b.seed * 7) * 3) - b.lift) * Math.min(1, dt * 4);
      }
      if (b.state === 'flee') { b.fleeT -= dt; if (b.fleeT <= 0) { b.state = 'fly'; b.timer = 3; } }
    }
    const flying = b.state !== 'rest' && !crawl || b.def.rest === 'hover';
    if (_gwBugDraw(b, flying) && b.state !== 'rest') busy = true;
  }
  _gw.bugsBusy = busy;
  _gwNetFrame(dt);
}
/** Put a bug on the stage: only what changed, and nothing at all while it is out of view (a frame that writes is a frame the stage paints). True when it is in view. */
function _gwBugDraw(b, flying) {
  gardenCull(b, b.node, b.x, b.y);
  if (!_gwInView(b.x, b.y, 1) && b.node.parentNode && b.zk != null) { if (b.cls && b.cls.includes(' is-seen')) { b.cls = ''; b.node.classList.remove('is-seen'); } return false; }
  const [x, y] = _gwPx(b.x, b.y), tf = `translate(${x.toFixed(1)} ${y.toFixed(1)})`;
  if (b.tf !== tf) { b.tf = tf; b.node.setAttribute('transform', tf); b.node.setAttribute('data-z', b.y.toFixed(2)); }
  const lf = `translate(0 ${(-b.lift).toFixed(1)})`;
  if (b.lf !== lf) { b.lf = lf; b.liftEl.setAttribute('transform', lf); }
  if (b.fc !== b.face) { b.fc = b.face; const k = GW_BUG_SCALE * b.def.size; b.inEl.setAttribute('transform', `scale(${(b.face * k).toFixed(2)} ${k.toFixed(2)})`); }
  // (speed pass) a bug placed for the first time while out of view keeps the cull's gart-off: writing the whole class here dropped it,
  // and gardenCull (which only toggles on a change) never put it back, so every bug that came about off screen was painted every
  // frame, hundreds of triangles each, until it first flew into view (most of the garden's vector drawing, 26 Nov)
  const cls = 'gd-bug is-seen' + (b.state !== 'rest' ? ' is-go' : '') + (flying ? ' is-fly' : '') + (b.state === 'flee' ? ' is-flee' : '') + ((_gw.netting && _gw.netting.actor === b) || _gw.hoverBug === b.key ? ' is-target' : '') + (b.def.glow || b.def.id === 'firefly' ? ' is-glow' : '') + (b._off ? ' gart-off' : '');
  if (b.cls !== cls) { b.cls = cls; b.node.setAttribute('class', cls); }
  const zk = Math.floor(b.y * 3);
  if (b.zk !== zk || !b.node.parentNode) { b.zk = zk; _gwPlace(b.node, b.y); }
  return true;
}

/* ---------- the net ---------- */
function _gwBugNear(cx, cy, r) {
  let best = null, bd = r;
  for (const b of _gw.bugs ? _gw.bugs.values() : []) { if (b.hidden) continue; const d = Math.hypot(b.x - cx, (b.y - (b.lift || 0) / GARDEN_WORLD.cellH - cy) * 1.3); if (d < bd) { bd = d; best = b; } }
  return best;
}
/** How far a bug is from you, in cells (up and down squashed: a cell is shorter than it is wide). */
function _gwBugDist(b) { return Math.hypot(b.x - _gw.px, (b.y - _gw.py) * 1.5); }
function _gwNetReach() { return gardenNet().st.reach; }
function _gwNetChase(bug) {
  _gw.netting = { actor: bug, state: 'chase', t: 0, swing: 0, lastWalk: -9, goal: null, stuck: 0 };
  if (typeof gardenLiveFx === 'function') gardenLiveFx('bug', 'sneak');
  _gwNetWalk();
}
/** Creep to a free place within reach of the bug. Says so (and stops) when it is too far in among the plants for the net to reach. */
function _gwNetWalk() {
  const N = _gw.netting; if (!N) return false;
  const b = N.actor, reach = _gwNetReach(), W = GARDEN_WORLD;
  if (_gwBugDist(b) <= reach * 1.1) { N.goal = { x: b.x, y: b.y }; _gw.path = []; return true; }
  let best = null, bd = 1e9;
  for (let r = 0.35; r <= reach * 1.05; r += 0.2) for (let a = 0; a < 6.283; a += 0.45) {
    const x = b.x + Math.cos(a) * r, y = b.y + Math.sin(a) * r / 1.5;
    if (!_gwFree(x, y)) continue;
    const d = Math.hypot((x - _gw.px) * W.cellW, (y - _gw.py) * W.cellH) + r * 6;
    if (d < bd) { bd = d; best = { x, y }; }
  }
  if (!best) { _gdpSay({ ok: false, msg: 'It is too far in among the plants to reach. Wait for it to come out.' }); _gw.netting = null; _gw.path = []; return false; }
  N.goal = { x: b.x, y: b.y };
  if (!gardenWalkToPoint(best, null, { sneak: true, radius: 0.5, net: true })) { _gdpSay({ ok: false, msg: 'You cannot get close to it.' }); _gw.netting = null; return false; }
  return true;
}
function _gwNetFrame(dt) {
  const N = _gw.netting; if (!N) return;
  const b = N.actor;
  if (!b || !_gw.bugs.has(b.key)) { _gw.netting = null; return; }
  N.t += dt;
  if (N.swing > 0) { N.swing -= dt; if (N.swing <= 0) _gwNetResolve(); return; }
  if (_gwBugDist(b) <= _gwNetReach() * 1.15) { _gw.path = []; _gw.spd = 0; N.swing = gardenNet().st.swing; if (typeof gardenSfx === 'function') gardenSfx('swing'); _gw.face = b.x >= _gw.px ? 1 : -1; _gwBody(); _gwNetDraw(b); return; }
  // it wandered off: aim again, but only when it really moved; no way to it, or no luck for a while: let it go
  if (N.goal && Math.hypot(b.x - N.goal.x, (b.y - N.goal.y) * 1.5) > 0.5 && N.t - N.lastWalk > 0.35) { N.lastWalk = N.t; if (!_gwNetWalk()) return; }
  if (!_gw.path.length) { N.stuck += dt; if (N.stuck > 0.6) { N.stuck = 0; if (!_gwNetWalk()) return; } } else N.stuck = 0;
  if (N.t > 9) { _gdpSay({ ok: false, msg: 'It got away from you.' }); _gw.netting = null; }
}
function gardenNetSwing() {
  // Space / E: the nearest bug in reach
  if (typeof gardenHeightSwimming === 'function' && gardenHeightSwimming()) return;   // (not from mid-water)
  let best = null, bd = _gwNetReach() * 1.35;
  for (const b of _gw.bugs ? _gw.bugs.values() : []) { if (b.hidden) continue; const d = Math.hypot((b.x - _gw.px), (b.y - _gw.py) * 1.4); if (d < bd) { bd = d; best = b; } }
  if (!best) { _gdpSay({ ok: false, msg: 'No bug in reach. Click one with the net, and creep up on it.' }); _gwNetAir(); return; }
  _gw.netting = { actor: best, state: 'swing', t: 0, swing: gardenNet().st.swing, lastWalk: 0, at: { x: best.x, y: best.y } };
  _gw.face = best.x >= _gw.px ? 1 : -1; _gwBody(); _gwNetDraw(best);
}
function _gwNetAir() {
  if (typeof gardenLiveFx === 'function') gardenLiveFx('bug', 'swing');
  if (!gardenMotionOn()) return;
  const a = _gwActors(); if (!a) return;
  const [x, y] = _gwFeet(), f = _gw.face;
  const g = _gwEl('g', { class: 'gd-swing', transform: `translate(${x.toFixed(1)} ${(y - 30 * GARDEN_ACTOR_SCALE).toFixed(1)}) scale(${f * GARDEN_ACTOR_SCALE} ${GARDEN_ACTOR_SCALE})` });
  if (g._native && window.GardenNativeActions) {
    const skinId = typeof gardenLookWorn === 'function' ? gardenLookWorn('net') : '', skin = skinId && typeof gardenLookDef === 'function' ? gardenLookDef(skinId) : null;
    const net = gardenNet(), hoop = GARDEN_NET_HOOP[net.tier - 1] || GARDEN_NET_HOOP[0], head = typeof gardenLookNetSwing === 'function' ? gardenLookNetSwing(skinId) : '';
    // The chosen skin supplies its own hoop. Plain gear uses the same tier
    // colours as the actual net on the figure, held from the hand at 8,0.
    const plain = `<ellipse cx="30" cy="-38" rx="9" ry="11" fill="#f4f0e6" fill-opacity=".3" stroke="${hoop}" stroke-width="1.7"/><path d="M24 -44L35 -33M23 -37L33 -29M27 -48L38 -38" stroke="#e8eee1" stroke-width=".65" stroke-opacity=".7" fill="none"/>`;
    g.innerHTML = `<g class="gd-net-tool"><path d="M8 0L30 -38" stroke="${skin && skin.p || '#6a4a2a'}" stroke-width="2" stroke-linecap="round"/>${head || plain}</g>`;
    a.appendChild(g);
    if (!GardenNativeActions.swing(g, g.firstChild, 360)) g.remove();
    return;
  }
  g.innerHTML = '<path d="M6 8Q30 -16 30 -34" stroke="#fbfbf2" stroke-width="2.6" stroke-opacity="0.8" fill="none" stroke-linecap="round"/>' + (typeof gardenLookNetSwing === 'function' ? gardenLookNetSwing(gardenLookWorn('net')) : '');
  a.appendChild(g); setTimeout(() => g.remove(), 360);
}
function _gwNetDraw(b) {
  _gwNetAir();
  void b;
}
/** How likely a swing is to net it: d in cells. The same in the garden and in a room. */
function gardenNetOdds(b, d, creeping) {
  const net = gardenNet();
  // (4.0) out on the big map it is the stalking that counts, hardly the luck: a calm bug at rest is yours, one that has noticed you is not certain
  if (b.wild) { if (b.def.needs && b.def.needs.net > net.tier) return 0; if (typeof gardenFirstStep === 'function' && gardenFirstStep() === 'bug') return .97;   /* (a newcomer's first) */ const n = b.nerve || 0; let p = b.asleep ? .99 : b.state === 'flee' ? .16 : b.state !== 'rest' ? .52 : n > .5 ? .92 - (n - .5) * .8 : .98; p += net.st.luck * .5 - .012 * b.def.skit - Math.max(0, Math.hypot(b.x - _gw.px, (b.y - _gw.py) * .8) - net.st.reach * 1.1) * .3; if (creeping) p += .04; return Math.max(.08, Math.min(.99, p)); }
  let p = 0.78 + net.st.luck - 0.065 * b.def.skit - Math.max(0, d - net.st.reach) * 0.4;
  if (b.def.needs && b.def.needs.net > net.tier) p = 0;   // (it needs a better net: the book says so)
  if (b.state !== 'rest') p *= b.state === 'flee' ? 0.18 : 0.4;
  if (creeping) p += 0.06; if (b.wild && b.state === 'rest') p -= .22 * Math.max(0, (b.nerve || 0) - .5) * 2;
  return Math.max(0.06, Math.min(0.96, p));
}
function _gwNetResolve() {
  const N = _gw.netting; if (!N) return;
  const b = N.actor; _gw.netting = null;
  if (!b || !_gw.bugs.has(b.key)) return;
  const ok = !(_gw.goneKeys && _gw.goneKeys.has(b.key)) && Math.random() < gardenNetOdds(b, _gwBugDist(b), _gw.sneak);   // (somebody netted it first: your swing misses)
  if (!ok) { _gwBugMissed(b, true); return; }
  // in a live garden the host says who netted it first (94-garden-live-6life.js): 'wait' for a guest, 'lost' when somebody had it
  const claim = typeof gardenLiveBugClaim === 'function' ? gardenLiveBugClaim(b) : 'ok';
  if (claim === 'wait') return;
  if (claim === 'lost') { _gwBugMissed(b); return; }
  _gwBugTaken(b);
}
/** A clean miss: it bolts, and nothing is given. */
function _gwBugMissed(b, tell) {
  if (tell && typeof gardenLiveFx === 'function') gardenLiveFx('bug', 'miss');
  if (tell && typeof gardenSfx === 'function') gardenSfx('missed');
  if (b.wild && b.fl) _gwb4Off(b); else { b.state = 'flee'; b.fleeT = 2; const pk = _gwBugPick(b, true); b.tx = pk.x; b.ty = pk.y; }
  gardenMessage('It got away.');
}
/** It is yours (and, in a live garden, the host said so): into your bag, held up. */
function _gwBugTaken(b) {
  const W = GARDEN_WORLD;
  const r = gardenCatchBug({ key: b.key, id: b.id, v: b.v, hab: b.hab });
  if (!r.ok) { _gdpSay(r); return; }
  if (b.node && b.node.remove) b.node.remove(); _gw.bugs.delete(b.key);
  if (gardenMotionOn() && typeof gardenPop === 'function' && !(window.GardenNativeRooms && GardenNativeRooms.current())) gardenPop(Math.floor(b.x), Math.floor(b.y), 1, 1, 'is-grow');
  const d2 = r.def, rare = ['rare', 'epic', 'legendary'].includes(d2.rarity) || gardenVariantRank(r.v) >= 2;
  const held = gardenCatchMoment('bug', d2.id, { isNew: r.isNew, v: r.v });
  void held;
  const bugName = (r.v ? gardenSpecName('bug', d2.id, r.v) : d2.name).toLowerCase(), bugFacts = r.spec ? `${gardenSpecSize('bug', r.spec.rec.c)} · No. ${r.spec.rec.n}. ` : '';
  _gwCatchCard({ svg: gardenCatchSvg('bug', d2.id, 56, { uid: 'cb', glow: false, v: r.v }), newV: !!(r.spec && r.spec.newVariant), name: `You caught ${_gscA(bugName)}!`, sub: bugFacts + (d2.blurb || 'In your bag'), isNew: r.isNew, rare, open: r.v ? 'best' : 'bugs', ms: r.v ? 7000 : 5200, item: r.contest ? '' : 'bug:' + d2.id });
  if (typeof gardenFloat === 'function' && !r.contest) gardenFloat(`+${_GC_XP[d2.rarity] || 1} XP`, Math.floor(_gw.px), Math.floor(_gw.py) - 1, 1, 1, 'is-xp');
  _gdpRefreshChromeSoon();
}

/** Open the book / tackle shop on a tab of the catch page. */
function gardenCatchOpen(tab) {
  if (_grm.on) gardenRoomLeave();   // (the page opens behind a room)
  if (['fish', 'bugs', 'best', 'map'].includes(tab) && typeof gardenJournalOpen === 'function') { gardenJournalOpen({ sec: tab === 'best' ? 'photos' : 'creatures', kind: tab === 'bugs' ? 'bug' : tab === 'fish' ? 'fish' : '' }); return; }   // the books are the Field Journal now
  if (tab) { try { _gdG().prefs.catchTab = tab; } catch (e) { /* fine */ } }
  gardenGoPage('garden:catch');   // a pop-up while you are in the garden, the page elsewhere
}
