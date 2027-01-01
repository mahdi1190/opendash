/* ============================================================
   THE GAME'S OWN WORLD, step by step. Where you are, how you walk, what the ground under you knows, and the small figures the rules
   keep (94-garden-game-0node.js). Nothing is drawn here: the picture is the 3D garden's (94-garden-vale3d.js), which reads the same
   places a moment later. One step per picture; a slow picture is walked in up to five equal steps, so the pace never changes.
     GardenNativeWorld.create(stage, { model, box, root, width, height })
     .sync(model)      the garden changed: the walking grid is looked at again          .update(time, ms)   one picture's step
     .walkTo(pt, then) a way there, and what to do at its end                           .drawingOf(key)     what a thing is
   ============================================================ */
window.GardenNativeWorld = (function () {
  'use strict';
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  function create(stage, options) {
    const W = GARDEN_WORLD, width = W.cols * W.cellW, height = W.sky + W.rows * W.cellH, element = (tag, attrs) => GardenNativeArt.element(stage, tag, attrs || {});
    const rootNode = element('svg', { class: 'gd-svg gd-native-world', viewBox: '0 0 ' + width + ' ' + height }), root = rootNode.target; rootNode._ground = true;
    const group = (name, parent) => { const node = element('g', { class: name }); (parent || rootNode).appendChild(node); return node; };
    const ground = group('gd-ground'), design = group('gd-dz'), needGround = group('gd-need-ground gd-needs'), objects = group('gd-objects'), actors = group('gd-actors'), pets = group('gd-pets'), ui = group('gd-ui'), effects = group('gd-fx', ui); group('gd-ghost', ui); void ground;
    const playerNode = element('g', { class: 'gd-player', 'data-live': '1' }); playerNode.innerHTML = '<g class="gd-pl-sh"></g><g class="gd-pl-bob"><g class="gd-pl-in"></g></g>'; objects.appendChild(playerNode);
    const playerInner = playerNode.querySelector('.gd-pl-in'), playerBob = playerNode.querySelector('.gd-pl-bob'), xray = group('gd-pl-xray', ui); xray.appendChild(element('g'));
    let model = null, modelKey = '', lakeRev = 0, dead = false, things = null, youAre = '', profile = null, wardrobe = null, size = { w: options.width || 1, h: options.height || 1 };
    let fishZoom = 1, fishMode = '', wasFishing = false, subjectCam = null, uiMode = '', uiIn = null, uiOut = null;
    const uiControls = {};
    _gw.node = playerNode; _gw.bobEl = playerBob; _gw.xr = xray; _gw.z = -1;

    /** What stands under a key: 'plant:' or 'decor:' and its number, 'prop:' and its name. */
    function drawingOf(key) {
      if (!model) return null;
      if (!things) { things = new Map(); for (const p of model.plants) things.set('plant:' + p.uid, { kind: 'plant', uid: p.uid, id: p.id, model: p }); for (const p of model.decor) things.set('decor:' + p.uid, { kind: 'decor', uid: p.uid, id: p.id, model: p }); }
      let row = things.get(key);
      if (!row && key.startsWith('prop:')) {
        const id = key.slice(5), prop = gardenPropsNow().find(p => p.id === id) || gardenLandSiteProp(id) || gardenActThingProp(id);
        if (prop) row = { kind: prop.act ? 'prop' : 'scenery', id, prop, model: prop }; else if (/^dzc\d+-/.test(id)) row = { kind: 'scenery', id };
        if (row) things.set(key, row);
      }
      return row ? { id: key, metadata: row, depth: 1e6, node: null } : null;
    }
    function sync(next) {
      if (dead) return; const m = next || gardenHere(), lake = gardenLakeGeometry(m);
      const key = [m.visit ? m.visit.key : _gd.memoKey || _gd.rev, gardenDesignRev(), m.tod, m.season, _GD_ICE.size + ':' + _GD_WALK_EXTRA.size, lake && lake.revision || 0, gardenPierDecks(m.works || [], m).map(p => [p.id, p.x, p.y, p.w, p.h].join(',')).join(';'), gardenAffordRev(), gardenActDrawRev()].join('|');
      if (model === m && modelKey === key) return;
      model = m; modelKey = key; things = null; lakeRev = lake ? lake.revision : 0;
      _gw.gq = null; _gw.gridKey = ''; _gw.frameGrid = null; _gw.cam.dirty = true; _gwGrid(m);
    }
    function walkTo(pt, then, opts) {
      opts = opts || {}; if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return false;
      if (typeof gardenTopWalk === 'function' && gardenTopWalk(pt, then, opts)) return true;   // (up on something: along it, or down first)
      if (typeof gardenTripTo === 'function') { const trip = gardenTripTo(pt, then, opts); if (trip != null) return trip; }   // (map v6) a spot on another floor: by its ladder or its steps
      const target = _gwFree(pt.x, pt.y) ? { x: pt.x, y: pt.y } : _gwNearestFreePt(pt.x, pt.y, opts.radius || 3);
      if (!target) { _gw.path = []; _gw.then = null; _gw.goal = null; return false; }
      const path = _gwRoute({ x: _gw.px, y: _gw.py }, target);
      if (path == null) { _gw.path = []; _gw.then = null; _gw.goal = null; return false; }
      _gw.path = path; _gw.goal = target; _gw.then = then || null; _gw.sneak = !!opts.sneak; _gw.replan = false; _gw.repaths = 0; _gw.blockT = 0;
      // (move360 round 3) a click walks or runs, chosen once for the whole way (more than seven cells or so: a run), never a beat of run that turns into a walk
      { let L = 0, a = { x: _gw.px, y: _gw.py }; for (const q of path) { L += Math.hypot((q.x - a.x) * W.cellW, (q.y - a.y) * W.cellH); a = q; } _gw.clickRun = L > 330 || _gw.keys.has('shift'); }   // (n-move) Shift and a click: a run, however near
      if (!opts.net) _gw.netting = null;
      if (typeof gardenLiveWalked === 'function') gardenLiveWalked(target);
      if (!path.length && typeof then === 'function') { _gw.then = null; then(true); }
      return true;
    }
    function move(dt) {
      gardenCrouchFrame();
      if (typeof gardenMap6Frame === 'function' && gardenMap6Frame(dt)) { _gw.spd = gardenLeapCarry(); _gw.glide = null; _gw.hold = null; return; }   // (map v6) on a ladder, a stair, a cart: it carries you
      if (typeof gardenRestKeys === 'function' && gardenRestKeys(dt)) { _gw.spd = 0; _gw.glide = null; _gw.moving = false; _gw.path = []; return; }   // (sat on something: along it, or up: 94-garden-zz-7rest.js)
      const keys = _gw.keys, casting = _gw.fishing && _gw.fishing.state !== 'idle';
      if (_gw.hold && casting) _gw.hold = null;
      if (_gw.hold && !_gw.hold.steer && _gw.t - _gw.hold.t0 > .28) _gw.hold.steer = true;
      let dx = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0), dy = (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0);
      let want = 0, ux = 0, uy = 0, distance = 0, target = null, direct = false, running = false;
      const pushed = _gwPushOut(dt);
      if (!pushed && !casting && (dx || dy)) {
        _gw.path = []; _gw.then = null; _gw.netting = null; _gw.hold = null;
        { const g = gardenKeyPx(); ux = g[0]; uy = g[1]; }   // (as the picture lies: 94-garden-zz-7cam.js)
        if (typeof gartMoveSteer === 'function') [ux, uy] = gartMoveSteer(ux, uy, dt);   // a turning circle, not a snap (94-garden-zz-6move.js)
        _gw.sneak = keys.has('creep') || gardenCrouched(); running = !_gw.sneak && keys.has('shift'); want = _gw.sneak ? GW_SPEED.sneak : (running ? GW_SPEED.run : GW_SPEED.walk) * _gwWalkBonus(); direct = true;   // hold Shift to run, Z to creep
        _gw.glide = { ux, uy };   // (move360) let go and you carry on a hair's step as you slow, the way you were going
      } else if (!pushed && !casting && _gw.hold && _gw.hold.steer) {
        _gw.glide = null;
        // (n-move) steering at the pointer, the click's way is done with: left in place it kept the friends' messages quiet (they are sent
        // only when no way is being walked), and a friend saw you stand at the first spot until you let go
        if (_gw.path.length) { _gw.path = []; _gw.then = null; }
        const pt = GardenVale3D.on() ? GardenVale3D.point(_gw.hold.cx, _gw.hold.cy) : null; if (pt) { dx = (pt.x - _gw.px) * W.cellW; dy = (pt.y - _gw.py) * W.cellH; distance = Math.hypot(dx, dy); if (distance > 10) { ux = dx / distance; uy = dy / distance; _gw.holdU = [ux, uy]; direct = true; running = keys.has('shift') || distance > 150 || (_gw.gait === 'r' && distance > 40);   /* (n-move) Shift runs here too, as with the keys */ want = Math.min(running ? GW_SPEED.run : GW_SPEED.walk, Math.sqrt(2 * GW_ACC * distance) + 34); } }
      } else if (!pushed && !casting && _gw.path.length) {
        while (_gw.path.length > 1 && _gwLos({ x: _gw.px, y: _gw.py }, _gw.path[1], GW_CLEAR)) _gw.path.shift();
        target = _gw.path[0]; dx = (target.x - _gw.px) * W.cellW; dy = (target.y - _gw.py) * W.cellH; distance = Math.hypot(dx, dy); ux = dx / (distance || 1); uy = dy / (distance || 1);
        _gw.glide = null;
        // (move360) a click's walk rounds its corners: near a turn it already bends towards the next leg, so the way reads as a walk, not a robot's turn
        if (_gw.path.length > 1 && distance < 20 && gardenMotionOn()) {
          const nx = (_gw.path[1].x - target.x) * W.cellW, ny = (_gw.path[1].y - target.y) * W.cellH, nl = Math.hypot(nx, ny) || 1, k = 1 - distance / 20;
          const bx = ux * (1 - k * .6) + nx / nl * k * .6, by = uy * (1 - k * .6) + ny / nl * k * .6, bl = Math.hypot(bx, by) || 1;
          if (_gwFree(_gw.px + bx / bl * 6 / W.cellW, _gw.py + by / bl * 6 / W.cellH)) { ux = bx / bl; uy = by / bl; }
        }
        let remaining = distance; for (let i = 1; i < _gw.path.length; i++) remaining += Math.hypot((_gw.path[i].x - _gw.path[i - 1].x) * W.cellW, (_gw.path[i].y - _gw.path[i - 1].y) * W.cellH);
        // (n-move) a click's run is a run to the end: it slows in its last steps (the square root below) but never drops to a walk for them
        running = !_gw.sneak && !!_gw.clickRun;
        // (n-move) the last steps slow as evenly as letting go of the keys does: the pace is the one that stops at the spot at a steady braking
        // (v*v = 2 a d), slower than the hardest braking allowed so it is always met. The old "+ 34" left a run at 179 px/s one frame before the
        // spot, and it stopped dead from there
        want = Math.min(_gw.sneak ? GW_SPEED.sneak : (running ? GW_SPEED.run : GW_SPEED.walk) * _gwWalkBonus(), Math.max(GW_ARRIVE, Math.sqrt(2 * GW_ACC * 0.7 * Math.max(0, remaining - (_gw.spd || 0) * dt * 0.5))));
      }
      // (round 2) the gait chosen, for the legs and for friends: slow ground no longer turns a run into a walk. (n-move) A run is a run from its
      // first step: the legs broke into it only once the pace passed a walk, a tenth of a second of walking legs every time Shift went down
      if (want && gardenCrouched()) { want = Math.min(want, GW_SPEED.sneak); running = false; _gw.sneak = true; }
      if (want) _gw.gait = _gw.sneak ? 'c' : running ? 'r' : 'w';
      if (want && typeof gardenPlayWalk === 'function') want *= gardenPlayWalk();
      // (the winter drop) the ground's own feel (94-garden-zz-8winter-1ice.js gardenGroundFeel): on ice in skates the keys and a held pointer push off
      // slowly, glide on when let go and top out faster than a walk; a click still walks you straight there at a walking pace
      const feel = !_gw.path.length && !pushed && !casting && typeof gardenGroundFeel === 'function' ? gardenGroundFeel(_gw.px, _gw.py) : null;
      if (feel && want) { want = Math.min(want, GW_SPEED.walk * _gwWalkBonus()) * feel.top; _gw.glide = { ux, uy }; }
      // (move360) keys let go: a short glide to a stop (a walk stops in about 0.08 s and 6 px, a run in 0.13 s), never a dead halt mid-stride
      const gliding = !want && !pushed && !casting && !_gw.path.length && !!_gw.glide && (_gw.spd || 0) > 3 && gardenMotionOn();
      if (gliding) { ux = _gw.glide.ux; uy = _gw.glide.uy; direct = true; } else if (!want) _gw.glide = null;
      let acc = feel ? GW_ACC * feel.acc : GW_ACC; if (_gw.skidT > 0) { _gw.skidT -= dt; acc *= .3; }
      _gw.spd = want ? (_gw.spd || 0) + clamp(want - (_gw.spd || 0), -acc * dt * 1.4, acc * dt * (running ? 1.5 : 1)) : gliding ? Math.max(0, _gw.spd - GW_ACC * 1.8 * (feel ? feel.brake : 1) * dt) : 0;
      _gw.moving = false;
      if ((want || gliding) && _gw.spd > 3) {
        const step = _gw.spd * dt * gardenPace(ux, uy);   // (4.0: as fast to the north as to the east)
        if (target && distance <= step) {
          _gw.px = target.x; _gw.py = target.y; _gw.path.shift(); _gw.moving = !!_gw.path.length;
          if (!_gw.path.length) { _gw.spd = 0; const fn = _gw.then; _gw.then = null; if (typeof fn === 'function') { try { fn(true); } catch (e) { console.error('[garden]', e); } } }   // (an arrival action that throws must not take the frame with it: as the Classic loop does)
        } else { const ux0 = ux, uy0 = uy, x0 = _gw.px, y0 = _gw.py; let steered = false; if (direct && typeof _gwCrossingSteer === 'function') { const steer = _gwCrossingSteer(ux, uy, step) || (typeof _gwDoorSteer === 'function' ? _gwDoorSteer(ux, uy) : null); if (steer) { ux = steer[0]; uy = steer[1]; steered = true; } }   // (onto and along a crossing: 94-garden-world-0walk.js)
          _gw.moving = (typeof gardenPhysWalk === 'function' ? gardenPhysWalk : _gwMoveBy)(ux * step / W.cellW, uy * step / W.cellH, dt);
          // (round 2) what is left of a step steered onto a crossing's middle never goes back against the press (at the shut plank gate a south-east press crept you north)
          if (_gw.moving && steered && ((_gw.px - x0) * W.cellW * ux0 + (_gw.py - y0) * W.cellH * uy0) < step * .15) { _gw.px = x0; _gw.py = y0; _gw.moving = false; } if (!_gw.moving) { _gw.blockT = (_gw.blockT || 0) + dt; if (!direct && _gw.blockT > .25) { _gw.blockT = 0; if (!_gwRepath()) { _gw.path = []; _gw.then = null; } } } else _gw.blockT = 0;
          // (a hair short of a corner that a body does not quite fit into, sliding to and fro against it: near enough, on to the next)
          if (!direct && target && distance < 22) { if (_gw.nearW !== target || distance < _gw.nearD - 1) { _gw.nearW = target; _gw.nearD = distance; _gw.nearT = 0; } else if ((_gw.nearT += dt) > .1) { _gw.nearW = null; _gw.path.shift(); if (!_gw.path.length) { _gw.spd = 0; const fn = _gw.then; _gw.then = null; if (typeof fn === 'function') { try { fn(true); } catch (e) { console.error('[garden]', e); } } } } } }
        if (Math.abs(ux) > .3) _gw.face = ux > 0 ? 1 : -1;
      }
      if (pushed) _gw.moving = true;
      if (_gw.moving && typeof _gwSaveSoon === 'function') _gwSaveSoon();
    }
    /** You: the way you face and what you are doing, then your place. */
    function you(time) {
      gartPlayerStep(_gw);
      const pose = _GPL.pose && Date.now() < _GPL.until ? _GPL.pose : '', now = [_gw.moving ? 1 : 0, _gw.face, _GPL.dir, _GPL.yaw, gartMoveMirror(), pose, _gw.fishing && _gw.fishing.state !== 'idle' ? 1 : 0, _gd.rev, gardenMotionOn() ? 1 : 0].join('|');   // clock-ok: how long a pose is held
      if (now !== youAre || profile !== state.profile || wardrobe !== state.wardrobe || !playerInner.firstChild) { youAre = now; profile = state.profile; wardrobe = state.wardrobe; gartPlayerPaint(playerInner, _gw); }
      playerNode.setAttribute('transform', 'translate(' + _gw.px * W.cellW + ' ' + (W.sky + _gw.py * W.cellH - gardenHeightLift()) + ')');
      if (!GardenVale3D.covered()) gartMoveFrame(playerInner, playerBob, _gw, time);
    }
    /** What the picture is held on for a while (a show, a game): it has a nearness of its own. */
    function subject() {
      const s = window.GardenActivityCamera && GardenActivityCamera.current(); if (!s) { subjectCam = null; return null; }
      if (!subjectCam || subjectCam.id !== s.id) subjectCam = { id: s.id, zoom: 1, mode: _gdpPrefs().cam === 'fit' ? 'fit' : 'focus' };
      return s;
    }
    const fishingNow = () => !!(_gw.fishing && _gw.fishing.state !== 'idle' && _gw.fishing.bx < GARDEN_ROOM_X);
    /** How near the picture is, and whether it can go nearer or further. */
    function controls(result) {
      const p = _gdpPrefs(), line = fishingNow(), own = line || !!subjectCam, mode = line ? fishMode : subjectCam ? subjectCam.mode : p.cam, zoom = line ? fishZoom : subjectCam ? subjectCam.zoom : p.zoom == null ? _gwCamDefaultIdx() : Number(p.zoom), fit = mode === 'fit', c = !own && GardenVale3D.on() ? GardenVale3D.cam() : null;
      result.mode = fit ? 'fit' : 'follow'; result.zoom = zoom; result.temporary = own; result.activity = line ? 'fishing' : subjectCam ? subjectCam.id : null;
      result.canZoomIn = fit || (c ? c.want > c.near + .05 : zoom > (own ? .35 : 0)); result.canZoomOut = fit || (c ? c.want < c.far - .3 : zoom < (own ? 5 : GW_ZOOMS.length - 1));
      return result;
    }
    function cameraSet(mode, step) {
      const p = _gdpPrefs(), line = fishingNow(), s = line ? null : subject();
      if (line) { if (step) { fishMode = 'focus'; fishZoom = clamp(fishZoom * Math.pow(1.22, step), .35, 5); } else if (mode) fishMode = mode === 'fit' ? 'fit' : 'focus'; }
      else if (s) { if (step) { subjectCam.mode = 'focus'; subjectCam.zoom = clamp(subjectCam.zoom * Math.pow(1.22, step), .35, 5); } else if (mode) { subjectCam.mode = mode === 'fit' ? 'fit' : 'focus'; if (mode === 'follow') subjectCam.zoom = 1; } }
      else if (step) { if (GardenVale3D.on()) GardenVale3D.camZoom(step); p.cam = 'follow'; }
      else if (mode) { if (mode === 'follow' && p.cam !== 'fit' && GardenVale3D.on()) gardenCamNorth(); p.cam = mode; }
      if (!line && !s) saveUI(); buttons(); return controls({});
    }
    /** The near and far buttons, told only when one of them changes. */
    function buttons() {
      const line = fishingNow(); if (line !== wasFishing) { wasFishing = line; fishZoom = 1; fishMode = ''; } if (line) subjectCam = null; else subject();
      const c = controls(uiControls); if (c.mode === uiMode && c.canZoomIn === uiIn && c.canZoomOut === uiOut) return;
      uiMode = c.mode; uiIn = c.canZoomIn; uiOut = c.canZoomOut; _gwUpdateCamUi();
    }
    /** The patch of land in view before the first picture has said it (GardenVale3D.view does, after each one). */
    function firstView() { const C = _gw.cam, h = 600, w = h * size.w / Math.max(1, size.h); C.x = _gw.px * W.cellW - w / 2; C.y = W.sky + _gw.py * W.cellH - h / 2; C.w = w; C.h = C.vh = h; C.goal = C; C.init = true; C.dirty = false; }
    function update(time, delta) {
      if (dead) return; const frameDt = Math.min(.25, Math.max(0, delta / 1000 || .016)), steps = Math.max(1, Math.ceil(frameDt / .055 - 1e-9)), dt = frameDt / steps;
      if (model && (gardenLakeGeometry(model) || { revision: 0 }).revision !== lakeRev) sync(model);
      _gw.frameActive = true; _gw.frameGrid = null; _gw.framePrefs = _gdpPrefs();
      try {
        for (let i = 0; i < steps; i++) { _gw.t = (_gw.t || 0) + dt; move(dt); }
        try { gardenPhysFrame(frameDt); _gpxEased(frameDt); } catch (e) { if (!_gpx.said) { _gpx.said = 1; console.error('[phys]', e); } }   // (loose things: 94-garden-phys-2world.js)
        you(time); buttons(); if (!_gw.cam.init) firstView();
      } finally { _gw.frameActive = false; _gw.frameGrid = null; _gw.framePrefs = null; }
    }
    function resize(w, h) { size = { w: Math.max(1, w), h: Math.max(1, h) }; _gw.size = { ...size }; _gw.sizeOk = true; }
    /** A place on the page as a place on the land, and back. */
    const point = (x, y) => GardenVale3D.on() ? GardenVale3D.point(x, y) : { x: _gw.px, y: _gw.py }, project = (x, y, lift) => GardenVale3D.on() ? GardenVale3D.project(x, y, lift) : { x: size.w / 2, y: size.h / 2 };
    const api = {
      root, rootNode, objectsNode: objects, actorsNode: actors, petsNode: pets, uiNode: ui, effectsNode: effects, playerNode, entities: new Map(), sync, update, walkTo, point, project, resize, drawingOf, cameraSet, cameraControls: () => controls({}), zoom: step => cameraSet(null, step), camera: () => ({ ..._gw.cam }), model: () => model,
      designLayer: () => design, stopMoving() { _gw.path = []; _gw.then = null; _gw.hold = null; _gw.keys.clear(); _gw.spd = 0; }, setVisible: on => root.setVisible(on), destroy() { if (dead) return; dead = true; rootNode.remove(); },
      syncNeedRings() { /* (what needs you is marked in the 3D picture; only the nearest few get a figure here: 94-garden-world-2hud.js) */ }, depthChanged() {}, renderStats: () => ({}),
    };
    _gw.nativeWorld = api; _gw.on = true; _gw.box = options.box || _gw.box; _gw.root = options.root || _gw.root; _gw.svg = rootNode;
    if (!_gw.keys) _gw.keys = new Set(); if (!_gw.path) _gw.path = []; _gw.cam.init = false;
    sync(options.model || gardenHere()); resize(size.w, size.h); you(0); firstView();
    return api;
  }
  return Object.freeze({ create });
})();
