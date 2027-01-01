/* ============================================================
   THE GARDEN IN 3D (src/vale3d, served as one script by server/routes/garden-3d.mjs). The game is the same game: its walking,
   collisions, folk, friends, tools and saves run in the garden's own loop (94-garden-game-2loop.js), and this is the picture of it. A
   press or a click is turned from the 3D view into the same places and things the game knows.
     GardenVale3D.on()   the 3D world is what you see now       .attach(s)   make it, under the cover       .frame(now)   one picture
   If it cannot start, the loop is told (GardenNative.trouble) and says so in plain words. If the graphics card lets go of it (its driver began
   afresh, another program took it), the picture alone is made again under the cover (GardenNative.again): the game, the room, the friend stay.
   ============================================================ */
window.GardenVale3D = (function () {
  'use strict';
  let V = null, loading = null, st = null, failed = '', lostN = 0, lostAt = 0;   // (lostN: how often the card let go, one soon after the other)
  const wanted = () => true;
  const on = () => !!(st && st.shown && !st.dead && !GardenNative.inRoom());
  const mark = (n) => { try { performance.mark('garden3d ' + n); } catch (e) { /* only a note for whoever measures the start */ } };
  /** What stands and grows that the ground answers to: the trees (x, y, how much of a wood each is worth) and the fields under a crop (its outline, how dug it is); and the lines of the tracks. */
  function country() {
    const T = GardenIslandLayout.data.things, trees = [], crops = []; for (const r of T.rows) { const k = T.kinds[r[0]]; if (r[4] || !/^tree-|^great-oak$|^big-trunk$/.test(k) || /grate|bench|swing|mugo|juniper/.test(k)) continue; trees.push(r[1], r[2], /apple|pear|cherry|cypress|poplar|lime|palm|magnolia/.test(k) ? .35 : 1); }
    if (typeof GardenCity7 !== 'undefined' && GardenCity7 && GardenCity7.plants) for (const r of GardenCity7.plants) if (r.poly && /^(tulips|lavender|cabbages|sunflowers|flax|wheat|barley)$/.test(r.kind)) crops.push({ poly: r.poly, v: /wheat|barley/.test(r.kind) ? 150 : 185 });
    const D = GardenIslandLayout.data, tracks = [D.tram, D.rail].filter(q => q && q.line).map(q => q.line.map(p => [p[0], p[1]]));   // (the bed of a track is no soft bank)
    return { trees, crops, tracks };
  }
  /** The helpers beside the page (src/vale3d/09-work.js): web workers that work out the land, the water and the painted leaves meanwhile. What they cannot do is done here as before. */
  function helpers() {
    const H = { got: new Map(), log: [], on: null, all: [], busy: (k) => H.all.some(w => !w.over && w.does(k)), end() { for (const w of H.all) over(w); } }, waits = new Set(), told = () => { for (const f of [...waits]) f(); }, over = (w) => { if (w.over) return; w.over = true; try { w.w.terminate(); } catch (e) { /* gone */ } told(); };
    H.need = (keys, ms) => new Promise(done => { let t = 0; const look = () => { if (keys.some(k => !H.got.has(k) && H.busy(k))) return; waits.delete(look); clearTimeout(t); done(); }; waits.add(look); t = setTimeout(() => { for (const w of H.all) if (keys.some(k => w.does(k))) over(w); look(); }, ms || 20000); look(); });
    const start = (msg, does, file) => { const w = { does, over: false, n: 0, w: new Worker('/api/' + (file || 'garden-3d-work.js')) }; H.all.push(w); w.w.onmessage = (e) => { const d = e.data; if (d.k) { if (w.n) w.n--; H.got.set(d.k, d.v); H.log.push(d.k + ' ' + Math.round(performance.now()) + (d.ms ? ' ' + d.ms : '')); if (H.on) H.on(d.k); told(); } else { if (d.failed) console.warn('[garden 3D] helper', d.failed, d.why); over(w); } }; w.w.onerror = (e) => { console.warn('[garden 3D] helper', e.message); over(w); }; w.ask = (m) => w.w.postMessage(m); w.ask(msg); return w; };
    try {
      const D = GardenIslandLayout.data, W = { cols: GARDEN_WORLD.cols, rows: GARDEN_WORLD.rows }, sprig = (k) => k.startsWith('sprig:');
      H.land = start({ job: 'land', zone: gardenIslandCells6().zone, country: country(), world: { GARDEN_WORLD: W, GardenIslandLayout: { data: { sectionCells: D.sectionCells, retainedSectionEntitlements: D.retainedSectionEntitlements } } } }, k => k === 'all-land' || k.startsWith('cliff:'));
      start({ job: 'stuffs' }, k => k === 'noise' || k === 'waves' || k === 'bark' || k.startsWith('shape:')); { const T = [0, 1].map(() => start({ job: 'warm' }, k => k.startsWith('tree:'))); H.trees = { get over() { return T.every(w => w.over); }, ask(list) { const on = T.filter(w => !w.over); on.forEach((w, i) => w.ask({ job: 'trees', list: list.filter(q => (q[1] + q[0].length + q[2].length) % on.length === i) })); } }; } for (const part of [0, 1]) start({ job: 'sprigs', part, of: 2 }, sprig);
      { const C = [0, 1].map(() => start({ job: 'warm' }, k => k.startsWith('cut:'), 'garden-3d-cut.js')), free = () => C.filter(w => !w.over).sort((a, b) => a.n - b.n)[0]; H.cut = { get over() { return C.every(w => w.over); }, room(more) { const w = free(); return !!w && w.n < 2 + more; }, ask(m) { const w = free(); w.n++; w.ask(m); return w; }, tell(m) { for (const w of C) if (!w.over) w.ask(m); } }; }   // (two that cut landmarks and street things: V.cutAsk)
    } catch (e) { console.warn('[garden 3D] no helpers', e); H.end(); }
    return H;
  }
  /** The land, from the helpers or worked out here. */
  async function land(v, H) {
    v.helpers = H; await H.need(['all-land', 'noise', 'waves', 'bark']); const B = H.got.get('all-land'); H.got.delete('all-land'); if (B) { v.fields = B.fields; H.got.set('land', B.land); H.got.set('water', B.water); return v; }
    const r = await fetch('/api/garden-3d-land'); if (!r.ok) throw new Error('The land could not be loaded.'); await v.unpackLand(await r.arrayBuffer()); return v;
  }
  /** The 3D world made from its script. One that breaks half way takes down again what it had hung on the page; load() then ends its helpers. (Thrown past load(), every failed start left eight helpers and half a garden behind, and a few tries filled the computer's memory.) */
  function boot() {
    delete window.__THREE__; const was = window.Vale3D;
    try { V = window.Vale3DBoot(); V.lighter = lostN > 1; return V; } catch (e) { const half = window.Vale3D; if (half && half !== was) { try { half.ends.abort(); } catch (e2) { /* it had nothing yet */ } window.Vale3D = null; } throw e; }
  }
  function load() {
    if (loading) return loading; mark('load'); const H = helpers();   // (its script may be there before its land is: only this promise knows when both are)
    const mine = loading = (window.Vale3DBoot ? new Promise(done => done(boot())) : new Promise((done, bad) => { const el = document.createElement('script'); el.src = '/api/garden-3d.js'; el.onload = () => { el.remove(); try { done(boot()); } catch (e) { bad(e); } }; el.onerror = () => { el.remove(); bad(new Error('The 3D garden could not be loaded.')); }; document.head.appendChild(el); })).then(v => { mark('script'); const L = land(v, H); try { if (v.card) v.card(); } catch (e) { console.warn('[garden 3D] the card', e); } return L; }).then(v => { mark('land'); return v; }).catch(e => { H.end(); if (loading === mine) { V = null; loading = null; } throw e; });   // (every visit starts from nothing: no part remembers the last world)
    return loading;
  }
  /** Let the page do what it has waiting, then go on. */
  const breathe = () => (window.scheduler && scheduler.yield ? scheduler.yield() : new Promise(r => setTimeout(r)));
  function hostOf(s) { const h = document.createElement('div'); h.className = 'gd-v3'; h.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden'; s.host.appendChild(h); return h; }
  /** Called by the loop once the game itself is ready, before it shows. True when the garden can be seen; never throws. */
  async function attach(s) {
    detach(); failed = ''; const me = st = { s, dead: false, shown: false, key: '', outdoors: true };   // (outdoors: made as if you stood in the garden, also when you are in a room)
    try { await load(); if (me.dead || s.dead) return false; mark('attach'); if (!watchCard(me)) return false; me.host = hostOf(s); if (!await V.startSoon(me.host, { season: s.model.season }, breathe) || me.dead || s.dead) return false; if (!watchCard(me)) return false; me.open = true; mark('start'); if (typeof faceRehearse === 'function') faceRehearse(me.host && me.host.parentElement); V.playing = true; camPrefs(); lookFirst(); V.syncWorld(s.model); await breathe(); if (me.dead || s.dead || !V) return false; if (V.ready) { V.hold = true; try { await frameSoon(performance.now(), true); } catch (e) { if (V) V.hold = false; throw e; } if (me.dead || s.dead || !V) return false; mark('world'); await V.ready(); mark('ready'); if (me.dead || s.dead || !V) return false; if (V.readyAgain) { await frameSoon(performance.now(), true); if (me.dead || s.dead || !V) return false; await V.readyAgain(); if (me.dead || s.dead || !V) return false; } V.hold = false; } await V.seenAll(() => frameSoon(performance.now(), true), GardenNative.inRoom() ? 0 : 800).catch(e => console.warn('[garden 3D] what is near', e)); if (me.dead || s.dead || !V) return false; try { gardenWayLearn(); } catch (e) { console.warn('[garden 3D] the ways', e); } mark('drawn'); V.covered = false; me.outdoors = false; if (GardenNative.inRoom() && !await roomBack(me)) return false; mark('shown'); me.shown = true; me.since = performance.now(); document.documentElement.classList.add('gd-3d-on'); me.ro = new ResizeObserver(() => { if (!me.dead && V.stage.r) V.resize(); }); me.ro.observe(me.host); return true; }
    catch (e) { if (me.dead) return false; if (cardGone()) letGo(me); else fail(e); return false; }
  }
  /** The room you are in, under the cover: until it stands there whole. */
  async function roomBack(me) { const t0 = performance.now(); do { frame(performance.now()); await new Promise(r => setTimeout(r, 16)); if (me.dead || me.s.dead || !V) return false; } while (V.inside && V.inside.on && V.inside.first && performance.now() - t0 < 6000); return true; }
  /* ---------- the graphics card lets go ---------- */
  const cardGone = () => { const r = V && V.stage && V.stage.r; return r ? r.getContext().isContextLost() : lostN > 0; };
  /** From the moment there is a card's picture, not only once it is shown: it can be lost while the garden still opens. False when it is gone already. */
  function watchCard(me) {
    const r = V.stage.r; if (!r) return true; if (me.el !== r.domElement) { me.el = r.domElement; me.lost = (e) => { e.preventDefault(); letGo(me); }; me.el.addEventListener('webglcontextlost', me.lost); }
    if (!r.getContext().isContextLost()) return true; letGo(me); return false;
  }
  /** Once, and once more within a minute: the picture comes back by itself, the second time a lighter one. The third time the player is asked. */
  function letGo(me) {
    if (me.dead) return; const now = performance.now(); if (me.shown ? now - me.since > 60000 : now - lostAt > 180000) lostN = 0; lostN++; lostAt = now; const s = me.s, why = 'the graphics card let go';
    console.warn('[garden 3D] ' + why, lostN); if (typeof gardenPlayNote === 'function') { gardenPlayNote('gl', { is: 'lost', n: lostN, open: me.shown ? 1 : 0, ...(me.shown ? { sec: Math.round((now - me.since) / 1000) } : {}) }); _plogSend(); }
    detach(); if (s.dead) return; if (lostN > 2) { failed = why; GardenNative.trouble(why, true); } else GardenNative.again(why);
  }
  function fail(e) { console.error('[garden 3D]', e); failed = String(e && e.message || e); const s = st && st.s; detach(); if (s && !s.dead) GardenNative.trouble(failed); }
  function detach() { const me = st; if (!me) return; st = null; me.dead = true; document.documentElement.classList.remove('gd-3d-on'); try { if (V && V.inside && V.inside.on) V.inside.close(); } catch (e) { /* gone */ } if (me.ro) me.ro.disconnect(); try { if (V) { if (me.el) me.el.removeEventListener('webglcontextlost', me.lost); me.el = null; V.stop(); } } catch (e) { /* gone */ } if (me.host) me.host.remove(); if (V) { if (V.helpers) V.helpers.end(); V = null; loading = null; } }
  function sync(m) { if (st && st.open && !st.dead && V && V.stage.r) { try { V.syncWorld(m); if (m && m.season && m.season !== V.stage.season) V.setSeason(m.season); } catch (e) { console.error('[garden 3D] sync', e); } } }
  const DIST = [8.5, 10.5, 13, 16, 20, 25, 32, 42];
  function hour() { const now = typeof _gdNow === 'function' ? _gdNow() : Date.now(); try { if (typeof _gsHour === 'function') return _gsHour(); } catch (e) { /* the clock */ } const d = new Date(now); return d.getHours() + d.getMinutes() / 60; }
  function shortDay(m) { const s = m && m.season; return s === 'winter' ? 1 : s === 'autumn' ? .55 : s === 'spring' ? .2 : 0; }
  function frame(now, snap) { if (V && V.photo && V.photo.taking) return; /* (a picture is being taken: everybody holds still) */ if (before(now, snap)) { V.tick(now); after(snap); } }
  /** The first pictures, under the cover: the same frame, with the page breathing between its parts. */
  async function frameSoon(now, snap) { const me = st; if (before(now, snap)) { await V.tickSoon(now, breathe); if (me === st && !me.dead && V && V.stage.r) { await breathe(); if (me === st && !me.dead && V && V.stage.r) after(snap); } } }
  /** Look at where you stand before anything is made: what is near is made first, and only once. */
  function lookFirst() { try { V.last = 0; if (before(performance.now(), true)) { const q = V.followAt(true); V.aim(q.x, q.y, .016, true, q.at); } } catch (e) { console.warn('[garden 3D] first look', e); } }
  /** What falls and what lies, out of doors: looked at in a room as well (V.lying: how much snow there is behind the glass). */
  function weather(me, now, snap) { const m = me.s.model, rain = m && m.rain || {}, fz = snowHere(me, now), snow = Math.max(rain.snow ? .8 : 0, fz.lying || 0); V.lying = me.snow = snap || me.snow == null ? snow : me.snow + (snow - me.snow) * .01; V.weather = rain.now ? (rain.snow ? 'snow' : 'rain') : fz.falling ? 'snow' : ''; }
  function before(now, snap) {
    const me = st; if (!me || !me.open || me.dead || !V || !V.stage.r) return; const room = !me.outdoors && GardenNative.inRoom(), own = room && houseIn(), sp = room && !own ? special() : null, mine = own || !!sp; if (me.host.hidden !== (room && !mine)) me.host.hidden = room && !mine; if (mine) { weather(me, now); V.U.uSnow.value = 0; } if (sp) { specialFrame(now, sp); return; } if (mine) { if (V.inside.sp) closeRoom(); roomFrame(now); return; } if (V.inside && V.inside.on) closeRoom(); if (room) return;
    const m = me.s.model, U = V.U; const p = _gdpPrefs(), c = GardenNative.world() && GardenNative.world().cameraControls ? GardenNative.world().cameraControls() : { mode: 'follow', zoom: 3 }, z = typeof c.zoom === 'number' ? c.zoom : 3;
    const C = V.stage.cam, line = _gw.fishing && _gw.fishing.state !== 'idle' && _gw.fishing.bx != null ? _gw.fishing : null, fit = c.mode === 'fit';
    { let w = fit ? 74 : c.temporary ? Math.max(NEAR, Math.min(FAR, (line ? Math.max(11, V.lineDist(line)) : 10) * Math.max(.35, z))) : baseDist(p, z); const fl = typeof gardenGliding === 'function' ? gardenGliding() : null, sd = typeof gardenSledding === 'function' ? gardenSledding() : null; if (!fit) { if (fl) w = Math.max(w, Math.min(24, w + 1.5 + Math.min(6, fl.near * .8))); if (sd) w = Math.max(w, Math.min(22, w + sd.v * .45)); if (line && !c.temporary) w = Math.max(w, V.lineDist(line)); } C.want = w; }   // (under the umbrella: a little further off the higher you are; fishing: you and your float both stay in the picture)
    const rain = m && m.rain || {}, sk = coSky(); if (sk && me.skyFor !== _glv.fid) { me.skyFor = _glv.fid; snap = true; U.uWet.value = sk.wet; if (U.uPud) U.uPud.value = sk.pud; if (U.uTrod) U.uTrod.value = sk.trod; if (U.uRain) U.uRain.value = sk.wx === 1 ? 1 : 0; me.snow = null; } else if (!sk) me.skyFor = '';   /* (the puddles and the wet stone as they lie there now) */ U.uWet.value += ((rain.now && !rain.snow ? 1 : 0) - U.uWet.value) * .02; weather(me, now, snap); U.uSnow.value = typeof gardenLayer === 'function' && gardenLayer() === 1 ? 0 : me.snow; { const q = Math.max(0, Math.min(1, me.snow * 2 - .5)); U.uIce.value = m && m.season === 'winter' ? q * q * (3 - 2 * q) : 0; } /* (ice comes and goes with the snow on the land, never without it; half of it bears you: gardenIceLies) */ V.stage.gloom = rain.now ? 1 : 0; V.fog = V.fogDev != null ? V.fogDev : typeof gardenFog === 'function' ? gardenFog(m) : 0;
    V.setLight(V.hour == null ? hour() : V.hour, shortDay(m)); return true;
  }
  function after(snap) {
    const p = _gdpPrefs(); if (typeof gardenCamFrame === 'function') gardenCamFrame(V.dt); turnBehind(p); const sc = V.cine; if (sc) sc(V.dt); else { const q = V.followAt(snap); V.aim(q.x, q.y, V.dt, snap, q.at); } view(); hole(); tags(headAt); V.draw();
  }
  const headAt = (k) => V.tagAt ? V.tagAt(k) : V.overHead(k);
  /** The patch of land in view, in the game's own pixels: what the game asks before it wakes a bug or shows a sign. */
  function view() { if (V.sky && V.sky.gazing) return; const W = GARDEN_WORLD, b = V.viewBox(), k = V.stage.cam, C = _gw.cam; C.x = b.x * W.cellW; C.y = W.sky + b.y * W.cellH; C.w = Math.max(60, b.w * W.cellW); C.h = C.vh = Math.max(60, b.h * W.cellH); C.cam = Math.round(k.yaw * 300) + '|' + Math.round(k.pitch * 300) + '|' + Math.round(k.dist * 20); C.goal = C; }
  /* ---------- the camera: 94-garden-zz-7cam.js has its hands, src/vale3d/91-cam.js makes the picture ---------- */
  const NEAR = 3.4, FAR = 42, most = () => V && V.stage.cam.most || FAR;   // (further off the higher you stand)
  /** How far off you like it: the zoom step you chose, or anywhere between two of them. */
  function baseDist(p, z) { const i = Math.max(0, Math.min(7, Math.round(z))); return p.camDist && p.camDistZ === i ? Math.max(NEAR, Math.min(most(), p.camDist)) : DIST[i]; }
  /** Closer (less than 0) or further by so many steps, any part of one. */
  function camZoom(step) { const p = _gdpPrefs(), z = p.zoom == null ? GardenNative.world().cameraControls().zoom : Number(p.zoom); if (p.cam === 'fit' && step > 0) return; const d = Math.max(NEAR, Math.min(most(), p.cam === 'fit' ? FAR : baseDist(p, z) * Math.pow(1.22, step))); let i = 0; DIST.forEach((q, k) => { if (Math.abs(Math.log(q / d)) < Math.abs(Math.log(DIST[i] / d))) i = k; }); p.camDist = Math.round(d * 100) / 100; p.camDistZ = p.zoom = i; }
  const _ci = {};
  /** What the hands on it need to know (one object, filled in anew). */
  function cam() { const C = V.stage.cam, p = _gdpPrefs(); _ci.yaw = C.yaw; _ci.wantYaw = C.wantYaw; _ci.pitch = C.pitch; _ci.wantPitch = C.wantPitch; _ci.want = p.cam === 'fit' ? 74 : C.want; _ci.near = NEAR; _ci.far = most(); _ci.wide = Math.min(2, 2 * Math.atan(Math.tan(V.stage.camera.fov * Math.PI / 360) * V.stage.camera.aspect)); _ci.selfTurn = (!!p.camAuto || _gcam.keep) && V.t - (C.turned || -9) > .2; return _ci; }
  function camPrefs() { const p = _gdpPrefs(); V.camSet({ yaw: Number(p.camYaw) || 0, pitch: Number.isFinite(p.camPitch) ? p.camPitch : null, snap: true }); }
  /** The gentle turn behind you as you walk, for those who ask for it: never against your own hand, never while the pointer leads you, never round to meet you. */
  function turnBehind(p) { const C = V.stage.cam; if (!p.camAuto || !_gw.moving || _gw.hold || V.cine || V.t - (C.turned || -9) < 1.4 || !gardenMotionOn()) { st.bx = null; return; } if (st.bx == null) { st.bx = _gw.px; st.by = _gw.py; st.bv = 0; return; } const dx = _gw.px - st.bx, dz = (_gw.py - st.by) * .8, l = Math.hypot(dx, dz); st.bx = _gw.px; st.by = _gw.py; if (l < .004 || l > 1) return; const a = Math.atan2(-dx, -dz) - C.wantYaw, d = Math.atan2(Math.sin(a), Math.cos(a)), go = Math.abs(d) > 2.3 ? 0 : Math.max(-.85, Math.min(.85, d * .8)); st.bv += (go - st.bv) * Math.min(1, V.dt * 3); C.wantYaw += st.bv * V.dt; }
  /** The snow, asked for every two seconds: the model is only handed over when something is repainted, and snow settles between times. */
  function snowHere(me, now) { if (!me.snAt || now - me.snAt > 2000) { me.snAt = now; try { me.sn = typeof gardenVisitOn === 'function' && gardenVisitOn() ? gardenHere().snow : gardenSnowNow(); } catch (e) { me.sn = null; } } return me.sn || {}; }
  /** Friends' names and what people say, over their heads. */
  function tags(at) { if (V.sky && V.sky.gazing) at = () => null; if (typeof gardenTagsFrame === 'function') gardenTagsFrame(st.host, at, V.stage.w, V.stage.h); }
  /** Who keeps the room you are in: the rooms' own state, or that of the one behind the garden (94-garden-world-3back.js). */
  const keeper = () => _ee.on ? _ee : _grm;
  const roomHead = (k) => { const P = keeper(), Q = k === 'me' ? P.me : P.m.get(k) || [...P.m.values()].find(q => q.w === k), L = Q && k !== 'me' && V.lensHead ? V.lensHead('f' + Q.w) : null; if (L === false) return null; return L ? L : Q ? V.inside.overHead ? V.inside.overHead(Q.x, Q.y) : null : null; };
  /** Whatever stands between the camera and you melts away round you. */
  const hole = () => { if (V.holeAt) V.holeAt(); };   // (the window over you when something hides you: 92-cam-seen.js)
  const boxOf = () => (st.s.box || st.host).getBoundingClientRect();
  function point(cx, cy) { const b = boxOf(); return V.point(cx - b.left, cy - b.top) || { x: _gw.px, y: _gw.py }; }
  function project(x, y, lift) { return V.project(x, y, (lift || 0) / 42); }
  /* ---------- your own house, indoors (src/vale3d/66-inside.js): the same room, seen in 3D ---------- */
  const houseIn = () => !!(V && V.inside && V.room && typeof _hsInside === 'function' && _hsInside() && _grm.S.pieces);
  const special = () => { const R = V && V.inside && GardenNative.inRoom() && (_grm.on || _ee.on) && !houseIn() ? GardenNativeRooms.current().R : null; if (!R || !R.id || st.noRoom === R.id) return null; if (st.spId !== R.id) { st.spId = R.id; let q = null; try { q = V.special(R.id, R); } catch (e) { q = null; } st.spOk = !!q; } return st.spOk ? R : null; };
  const inside = () => !!(st && st.shown && !st.dead && V && V.inside && (V.inside.on || houseIn() || special()) && GardenNative.inRoom());
  function pieceRow(p) { const def = gardenDecor(p.d), sh = houseShape(def); return sh ? { u: p.u == null ? 'held' : p.u, d: p.d, v: p.v | 0, x: p.x, y: p.y, z: p.z || 0, r: p.r | 0, l: sh.lit && p.l ? 1 : 0, hp: sh.hp, w: sh.w, h: sh.h, span: sh.hp === 'string' && typeof houseSpan === 'function' ? houseSpan(p.v) : 0 } : null; }
  function wantOf(R, shell, pieces) { const P = _hsPaintParams(R); return { key: [R.slot, P.wall, P.floor, P.open].join('|'), slot: R.slot, wall: P.wall, floor: P.floor, shell: shell || HOUSE_SHELL, pieces: pieces.map(pieceRow).filter(Boolean) }; }
  function roomWant() { const R = _grm.R, H = _grm.S, carry = H.carry && H.carry.u; return wantOf(R, H.shell, H.pieces.filter(p => p.u !== carry && !(carry && H.carry.riders && H.carry.riders.has(p.u)))); }
  /** The same for a room of the house you are not in yet: it is made while the door swings. */
  function houseWant(R) { try { if (!R || !R.house) return null; const v = _hsView(); return v ? wantOf(R, houseShellFor(R.slot, v.rooms || {}), (v.pieces || []).filter(p => p.s === R.slot)) : null; } catch (e) { return null; } }
  /** Who is calling: at tea (94-garden-wonder-p3folk-6round.js), at a housewarming (94-garden-house-5warm.js). Sat down they are on their seat, looking into the room. */
  function callers(H) { const T = H.p3, L = []; if (T && T.V && !T.V.gone) L.push({ key: 'c-' + T.id, folk: T.id, x: T.V.x, y: T.V.y, pose: T.step === 'sit' && T.seat ? 'chair' : '', on: T.step === 'sit' && T.seat ? T.seat.p.u : null, yaw: T.step === 'sit' ? 0 : null }); if (H.warm) for (const v of H.warm.who) if (!v.gone) L.push({ key: 'c-' + v.c.id, folk: v.c.id, x: v.x, y: v.y }); return L; }
  function closeRoom() { try { V.inside.close(); } catch (e) { console.error('[garden 3D] room', e); } st.roomSig = ''; }
  function roomFrame(now) {
    const H = _grm.S, me = _grm.me; if (!me) return; const t = V.beat(now);
    const want = roomWant(), sig = JSON.stringify([want.key, want.pieces]); if (V.inside.on && (V.inside.sp || V.inside.slot !== want.slot)) closeRoom(); if (!V.inside.on) { V.inside.open(want); st.roomSig = sig; } else if (st.roomSig !== sig) { st.roomSig = sig; V.inside.sync(want); }
    let av = null; try { const w = profileWire(profileGet(), {}); av = w && w.avatar; } catch (e) { av = state.profile && state.profile.avatar; } const c = H.carry && H.carry.seen ? Object.assign(pieceRow(H.carry), { ok: H.carry.ok }) : H.stringing && H.stringing.row || null;
    V.inside.frame(V.dt, t, { me: Object.assign({ x: me.x, y: me.y, av, pose: me.pose || '', em: gardenRoomMove(me) }, _hsUseRow(H, H.use)), others: [..._grm.m.values()].map(Q => Object.assign({ key: 'f' + Q.w, x: Q.x, y: Q.y, av: Q.a, low: Q.low, pose: Date.now() < Q.until ? Q.pose || '' : '', em: gardenRoomMove(Q), held: Q.hold ? pieceRow({ u: 'h' + Q.w, d: Q.hold, x: Q.x, y: Q.y }) : null }, _hsUseRow(H, Q.use))).concat(callers(H)), carry: c, build: !!H.move, over: H.over || '', ptr: H.ptr, hour: V.hour == null ? hour() : V.hour, short: shortDay(st.s.model) }); tags(roomHead); V.draw();
  }
  function tick(now) { return V.beat(now); }
  function avatarNow() { try { const w = profileWire(profileGet(), {}); return w && w.avatar; } catch (e) { return state.profile && state.profile.avatar; } }
  /** The hidden rooms and the museum: their own row draws them, from the game's own room and state. */
  function specialFrame(now, R) {
    const P0 = keeper(), me = P0.me; if (!me) return; const t = tick(now), w = { id: R.id, R, S: P0.S || {} }; if (V.inside.on && (!V.inside.sp || V.inside.sp.id !== R.id)) closeRoom(); if (!V.inside.on && !V.inside.openSpecial(w)) { st.noRoom = R.id; st.spOk = false; return; }
    // whoever has a line out in this room's water faces its float with the rod up, you and your friends alike
    const row = (M, key, av) => { let P = null; try { P = P0 === _ee ? null : _grmPose(M); } catch (e) { P = null; } const A = M.me || typeof _gll === 'undefined' ? null : _gll.actors.get(M.w), F = M.me ? _gw.fishing : A && A.fish, out = F && F.state !== 'idle' && F.bx != null && _grwa.w && F.by >= _grwa.w.cy && F.by < _grwa.w.cy + GRW.rows ? F : null, at = out ? _grwRoomPt(_grwa.w, out.bx, out.by) : null; let p = P && P.pose || ''; if (/walk|run/.test(p)) p = ''; if (out && (!p || p === 'fish')) p = out.state === 'cast' ? 'cast' : (M.me ? _gw.reel : /reel|land|hook/.test(out.state)) ? 'reel' : 'fish';
      return { key, x: M.x, y: M.y, av, low: M.low, em: gardenRoomMove(M), pose: p, rod: !!(P && P.rod) || !!out, line: at ? { x: at.x, y: at.y, state: out.state } : null }; }, used = (q, id) => (id && (R.museum || R.two) && !q.line ? Object.assign(q, _p1twRow(w.S, id)) : q);
    V.inside.frameSpecial(V.dt, t, { me: used(row(me, 'me', avatarNow()), w.S.use), others: [...P0.m.values()].map(Q => used(row(Q, 'f' + Q.w, Q.a), Q.use)), hour: V.hour == null ? hour() : V.hour, short: shortDay(st.s.model) }, w); tags(roomHead); V.draw();
  }
  /** A press indoors, in the room's own pixels. */
  function roomPoint(cx, cy) { const b = boxOf(); if (V.inside.sp) return V.inside.pickSpecial(cx - b.left, cy - b.top); const H = _grm.S, sh = H && H.carry ? houseShape(gardenDecor(H.carry.d)) : null, q = V.inside.pick(cx - b.left, cy - b.top, sh ? sh.hp : H && H.stringing ? 'string' : ''); return { x: q.x, y: q.y, top: q.top }; }
  /** Which piece that press was on: undefined when this was not asked in 3D. */
  function roomHit(x, y) { const q = V.inside.sp ? null : V.inside.last; return q && Math.abs(q.x - x) < .6 && Math.abs(q.y - y) < .6 ? (q.piece == null ? null : _grm.S.pieces.find(p => p.u === q.piece) || null) : undefined; }
  /** Where a prompt for a thing hangs: a little over its top (a person's reach at most for tall things). */
  const tops = [{}, {}];
  function over(r) { const it = V.world.items.get('prop:' + (r.src || r.id)) || V.world.items.get('prop:' + r.id) || V.world.items.get('decor:' + r.id), h = it ? it.box.max.y - V.height(r.x, r.y) : r.carry ? .45 : 1; /* (the ground under a place that has not moved: looked up a few times a second) */ const T = (k, x, y) => { const q = tops[k]; if (V.lean && q.x === x && q.y === y && V.frame - q.f < 10 && V.frame >= q.f && !gardenFloorOn()) return q.h; q.x = x; q.y = y; q.f = V.frame; return (q.h = V.top(x, y)); }, q = V.project(r.x, r.y, Math.max(.35, Math.min(1.55, h)) + .16, T(0, r.x, r.y)), me = T(1, _gw.px, _gw.py), top = V.project(_gw.px, _gw.py, 1.55, me), foot = V.project(_gw.px, _gw.py, .1, me); if (q && !q.behind && top && Math.abs(q.x - top.x) < 130 && q.y > top.y && q.y < foot.y) q.y = top.y; const w = V.lean ? V.stage.w : st.host.clientWidth, h2 = V.lean ? V.stage.h : st.host.clientHeight; return top && !top.behind && (!q || q.behind || q.x < 20 || q.x > w - 20 || q.y < 44 || q.y > h2 - 60) ? top : q; }   // (never across your own face, and never at the edge of the picture for a thing that is not in it: over your head instead)
  /** What is under the pointer, as the game's own pick() reports it. */
  function pick(cx, cy) {
    const b = boxOf(), h = V.pick(cx - b.left, cy - b.top, V.actorBoxes()), w = GardenNative.world(); if (!h || h.kind === 'ground') return null;
    if (h.kind === 'pet') { const P = h.item.rec && h.item.rec.P; return P && P.node ? { kind: 'pet', node: P.node, depth: 1e6 } : null; } if (h.kind === 'folk') { const v = _vfr.V.get(h.id), S0 = v && v.S; return S0 ? { kind: 'sprite', id: S0.id, model: S0, depth: 1e6, node: S0.node || null } : null; }
    if (h.kind === 'friend') { const S0 = typeof gardenFriendSprite === 'function' && gardenFriendSprite(h.id); return S0 ? { kind: 'sprite', id: S0.id, model: S0, depth: 1e6, node: S0.node || null } : null; }
    if (h.kind === 'sprite') { const S0 = h.item.rec && h.item.rec.s; return S0 ? { kind: 'sprite', id: S0.id, model: S0, depth: 1e6, node: S0.node || null } : null; }
    const row = w.drawingOf(h.kind === 'prop' ? 'prop:' + h.id : h.kind + ':' + h.id); if (row) { const r = { ...row.metadata, depth: row.depth, record: row }; return { ...r, uid: r.uid || (r.model && r.model.uid), prop: r.kind === 'prop' ? r.id : null, land: null, ground: !!(r.model && r.model.def && r.model.def.layer === 'ground'), node: row.node || null }; }
    return h.kind === 'prop' ? { kind: 'prop', id: h.id, prop: h.id, land: null, depth: 1e6, node: null } : { kind: h.kind, uid: h.id, id: h.id, prop: null, land: null, depth: 1e6, node: null };
  }
  /** The thing under a point on the page (a prop, a person, a pet), or null. */
  function under(cx, cy) { const b = boxOf(), h = V.pick(cx - b.left, cy - b.top, V.actorBoxes()); return h && h.kind !== 'ground' ? h : null; }
  /** The world is being made and everything else had better wait (not while only the graphics card is at work). */
  const busy = () => !(st && (st.shown || V && V.waiting));
  /** The cover is still down over a garden that will be shown in 3D: nobody sees or touches anything yet. */
  const covered = () => !(st && st.shown);
  return { busy, covered, houseWant, country, cam, camZoom, camTurn: (a, b) => V.camTurn(a, b), camHome: () => V.camHome(), sees: (x, y, pad) => V.sees(x, y, pad), wanted, on, inside, under, gfx: () => V && V.stage && V.stage.r ? V.gfx : null, photo: (o) => V && V.photo ? V.photo.shoot(o) : Promise.resolve(null), roomPoint, roomHit, load, attach, detach, frame: (now) => { if (st && st.shown) frame(now); }, sync, point, project, over, pick, act: (p, s) => { if (on()) V.act(p, s); }, status: () => ({ wanted: wanted(), on: on(), failed }) };
})();
