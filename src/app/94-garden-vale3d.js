/* ============================================================
   THE GARDEN IN 3D (src/vale3d, served as one script by server/routes/garden-3d.mjs). The game is the same game: its walking,
   collisions, folk, friends, tools and saves run exactly as before in the native scene, which simply is not drawn while the 3D
   world stands in front of it. A press or a click is turned from the 3D view into the same places and things the game knows.
     GardenVale3D.wanted()   the player's graphics choice      GardenVale3D.on()   the 3D world is what you see now
   If it cannot start (no graphics card, an old browser) the painted garden is still there underneath and shows instead.
   ============================================================ */
window.GardenVale3D = (function () {
  'use strict';
  let V = null, loading = null, st = null, failed = '';
  const wanted = () => { try { const e = _gdpPrefs().renderEngine; return !failed && e !== 'standard' && e !== 'painted'; } catch (e) { return false; } };
  const on = () => !!(st && st.shown && !st.dead && !GardenNative.inRoom());
  const mark = (n) => { try { performance.mark('garden3d ' + n); } catch (e) { /* only a note for whoever measures the start */ } };
  /** What stands and grows that the ground answers to: the trees (x, y, how much of a wood each is worth) and the fields under a crop (its outline, how dug it is). */
  function country() {
    const T = GardenIslandLayout.data.things, trees = [], crops = []; for (const r of T.rows) { const k = T.kinds[r[0]]; if (r[4] || !/^tree-|^great-oak$|^big-trunk$/.test(k) || /grate|bench|swing|mugo|juniper/.test(k)) continue; trees.push(r[1], r[2], /apple|pear|cherry|cypress|poplar|lime|palm|magnolia/.test(k) ? .35 : 1); }
    if (typeof GardenCity7 !== 'undefined' && GardenCity7 && GardenCity7.plants) for (const r of GardenCity7.plants) if (r.poly && /^(tulips|lavender|cabbages|sunflowers|flax|wheat|barley)$/.test(r.kind)) crops.push({ poly: r.poly, v: /wheat|barley/.test(r.kind) ? 150 : 185 });
    return { trees, crops };
  }
  /** The helpers beside the page (src/vale3d/09-work.js): four web workers that work out the land, the water and the painted leaves meanwhile. What they cannot do is done here as before. */
  function helpers() {
    const H = { got: new Map(), log: [], on: null, all: [], busy: (k) => H.all.some(w => !w.over && w.does(k)), end() { for (const w of H.all) over(w); } }, waits = new Set(), told = () => { for (const f of [...waits]) f(); }, over = (w) => { if (w.over) return; w.over = true; try { w.w.terminate(); } catch (e) { /* gone */ } told(); };
    H.need = (keys, ms) => new Promise(done => { let t = 0; const look = () => { if (keys.some(k => !H.got.has(k) && H.busy(k))) return; waits.delete(look); clearTimeout(t); done(); }; waits.add(look); t = setTimeout(() => { for (const w of H.all) if (keys.some(k => w.does(k))) over(w); look(); }, ms || 20000); look(); });
    const start = (msg, does) => { const w = { does, over: false, w: new Worker('/api/garden-3d-work.js') }; H.all.push(w); w.w.onmessage = (e) => { const d = e.data; if (d.k) { H.got.set(d.k, d.v); H.log.push(d.k + ' ' + Math.round(performance.now()) + (d.ms ? ' ' + d.ms : '')); if (H.on) H.on(d.k); told(); } else { if (d.failed) console.warn('[garden 3D] helper', d.failed, d.why); over(w); } }; w.w.onerror = (e) => { console.warn('[garden 3D] helper', e.message); over(w); }; w.ask = (m) => w.w.postMessage(m); w.ask(msg); return w; };
    try {
      const D = GardenIslandLayout.data, W = { cols: GARDEN_WORLD.cols, rows: GARDEN_WORLD.rows }, sprig = (k) => k.startsWith('sprig:');
      H.land = start({ job: 'land', zone: gardenIslandCells6().zone, country: country(), world: { GARDEN_WORLD: W, GardenIslandLayout: { data: { sectionCells: D.sectionCells, retainedSectionEntitlements: D.retainedSectionEntitlements } } } }, k => k === 'all-land' || k.startsWith('cliff:'));
      start({ job: 'stuffs' }, k => k === 'noise' || k === 'waves' || k === 'bark' || k.startsWith('shape:')); { const T = [0, 1].map(() => start({ job: 'warm' }, k => k.startsWith('tree:'))); H.trees = { get over() { return T.every(w => w.over); }, ask(list) { const on = T.filter(w => !w.over); on.forEach((w, i) => w.ask({ job: 'trees', list: list.filter(q => (q[1] + q[0].length + q[2].length) % on.length === i) })); } }; } for (const part of [0, 1]) start({ job: 'sprigs', part, of: 2 }, sprig);
    } catch (e) { console.warn('[garden 3D] no helpers', e); H.end(); }
    return H;
  }
  /** The land, from the helpers or worked out here. */
  async function land(v, H) {
    v.helpers = H; await H.need(['all-land', 'noise', 'waves', 'bark']); const B = H.got.get('all-land'); H.got.delete('all-land'); if (B) { v.fields = B.fields; H.got.set('land', B.land); H.got.set('water', B.water); return v; }
    const r = await fetch('/api/garden-3d-land'); if (!r.ok) throw new Error('The land could not be loaded.'); await v.unpackLand(await r.arrayBuffer()); return v;
  }
  function load() {
    if (loading) return loading; mark('load'); const H = helpers();   // (its script may be there before its land is: only this promise knows when both are)
    loading = (window.Vale3DBoot ? Promise.resolve((delete window.__THREE__, V = window.Vale3DBoot())) : new Promise((done, bad) => { const el = document.createElement('script'); el.src = '/api/garden-3d.js'; el.onload = () => { el.remove(); try { V = window.Vale3DBoot(); done(V); } catch (e) { bad(e); } }; el.onerror = () => { el.remove(); bad(new Error('The 3D garden could not be loaded.')); }; document.head.appendChild(el); })).then(v => { mark('script'); const L = land(v, H); try { if (v.card) v.card(); } catch (e) { console.warn('[garden 3D] the card', e); } return L; }).then(v => { mark('land'); return v; }).catch(e => { H.end(); V = null; loading = null; throw e; });   // (every visit starts from nothing: no part remembers the last world)
    return loading;
  }
  /** Let the page do what it has waiting, then go on. */
  const breathe = () => (window.scheduler && scheduler.yield ? scheduler.yield() : new Promise(r => setTimeout(r)));
  function hostOf(s) { const h = document.createElement('div'); h.className = 'gd-v3'; h.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden'; s.host.appendChild(h); return h; }
  /** Called by the native runtime once its own game is ready, before it shows. Never throws: on any trouble the painted garden shows. */
  async function attach(s) {
    detach(); if (!wanted()) return false; const me = st = { s, dead: false, shown: false, key: '' };
    try { await load(); if (me.dead || s.dead) return false; mark('attach'); me.host = hostOf(s); if (!await V.startSoon(me.host, { season: s.model.season }, breathe) || me.dead || s.dead) return false; me.open = true; mark('start'); V.playing = true; camPrefs(); lookFirst(); V.syncWorld(s.model); await breathe(); if (me.dead || s.dead || !V) return false; if (V.ready) { V.hold = true; try { await frameSoon(performance.now(), true); } catch (e) { if (V) V.hold = false; throw e; } if (me.dead || s.dead || !V) return false; mark('world'); await V.ready(); mark('ready'); if (me.dead || s.dead || !V) return false; if (V.readyAgain) { await frameSoon(performance.now(), true); if (me.dead || s.dead || !V) return false; await V.readyAgain(); if (me.dead || s.dead || !V) return false; } V.hold = false; } await frameSoon(performance.now(), true); if (me.dead || s.dead || !V) return false; mark('drawn'); await V.caughtUp(); if (me.dead || s.dead || !V) return false; await frameSoon(performance.now(), true); await V.caughtUp(); if (me.dead || s.dead || !V) return false; mark('shown'); me.shown = true; me.lost = (e) => { e.preventDefault(); fail('the graphics card let go'); }; V.stage.r.domElement.addEventListener('webglcontextlost', me.lost); me.ro = new ResizeObserver(() => { if (!me.dead && V.stage.r) V.resize(); }); me.ro.observe(me.host); return true; }
    catch (e) { fail(e); return false; }
  }
  function fail(e) { console.error('[garden 3D]', e); failed = String(e && e.message || e); const s = st && st.s; detach(); if (s && !s.dead) { s.openingCovered = false; try { s.scene.sys.setVisible(true); } catch (x) { /* its scene is gone */ } } /* (the painted scene was switched off for the 3D world: without this the ground stayed plain green) */ if (window.GardenNative && GardenNative.active()) { try { GardenNative.sync(); } catch (x) { /* painted garden */ } } }
  function detach() { const me = st; if (!me) return; st = null; me.dead = true; try { if (V && V.inside && V.inside.on) V.inside.close(); } catch (e) { /* gone */ } if (me.ro) me.ro.disconnect(); try { if (V && V.stage.r) { V.stage.r.domElement.removeEventListener('webglcontextlost', me.lost); V.stop(); } } catch (e) { /* gone */ } if (me.host) me.host.remove(); if (V) { if (V.helpers) V.helpers.end(); V = null; loading = null; } }
  function sync(m) { if (st && st.open && !st.dead && V && V.stage.r) { try { V.syncWorld(m); if (m && m.season && m.season !== V.stage.season) V.setSeason(m.season); } catch (e) { console.error('[garden 3D] sync', e); } } }
  const DIST = [8.5, 10.5, 13, 16, 20, 25, 32, 42];
  function hour() { const now = typeof _gdNow === 'function' ? _gdNow() : Date.now(); try { if (typeof _gsHour === 'function') return _gsHour(); } catch (e) { /* the clock */ } const d = new Date(now); return d.getHours() + d.getMinutes() / 60; }
  function shortDay(m) { const s = m && m.season; return s === 'winter' ? 1 : s === 'autumn' ? .55 : s === 'spring' ? .2 : 0; }
  function frame(now, snap) { if (V && V.photo && V.photo.taking) return; /* (a picture is being taken: everybody holds still) */ if (before(now, snap)) { V.tick(now); after(snap); } }
  /** The first pictures, under the cover: the same frame, with the page breathing between its parts. */
  async function frameSoon(now, snap) { const me = st; if (before(now, snap)) { await V.tickSoon(now, breathe); if (me === st && !me.dead && V && V.stage.r) { await breathe(); if (me === st && !me.dead && V && V.stage.r) after(snap); } } }
  /** Look at where you stand before anything is made: what is near is made first, and only once. */
  function lookFirst() { try { V.last = 0; if (before(performance.now(), true)) { const q = V.followAt(true); V.aim(q.x, q.y, .016, true, q.at); } } catch (e) { console.warn('[garden 3D] first look', e); } }
  function before(now, snap) {
    const me = st; if (!me || !me.open || me.dead || !V || !V.stage.r) return; const room = GardenNative.inRoom(), own = room && houseIn(), sp = room && !own ? special() : null, mine = own || !!sp; if (me.host.hidden !== (room && !mine)) me.host.hidden = room && !mine; if (sp) { V.U.uSnow.value = 0; specialFrame(now, sp); return; } if (mine) { if (V.inside.sp) closeRoom(); V.U.uSnow.value = 0; roomFrame(now); return; } if (V.inside && V.inside.on) closeRoom(); if (room) return;
    const m = me.s.model, U = V.U; const p = _gdpPrefs(), c = GardenNative.world() && GardenNative.world().cameraControls ? GardenNative.world().cameraControls() : { mode: 'follow', zoom: 3 }, z = typeof c.zoom === 'number' ? c.zoom : 3;
    const C = V.stage.cam, line = _gw.fishing && _gw.fishing.state !== 'idle' && _gw.fishing.bx != null ? _gw.fishing : null, fit = c.mode === 'fit';
    { let w = fit ? 74 : c.temporary ? Math.max(NEAR, Math.min(FAR, (line ? Math.max(11, V.lineDist(line)) : 10) * Math.max(.35, z))) : baseDist(p, z); const fl = typeof gardenGliding === 'function' ? gardenGliding() : null, sd = typeof gardenSledding === 'function' ? gardenSledding() : null; if (!fit) { if (fl) w = Math.max(w, Math.min(24, w + 1.5 + Math.min(6, fl.near * .8))); if (sd) w = Math.max(w, Math.min(22, w + sd.v * .45)); if (line && !c.temporary) w = Math.max(w, V.lineDist(line)); } C.want = w; }   // (under the umbrella: a little further off the higher you are; fishing: you and your float both stay in the picture)
    const rain = m && m.rain || {}, fz = snowHere(me, now), sk = coSky(); if (sk && me.skyFor !== _glv.fid) { me.skyFor = _glv.fid; snap = true; U.uWet.value = sk.wet; if (U.uPud) U.uPud.value = sk.pud; if (U.uTrod) U.uTrod.value = sk.trod; if (U.uRain) U.uRain.value = sk.wx === 1 ? 1 : 0; me.snow = null; } else if (!sk) me.skyFor = '';   /* (the puddles and the wet stone as they lie there now) */ U.uWet.value += ((rain.now && !rain.snow ? 1 : 0) - U.uWet.value) * .02; const snow = Math.max(rain.snow ? .8 : 0, fz.lying || 0); me.snow = snap || me.snow == null ? snow : me.snow + (snow - me.snow) * .01; U.uSnow.value = typeof gardenLayer === 'function' && gardenLayer() === 1 ? 0 : me.snow; U.uIce.value = m && m.season === 'winter' ? 1 : 0; V.stage.gloom = rain.now ? 1 : 0; V.fog = V.fogDev != null ? V.fogDev : typeof gardenFog === 'function' ? gardenFog(m) : 0; V.weather = rain.now ? (rain.snow ? 'snow' : 'rain') : fz.falling ? 'snow' : '';
    V.setLight(V.hour == null ? hour() : V.hour, shortDay(m)); return true;
  }
  function after(snap) {
    const p = _gdpPrefs(); if (typeof gardenCamFrame === 'function') gardenCamFrame(V.dt); turnBehind(p); const sc = V.cine; if (sc) sc(V.dt); else { const q = V.followAt(snap); V.aim(q.x, q.y, V.dt, snap, q.at); } view(); hole(); tags(headAt); V.draw();
  }
  const headAt = (k) => V.tagAt ? V.tagAt(k) : V.overHead(k);
  /** The patch of land in view, in the painted garden's pixels: what the game asks before it wakes a bug or shows a sign. */
  function view() { if (V.sky && V.sky.gazing) return; const W = GARDEN_WORLD, b = V.viewBox(), k = V.stage.cam, C = _gw.cam; C.x = b.x * W.cellW; C.y = W.sky + b.y * W.cellH; C.w = Math.max(60, b.w * W.cellW); C.h = C.vh = Math.max(60, b.h * W.cellH); C.cam = Math.round(k.yaw * 300) + '|' + Math.round(k.pitch * 300) + '|' + Math.round(k.dist * 20); C.goal = C; }
  /* ---------- the camera: 94-garden-zz-7cam.js has its hands, src/vale3d/91-cam.js makes the picture ---------- */
  const NEAR = 3.4, FAR = 42, most = () => V && V.stage.cam.most || FAR;   // (further off the higher you stand)
  /** How far off you like it: the zoom step you chose, or anywhere between two of them. */
  function baseDist(p, z) { const i = Math.max(0, Math.min(7, Math.round(z))); return p.camDist && p.camDistZ === i ? Math.max(NEAR, Math.min(most(), p.camDist)) : DIST[i]; }
  /** Closer (less than 0) or further by so many steps, any part of one. */
  function camZoom(step) { const p = _gdpPrefs(), z = p.zoom == null ? GardenNative.world().cameraControls().zoom : Number(p.zoom); if (p.cam === 'fit' && step > 0) return; const d = Math.max(NEAR, Math.min(most(), p.cam === 'fit' ? FAR : baseDist(p, z) * Math.pow(1.22, step))); let i = 0; DIST.forEach((q, k) => { if (Math.abs(Math.log(q / d)) < Math.abs(Math.log(DIST[i] / d))) i = k; }); p.camDist = Math.round(d * 100) / 100; p.camDistZ = p.zoom = i; }
  const _ci = {};
  /** What the hands on it need to know (one object, filled in anew). */
  function cam() { const C = V.stage.cam, p = _gdpPrefs(); _ci.yaw = C.yaw; _ci.wantYaw = C.wantYaw; _ci.pitch = C.pitch; _ci.wantPitch = C.wantPitch; _ci.want = p.cam === 'fit' ? 74 : C.want; _ci.near = NEAR; _ci.far = most(); _ci.wide = Math.min(2, 2 * Math.atan(Math.tan(V.stage.camera.fov * Math.PI / 360) * V.stage.camera.aspect)); _ci.selfTurn = !!p.camAuto && V.t - (C.turned || -9) > .2; return _ci; }
  function camPrefs() { const p = _gdpPrefs(); V.camSet({ yaw: Number(p.camYaw) || 0, pitch: Number.isFinite(p.camPitch) ? p.camPitch : null, snap: true }); }
  /** The gentle turn behind you as you walk, for those who ask for it: never against your own hand, never while the pointer leads you, never round to meet you. */
  function turnBehind(p) { const C = V.stage.cam; if (!p.camAuto || !_gw.moving || _gw.hold || V.cine || V.t - (C.turned || -9) < 1.4 || !gardenMotionOn()) { st.bx = null; return; } if (st.bx == null) { st.bx = _gw.px; st.by = _gw.py; st.bv = 0; return; } const dx = _gw.px - st.bx, dz = (_gw.py - st.by) * .8, l = Math.hypot(dx, dz); st.bx = _gw.px; st.by = _gw.py; if (l < .004 || l > 1) return; const a = Math.atan2(-dx, -dz) - C.wantYaw, d = Math.atan2(Math.sin(a), Math.cos(a)), go = Math.abs(d) > 2.3 ? 0 : Math.max(-.85, Math.min(.85, d * .8)); st.bv += (go - st.bv) * Math.min(1, V.dt * 3); C.wantYaw += st.bv * V.dt; }
  /** The snow, asked for every two seconds: the model is only handed over when something is repainted, and snow settles between times. */
  function snowHere(me, now) { if (!me.snAt || now - me.snAt > 2000) { me.snAt = now; try { me.sn = typeof gardenVisitOn === 'function' && gardenVisitOn() ? gardenHere().snow : gardenSnowNow(); } catch (e) { me.sn = null; } } return me.sn || {}; }
  /** Friends' names and what people say, over their heads. */
  function tags(at) { if (V.sky && V.sky.gazing) at = () => null; if (typeof gardenTagsFrame === 'function') gardenTagsFrame(st.host, at, V.stage.w, V.stage.h); }
  const roomHead = (k) => { const Q = k === 'me' ? _grm.me : _grm.m.get(k) || [..._grm.m.values()].find(q => q.w === k); return Q ? V.inside.overHead ? V.inside.overHead(Q.x, Q.y) : null : null; };
  /** Whatever stands between the camera and you melts away round you. */
  const _hid = { t: -9, on: false };   // (is anything hiding you: looked at eight times a second)
  function hole() { if (V.sky && V.sky.gazing || _m6.ride && _m6.ride.m && _m6.ride.m.cage) { V.U.uHoleK.value = 0; return; } /* (in the cage of a lift its own bars are not in your way) */ const S = V.stage, H = V.U.uHole.value, px = S.r.getPixelRatio() * (S.quality || 1), at = V.U.uHead.value, up = typeof _tops !== 'undefined' && (_tops.on || _lp.r) ? at.y - V.top(_gw.px, _gw.py) : 0, q = V.project(_gw.px, _gw.py, .75 + up), use = typeof _ga !== 'undefined' && _ga.cur && _ga.cur.doing, d = S.camera.position.distanceTo(at), n = S.camera.near, f = S.camera.far, zz = d - (use ? 1.9 : .9); if (!(V.t - _hid.t < .07)) { _hid.t = V.t; const o = V.hidden ? V.hidden(at) : 9; _hid.on = o > 0; _hid.roof = o > 0 && !!V.roofed; if (o) V.U.uHoleIn.value = Math.max(.1, Math.min(_hid.roof ? .7 : 4, o - .35)); } _hid.wide = (_hid.wide || 0) + ((_hid.roof ? 1 : 0) - (_hid.wide || 0)) * Math.min(1, 5 * (V.dt || 0)); const hk = V.U.uHoleK; hk.value = Math.max(0, Math.min(1, hk.value + (_hid.on ? 7 : -2.4) * Math.min(.1, V.dt || 0))); H.set(q.x * px, (S.h - q.y) * px, (1 / n - 1 / zz) / (1 / n - 1 / f), 118 * px * 13 / Math.max(9, S.cam.dist) * (1 + 1.7 * _hid.wide)); V.U.uHoleW.value.set(1.7 + 2.7 * _hid.wide, _hid.wide); }   // (wide: under a roof of the map you see the way you walk, not only yourself)
  const boxOf = () => (st.s.box || st.host).getBoundingClientRect();
  function point(cx, cy) { const b = boxOf(); return V.point(cx - b.left, cy - b.top) || { x: _gw.px, y: _gw.py }; }
  function project(x, y, lift) { return V.project(x, y, (lift || 0) / 42); }
  /* ---------- your own house, indoors (src/vale3d/66-inside.js): the same room, seen in 3D ---------- */
  const houseIn = () => !!(V && V.inside && V.room && typeof _hsInside === 'function' && _hsInside() && _grm.S.pieces);
  const special = () => { const R = V && V.inside && GardenNative.inRoom() && typeof _grm !== 'undefined' && _grm.on && !houseIn() ? _grm.R : null; if (!R || !R.id || st.noRoom === R.id) return null; if (!V.special) return null; if (st.spId !== R.id) { st.spId = R.id; let q = null; try { q = V.special(R.id, R); } catch (e) { q = null; } st.spOk = !!q; } return st.spOk ? R : null; };
  const inside = () => !!(st && st.shown && !st.dead && V && V.inside && (V.inside.on || houseIn() || special()) && GardenNative.inRoom());
  function pieceRow(p) { const def = gardenDecor(p.d), sh = houseShape(def); return sh ? { u: p.u == null ? 'held' : p.u, d: p.d, v: p.v | 0, x: p.x, y: p.y, z: p.z || 0, r: p.r | 0, l: sh.lit && p.l ? 1 : 0, hp: sh.hp, w: sh.w, h: sh.h, span: sh.hp === 'string' && typeof houseSpan === 'function' ? houseSpan(p.v) : 0 } : null; }
  function roomWant() { const R = _grm.R, H = _grm.S, P = _hsPaintParams(R), carry = H.carry && H.carry.u; return { key: [R.slot, P.wall, P.floor, P.open].join('|'), slot: R.slot, wall: P.wall, floor: P.floor, shell: H.shell || HOUSE_SHELL, pieces: H.pieces.filter(p => p.u !== carry).map(pieceRow).filter(Boolean) }; }
  function closeRoom() { try { V.inside.close(); } catch (e) { console.error('[garden 3D] room', e); } if (st.tip) { st.tip.remove(); st.tip = null; } st.roomSig = ''; }
  function roomTip(H, own, at) {
    const n = own || (H.move || H.carry ? (typeof _hsMovePromptRow === 'function' ? _hsMovePromptRow(_grm.R, H) : null) : _hsNearest(H)); let el = st.tip; if (!n || !n.words) { if (el) el.hidden = true; return; }
    if (!el) { st.tipWords = null; el = st.tip = document.createElement('div'); el.className = 'gd-v3-tip'; el.style.cssText = 'position:absolute;left:0;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:5px 12px 5px 6px;border-radius:12px;background:#faf3e3;border:2px solid #d9c39a;color:#3b2a1b;font:600 14px/1.2 Inter,system-ui,sans-serif;white-space:nowrap;box-shadow:0 3px 10px rgba(20,12,6,.35);pointer-events:none'; const k = document.createElement('b'); k.textContent = 'E'; k.style.cssText = 'display:grid;place-items:center;width:20px;height:20px;border-radius:6px;background:#3b2a1b;color:#faf3e3;font-size:12px'; const w = document.createElement('span'); el.append(k, w); st.host.appendChild(el); }
    el.hidden = false; if (st.tipWords !== n.words) { st.tipWords = n.words; el.lastChild.textContent = n.words; } const q = at || V.inside.over(n.x, n.y, n.p && n.p.u); el.style.transform = `translate(${Math.round(Math.max(90, Math.min(V.stage.w - 90, q.x)))}px, ${Math.round(Math.max(40, q.y))}px) translate(-50%, -100%)`;
  }
  function roomFrame(now) {
    const H = _grm.S, me = _grm.me; if (!me) return; const t = V.beat(now);
    const want = roomWant(), sig = JSON.stringify([want.key, want.pieces]); if (!V.inside.on) { V.inside.open(want); st.roomSig = sig; } else if (st.roomSig !== sig) { st.roomSig = sig; V.inside.sync(want); }
    let av = null; try { const w = profileWire(profileGet(), {}); av = w && w.avatar; } catch (e) { av = state.profile && state.profile.avatar; } const c = H.carry ? pieceRow(H.carry) : null;
    V.inside.frame(V.dt, t, { me: { x: me.x, y: me.y, av, pose: me.pose || '' }, others: [..._grm.m.values()].map(Q => ({ key: 'f' + Q.w, x: Q.x, y: Q.y, av: Q.a, pose: Q.pose || '' })), carry: c, hour: V.hour == null ? hour() : V.hour, short: shortDay(st.s.model) }); roomTip(H); tags(roomHead); V.draw();
  }
  function tick(now) { return V.beat(now); }
  function avatarNow() { try { const w = profileWire(profileGet(), {}); return w && w.avatar; } catch (e) { return state.profile && state.profile.avatar; } }
  /** The hidden rooms and the museum: their own row draws them, from the game's own room and state. */
  function specialFrame(now, R) {
    const me = _grm.me; if (!me) return; const t = tick(now), w = { id: R.id, R, S: _grm.S }; if (V.inside.on && (!V.inside.sp || V.inside.sp.id !== R.id)) closeRoom(); if (!V.inside.on && !V.inside.openSpecial(w)) { st.noRoom = R.id; st.spOk = false; return; }
    // whoever has a line out in this room's water faces its float with the rod up, you and your friends alike
    const row = (M, key, av) => { let P = null; try { P = _grmPose(M); } catch (e) { P = null; } const A = M.me || typeof _gll === 'undefined' ? null : _gll.actors.get(M.w), F = M.me ? _gw.fishing : A && A.fish, out = F && F.state !== 'idle' && F.bx != null && _grwa.w && F.by >= _grwa.w.cy && F.by < _grwa.w.cy + GRW.rows ? F : null, at = out ? _grwRoomPt(_grwa.w, out.bx, out.by) : null; let p = P && P.pose || ''; if (/walk|run/.test(p)) p = ''; if (out && (!p || p === 'fish')) p = out.state === 'cast' ? 'cast' : (M.me ? _gw.reel : /reel|land|hook/.test(out.state)) ? 'reel' : 'fish';
      return { key, x: M.x, y: M.y, av, pose: p, rod: !!(P && P.rod) || !!out, line: at ? { x: at.x, y: at.y, state: out.state } : null }; };
    V.inside.frameSpecial(V.dt, t, { me: row(me, 'me', avatarNow()), others: [..._grm.m.values()].map(Q => row(Q, 'f' + Q.w, Q.a)), hour: V.hour == null ? hour() : V.hour, short: shortDay(st.s.model) }, w); specialTip(R); tags(roomHead); V.draw();
  }
  function specialTip(R) {
    let n = null; try { if (R.play === 'museum' || String(R.id).startsWith('mu-')) { const b = _p1muNearest(R, _grm.S); if (b) n = { id: b.kind === 'slot' ? 'slot-' + b.slot.key : b.id || b.kind, x: b.x, y: b.y, words: b.words || b.tip || b.label || (b.kind === 'slot' ? 'Look closer' : '') }; } else { const M = _grm.me; let bd = 130; if (Math.hypot(M.x - GRM.door.x, M.y - GRM.door.y) < 70 && !(R.city && (_grm.S.use || _ctuByDoor(R, _grm.S)))) n = { id: 'door', x: 66, y: 540, words: 'Go out' }; else for (const q of _grmAllSpots(R, _grm.S)) { if (q.still) continue; const d = Math.hypot(M.x - q.x, Math.max(0, M.y - q.y)); if (d < bd) { bd = d; n = { id: q.id, x: q.x, y: q.y, words: q.tip || R.tip }; } } } } catch (e) { n = null; }
    roomTip(null, n && n.words && !_gwFishBusy() ? n : { words: '' }, n && n.words ? V.inside.overSpecial(n.id, n.x, n.y) : null);
  }
  /** A press indoors, in the room's own pixels. */
  function roomPoint(cx, cy) { const b = boxOf(); if (V.inside.sp) return V.inside.pickSpecial(cx - b.left, cy - b.top); const H = _grm.S, sh = H && H.carry ? houseShape(gardenDecor(H.carry.d)) : null, q = V.inside.pick(cx - b.left, cy - b.top, sh ? sh.hp : ''); return { x: q.x, y: q.y }; }
  /** Which piece that press was on: undefined when this was not asked in 3D. */
  function roomHit(x, y) { const q = V.inside.sp ? null : V.inside.last; return q && Math.abs(q.x - x) < .6 && Math.abs(q.y - y) < .6 ? (q.piece == null ? null : _grm.S.pieces.find(p => p.u === q.piece) || null) : undefined; }
  /** Where a prompt for a thing hangs: a little over its top (a person's reach at most for tall things). */
  function over(r) { const it = V.world.items.get('prop:' + (r.src || r.id)) || V.world.items.get('prop:' + r.id) || V.world.items.get('decor:' + r.id), h = it ? it.box.max.y - V.height(r.x, r.y) : r.carry ? .45 : 1; const q = V.project(r.x, r.y, Math.max(.35, Math.min(1.55, h)) + .16), top = V.project(_gw.px, _gw.py, 1.72), foot = V.project(_gw.px, _gw.py, .1); if (q && !q.behind && top && Math.abs(q.x - top.x) < 130 && q.y > top.y && q.y < foot.y) q.y = top.y; return q; }   // (never across your own face: over your head instead)
  /** What is under the pointer, as the native runtime's pick() reports it. */
  function pick(cx, cy) {
    const b = boxOf(), h = V.pick(cx - b.left, cy - b.top, V.actorBoxes()), w = GardenNative.world(); if (!h || h.kind === 'ground') { const g = h && h.at; return g && w.pickFlat ? w.pickFlat(g.x, g.y) : null; }
    if (h.kind === 'pet') { const P = h.item.rec && h.item.rec.P; return P && P.node ? { kind: 'pet', node: P.node, depth: 1e6 } : null; } if (h.kind === 'folk') { const v = _vfr.V.get(h.id), S0 = v && v.S; return S0 ? { kind: 'sprite', id: S0.id, model: S0, depth: 1e6, node: S0.node || null } : null; }
    if (h.kind === 'friend') { const S0 = typeof gardenFriendSprite === 'function' && gardenFriendSprite(h.id); return S0 ? { kind: 'sprite', id: S0.id, model: S0, depth: 1e6, node: S0.node || null } : null; }
    if (h.kind === 'sprite') { const S0 = h.item.rec && h.item.rec.s; return S0 ? { kind: 'sprite', id: S0.id, model: S0, depth: 1e6, node: S0.node || null } : null; }
    const row = w.drawingOf(h.kind === 'prop' ? 'prop:' + h.id : h.kind + ':' + h.id); if (row) { const r = { ...row.metadata, depth: row.depth, record: row }; return { ...r, uid: r.uid || (r.model && r.model.uid), prop: r.kind === 'prop' ? r.id : null, land: null, ground: !!(r.model && r.model.def && r.model.def.layer === 'ground'), node: row.node || null }; }
    return h.kind === 'prop' ? { kind: 'prop', id: h.id, prop: h.id, land: null, depth: 1e6, node: null } : { kind: h.kind, uid: h.id, id: h.id, prop: null, land: null, depth: 1e6, node: null };
  }
  /** The thing under a point on the page (a prop, a person, a pet), or null. */
  function under(cx, cy) { const b = boxOf(), h = V.pick(cx - b.left, cy - b.top, V.actorBoxes()); return h && h.kind !== 'ground' ? h : null; }
  /** Light up what a prompt is about (a row of gartActNearby), or nothing (src/vale3d/83-glow.js). */
  function glow(r) { if (V && V.glow) V.glow(r); }
  /** The world is being made and everything else had better wait (not while only the graphics card is at work). */
  const busy = () => wanted() && !(st && (st.shown || V && V.waiting));
  /** The cover is still down over a garden that will be shown in 3D: nobody sees or touches anything yet. */
  const covered = () => wanted() && !(st && st.shown);
  return { busy, covered, country, cam, camZoom, camTurn: (a, b) => V.camTurn(a, b), camHome: () => V.camHome(), sees: (x, y, pad) => V.sees(x, y, pad), wanted, on, inside, under, glow, gfx: () => V && V.stage && V.stage.r ? V.gfx : null, roomPoint, roomHit, load, attach, detach, frame: (now) => { if (st && st.shown) frame(now); }, sync, point, project, over, pick, act: (p, s) => { if (on()) V.act(p, s); }, status: () => ({ wanted: wanted(), on: on(), failed }) };
})();
