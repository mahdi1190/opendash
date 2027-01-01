/* ============================================================
   INDOORS, step by step. The rules of a room (94-garden-world-4rooms*.js and the rest) with a pointer, keys and a clock: who is in it,
   where they walk, its bugs, its water, what is asked of you. The picture is the 3D room's (src/vale3d/66-inside.js and its rows).
     GardenNativeRooms.enter(room, context) .leave() .swap(room, between)      .update(time, seconds)   one picture's step
     .paint()   the room's things changed        .query(selector)   a part of one of them        .point(x, y)   a place on its floor
   ============================================================ */
window.GardenNativeRooms = (function () {
  'use strict';
  let live = null;
  const blockedKeys = new Set(), heldKeys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's', 'shift', ' ', 'Enter', 'Escape', 'e', 'm']);
  const keyName = event => event.key === 'Shift' ? 'shift' : event.key.length === 1 ? event.key.toLowerCase() : event.key, current = () => live && !live.dead ? live : null;
  function consume(event) { event.preventDefault(); event.stopImmediatePropagation(); return true; }
  /** A key held through a room/control transition belongs to its old action.
   * Runtime calls this before either room or outdoor keyboard routing. */
  function filterKey(event) {
    const k = keyName(event); if (!blockedKeys.has(k)) return false;
    if (event.type === 'keydown' && !event.repeat) { blockedKeys.delete(k); return false; }
    if (event.type === 'keyup') blockedKeys.delete(k);
    const s = current(); if (s) { s.held.delete(k); (s.music ? _ee : _grm).keys.delete(k); }
    const direction = typeof _GW_KEYMAP !== 'undefined' && _GW_KEYMAP[event.key];
    if (typeof _gw !== 'undefined') { if (direction) _gw.keys.delete(direction); if (k === 'shift') _gw.keys.delete('shift'); }
    return consume(event);
  }
  function focusScene(s) { s = s || current(); if (s && s.context.box && s.context.box.focus) s.context.box.focus({ preventScroll: true }); }
  function suspendInput(s, quarantine) {
    if (!s || s.dead) return;
    if (quarantine) for (const k of s.held) blockedKeys.add(k);
    const state = s.music ? _ee : _grm, M = state.me;
    state.keys.clear(); if (typeof _gw !== 'undefined') _gw.keys.clear();
    _gwFishRelease();
    if (!s.music && state.R && state.S) { const P = GRM_PLAY[state.R.play]; if (P.cancel) P.cancel(state.R, state.S); }
    if (M) {
      const moving = M.moving || M.tx != null || M.keyed;
      M.tx = M.ty = null; M.go = null; M.leave = false; M.moving = M.keyed = false;
      if (moving) (s.music ? _eeSendAt : _grmSend)(M.x, M.y);
    }
  }
  function controlsOpen(element) {
    const s = current(); if (!s || !element || !s.ui.contains(element)) return false;
    suspendInput(s, true);
    const first = element.querySelector('button,input,select,textarea,[tabindex]'); if (first) first.focus({ preventScroll: true });
    return true;
  }
  function controlsClose(element) {
    const s = current(); if (!s || !element || !s.ui.contains(element)) return false;
    suspendInput(s, true); focusScene(s); return true;
  }
  function bindRoomInput(s) {
    s.held = new Set(); s.ask = s.ui.querySelector('.grm-ask');
    s.ui.addEventListener('keydown', event => { const k = keyName(event); if (heldKeys.has(k)) s.held.add(k); }, true);
    s.controlFocus = event => {
      if (current() !== s || !event.target.closest) return;
      if (event.target.closest('button,input,select,textarea,[contenteditable="true"],[role="menu"]') || event.target.closest('[role="dialog"]') && !s.ui.contains(event.target)) suspendInput(s, true);
    };
    s.inputBlur = event => { if (event && event.type === 'blur' && event.target !== window) return; blockedKeys.clear(); s.held.clear(); suspendInput(s, false); };
    s.inputVisibility = () => { if (document.hidden) s.inputBlur(); };
    document.addEventListener('focusin', s.controlFocus, true);
    window.addEventListener('blur', s.inputBlur, true); document.addEventListener('visibilitychange', s.inputVisibility);
  }
  window.addEventListener('blur', event => { if (event.target === window) blockedKeys.clear(); }, true);
  function roomUi(s, music) {
    const root = document.createElement('div'); root.className = 'grm-native-room'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', music ? 'A room behind the garden' : s.R.name);
    root.style.cssText = 'position:absolute;inset:0;z-index:40;pointer-events:none';
    root.innerHTML = '<div class="ee-ui"><button type="button" class="btn btn-secondary btn-sm ee-leave">Leave</button><button type="button" class="btn btn-secondary btn-sm grm-moves" data-quick="emote">Moves (Q)</button>'
      + (music ? '<div class="ee-sound"><button type="button" class="btn btn-secondary btn-sm ee-snd"><span>Sound on</span></button><input type="range" class="ee-vol" min="0" max="100" step="1" value="50" aria-label="Volume"></div>' : s.R.furnish && !gpVisiting() ? '<button type="button" class="btn btn-secondary btn-sm grm-furn">Furnish</button>' : '')
      + '</div><div class="grm-bag"></div><div class="grm-ask"></div><p class="grm-say" role="status"></p>';
    for (const node of root.querySelectorAll('.ee-ui,.grm-bag,.grm-ask')) node.style.pointerEvents = 'auto';
    root.querySelector('.ee-leave').onclick = () => leave(); root.querySelector('.grm-moves').onclick = () => gartEmoteWheel();
    const furnish = root.querySelector('.grm-furn'); if (furnish) furnish.onclick = gardenRoomFurnish;
    s.context.box.appendChild(root);
    root.addEventListener('pointermove', ev => { if (!s.music && _grm.S && _grm.S.on && s.R.play === 'beam') { const p = point(ev.clientX, ev.clientY); _grm.S.bx = Math.max(60, Math.min(900, p.x)); } });
    return root;
  }
  /** The browser makes itself a tool for each new kind of thing it paints, the first time it paints it: a tenth of a second in the very picture in which a room opened. So a room's buttons and its line are painted once beforehand, too faint to be seen. */
  function rehearse(box) {
    if (current() || !box) return; const root = document.createElement('div'); root.className = 'grm-native-room'; root.inert = true; root.setAttribute('aria-hidden', 'true');
    root.style.cssText = 'position:absolute;inset:0;z-index:40;pointer-events:none;opacity:.004;will-change:opacity';
    root.innerHTML = '<div class="ee-ui"><span class="btn btn-secondary btn-sm">Leave</span><span class="btn btn-secondary btn-sm">Moves (Q)</span></div><p class="grm-say">.</p>'; box.appendChild(root); setTimeout(() => root.remove(), 400);
  }
  function point(clientX, clientY) { const s = current(); if (!s) return null; if (GardenVale3D.inside()) return GardenVale3D.roomPoint(clientX, clientY); const M = s.music ? _ee.me : _grm.me; return M ? { x: M.x, y: M.y } : null; }

  /* ---------- who is in it, and what stands in it ---------- */
  /** Somebody comes in: what the rules ask of them is that they are here until they go. */
  function addActor(M) { const s = current(); if (!s) return null; if (!M.g || M.g.room !== s) { let gone = false; M.g = { room: s, get isConnected() { return !gone && !s.dead; }, remove() { gone = true; clearPeerFishing(M); }, querySelector: () => null }; M.key = ''; } return M.g; }
  /** The way they face. (Their figure is the 3D room's: it reads where they are and what they are doing itself.) */
  function pose(M) { const s = current(); if (!s) return; addActor(M); if (M.me && !s.music && _grmPose(M).rod) M.face = _gw.face; }
  function clearPeerFishing(M) {
    if (!M || !M.fxr) return;
    const A = _gll.actors.get(M.w);
    if (A && A.fxg && A.fxg.parentNode === M.fxr) _gllFxClear(A);
    M.fxr.remove(); M.fxr = null;
  }
  function fishingAnchor(A, F) {
    const s = current();
    if (!s || s.music || !s.water || !s.gameNode || !A || !F || F.bx < GARDEN_ROOM_X || A.rm !== s.R.id || _grwByCell(F.bx, F.by) !== s.water) return false;
    const Q = _grm.m.get(A.w); if (!Q || !Q.g || !Q.g.isConnected) return false;
    if (!Q.fxr || !Q.fxr.isConnected) { Q.fxr = gardenSceneElement('g', { class: 'grm-fxr', 'data-peer': String(A.w) }); s.gameNode.appendChild(Q.fxr); }
    const transform = `translate(${(Q.x / GRW.k).toFixed(2)} ${(Q.y / GRW.k).toFixed(2)})`;
    if (Q.fxr.getAttribute('transform') !== transform) Q.fxr.setAttribute('transform', transform);
    const at = _grwCell(s.water, Q.x, Q.y), face = F.bx >= at.x ? 1 : -1, turned = Q.face !== face;
    A.face = face; Q.face = face; if (turned) pose(Q);
    return { root: Q.fxr, x: at.x, y: at.y, native: true };
  }
  function peerFishingFrame(s, dt) {
    // The outdoor sprites sleep while a native room is active. Advance each
    // visible peer's existing presentation once, using the shared live rig.
    for (const Q of _grm.m.values()) {
      const A = _gll.actors.get(Q.w), F = A && A.fish;
      if (s.water && F && F.bx >= GARDEN_ROOM_X && A.rm === s.R.id && _grwByCell(F.bx, F.by) === s.water) _gllFxStep(A, dt);
      else clearPeerFishing(Q);
    }
  }
  /** The room's things as they are now: each with its own small drawing, read only when a rule asks for a part of it (query). */
  function paint() {
    const s = current(); if (!s || s.music || !_grm.R || !_grm.S) return; const next = _grmAllSpots(s.R, _grm.S), had = s.spots, seen = new Map(); s.spots = new Map();
    for (const q of next) { const id = String(q.id), n = seen.get(id) || 0, key = id + '|' + n; seen.set(id, n + 1); const old = had.get(key); s.spots.set(key, old && old.source === q.art ? Object.assign(old, { q }) : { q, source: q.art, art: null }); }
    s.spotList = next; s.queries.clear();
  }
  function query(selector, all) {
    const s = current(); if (!s) return all ? [] : null; const key = (all ? '*' : '') + selector; if (s.queries.has(key)) return s.queries.get(key);
    const found = []; for (const it of s.spots.values()) { if (!it.art) it.art = GardenNativeArt.create(s.context.scene, '<g class="' + (it.q.cls || '') + '">' + (it.source || '') + '</g>'); found.push(...it.art.queryAll(selector)); }
    const value = all ? found : found[0] || null; s.queries.set(key, value); return value;
  }
  function water() { const s = current(); return s && !s.music ? s.water : null; }
  function cell(x, y) { const w = water(); return w ? _grwCell(w, x, y) : null; }
  function roomPoint(x, y) { const w = water(); return w ? _grwRoomPt(w, x, y) : null; }
  function pick(x, y) {
    const s = current(); if (!s) return null;
    for (let i = s.spotList.length - 1; i >= 0; i--) { const q = s.spotList[i]; if (!q.still && x >= q.x - q.w / 2 && x <= q.x + q.w / 2 && y >= q.y - q.h && y <= q.y) return { kind: 'room-spot', id: q.id, spot: q }; }
    if (s.water && _grwIn(s.water, x, y)) return { kind: 'water', room: s.R, x, y, cell: _grwCell(s.water, x, y) };
    return { kind: 'ground', x, y };
  }

  /* ---------- the pointer and the keys ---------- */
  function pointer(event) {
    const s = current(); if (!s || event.target && event.target.closest && event.target.closest('.ee-ui,.grm-ask,.grm-bag,.gd-fishhud-b,.gd-catchcard')) return false;
    const p = typeof event.clientX === 'number' ? point(event.clientX, event.clientY) : event; if (!p) return false;
    if (event.button != null && event.button !== 0 || p.x < 0 || p.x > GRM.W || p.y < 0 || p.y > GRM.H) return false;
    if (_gwFishBusy()) { if (s.context.onInteract) s.context.onInteract({ kind: 'fish-press', room: s.R }); return true; }
    if (s.ask && s.ask.childElementCount) { s.ask.textContent = ''; controlsClose(s.ask); return true; }
    if (!s.music && _grm.carry) { _grmCarryClick(event); return true; }
    if (_gtoMode()) { s.pressed = true; gardenUse(true); return true; }   // (a game in here wants a press: the button is it)
    const P = s.music ? {} : GRM_PLAY[s.R.play], t = gardenRoomLook(event.clientX, event.clientY, p);   // (what you click: 94-garden-zz-7touchin.js)
    if (t && t.first) { t.go(); return true; } if (P.tap && P.tap(s.R, _grm.S, p)) return true; if (t) { t.go(); return true; }
    if (event.pointerType === 'touch') { if (s.music) _eeWalkTo(p.x, p.y, false); else _grmWalk(p.x, p.y); } return true;   // (a finger on the floor still leads you)
  }
  function castAt(x, y) {
    const s = current(), w = water(), M = _grm.me; if (!s || !w || !M) return;
    const target = _grwSnap(w, _grwCell(w, x, y)); if (!target) return;
    const targetRoom = _grwRoomPt(w, target.x, target.y), me = _grwCell(w, M.x, M.y), reach = gardenRod().st.range - .15;
    const cast = () => { M.tx = M.ty = null; M.go = null; if (s.context.onInteract) s.context.onInteract({ kind: 'water', room: s.R, x: targetRoom.x, y: targetRoom.y, cell: target, me: _grwCell(w, M.x, M.y) }); };
    if (Math.hypot(me.x - target.x, me.y - target.y) <= reach) { cast(); return; }
    let best = null, distance = Infinity;
    for (let a = 0; a < Math.PI * 2; a += .2) for (const r of [reach, reach * .8, reach * .6]) { const px = targetRoom.x + Math.cos(a) * r * GRW.cw, py = targetRoom.y + Math.sin(a) * r * GRW.ch, q = _grmClamp(px, py); if (Math.abs(q.x - px) > 1 || Math.abs(q.y - py) > 1) continue; const d = Math.hypot(q.x - M.x, q.y - M.y); if (d < distance) { distance = d; best = q; } }
    if (best) _grmWalk(best.x, best.y, cast); else _grmSay('Out of reach. Try from nearer the water.');
  }
  function front() {
    const w = water(), M = _grm.me; if (!w || !M) return;
    let best = null, distance = Infinity;
    for (const [x, y, rx, ry] of w.e) { const n = Math.hypot((M.x - x) / rx, (M.y - y) / ry) || 1, p = { x: x + (M.x - x) / n * .55, y: y + (M.y - y) / n * .55 }, d = Math.hypot(p.x - M.x, p.y - M.y); if (d < distance) { distance = d; best = p; } }
    if (best) castAt(best.x, best.y);
  }
  function key(event) {
    const s = current(); if (!s) return false;
    const k = keyName(event), state = s.music ? _ee : _grm;
    if (event.type === 'keyup') {
      s.held.delete(k); state.keys.delete(k); if (k === 'shift') state.keys.delete('Shift');
      if (!s.music && (k === ' ' || k === 'e' || k === 'Enter')) { _gwFishRelease(); _grmUp(); }
      else if (k === 'ArrowUp') _gwFishRelease();
      return true;
    }
    if ((event.ctrlKey || event.metaKey || event.altKey) && !gardenCtrlPass(event) || event.isComposing) return false;
    if (heldKeys.has(k)) s.held.add(k);
    if (!s.music && s.ask && s.ask.childElementCount) {
      if (k === 'Escape') { s.ask.textContent = ''; controlsClose(s.ask); return consume(event); }
      if (k.startsWith('Arrow')) {
        const choices = [...s.ask.querySelectorAll('button')], at = choices.indexOf(document.activeElement), next = (at + (k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 1) + choices.length) % choices.length;
        if (choices[next]) choices[next].focus({ preventScroll: true }); return consume(event);
      }
      if (k !== 'Tab' && k !== 'Enter' && k !== ' ') return consume(event);
      return true;
    }
    if (!s.music && k === 'Escape' && !_gwFishBusy() && (_grm.carry || _grm.fu)) {
      if (_grm.carry) { _grm.carry = ''; _grmBagPaint(); } else gardenRoomFurnish();
      suspendInput(s, true); focusScene(s); return consume(event);
    }
    if (s.music) _eeKey(event); else _grmKey(event); return true;
  }
  function pointerMove(event) { const s = current(); if (!s || s.music || s.R.play !== 'beam' || !_grm.S.on) return; const p = point(event.clientX, event.clientY); if (p) _grm.S.bx = Math.max(60, Math.min(900, p.x)); }
  function up() { const s = current(); if (s && s.pressed) { s.pressed = false; gardenUse(false); } if (s && !s.music) { _gwFishRelease(); _grmUp(); } }

  /* ---------- one picture ---------- */
  function bugs(dt) {
    const s = current(), S = _grm.S, M = _grm.me; if (!s || !S || !S.bugs || !M) return;
    const moving = gardenMotionOn(), sneak = _grm.keys.has('shift') || gardenCrouched() || !!M.net;
    for (const b of S.bugs) {
      
      
      const floor = s.R.floor || GRM.floor;
      if (b.state === 'flee' && (b.tx < 0 || b.tx > GRM.W || b.ty < 0 || b.ty > floor.y1 + 40 || b.needPick)) { const q = _grbPick(b, true); b.needPick = false; _grbFlee(b, q); }
      if (moving) {
        const distance = Math.hypot(b.x - M.x, (b.y - M.y) * 1.2), skit = GRW.cw * (.9 + .38 * b.def.skit), danger = M.moving && !sneak ? skit : M.moving ? skit * .42 : skit * .28;
        if (b.state !== 'flee' && distance < danger && Math.random() < dt * (M.moving && !sneak ? 9 : 1.1 * b.def.skit / 3)) _grbFlee(b, _grbPick(b, true));
        _grbWander(b); b.timer -= dt; const crawl = b.def.rest === 'crawl';
        if (b.state === 'rest') { b.lift += ((crawl ? 0 : 8 + (b.def.rest === 'hover' ? 10 : 0)) - b.lift) * Math.min(1, dt * 5); }
        else { const speed = b.state === 'flee' ? 260 : crawl ? 26 : 90, dx = b.tx - b.x, dy = b.ty - b.y, distance = Math.hypot(dx, dy); if (distance < 6 || b.timer < -6) { b.state = 'rest'; b.timer = 99; } else { b.x += dx / distance * speed * dt; b.y += dy / distance * speed * dt * .7; if (Math.abs(dx) > 1) b.face = dx > 0 ? 1 : -1; b.lift += ((crawl ? 0 : 26 + Math.sin(s.time * 5 + b.seed) * 5) - b.lift) * Math.min(1, dt * 4); } if (b.state === 'flee') { b.fleeT -= dt; if (b.fleeT <= 0) { b.state = 'fly'; b.timer = 3; } } }
      }
    }
    if (M.net) {
      const b = M.net; if (!S.bugs.includes(b)) { M.net = null; return; }
      if (M.swing > 0) { M.swing -= dt; if (M.swing <= 0) { M.net = null; _grbResolve(b); } return; }
      if (Math.hypot(b.x - M.x, (b.y - M.y) * 1.3) <= gardenNet().st.reach * GRB.reach) { M.tx = M.ty = null; M.swing = gardenNet().st.swing; M.face = b.x >= M.x ? 1 : -1; _gw.face = M.face; gardenLiveFx('bug', 'swing'); return; }
      if (M.keyed) { M.net = null; return; }
      const q = _grmClamp(b.x + (M.x < b.x ? -30 : 30), Math.max((s.R.floor || GRM.floor).y0 + 4, b.y + 14)); M.tx = q.x; M.ty = q.y; M.netT = (M.netT || 0) + dt; if (M.netT > 9) { M.net = null; _grmSay('It got away from you.'); }
    }
  }
  function move(s, dt, ts) {
    const state = s.music ? _ee : _grm, M = state.me, K = state.keys, P = !s.music && GRM_PLAY[s.R.play]; if (!M) return;
    const sneak = K.has('shift') || K.has('Shift') || gardenCrouched();
    let vx = (K.has('ArrowRight') || K.has('d') ? 1 : 0) - (K.has('ArrowLeft') || K.has('a') ? 1 : 0), vy = (K.has('ArrowDown') || K.has('s') ? 1 : 0) - (K.has('ArrowUp') || K.has('w') ? 1 : 0);
    const locked = !s.music && (_gwFishBusy() || P.lock && P.lock(s.R, _grm.S)), step = s.music ? (x0, y0, x, y) => _eeClamp(x, y) : _grmStep, send = s.music ? _eeSendAt : _grmSend, rise = s.music ? null : gardenRise(s.R, _grm.S), feet = (a, x, y) => rise ? gardenRoomFeet(a, { x, y }) : step(a.x, a.y, x, y), pace = rise ? gardenRisePace(rise, M) : 1;   // (94-garden-zz-7walkin.js)
    if (locked) { M.moving = false; M.way = null; if (M.tx != null && !_gwFishBusy()) M.tx = M.ty = null; }
    else if (vx || vy) { const n = Math.hypot(vx, vy); vx /= n; vy /= n; M.tx = M.ty = M.way = null; M.go = null; M.leave = false; const speed = (sneak ? GRB.sneak : s.music ? EE.speed : GRM.speed) * pace, q = feet(M, M.x + vx * speed * dt, M.y + vy * speed * dt * .8); M.moving = q.x !== M.x || q.y !== M.y; M.x = q.x; M.y = q.y; M.keyed = true; if (vx) M.face = vx > 0 ? 1 : -1; M.dir = Math.abs(vx) >= Math.abs(vy) ? 'e' : vy > 0 ? 's' : 'n'; if (ts - state.sentAt > 420) { state.sentAt = ts; const far = speed * .35, t = rise ? gardenRiseStep(rise, M, { x: M.x + vx * far, y: M.y + vy * far * .72 }) : { x: M.x + vx * far, y: M.y + vy * far * .72 }; send(t.x, t.y); } if (wknPush(s, vx, vy, dt)) return; }
    else { if (M.keyed) { M.keyed = false; M.moving = false; send(M.x, M.y); } wknStill(s); const x0 = M.x, y0 = M.y; _eeMove(M, dt, (M.net || sneak ? GRB.sneak : s.music ? EE.speed : GRM.speed) * pace); if (s.dead) return; if (M.tx != null) { const q = feet({ x: x0, y: y0 }, M.x, M.y); M.x = q.x; M.y = q.y; if (Math.hypot(M.x - x0, M.y - y0) < .1) M.moving = false; if (_grmHeld(M, x0, y0, dt) > .5) { M.tx = M.ty = null; M.stuck = 0; } } if (M.tx == null && M.way && !s.music) gardenRoomWayOn(M); if (M.tx == null && M.go) { const go = M.go; M.go = null; go(); } }
    if (s.dead) return; pose(M);
    for (const [id, Q] of state.m) { if (!_gll.actors.has(id)) { Q.g.remove(); state.m.delete(id); continue; } if (Q.off && gardenRoomPeerOut(id, Q)) continue; const x0 = Q.x, y0 = Q.y, go = Q.tx != null; _eeMove(Q, dt, Q.off ? Q.offV || GRM_OFF.pace : (Q.low ? GRB.sneak : GRM.speed) * (rise ? gardenRisePace(rise, Q) : 1) * 1.2 * (go && Math.hypot(Q.tx - Q.x, Q.ty - Q.y) > 160 ? 2 : 1)); if (Q.tx != null && !Q.use) { const q = feet({ x: x0, y: y0 }, Q.x, Q.y); Q.x = q.x; Q.y = q.y; if (_grmHeld(Q, x0, y0, dt) > (rise ? .4 : .8)) { Q.x = Q.tx; Q.y = Q.ty; Q.tx = Q.ty = null; Q.stuck = 0; } } pose(Q); }   // (round the tables as they went themselves; held up by something, they are put where they are)
  }
  function update(time, delta) {
    const s = current(); if (!s || document.hidden) return;
    const frameDt = Math.min(.25, Math.max(0, delta > 1 ? delta / 1000 : delta || 1 / 60)), steps = Math.max(1, Math.ceil(frameDt / .05 - 1e-9)), dt = frameDt / steps;   // (a slow picture is walked in up to five equal steps, as outdoors)
    for (let i = 0; i < steps; i++) { s.time += dt; if (s.music) { _ee.t = s.time; _eeLevel(s.time); } else { _grm.t = s.time; _grm.dtNow = dt; } move(s, dt, time); if (s.dead) return; }
    if (!s.music) { const P = GRM_PLAY[s.R.play]; if (P.frame) P.frame(s.R, _grm.S, frameDt); _grmExtraFrame(time); peerFishingFrame(s, frameDt); }
    if (time - (s.warmAt || 0) > 900) { s.warmAt = time; try { _gardenOtherWaters.prepare(); } catch (e) { /* measured on the way out instead */ } }   // (the garden outside gets its waters measured again while you are in here: 94-garden-0waters.js)
    gardenRoomTouch();
  }

  /* ---------- in and out ---------- */
  function enter(R, context) {
    if (current() || !R || !context || !context.scene) return false;
    const music = R === 'back' || R.id === 'back', room = music ? { id: 'back', name: 'A room behind the garden', bg: '#12060a' } : R;
    const s = live = { context, R: room, music, spots: new Map(), spotList: [], queries: new Map(), time: 0, dead: false, water: music ? null : _grwOf(room) };
    s.root = context.scene.add.container(0, 0);   // (what the rules of a room still hang up as pictures: a piece you hold, a caller, a cup. Nothing is drawn of them, but without it none of them can be hung, and the piece never came into your hands)
    if (!music) { s.game = GardenNativeArt.create(context.scene, '<g class="grm-game" transform="scale(' + GRW.k + ')"></g>'); s.game.rootNode._ground = true; s.gameNode = s.game.rootNode.firstChild; }
    s.ui = roomUi(s, music); bindRoomInput(s); const mine = p => ({ w: -1, n: 'You', a: profileGet().avatar, x: p.x, y: p.y, tx: null, ty: null, face: 1, dir: 'e', moving: false, me: true, ph: 0 });
    if (music) {
      _ee.root = s.ui; _ee.svg = null; _ee.actors = null; _ee.notes = null; _ee.m.clear(); _ee.keys.clear(); _ee.pawns = []; _ee.t = 0; _ee.lvl = 0; _ee.last = 0; _ee.mute = false; _ee.volv = _eeVolRead(); _ee.left = false; _ee.closing = false; _ee.me = mine(_eeClamp(EE.spawn.x, EE.spawn.y)); _ee.on = true; pose(_ee.me);
      s.ui.querySelector('.ee-snd').onclick = _eeMute; const vol = s.ui.querySelector('.ee-vol'); vol.oninput = () => { _ee.volv = Number(vol.value) || 0; if (_ee.mute && _ee.volv > 0) _ee.mute = false; _eeGainApply(); _eeSoundSync(); }; vol.onchange = () => { try { localStorage.setItem(EE_VOL_KEY, String(_ee.volv)); } catch (e) { /* optional preference */ } }; _eeSoundSync(); setTimeout(() => { if (current() === s) _eeSongStart(); }, 0); _eeSendAt(_ee.me.x, _ee.me.y, 'in');
    } else {
      _grm.root = s.ui; _grm.svg = null; _grm.props = { native: true }; _grm.actors = null; _grm.game = s.gameNode; _grm.school = null; _grm.bugL = null; _grwa.w = s.water;
      _grm.R = room; _grm.S = {}; _grm.fu = false; _grm.carry = ''; _grm.icons = null; _grm.fuKey = ''; _grm.fuAt = 0; _grm.m.clear(); _grm.keys.clear(); _grm.t = 0; _grm.last = 0; _grm.closing = false;
      GRM_PLAY[room.play].begin(room, _grm.S); _grmBothIn(); _grm.me = mine(gardenRoomSpawnAt(room.spawn || GRM.spawn)); _grm.on = true; pose(_grm.me); paint(); _grwStock(room);
      _grmMarkFound(room); _grmSay(room.say, 9000); if (room.how) s.howTimer = setTimeout(() => { if (current() === s) _grmSay(room.how, 9000); }, 9200); _grmSend(_grm.me.x, _grm.me.y, 'in');
    }
    if (context.onEnter) context.onEnter(room); focusScene(s); return true;
  }
  /** Out of the room. between: on into the next one (swap), so the garden outside is not told. */
  function leave(between) {
    const s = current(); if (!s || s.leaving) return false; if (!between && s.R.back1 && _grm.me && Math.hypot(_grm.me.x - GRM.door.x, _grm.me.y - GRM.door.y) < 90 && s.R.back1()) return true; s.leaving = true;   // (a city home's left door may lead to the stair: 94-garden-city-2rooms.js)
    suspendInput(s, true); document.removeEventListener('focusin', s.controlFocus, true); window.removeEventListener('blur', s.inputBlur, true); document.removeEventListener('visibilitychange', s.inputVisibility);
    if (!s.music) { if (_gwFishBusy()) _gwFishCancel(); gardenMomentEnd(); _gwReelClose(); _grwFishForget(); for (const M of _grm.m.values()) clearPeerFishing(M); }
    if (s.context.onInteract) s.context.onInteract({ kind: 'room-leave', room: s.R });
    if (s.music) { _eeSendAt(0, 0, 'out'); _ee.on = false; _ee.closing = false; _eeSongStop(); _ee.root = _ee.me = null; _ee.m.clear(); _ee.keys.clear(); }
    else { _grm.goOn = !!between; _grmSend(0, 0, 'out'); _grm.goOn = false; const S = _grm.S; if (S && S.leave) S.leave(); _grm.on = false; _grm.closing = false; clearTimeout(_grm.sayT); clearTimeout(_grm.howT); _grm.root = _grm.props = _grm.game = _grm.me = _grm.R = _grm.S = null; _grm.m.clear(); _grm.keys.clear(); _grm.carry = ''; _grm.fu = false; _grwa.w = null; }
    gardenRoomTouchOff(); s.dead = true; live = null; clearTimeout(s.howTimer); if (s.game) s.game.destroy(); s.root.destroy(); s.ui.remove(); if (between) return true;
    s.context.box.classList.remove('gd-native-indoor'); if (s.context.onExit) s.context.onExit(s.R); focusScene(s); return true;
  }
  /** From this room straight into the next, in one task. between(): once the old one is gone, before the new one is made. False, and nothing changed, when there is no room to go from. */
  function swap(R, between) { const s = current(); if (!s || s.leaving || !R) return false; leave(true); if (between) between(); if (enter(R, s.context)) return true; s.context.box.classList.remove('gd-native-indoor'); if (s.context.onExit) s.context.onExit(s.R); return false; }
  /** Somebody in the room holds up what they got. */
  function got(A, spec, who) {
    const s = current(); if (!s || !A || !A.rm) return false; A.fish = null; const Q = !s.music && s.R.id === A.rm ? _grm.m.get(A.w) : null;
    if (!Q || gardenFun() === 'off') { _gllFeed(String(who || 'A friend') + ' ' + spec.verb + ' ' + _gscA(spec.name)); return true; }
    Q.pose = 'hold'; Q.until = Date.now() + gardenMomentMs(spec); Q.dir = 's'; _fxSound('sparkle'); return true;   // clock-ok: how long a pose is held
  }
  const none = () => {};   // (small shows of the painted rooms: the 3D ones make their own)
  /** Hands off the keys, feet still, and your friends in here are told so. */
  const rest = () => suspendInput(current(), true);
  return { current, rehearse, rest, cast: castAt, enter, leave, swap, update, paint, kick: none, burst: none, float: none, swing: none, query, point, pick, pointer, pointerMove, key, filterKey, controlsOpen, controlsClose, focusScene, up, water, cell, roomPoint, front, castAt, addActor, fishingAnchor, poseActor: pose, bugs, got };
})();
