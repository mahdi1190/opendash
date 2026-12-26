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
  function load() {
    if (V) return Promise.resolve(V); if (loading) return loading;
    loading = new Promise((done, bad) => { const el = document.createElement('script'); el.src = '/api/garden-3d.js'; el.onload = () => { el.remove(); try { V = window.Vale3DBoot(); done(V); } catch (e) { bad(e); } }; el.onerror = () => { el.remove(); bad(new Error('The 3D garden could not be loaded.')); }; document.head.appendChild(el); }).catch(e => { loading = null; throw e; });
    return loading;
  }
  function hostOf(s) { const h = document.createElement('div'); h.className = 'gd-v3'; h.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden'; s.host.appendChild(h); return h; }
  /** Called by the native runtime once its own game is ready, before it shows. Never throws: on any trouble the painted garden shows. */
  async function attach(s) {
    detach(); if (!wanted()) return false; const me = st = { s, dead: false, shown: false, key: '' };
    try { await load(); if (me.dead || s.dead) return false; me.host = hostOf(s); V.start(me.host, { season: s.model.season }); V.playing = true; V.syncWorld(s.model); frame(performance.now(), true); me.shown = true; me.lost = (e) => { e.preventDefault(); fail('the graphics card let go'); }; V.stage.r.domElement.addEventListener('webglcontextlost', me.lost); me.ro = new ResizeObserver(() => { if (!me.dead && V.stage.r) V.resize(); }); me.ro.observe(me.host); return true; }
    catch (e) { fail(e); return false; }
  }
  function fail(e) { console.error('[garden 3D]', e); failed = String(e && e.message || e); detach(); if (window.GardenNative && GardenNative.active()) { try { GardenNative.sync(); } catch (x) { /* painted garden */ } } }
  function detach() { const me = st; if (!me) return; st = null; me.dead = true; if (me.ro) me.ro.disconnect(); try { if (V && V.stage.r) { V.stage.r.domElement.removeEventListener('webglcontextlost', me.lost); V.stop(); } } catch (e) { /* gone */ } if (me.host) me.host.remove(); }
  function sync(m) { if (st && !st.dead && V && V.stage.r) { try { V.syncWorld(m); if (m && m.season && m.season !== V.stage.season) V.setSeason(m.season); } catch (e) { console.error('[garden 3D] sync', e); } } }
  const DIST = [8.5, 10.5, 13, 16, 20, 25, 32, 42];
  function hour() { const now = typeof _gdNow === 'function' ? _gdNow() : Date.now(); try { if (typeof _gsHour === 'function') return _gsHour(); } catch (e) { /* the clock */ } const d = new Date(now); return d.getHours() + d.getMinutes() / 60; }
  function shortDay(m) { const s = m && m.season; return s === 'winter' ? 1 : s === 'autumn' ? .55 : s === 'spring' ? .2 : 0; }
  function frame(now, snap) {
    const me = st; if (!me || me.dead || !V || !V.stage.r) return; const room = GardenNative.inRoom(); if (me.host.hidden !== room) me.host.hidden = room; if (room) return;
    const m = me.s.model, U = V.U; const p = _gdpPrefs(), c = GardenNative.world() && GardenNative.world().cameraControls ? GardenNative.world().cameraControls() : { mode: 'follow', zoom: 3 }, z = typeof c.zoom === 'number' ? c.zoom : 3;
    V.stage.cam.want = c.mode === 'fit' ? 78 : c.temporary ? (c.activity === 'fishing' ? 11 : 10) / Math.max(.5, z) : DIST[Math.max(0, Math.min(7, Math.round(z)))]; void p;
    const rain = m && m.rain || {}, fz = m && m.snow || {}; U.uWet.value += ((rain.now && !rain.snow ? 1 : 0) - U.uWet.value) * .02; const snow = Math.max(rain.snow ? .8 : 0, fz.lying || 0); U.uSnow.value = snap ? snow : U.uSnow.value + (snow - U.uSnow.value) * .01; U.uIce.value = m && m.season === 'winter' ? 1 : 0; V.stage.gloom = rain.now ? 1 : 0; V.weather = rain.now ? (rain.snow ? 'snow' : 'rain') : fz.falling ? 'snow' : '';
    V.setLight(V.hour == null ? hour() : V.hour, shortDay(m)); V.tick(now); const sc = V.cine, F = _gw.fishing && _gw.fishing.state !== 'idle' && _gw.fishing.bx != null ? _gw.fishing : null; if (sc) sc(V.dt); else { let x = _gw.px, y = _gw.py - .35; if (c.mode === 'fit') { x = 48; y = 50; } else if (F) { x = (x + F.bx) / 2; y = (y + F.by) / 2; } V.aim(x, y, V.dt, snap); } view(); hole(); V.draw();
  }
  /** The patch of land in view, in the painted garden's pixels: what the game asks before it wakes a bug or shows a sign. */
  function view() { const W = GARDEN_WORLD, S = V.stage, a = V.point(0, 0) || { x: 0, y: 0 }, b = V.point(S.w, 0) || a, d = V.point(S.w / 2, S.h) || a, x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.max(-6, Math.min(a.y, b.y)), C = _gw.cam; C.x = x0 * W.cellW; C.y = W.sky + y0 * W.cellH; C.w = Math.max(60, (x1 - x0) * W.cellW); C.h = C.vh = Math.max(60, (d.y - y0) * W.cellH); C.goal = C; }
  /** Whatever stands between the camera and you melts away round you. */
  function hole() { const S = V.stage, H = V.U.uHole.value, px = S.r.getPixelRatio() * (S.quality || 1), q = V.project(_gw.px, _gw.py, .75), at = V.U.uHead.value, d = S.camera.position.distanceTo(at), n = S.camera.near, f = S.camera.far, zz = d - .9; H.set(q.x * px, (S.h - q.y) * px, (1 / n - 1 / zz) / (1 / n - 1 / f), 118 * px * 13 / Math.max(9, S.cam.dist)); }
  const boxOf = () => (st.s.box || st.host).getBoundingClientRect();
  function point(cx, cy) { const b = boxOf(); return V.point(cx - b.left, cy - b.top) || { x: _gw.px, y: _gw.py }; }
  function project(x, y, lift) { return V.project(x, y, (lift || 0) / 42); }
  /** Where a prompt for a thing hangs: a little over its top (a person's reach at most for tall things). */
  function over(r) { const it = V.world.items.get('prop:' + (r.src || r.id)) || V.world.items.get('prop:' + r.id) || V.world.items.get('decor:' + r.id), h = it ? it.box.max.y - V.height(r.x, r.y) : r.carry ? .45 : 1; return V.project(r.x, r.y, Math.max(.35, Math.min(1.55, h)) + .16); }
  /** What is under the pointer, as the native runtime's pick() reports it. */
  function pick(cx, cy) {
    const b = boxOf(), h = V.pick(cx - b.left, cy - b.top, V.actorBoxes()), w = GardenNative.world(); if (!h || h.kind === 'ground') { const g = h && h.at; return g && w.pickFlat ? w.pickFlat(g.x, g.y) : null; }
    if (h.kind === 'pet') { const P = h.item.rec && h.item.rec.P; return P && P.node ? { kind: 'pet', node: P.node, depth: 1e6 } : null; } if (h.kind === 'folk') { const v = _vfr.V.get(h.id), S0 = v && v.S; return S0 ? { kind: 'sprite', id: S0.id, model: S0, depth: 1e6, node: S0.node || null } : null; }
    if (h.kind === 'sprite') { const S0 = h.item.rec && h.item.rec.s; return S0 ? { kind: 'sprite', id: S0.id, model: S0, depth: 1e6, node: S0.node || null } : null; }
    const row = w.drawingOf(h.kind === 'prop' ? 'prop:' + h.id : h.kind + ':' + h.id); if (row) { const r = { ...row.metadata, depth: row.depth, record: row }; return { ...r, uid: r.uid || (r.model && r.model.uid), prop: r.kind === 'prop' ? r.id : null, land: null, ground: !!(r.model && r.model.def && r.model.def.layer === 'ground'), node: row.node || null }; }
    return h.kind === 'prop' ? { kind: 'prop', id: h.id, prop: h.id, land: null, depth: 1e6, node: null } : { kind: h.kind, uid: h.id, id: h.id, prop: null, land: null, depth: 1e6, node: null };
  }
  return { wanted, on, load, attach, detach, frame, sync, point, project, over, pick, act: (p, s) => { if (on()) V.act(p, s); }, status: () => ({ wanted: wanted(), on: on(), failed }) };
})();
