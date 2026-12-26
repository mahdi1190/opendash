/* ============================================================
   OUT ON THE WATER, the slipway and your little boat (FUN-ROADMAP Phase 4, step 1).
   Any thing of the kind `slipway` (94-garden-zz-7act-0kinds.js; placed in assets/garden/vale-sea.json) is a slipway: laid stone down
   into the water, the old dinghy on her cradle at its head, a weathervane on its post, Pip's chalk list on a slate. Any `seamark` is a
   bell buoy in the swell band. Both are painted by GardenPaintedProps (their kind's paint), drawn into the bank and the sea (rule 13).
     Look at the old dinghy       Pip's list: what she needs next, and what you have
     Mend her                     each stage once (patch the hull; step a mast and bend on a sail; the keel waits for the open sea),
                                  paid through the garden's own ledger, with Undo
     Paint her                    her hull, sail, motif and pennant, and her name (the first four of each are free)
     Push her off                 down the ramp and away (94-garden-zz-9sea-1boat.js)
   The sea's edges: the swell band (white caps along the open-sea edge) and the boom (floats on a rope across the still water's outlet),
   so every stop on the water is seen (rule 15).
   ============================================================ */
const _gsy = { card: null, edges: null, edgeKey: '', bellT: 0 };
/** Your slipway's boat, or (on a visit) your friend's: { visit, live, stage, look, out, name }. */
function _gseaSlipState() {
  let m = null; try { m = gardenHere(); } catch (e) { m = null; }
  const out = typeof gardenSeaBoatOut === 'function' && gardenSeaBoatOut('dinghy');
  if (m && m.visit) {
    let s = null; try { s = typeof _gdvSnap === 'function' ? _gdvSnap() : null; } catch (e) { s = null; }
    const b = s && s.sea && Array.isArray(s.sea.b) ? s.sea.b : null, live = typeof _glvLive === 'function' && _glvLive();
    return { visit: true, live, stage: b ? b[0] : 0, look: b ? { stage: b[0], hull: b[1], sail: b[2], motif: b[3], flag: b[4], name: (s.sea.n || '') } : { stage: 0, hull: 0, sail: 0, motif: 0, flag: 0, name: '' }, out, who: (m.visit && m.visit.name) || 'your friend' };
  }
  return { visit: false, live: true, stage: gardenSeaStage(), look: gardenSeaLook(), out };
}

/* ---------- the painters ---------- */
(function () {
  const GP = window.GardenPaintedProps; if (!GP || !GP.paintTable || !GP.kit) return;
  const K = GP.kit, { rng, hash } = K, { STONE, OAK, IRON, MOSS } = K.PALETTE;
  const H = () => (typeof GARDEN_H === 'number' ? GARDEN_H : 41.44);
  const SQ = () => GARDEN_WORLD.cellH / GARDEN_WORLD.cellW;
  /** A point of the slipway's plane (along: towards the water, cells; across: cells; z: px up) in px round its foot. */
  const Q = (fr, along, across, z) => { const fx = Math.cos(fr), fy = Math.sin(fr), cx = -fy, cy = fx, Wc = GARDEN_WORLD.cellW; return [(along * fx + across * cx) * Wc, (along * fy + across * cy) * Wc * SQ() - (z || 0)]; };
  const poly = (pts) => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
  const front = (prop) => { try { const t = gardenAffordThings().find(q => q.id === prop.id); return t && t.front != null ? t.front : 90; } catch (e) { return 90; } };
  const parse = (more) => { const p = String(more || '').split('|'); return { stage: Number(p[1]) || 0, front: Number(p[2]) || 90, hull: Number(p[3]) || 0, motif: Number(p[4]) || 0, flag: Number(p[5]) || 0, sail: Number(p[6]) || 0 }; };
  /** The ramp, its cradle, the vane's post, Pip's slate: everything that stays (the boat on her cradle and the vane's arrow are live parts). */
  GP.paintTable['sight:slipway'] = {
    box: [-150, -150, 150, 110],
    sig: (prop) => { const S = _gseaSlipState(), L = S.look || {}, hold = _gsy.hold && performance.now() < _gsy.hold.until ? _gsy.hold.n : S.stage; return '|' + hold + '|' + front(prop) + '|' + (L.hull || 0) + '|' + (L.motif || 0) + '|' + (L.flag || 0) + '|' + (L.sail || 0); },
    draw(B, o) {
      const st = parse(o.more), fr = st.front * Math.PI / 180, r = rng(hash('slipway|' + (o.prop && o.prop.id))), s = o.season || 'summer', Hh = H();
      const head = -1.05, end = 1.85, hw = 0.7;
      // the ground at its head: worn earth and shingle where it meets the quay, a soft contact shadow
      B.f(poly([Q(fr, head - 0.35, -hw - 0.5), Q(fr, head - 0.35, hw + 0.5), Q(fr, 0.05, hw + 0.55), Q(fr, 0.05, -hw - 0.55)]), 'rgba(96,82,58,.32)');
      // the submerged part first: laid stone under the water, weed below the tide line, fading into the bay
      const wet = poly([Q(fr, 0, -hw, -1), Q(fr, 0, hw, -1), Q(fr, end * 0.55, hw * 0.98, -Hh * 0.06), Q(fr, end, hw * 0.7, -Hh * 0.12), Q(fr, end, -hw * 0.7, -Hh * 0.12), Q(fr, end * 0.55, -hw * 0.98, -Hh * 0.06)]);
      B.cx.save(); B.cx.filter = 'blur(2.2px)';
      B.f(wet, B.lin(0, Q(fr, 0, 0)[1], 0, Q(fr, end, 0)[1], [[0, 'rgba(116,132,120,.62)'], [0.55, 'rgba(84,116,112,.4)'], [1, 'rgba(70,110,116,0)']]));
      B.cx.restore();
      for (let a = 0.12; a < end * 0.8; a += 0.2) { const k = a / end; B.s(poly([Q(fr, a, -hw * (0.94 - k * 0.3), -k * Hh * 0.12), Q(fr, a, hw * (0.94 - k * 0.3), -k * Hh * 0.12)]).replace(/Z$/, ''), '#3e5a58', 0.7, 0.42 * (1 - k) * (1 - k)); }
      for (let i = 0; i < 26; i++) { const a = r() * 0.7, c = (r() - 0.5) * hw * 1.9, p = Q(fr, a, c, -1); B.f(B.ell(p[0], p[1], 2.2 + r() * 2.4, 1 + r()), r() < 0.5 ? '#4e5e2a' : '#6a7a34', 0.75); }
      B.cx.save(); B.cx.filter = 'blur(1.5px)'; B.f(wet, B.lin(0, Q(fr, 0, 0)[1], 0, Q(fr, end, 0)[1] + 1, [[0, 'rgba(120,170,176,.08)'], [1, 'rgba(70,120,130,.3)']])); B.cx.restore();
      for (const a of [0.45, 0.95, 1.4]) { const p = Q(fr, a, 0, -1); B.s(B.ell(p[0], p[1], 14 - a * 3, 2.2), '#e8f4f4', 0.7, 0.28); }   // (rings where the ramp shallows the water)
      // the dry ramp: granite setts in courses across it, two worn ruts along it, kerb stones each side
      const ramp = [Q(fr, head, -hw, Hh * 0.14), Q(fr, head, hw, Hh * 0.14), Q(fr, 0, hw, 0), Q(fr, 0, -hw, 0)];
      B.f(poly(ramp), STONE[1]);
      for (let row = 0, a = head; a < -0.02; a += 0.17, row++) {
        const z = (a / head) * Hh * 0.14, n = 5;
        for (let i = 0; i < n; i++) { const c0 = -hw + (i + (row % 2) * 0.5) * (2 * hw / n), c1 = Math.min(hw, c0 + 2 * hw / n - 0.04); if (c0 >= hw - 0.05) continue; const pts = [Q(fr, a + 0.015, Math.max(-hw, c0) + 0.02, z), Q(fr, a + 0.015, c1, z), Q(fr, a + 0.155, c1, z - Hh * 0.02), Q(fr, a + 0.155, Math.max(-hw, c0) + 0.02, z - Hh * 0.02)]; B.f(poly(pts), [STONE[0], STONE[1], STONE[2], '#b4ab94'][(i + row * 3) % 4]).s(poly([pts[0], pts[1]]).replace(/Z$/, ''), '#efe8d4', 0.6, 0.55); }
      }
      for (const c of [-0.26, 0.26]) B.s(poly([Q(fr, head + 0.05, c, Hh * 0.13), Q(fr, -0.02, c, 0)]).replace(/Z$/, ''), '#8a8270', 2.4, 0.4);
      for (const c of [-hw, hw]) B.s(poly([Q(fr, head, c, Hh * 0.15), Q(fr, 0.25, c, -2)]).replace(/Z$/, ''), STONE[3], 2.6, 0.9);
      // the tide line: a dark wet band and weed at the lip, a lace of foam
      B.s(poly([Q(fr, 0, -hw - 0.1, 0), Q(fr, 0, hw + 0.1, 0)]).replace(/Z$/, ''), '#3a4a30', 2.2, 0.55).s(poly([Q(fr, 0.06, -hw, -1), Q(fr, 0.06, hw, -1)]).replace(/Z$/, ''), '#ffffff', 1.1, 0.5);
      // the cradle: two oak chocks across the ramp (she rests on them; out, they stand empty)
      for (const a of [-0.62, 0.18]) { const p0 = Q(fr, a, -0.32, Hh * 0.1), p1 = Q(fr, a, 0.32, Hh * 0.1); B.f(poly([Q(fr, a - 0.06, -0.34, Hh * 0.02), Q(fr, a + 0.06, -0.34, Hh * 0.02), Q(fr, a + 0.06, 0.34, Hh * 0.02), Q(fr, a - 0.06, 0.34, Hh * 0.02)]), OAK[3], 0.5); B.s(`M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`, OAK[1], 4.2).s(`M${p0[0].toFixed(1)} ${(p0[1] - 1.4).toFixed(1)}L${p1[0].toFixed(1)} ${(p1[1] - 1.4).toFixed(1)}`, OAK[2], 1.2, 0.8); }
      // the vane's post at the ramp's head (its arrow turns with the wind: a live part), tufts round its foot
      { const p = Q(fr, head - 0.12, -hw - 0.42), top = p[1] - Hh * 1.8; B.shadow(p[0] + 2, p[1] + 1, 6, 2, 0.3); B.post(p[0], top, p[1], 3, OAK); B.s(`M${p[0] - 7} ${top + 6}h14M${p[0]} ${top - 1}v14`, IRON[0], 1, 0.9); for (const [t, dx, dy] of [['N', 0, -3], ['S', 0, 16], ['E', 9, 7], ['W', -9, 7]]) B.text(t, p[0] + dx, top + dy, 4, '#2a2e30', 'Georgia, serif', 'bold'); B.tufts(r, p[0], p[1] + 1, 10, 6, s); }
      // Pip's slate leaned on a crate by the cradle: a chalk list, and a pot of pitch with its brush
      { const p = Q(fr, head - 0.12, -hw - 0.42), y = p[1] - Hh * 0.95; B.s(`M${p[0] - 5} ${y - 1}l5 -4l5 4`, '#8a7454', 0.6, 0.9); B.f(B.rr(p[0] - 7, y, 14, 16, 1), '#3a3e40').s(B.rr(p[0] - 7, y, 14, 16, 1), OAK[0], 1.2); for (let i = 0; i < 4; i++) B.s(`M${p[0] - 4.6} ${y + 3.6 + i * 3.4}h${5 + (i * 37) % 4}`, '#e8e4da', 0.7, 0.85); B.s(`M${p[0] + 2.6} ${y + 3.6}l1.2 1.2l2 -2.4`, '#e8e4da', 0.6, 0.8); }   // (Pip's chalk list, hung on the vane's post)
      { const p = Q(fr, -0.22, -hw - 0.3); B.shadow(p[0], p[1] + 1, 6, 2, 0.3); B.f(B.rr(p[0] - 4.4, p[1] - 7, 8.8, 7, 1), '#2e2a26').f(B.ell(p[0], p[1] - 7, 4.4, 1.5), '#141210'); if (st.stage >= 1) B.s(`M${p[0] + 1.4} ${p[1] - 7}l3.4 -6`, OAK[0], 1.1); }
      // a coil of rope, shingle and weed where the ramp meets the bank
      { const p = Q(fr, -0.15, hw + 0.4); for (let k = 0; k < 3; k++) B.s(B.ell(p[0], p[1] - 1 - k * 0.8, 5 - k, 1.8 - k * 0.3), k ? '#c8a874' : '#a88a54', 1.4); }
      for (let i = 0; i < 18; i++) { const a = -0.1 + r() * 0.3, c = (r() < 0.5 ? -1 : 1) * (hw + 0.05 + r() * 0.35), p = Q(fr, a, c, 0); B.f(B.ell(p[0], p[1], 1.2 + r() * 1.4, 0.8 + r() * 0.6), ['#a89c88', '#8c8474', '#c2b8a4', '#f2ebdc'][Math.floor(r() * 4)], 0.9); }
      for (const c of [-hw - 0.2, hw + 0.2]) { const p = Q(fr, head + 0.4, c); B.tufts(r, p[0], p[1], 12, 7, s); }
      if (s === 'spring' || s === 'summer') { const p = Q(fr, head - 0.1, hw + 0.25); B.flowers(r, p[0], p[1], 14, 4, ['#f4f2ec', '#f2c84a']); }
    },
    // the live parts: the boat on her cradle (shown while she is home), the vane's arrow into the wind, a crab by the old wreck
    extra(scene, h, fx, foot, o) {
      const st = parse(o.more), fr = st.front * Math.PI / 180, sc = o.scale || 1, Hh = H();
      const boatKey = K.bake(scene, 'sea-cradle|' + st.stage + '|' + st.front + '|' + st.hull + '.' + st.motif + '.' + st.flag + '.' + st.sail, [-80, -110, 80, 60], (B) => _gsyCradleBoat(B, st, fr));
      if (boatKey) {
        const at = Q(fr, -0.02, 0, Hh * 0.1), im = h.add(K.image(scene, boatKey, fx + at[0] * sc, foot + at[1] * sc));
        if (im) { if (sc !== 1) im.setScale(im.scaleX * sc); let seen = -1; h.move(im, (node) => { const out = typeof gardenSeaBoatOut === 'function' && gardenSeaBoatOut('dinghy') ? 0 : 1; if (out !== seen) { const first = seen < 0; seen = out; node.setVisible(!!out); if (!first) { try { if (h.rootNode && h.rootNode._uncache) h.rootNode._uncache(false, true); } catch (e) { /* drawn as it is: a picture kept as a texture is let go, so she leaves her cradle on the screen too */ } } } }); }
      }
      const vk = K.bake(scene, 'sea-vane-arrow', [-12, -4, 12, 4], (B) => { B.f('M-10 0L6 -2.4L6 -3.6L11 0L6 3.6L6 2.4Z', IRON[0]).f('M-11 -3L-7 0L-11 3Z', IRON[1]).f('M-9 -0.6L6 -1.6', '#7a8488', 0.8); });
      if (vk) {
        const p = Q(fr, -1.17, -1.12), im = h.add(K.image(scene, vk, fx + p[0] * sc, foot + (p[1] - Hh * 1.8 + 6) * sc));
        if (im) { const s0 = im.scaleX * sc, ys = im.scaleY * sc; h.move(im, (node, t, motion) => { let w = null; try { w = gardenSeaWind(); } catch (e) { w = null; } if (!w) return; const a = (w.from + (motion && !w.fog ? Math.sin(t * 1.7) * 6 * w.k : 0)) * Math.PI / 180, x = Math.cos(a), y = Math.sin(a) * SQ(); node.setRotation(Math.atan2(y, x)); node.setScale(s0 * Math.max(0.25, Math.hypot(x, y)), ys); }); }
      }
      if (st.stage === 0) {   // a crab under her bow, sidling out and back
        const ck = K.bake(scene, 'sea-crab', [-6, -4, 6, 3], (B) => { B.f(B.ell(0, 0, 4, 2.4), '#c8582a').f(B.ell(-0.6, -0.6, 2.4, 1.2), '#e8784a', 0.8); B.s('M-4 1l-2 1.6M4 1l2 1.6M-3 1.6l-1.4 1.6M3 1.6l1.4 1.6', '#a8401c', 0.8); B.f(B.circ(-5, -1.4, 1.2), '#c8582a').f(B.circ(5, -1.4, 1.2), '#c8582a'); B.f(B.circ(-1.2, -2.2, 0.5), '#1a1a1a').f(B.circ(1.2, -2.2, 0.5), '#1a1a1a'); });
        const p = Q(fr, 0.7, 0.28, 0); const im = ck && h.add(K.image(scene, ck, fx + p[0] * sc, foot + p[1] * sc));
        if (im) { const x0 = im.x; h.move(im, (node, t, motion) => { if (motion) node.x = x0 + Math.sin(t * 0.7) * 6 * sc + Math.sin(t * 5.3) * 0.6; }); }
      }
    },
  };
  /** The boat on her cradle at a slipway: the old wreck upside down (stage 0), mended and right way up after, her mast stepped at 2. */
  function _gsyCradleBoat(B, st, fr) {
    const T = GARDEN_BOATS.dinghy, Hh = H(), look = { stage: st.stage, hull: st.hull, sail: st.sail, motif: st.motif, flag: st.flag };
    if (st.stage >= 1) {
      B.shadow(0, 4, 46, 9, 0.3);
      _gseaPaintHull(B, T, look, fr, 'back'); _gseaPaintHull(B, T, look, fr, 'front');
      if (st.stage >= 2) {   // the mast stepped, the sail furled along its boom
        const a = fr, mu = T.mastAt * T.L * Hh, fb = T.fb * Hh, M0 = _gseaP(T, a, mu, 0, fb * 0.4), Mt = _gseaP(T, a, mu, 0, fb + T.mast * Hh), Mb = _gseaP(T, a, mu, 0, fb + 0.42 * Hh), Be = _gseaP(T, a, mu - T.boom * Hh, 0, fb + 0.42 * Hh);
        const col = (GARDEN_BOAT_LOOKS.sail[st.sail] || GARDEN_BOAT_LOOKS.sail[0]).c;
        B.s(`M${M0[0]} ${M0[1]}L${Mt[0]} ${Mt[1]}`, '#6e4c2c', 2.4).s(`M${M0[0] - 0.7} ${M0[1]}L${Mt[0] - 0.7} ${Mt[1]}`, '#c8a070', 0.7, 0.8);
        B.f(`M${Mb[0]} ${Mb[1] - 4}L${Be[0]} ${Be[1] - 2.6}L${Be[0]} ${Be[1] + 0.6}L${Mb[0]} ${Mb[1] + 0.8}Z`, col).s(`M${Mb[0]} ${Mb[1]}L${Be[0]} ${Be[1]}`, '#6a4426', 1.6);
        for (let k = 1; k < 4; k++) { const x = Mb[0] + (Be[0] - Mb[0]) * k / 4, y = Mb[1] + (Be[1] - Mb[1]) * k / 4; B.s(`M${x} ${y - 3.6}v4.2`, '#b8a888', 0.7, 0.8); }
        B.f(`M${Mt[0]} ${Mt[1]}l9 2l-9 2z`, GARDEN_BOAT_LOOKS.flag[st.flag] || '#d8452a');
      }
      return;
    }
    // stage 0: the old dinghy upside down on the chocks, her bottom grey with old paint, weed along her keel
    const a = fr, L = T.L * Hh, Bm = T.B * Hh, ring = (kl, kb, z) => _gseaRing(T, a, kl, kb, z, 14);
    const lip = ring(1, 1, Hh * 0.12), keel = ring(0.86, 0.22, T.fb * Hh + Hh * 0.22), sil = _gseaChains(lip.concat(keel)), lo = _gseaChains(lip).lower;
    B.shadow(0, 5, 46, 9, 0.34);
    B.f(_gseaD(lip.map(p => [p[0], p[1] + 3])), 'rgba(20,16,10,.42)');   // (the dark gap under her gunwale)
    const top = Math.min(...keel.map(p => p[1])), bot = Math.max(...lip.map(p => p[1]));
    B.f(_gseaD(sil.lower.concat(sil.upper.slice().reverse()), true), B.lin(0, top, 0, bot, [[0, '#9a9a8c'], [0.5, '#7a7a6c'], [1, '#56564a']]));
    const old = (GARDEN_BOAT_LOOKS.hull[st.hull] || GARDEN_BOAT_LOOKS.hull[0]).c, r = rng(hash('wreck'));
    for (let i = 0; i < 16; i++) { const p = sil.lower[Math.floor(r() * sil.lower.length)] || [0, 0], q = [p[0] * (0.5 + r() * 0.45), p[1] + (top - p[1]) * r() * 0.8]; B.f(B.ell(q[0], q[1], 3 + r() * 5, 1.4 + r() * 1.6), old, 0.55); }   // (flakes of her old paint)
    for (const q of [0.33, 0.66]) { const ch = lo.map(p => [p[0], p[1] + (_gseaChainY(sil.upper, p[0]) - p[1]) * q]); B.s(_gseaD(ch), '#46463c', 0.8, 0.6); }
    const k0 = _gseaP(T, a, -L * 0.45, 0, T.fb * Hh + Hh * 0.2), k1 = _gseaP(T, a, L * 0.48, 0, T.fb * Hh + Hh * 0.1);
    B.s(`M${k0[0]} ${k0[1]}L${k1[0]} ${k1[1]}`, '#3e3a30', 2.6).s(`M${k0[0]} ${k0[1] + 1.4}L${k1[0]} ${k1[1] + 1.4}`, '#4e6a2a', 2.2, 0.85);
    for (let i = 0; i < 10; i++) { const t = r(), x = k0[0] + (k1[0] - k0[0]) * t, y = k0[1] + (k1[1] - k0[1]) * t; B.f(B.ell(x + (r() - 0.5) * 6, y + 2 + r() * 3, 1.6 + r() * 2, 0.9), r() < 0.5 ? '#5a7a2e' : '#3e5a24', 0.85); }
    for (let i = 0; i < 12; i++) { const p = sil.lower[Math.floor(r() * sil.lower.length)] || [0, 0]; B.f(B.circ(p[0] * (0.7 + r() * 0.25), p[1] - 1 - r() * 4, 0.7), '#e8e4d8', 0.8); }   // (barnacles)
    B.s(_gseaD(lo), '#3a3a30', 1.4, 0.7);
  }
  /** A bell buoy: the water round it (still), the buoy itself bobbing on the swell (a live part), its bell. */
  GP.paintTable['sight:seamark'] = {
    box: [-46, -20, 46, 26],
    draw(B, o) {
      B.f(B.ell(0, 4, 26, 7), 'rgba(16,44,60,.32)').s(B.ell(0, 4, 30, 8.4), '#f2f8f8', 1.1, 0.5).s(B.ell(0, 5, 38, 10.6), '#f2f8f8', 0.7, 0.25);
      B.f(B.ell(-14, 6, 6, 1.4), '#ffffff', 0.45).f(B.ell(16, 7, 5, 1.2), '#ffffff', 0.4);
    },
    extra(scene, h, fx, foot, o) {
      const sc = o.scale || 1, Hh = H();
      const key = K.bake(scene, 'sea-buoy', [-22, -Math.ceil(Hh * 1.3) - 6, 22, 10], (B) => {
        const top = -Hh * 1.2, w = Hh * 0.32;
        // the can: red iron, lit on the west, a band of weed and rust at the waterline
        B.f(`M${-w} 2L${-w * 0.92} ${top * 0.5}H${w * 0.92}L${w} 2Z`, B.lin(-w, 0, w, 0, [[0, '#e05a44'], [0.35, '#c8392a'], [0.75, '#962418'], [1, '#6a160e']]));
        B.f(B.ell(0, top * 0.5, w * 0.92, w * 0.28), '#a82c1e').f(B.ell(0, 2, w, w * 0.3), '#4a5a2a');
        B.f(`M${-w} 2L${-w} -3Q0 -1 ${w} -3L${w} 2Z`, '#3e4e24', 0.9);
        for (let i = 0; i < 7; i++) B.f(B.ell(-w + 2 + i * w / 3.4, 1 + (i % 2), 1.6, 2.4), i % 2 ? '#5a7a2e' : '#2e4220', 0.9);
        B.s(`M${-w * 0.5} ${top * 0.44}V-4`, '#f4a890', 0.8, 0.5);
        // the cage on top, the bell hanging in it, a cone for its topmark
        const c0 = top * 0.5, c1 = top * 0.94;
        for (const x of [-w * 0.7, 0, w * 0.7]) B.s(`M${x} ${c0}L${x * 0.6} ${c1}`, IRON[0], 1.2);
        B.s(`M${-w * 0.66} ${c0 + (c1 - c0) * 0.35}H${w * 0.66}M${-w * 0.5} ${c1}H${w * 0.5}`, IRON[0], 1);
        B.f(`M-4 ${c1 + 9}Q-4.4 ${c1 + 2.6} 0 ${c1 + 2.2}Q4.4 ${c1 + 2.6} 4 ${c1 + 9}Z`, '#c8a040').f(B.ell(0, c1 + 9, 4.2, 1.2), '#8a6a1e').f(B.circ(-1.2, c1 + 4.4, 0.9), '#f4e0a0', 0.8);
        B.f(`M-6 ${c1}L0 ${top - 9}L6 ${c1}Z`, '#c8392a').f(`M-6 ${c1}L0 ${top - 9}L-1 ${c1}Z`, '#e86a54', 0.7);
      });
      if (!key) return;
      const im = h.add(K.image(scene, key, fx, foot - 2 * sc)); if (!im) return;
      if (sc !== 1) im.setScale(im.scaleX * sc);
      const y0 = im.y, ph = (fx * 0.013) % 6.28;
      h.move(im, (node, t, motion) => { if (!motion) return; node.y = y0 + Math.sin(t * 1.3 + ph) * 2.2 * sc; node.setRotation(Math.sin(t * 0.9 + ph) * 0.07); });
    },
  };
})();
/* The cradle stops the feet (the boat on it, or its empty chocks): a box along the ramp's head, by the thing's own front. */
if (typeof gardenActThingSolids === 'function') {
  const _gsySol0 = gardenActThingSolids;
  gardenActThingSolids = function () {   // eslint-disable-line no-func-assign
    const out = _gsySol0();
    try { for (const t of gardenAffordThings()) { if (t.src !== 'thing' || t.kind !== 'slipway') continue; const fr = (t.front == null ? 90 : t.front) * Math.PI / 180, fx = Math.cos(fr), fy = Math.sin(fr), pts = [[-0.98, -0.34], [-0.98, 0.34], [-0.06, 0.34], [-0.06, -0.34]].map(([a, c]) => [t.x + a * fx - c * fy, t.y + a * fy + c * fx]); out.push({ x0: Math.min(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), x1: Math.max(...pts.map(p => p[0])), y1: Math.max(...pts.map(p => p[1])), src: 'the slipway cradle [thing:' + t.id + ']' }); } } catch (e) { /* none */ }
    return out;
  };
}

/* ---------- Pip's list: what she needs, mending her, painting her ---------- */
/** What a stage costs and whether you have it: { ok, why, have }. */
function _gsyCan(S) {
  const m = gardenModel(), w = m.wallet, t = gardenHas('mat:timber'), s = gardenHas('mat:stone');
  const have = `You have ${t} timber${S.stone ? ', ' + s + ' stone' : ''} and ${w.coins} coins.`;
  if (S.later) return { ok: false, why: 'One day, when the open sea calls.', have };
  if ((S.level || 1) > m.level.level) return { ok: false, why: `Your garden needs to be level ${S.level} first.`, have };
  const short = []; if (t < S.timber) short.push((S.timber - t) + ' more timber'); if (s < S.stone) short.push((S.stone - s) + ' more stone'); if (w.coins < S.coins) short.push((S.coins - w.coins) + ' more coins');
  return short.length ? { ok: false, why: 'You need ' + short.join(' and ') + '.', have } : { ok: true, why: '', have };
}
/** Mend her to the next stage: the materials and coins in one line of the ledger (Undo takes it back), a little XP, the journal's line. */
function gardenSeaMend(n) {
  const S = GARDEN_BOAT_STAGES[n]; if (!S || S.later || gardenSeaStage() !== n - 1) return _gdNo('Not yet.');
  const c = _gsyCan(S); if (!c.ok) return _gdNo(c.why);
  const m = gardenModel(), g = _gdG(), lk = 'b.' + m.today + '.' + _gdUid(''), mark = _gdMark([['led', lk]]);
  const items = { [S.item]: 1 }; if (S.timber) items['mat:timber'] = -S.timber; if (S.stone) items['mat:stone'] = -S.stone;
  g.led[lk] = { d: m.today, k: 'b', c: _gdCost(S.coins), i: items, x: 10, n: 1 };
  _gsy.hold = { n: n - 1, until: performance.now() + (_gaMotion() ? 3000 : 100) };   // (the slipway shows her as she was until the hammering is done)
  try { _gdEmit('buy', { item: S.item, n: 1 }); } catch (e) { /* fine */ }
  return _gdDone(S.done, 'mending the little boat', mark, { icon: 'hammer' });
}
/** The card at the slipway: Pip's chalk list (yours), or your friend's boat (theirs). */
function _gsyCard(spot) {
  const S = _gseaSlipState(), at = spot && spot.stand ? spot.stand : { x: _gw.px, y: _gw.py };
  if (S.visit) {
    const nm = S.look && S.look.name ? 'the ' + S.look.name : 'their little boat';
    wdTalk({ name: S.who + '’s slipway', at, lines: [S.stage >= 1 ? `${S.who} keeps ${nm} here.` + (S.live ? ' Push her off if you like: friends share the boats.' : ' Sail her with them when they are in.') : `An old dinghy, upside down on her cradle. ${S.who} has not mended her yet.`], actions: S.stage >= 1 && S.live && !S.out ? [{ label: 'Push her off', primary: true, run: () => { wdTalkClose(true); gardenSeaLaunch(spot); } }] : [], bye: 'Leave her' });
    return true;
  }
  const n = S.stage + 1, next = GARDEN_BOAT_STAGES[n], lines = [], acts = [];
  if (S.stage === 0) lines.push('An old clinker dinghy, upside down on the slipway, weed along her keel. A crab lives under her bow. Pip has chalked a list on the slate: "' + next.says + '"');
  else lines.push((S.look.name ? 'The ' + S.look.name + ', your little boat.' : 'Your little boat.') + (next && !next.later ? ' Next on Pip’s list: ' + next.says.charAt(0).toLowerCase() + next.says.slice(1) : next ? ' ' + next.says + ' (later, out on the open sea).' : ''));
  if (typeof gpGet === 'function' && (Number(gpGet('sea.story.seal', 0)) | 0) === 1) { lines.push('Pip looks up from the tar pot. “A young seal caught in old net, out on the Seal Skerry? Poor thing. I’ll come out with you next time you sail there, and hold it still while you cut.”'); try { if (typeof gardenSeaSet === 'function') gardenSeaSet('sea.story.seal', 2); } catch (e) { /* said again next time */ } }   // (step 2: the young seal in the net, 94-garden-zz-9sea-5isles.js)
  if (next && !next.later) { const c = _gsyCan(next); lines[0] += ' ' + c.have; acts.push({ label: S.stage === 0 ? 'Mend her' : next.name, primary: c.ok, run: (T) => { const r = gardenSeaMend(n); if (!r.ok) { T.say(r.msg + ' ' + _gsyCan(next).have, T.o.actions); return; } wdTalkClose(true); _gsyMendShow(spot, next); } }); }
  if (S.stage >= 1) { acts.push({ label: 'Paint her', run: () => { wdTalkClose(true); gardenSeaPaintCard(); } }); if (!S.out) acts.push({ label: 'Push her off', primary: !next || next.later || !_gsyCan(next).ok, run: () => { wdTalkClose(true); gardenSeaLaunch(spot); } }); }
  wdTalk({ name: S.stage === 0 ? 'The old dinghy' : 'Your little boat', at, lines, actions: acts, bye: 'Not now' });
  return true;
}
/** After paying: three seconds of hammering and tar, then she is what she is now. */
function _gsyMendShow(spot, S) {
  try { _gsy.bypass = true; if (typeof gartActRun === 'function') gartActRun('mend', spot); } catch (e) { /* the work is done all the same */ } finally { _gsy.bypass = false; }
  try { if (window.GardenNative && GardenNative.sync) setTimeout(() => { try { GardenNative.sync(gardenHere()); } catch (e) { /* drawn next time */ } }, 3100); } catch (e) { /* fine */ }
  setTimeout(() => { try { if (S.n === 1) _gaFirst({ id: 'mend', row: GARDEN_ACTS.mend }); gardenMessage(S.done, { ms: 5200 }); gardenSfx('cheer'); if (typeof _ga !== 'undefined') { _ga.near = null; _ga.t = 0; } } catch (e) { /* fine */ } }, _gaMotion() ? 3100 : 200);
}
/** Push her off: from behind her stern at the ramp's head, down the ramp and away. */
function gardenSeaLaunch(spot) {
  const S = _gseaSlipState();
  if (S.out) { gardenMessage('She is out on the water already.'); return false; }
  if (S.stage < 1) { _gsyCard(spot); return false; }
  if (S.visit && !S.live) { gardenMessage('Sail her with them when they are in.'); return false; }
  const go = () => { if (!gardenSeaBoard('dinghy')) gardenMessage('She will not go just now.'); };
  const stand = spot && spot.stand;
  if (stand && Math.hypot(stand.x - _gw.px, stand.y - _gw.py) > 0.7 && gardenWalkToPoint(stand, (ok) => { if (ok !== false) go(); }, { radius: 1.2 })) return true;
  go(); return true;
}

/* ---------- painting her: hull, sail, motif, pennant and her name ---------- */
function gardenSeaPaintCard() {
  const L0 = gardenSeaLook(), sel = { h: L0.hull, s: L0.sail, m: L0.motif, f: L0.flag, n: L0.name };
  const preview = () => { const H = GARDEN_BOAT_LOOKS.hull[sel.h], S = GARDEN_BOAT_LOOKS.sail[sel.s], F = GARDEN_BOAT_LOOKS.flag[sel.f]; return `<svg viewBox="-70 -96 140 112" width="210" height="168" aria-hidden="true"><ellipse cx="0" cy="10" rx="58" ry="6" fill="#2e5a6a" opacity=".25"/><path d="M-2 -88V0" stroke="#6e4c2c" stroke-width="2.4"/><path d="M0 -86L0 -14L-46 -12Q-30 -48 0 -86Z" fill="${S.c}" stroke="#a89878" stroke-width=".6"/>${sel.m === 1 ? '<path d="M0 -50L0 -40L-36 -24L-40 -32Z" fill="' + F + '"/>' : sel.m >= 2 ? '<circle cx="-14" cy="-36" r="6" fill="' + F + '" opacity=".9"/>' : ''}<path d="M0 -88l14 3l-14 3z" fill="${F}"/><path d="M-56 -8Q-50 6 -30 8H40Q56 4 62 -10Q20 -4 0 -4Q-30 -4 -56 -8Z" fill="${H.c}" stroke="${H.dk}"/><path d="M-56 -8Q-30 -4 0 -4Q20 -4 62 -10" stroke="#c8a070" stroke-width="2.4" fill="none"/><path d="M-50 0Q0 4 56 -2" stroke="${H.dk}" stroke-width=".8" fill="none" opacity=".6"/></svg>`; };
  openDialog({
    title: 'Paint your little boat', width: 520, className: 'gd-popup gsea-paint',
    body(el) {
      const pv = document.createElement('div'); pv.className = 'gsea-pv'; pv.innerHTML = preview(); el.appendChild(pv);
      const row = (label, part, list, colour) => {
        const wrap = document.createElement('div'); wrap.className = 'gsea-row';
        const h = document.createElement('div'); h.className = 'gsea-rowh'; h.textContent = label; wrap.appendChild(h);
        const g = document.createElement('div'); g.className = 'gsea-sw'; g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', label);
        list.forEach((it, i) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'gsea-swb'; const open = gardenSeaLookOpen(part, i);
          b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(sel[part] === i)); b.title = (it.name || it || '') + (open ? '' : ' (earned out at sea)');
          if (colour) b.style.setProperty('--sw', colour(it)); else b.textContent = it.name;
          if (!open) { b.disabled = true; b.classList.add('is-locked'); }
          b.onclick = () => { sel[part] = i; for (const q of g.children) q.setAttribute('aria-checked', String(q === b)); pv.innerHTML = preview(); };
          g.appendChild(b);
        });
        wrap.appendChild(g); el.appendChild(wrap);
      };
      row('Hull', 'h', GARDEN_BOAT_LOOKS.hull, (it) => it.c);
      row('Sail', 's', GARDEN_BOAT_LOOKS.sail, (it) => it.c);
      row('Pennant', 'f', GARDEN_BOAT_LOOKS.flag.map(c => ({ name: 'Pennant', c })), (it) => it.c);
      row('Motif', 'm', GARDEN_BOAT_LOOKS.motif, null);
      const nw = document.createElement('label'); nw.className = 'gsea-name'; nw.textContent = 'Her name';
      const inp = document.createElement('input'); inp.type = 'text'; inp.maxLength = 18; inp.value = sel.n || ''; inp.placeholder = 'Puffin'; inp.className = 'input';
      inp.oninput = () => { sel.n = inp.value; }; nw.appendChild(inp); el.appendChild(nw);
      const note = document.createElement('p'); note.className = 'muted gsea-note'; note.textContent = 'Friends see her as you paint her, at your slipway and when you visit them. More colours and motifs are earned out at sea.'; el.appendChild(note);
      const f = document.createElement('div'); f.className = 'modal-f';
      const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn btn-primary'; ok.textContent = 'Paint her';
      ok.onclick = () => { const g = _gdG(); g.prefs.boat = { h: sel.h, s: sel.s, m: sel.m, f: sel.f, n: String(sel.n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 18) }; _gdSave(); try { const B = gardenSeaAboard(); if (B && B.type === 'dinghy' && B.mine) { B.look = Object.assign({}, B.look, gardenSeaLook()); if (B.spr) B.spr.bucket = -1; } } catch (e) { /* fine */ } try { gardenSfx('cheer'); } catch (e) { /* quiet */ } try { setTimeout(() => { try { GardenNative.sync(gardenHere()); } catch (e) { /* drawn next time */ } }, 60); } catch (e) { /* fine */ } if (typeof closeDialog === 'function') closeDialog(); else { const x = document.querySelector('.modal.gsea-paint .btn-icon'); if (x) x.click(); } };
      f.appendChild(ok); el.appendChild(f);
    },
  });
}

/* ---------- the slipway's moves, by kind ---------- */
if (typeof gartActRun === 'function') {
  const _gsyRun0 = gartActRun;
  gartActRun = function (id, spot) {   // eslint-disable-line no-func-assign
    if (id === 'mend' && !_gsy.bypass && spot && spot.kind === 'slipway') {
      const go = () => _gsyCard(spot);
      if (spot.stand && Math.hypot(spot.stand.x - _gw.px, spot.stand.y - _gw.py) > 0.8 && typeof gardenWalkToPoint === 'function' && gardenWalkToPoint(spot.stand, (ok) => { if (ok !== false) go(); }, { radius: 1.2 })) return true;
      go(); return true;
    }
    if (id === 'launch' && spot && spot.kind === 'slipway') return gardenSeaLaunch(spot);
    if (id === 'canoe') { _gsea.homes = null; return gardenSeaBoard('canoe'); }   // (the landing nearest you)
    if (id === 'sailout') { gardenMessage('The open sea. Sail out at a buoy, in a boat with a keel.'); return true; }
    return _gsyRun0(id, spot);
  };
}
if (typeof _gaWords === 'function') {
  const _gsyWords0 = _gaWords;
  _gaWords = function (r) {   // eslint-disable-line no-func-assign
    if (r && r.kind === 'slipway') {
      const S = _gseaSlipState();
      if (r.act === 'mend') return S.visit ? 'Look at ' + S.who + '’s boat' : S.stage === 0 ? 'Look at the old dinghy' : 'Look at your boat';
      if (r.act === 'launch') return 'Push her off';
    }
    return _gsyWords0(r);
  };
}
if (typeof gartActNearby === 'function') {
  const _gsyNear0 = gartActNearby;
  gartActNearby = function () {   // eslint-disable-line no-func-assign
    const rows = _gsyNear0();
    if (!rows.some(r => r && r.kind === 'slipway')) return rows;
    const S = _gseaSlipState(), push = S.stage >= 1 && !S.out && (!S.visit || S.live);
    return rows.filter(r => !(r && r.kind === 'slipway' && r.act === 'launch' && !push));
  };
}

/* ---------- the sea's edges: the swell band and the boom ---------- */
function _gsyEdgeArt(scene, K) {
  const swell = [0, 1, 2].map(v => K.bake(scene, 'sea-swell|' + v, [-200, -22, 200, 28], (B) => {
    const r = K.rng(K.hash('swell' + v));
    B.f('M-200 -8Q-100 -16 0 -9Q100 -2 200 -10V22Q100 28 0 20Q-100 14 -200 22Z', 'rgba(14,44,60,.22)');
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
      const x = -190 + i * 46 + r() * 20 + row * 14, y = -8 + row * 10 + r() * 3, w = 16 + r() * 16;
      B.s(`M${x - w / 2} ${y}q${w / 2} ${-4 - r() * 3} ${w} 0`, '#ffffff', 1.6 - row * 0.3, 0.75 - row * 0.15).s(`M${x - w / 2 + 2} ${y + 2}q${w / 2 - 2} ${-2} ${w - 4} 0`, '#cfe6ec', 0.8, 0.5);
      for (let k = 0; k < 3; k++) B.f(B.circ(x - w / 2 + r() * w, y + 1 + r() * 3, 0.7 + r() * 0.7), '#ffffff', 0.6);
    }
  }));
  const float = K.bake(scene, 'sea-boom-float', [-6, -6, 6, 5], (B) => { B.f(B.ell(0, 2, 5, 1.5), 'rgba(16,40,56,.3)').s(B.ell(0, 2, 6, 1.8), '#eef6f8', 0.6, 0.5); B.f(B.ell(0, -0.6, 3.8, 3), '#d83a2a').f(B.ell(-1.2, -1.6, 1.6, 1), '#f48a74', 0.8).f(`M-3.8 -0.6h7.6`, '#f4f0e6', 1); B.s('M-3.8 -0.6h7.6', '#f4f0e6', 1.4); });
  return { swell, float };
}
wdMod({
  id: 'sea-edges', fun: false, visit: true,
  begin() { _gsyEdgesClear(); },
  painted() { _gsyEdges(); },
  frame(dt) { _gsyEdgesFrame(dt); },
  end() { _gsyEdgesClear(); },
});
function _gsyEdgesClear() { if (_gsy.edges) for (const S of _gsy.edges.sprites) { try { S.remove(); } catch (e) { /* gone */ } } _gsy.edges = null; _gsy.edgeKey = ''; }
/** The swell band's white caps (a strip every seven cells along each open-sea edge) and each boom's floats. Made once per layout. */
function _gsyEdges() {
  const scene = window.GardenNative && GardenNative.scene && GardenNative.scene(), GP = window.GardenPaintedProps, K = GP && GP.kit; if (!scene || !K || typeof wdSprite !== 'function') return;
  let key = ''; try { key = gardenIslandData().id + '|' + GARDEN_WORLD.cols; } catch (e) { return; }
  if (_gsy.edgeKey === key && _gsy.edges) return;
  _gsyEdgesClear(); _gsy.edgeKey = key;
  const art = _gsyEdgeArt(scene, K), W = GARDEN_WORLD, sprites = [];
  const strip = (x, y, v, flip) => { const S = wdSprite({ id: 'sea-swell-' + sprites.length, x, y, z: y - 0.3, lift: 0, still: true, hit: 0, svg: `<g class="gsy-swell" opacity="0.9"${flip ? ' transform="scale(-1 1)"' : ''}><image href="${art.swell[v % 3]}" x="-200" y="-22" width="400" height="50"/></g>` }); S.ph = (x * 0.37 + y * 0.21) % 6.28; sprites.push(S); };
  if (art.swell.every(Boolean)) {
    for (let x = 4; x < W.cols - 3; x += 7) if (gardenSeaOpenEdge(x, W.rows - 1)) strip(x, W.rows - 0.95, Math.round(x / 7), x % 2);
    for (let y = 4; y < W.rows - 3; y += 11) if (gardenSeaOpenEdge(W.cols - 1, y)) { const S = wdSprite({ id: 'sea-swell-e' + y, x: W.cols - 0.95, y, z: y - 0.3, lift: 0, still: true, hit: 0, svg: `<g class="gsy-swell" opacity="0.9" transform="rotate(${(Math.atan2(W.cellW, W.cellH) * 0 + 90).toFixed(0)}) scale(0.62 1)"><image href="${art.swell[y % 3]}" x="-200" y="-22" width="400" height="50"/></g>` }); S.ph = y * 0.3; sprites.push(S); }
  }
  if (art.float) for (const L of gardenSeaBoomLine()) {   // a rope of floats across the outlet, each with its ring
    const [a, b] = L, n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.55));
    const pts = []; for (let i = 0; i <= n; i++) pts.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ax = (a[0] - mx) * W.cellW, ay = (a[1] - my) * W.cellH, bx = (b[0] - mx) * W.cellW, by = (b[1] - my) * W.cellH;
    let svg = `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)}Q0 ${((ay + by) / 2 + 3).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}" stroke="#d8c8a0" stroke-width="1.1" fill="none" opacity="0.9"/>`;
    for (const p of pts) { const x = (p[0] - mx) * W.cellW, y = (p[1] - my) * W.cellH + 2 * (1 - Math.abs((p[0] - mx) / ((b[0] - a[0]) / 2 || 1)) ** 2); svg += `<image href="${art.float}" x="${(x - 6).toFixed(1)}" y="${(y - 6).toFixed(1)}" width="12" height="11"/>`; }
    const S = wdSprite({ id: 'sea-boom-' + sprites.length, x: mx, y: my, z: Math.max(a[1], b[1]) - 0.2, lift: 0, still: true, hit: 0, svg: `<g class="gsy-boom">${svg}</g>` }); S.ph = mx; sprites.push(S);
  }
  _gsy.edges = { sprites, t: 0 };
}
/** The white caps rise and fall; a buoy's bell rings with the swell when you are near it in a boat. Ten times a second at most. */
function _gsyEdgesFrame(dt) {
  const E = _gsy.edges; if (!E) { const t = performance.now(); if (t - (_gsy.tryAt || 0) > 2000) { _gsy.tryAt = t; try { _gsyEdges(); } catch (e) { /* next time */ } } return; }
  E.t += dt; if (E.t - (E.at || 0) < 0.1) return; E.at = E.t;
  if (!(typeof gardenMotionOn !== 'function' || gardenMotionOn())) return;
  for (const S of E.sprites) { const g = S.node && S.node.firstChild; if (!g || S.node.getAttribute('data-culled') === '1') continue; const op = (0.72 + Math.sin(E.t * 0.9 + S.ph) * 0.2).toFixed(2); if (g._gsyOp !== op) { g._gsyOp = op; g.setAttribute('opacity', op); } }
  const B = typeof gardenSeaAboard === 'function' ? gardenSeaAboard() : null;
  if (B && performance.now() - _gsy.bellT > 4200) { try { for (const t of gardenAffordThings()) if (t.kind === 'seamark' && Math.hypot(t.x - B.x, t.y - B.y) < 4.5) { _gsy.bellT = performance.now(); gardenSfx('bell'); break; } } catch (e) { /* quiet */ } }
}
