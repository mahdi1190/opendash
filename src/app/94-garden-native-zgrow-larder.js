/* ============================================================
   GROW SOMETHING NEW, what stands on things (FUN-ROADMAP Phase 5, G3; the larder and picnics: 94-garden-grow-6larder.js, -7picnic.js).
   The jars on a larder shelf (by colour; cloth caps while they set; at dusk the lantern's light comes through them), the chalk on a
   cider cask's card, the bunches hung on a drying rack (green, then dried), and the dishes laid on a picnic rug or a table: each is
   painted in the opening scenes' hand (the props kit's brush, lit from the upper left, no outlines) onto ONE overlay a decoration,
   at that decoration's own foot and scale, a little in front of it.
     GardenGrowLarderArt.frame(now)   from the grow frame hook: every 300 ms the decorations near the view are looked at; one overlay
                                      at most is baked a frame (well under 3 ms); until then the decoration shows as it is
     GardenGrowLarderArt.status()     overlays, textures, bytes, bakes and their times
   Each look (what is on it, the season, the light) is baked once at two canvas px a world px, kept in an LRU of at most 6 MB; an
   overlay out of view gives its sprite back. Nothing runs at load, nothing runs while the garden is hidden.
   ============================================================ */
window.GardenGrowLarderArt = (function () {
  'use strict';
  const K = 2, MAX_BYTES = 6 * 1024 * 1024, BUDGET_MS = 3;
  const tex = new Map();    // texture key -> bytes (insertion order is the LRU)
  const live = new Map();   // decoration uid -> { sig, S, key }
  const queue = [];
  let bytes = 0, sceneNow = null, lastLook = 0, bakes = 0, bakeMs = 0, maxMs = 0, lastError = null;
  const kit = () => window.GardenPaintedProps && GardenPaintedProps.kit;
  const shade = (hex, f) => _gwzShade(hex, f), mix = (a, b, t) => _gwzMix(a, b, t);

  /* ---------- a jar in its own units (its foot at 0, 30 wide, 41 tall), drawn with the brush ---------- */
  function jar(B, x, y, k, id, o) {
    const J = gardenGrowJar(id, o && o.nm); if (!J) return;
    const c = J.col, deep = shade(c, -0.34), lite = shade(c, 0.36), glow = shade(c, 0.6), cl = J.clear == null ? 0.5 : J.clear, cx = B.cx;
    cx.save(); cx.translate(x, y); cx.scale(k, k);
    if (o && o.night) B.f(B.circ(2, -18, 19), B.rad(2, -18, 19, [[0, 'rgba(255,212,136,.34)'], [0.6, 'rgba(255,200,120,.12)'], [1, 'rgba(255,200,120,0)']]));   // (the lantern's light behind the glass at dusk)
    B.f(B.ell(0, -0.6, 14, 2.4), '#2a1e10', 0.28);
    if (J.cork) {
      B.f('M-5 -40H5V-33Q12 -30 12 -22V-6Q12 -2 8 -2H-8Q-12 -2 -12 -6V-22Q-12 -30 -5 -33Z', 'rgba(214,230,222,.55)');
      B.f('M-11 -24Q-11 -29 -5 -31H5Q11 -29 11 -24V-6Q11 -3 8 -3H-8Q-11 -3 -11 -6Z', c);
      B.f('M3 -31H5Q11 -29 11 -24V-6Q11 -3 8 -3H4Q8 -6 8 -10V-25Q8 -29 3 -31Z', deep, 0.7);
      B.f(B.ell(-4, -18, 3 + cl * 3, 6 + cl * 4), glow, (o && o.night ? 0.45 : 0.22) + cl * 0.3);
      B.f(B.rr(-8, -20, 16, 9, 1), '#f4ead0').s('M-5 -16.5h10M-3.6 -14h7.2', '#8a5a34', 1, 0.75);
      B.f(B.rr(-3.6, -46, 7.2, 7, 1.4), '#b08050').f(B.rr(-3.6, -46, 7.2, 2, 1), '#d0a070');
      B.f(B.ell(-7, -26, 1.4, 4), '#ffffff', 0.45);
    } else {
      B.f('M-12 -32Q-15 -30 -15 -24V-7Q-15 -2 -10 -2H10Q15 -2 15 -7V-24Q15 -30 12 -32Z', c);
      B.f('M4 -32H12Q15 -30 15 -24V-7Q15 -2 10 -2H5Q9 -5 9 -10V-26Q9 -31 4 -32Z', deep, 0.75);
      B.f(B.ell(-3, -17, 4 + cl * 5, 6 + cl * 6), glow, (o && o.night ? 0.42 : 0.16) + cl * 0.38);   // (the light coming through)
      if (J.kind === 'pickle') B.f(B.circ(-5, -12, 3.4), J.base || lite, 0.85).f(B.circ(4, -9, 3), J.base || lite, 0.75).f(B.circ(1, -20, 2.8), J.base || lite, 0.8);
      if (J.kind === 'jam' || J.kind === 'chutney') B.f(B.circ(-6, -9, 1.3), lite, 0.6).f(B.circ(5, -6, 1.1), lite, 0.5);
      B.f('M-12 -31Q-14 -29 -14 -24V-10Q-12 -22 -8 -30Z', lite, 0.7);
      B.f(B.rr(-11, -22, 22, 11, 1.6), '#f6efdc').f(B.rect(-11, -22, 22, 2.4), deep, 0.85).s('M-6 -15.5h12M-4 -13h8', deep, 1.1, 0.7);
      if (o && o.setting) {
        B.f('M-15 -33Q-17 -39 -11 -41H11Q17 -39 15 -33Q0 -30 -15 -33Z', J.cap);
        for (const gx of [-11, -3, 5]) B.f(B.rect(gx, -41, 4, 8), '#f4ece0', 0.5);
        B.s('M-14 -33.5Q0 -31 14 -33.5', '#efe2c4', 1.6).s('M13 -34q3 2 1 6', '#efe2c4', 1.1);
      } else B.f(B.rr(-12.5, -37, 25, 5, 1.6), '#c8a24a').f(B.rr(-12.5, -37, 25, 1.6, 1), '#efd27a').s('M-12 -33.4h24', '#8a6a24', 0.8, 0.6);
      B.f(B.ell(-9, -26, 1.6, 4), '#ffffff', 0.42);
      if (o && o.by) B.f('M11 -18l6 -2l1 4l-6 1.6z', '#f4ead0').f(B.circ(12, -17.4, 0.7), '#a88a5a');
    }
    cx.restore();
  }
  /* ---------- the shelf: its jars, the lower board first, in colour order ---------- */
  function shelf(B, P, jars, night) {
    const n = P.xs.length;
    jars.forEach((r, i) => { const b = i < n ? 0 : 1; if (b >= P.boards.length) return; jar(B, P.xs[i % n], P.boards[b], 0.4, r.j, { setting: r.setting, night, nm: r.nm, by: r.by }); });
  }
  /* ---------- the cask's card: chalk on slate (a few words, a doodle, a tally of weeks) ---------- */
  function card(B, st, empty, what) {
    const x0 = -13.2, y0 = -26.8, w = 14.4, h = 9.4, ch = 'rgba(240,238,228,.88)';
    B.s(`M${x0 + 0.8} ${y0 + 0.8}h${w - 1.6}v${h - 1.6}h${-(w - 1.6)}z`, 'rgba(240,238,228,.35)', 0.35);
    if (empty) { B.s(`M${x0 + 5.2} ${y0 + 6.4}q2 -3.4 4 0q-2 2.4 -4 0z`, ch, 0.5).s(`M${x0 + 7.2} ${y0 + 3.6}l0.8 -1.2`, ch, 0.4); return; }
    const words = ['CLOUDY', 'GREEN', 'COMING', 'FINE!', '★ VINTAGE'][st] || '';
    B.text(words, x0 + w / 2, y0 + 3.4, st === 4 ? 2.3 : 2.7, ch, 'Georgia, serif', 'bold');
    B.text(String(what || 'cider').replace('-', ' '), x0 + w / 2, y0 + 6.4, 2.1, 'rgba(240,238,228,.7)', 'Georgia, serif', 'italic');
    for (let i = 0; i <= st; i++) B.s(`M${x0 + 2 + i * 1.4} ${y0 + 8.1}v-1.2`, ch, 0.35);
  }
  /* ---------- a bunch on the rack: stems tied at the hook, leaves hanging down, fresh then dry ---------- */
  function bunch(B, r, x, herb, dry) {
    const p = gardenPlant(herb), c = (p && p.look && (p.look.c || (p.look.v && p.look.v[0]))) || '#6a8a4a';
    const leaf = dry ? mix('#8a8a54', c, 0.18) : mix('#5e8a44', c, p && p.cat === 'herb' ? 0.15 : 0.05), leaf2 = shade(leaf, dry ? -0.12 : 0.18), len = dry ? 13 : 15;
    B.s(`M${x} -42.6v2.6`, '#d8c8a0', 0.6).f(B.rect(x - 1.7, -40.4, 3.4, 2.2), '#c8a878');
    for (let i = 0; i < 9; i++) {
      const dx = (i - 4) * 0.95 + (r() - 0.5) * 0.6, ex = x + dx * 2.1, ey = -38.4 + len * (0.82 + r() * 0.22);
      B.s(`M${x + dx * 0.3} -38.6Q${x + dx} ${-38.6 + len / 2} ${ex} ${ey}`, dry ? '#8a7a4a' : '#4e7636', 0.9);
      B.f(B.ell(ex, ey - 1.6, 1.5, 2.6), i % 2 ? leaf : leaf2, 0.96);
      if (p && p.cat !== 'herb') B.f(B.circ(ex, ey + 0.8, 1.2), dry ? shade(c, -0.2) : c, 0.92);
    }
  }
  /* ---------- a dish on its plate, in its own units (the plate 26 across), drawn by what it is ---------- */
  function plate(B, x, y, k, code, item) {
    const s = String(code || ''), kind = s.charAt(0), id = s.slice(2), cx = B.cx;
    if (kind === 'j') { jar(B, x, y + 2, k * 0.55, id, {}); return; }
    if (kind === 'h') { const H = gardenGrowHoney(id) || gardenGrowHoney('garden'); jar(B, x, y + 2, k * 0.55, 'honey-' + (H && H.id !== 'garden' ? H.id : 'clover'), {}); return; }
    cx.save(); cx.translate(x, y); cx.scale(k, k);
    if (kind === 't') { teapot(B, item); cx.restore(); return; }
    B.f(B.ell(0, 1.4, 14, 3.4), '#2a1e10', 0.22).f(B.ell(0, 0, 13, 4.2), '#e4ecf0').f(B.ell(0, -0.3, 10.4, 3.2), '#c8d6de').f(B.ell(-3, -1.2, 5, 1.2), '#ffffff', 0.45);
    food(B, id);
    cx.restore();
  }
  function steam(B, x, y) { B.s(`M${x - 2} ${y}q-2 -3 0 -5.4t0 -5`, '#ffffff', 0.8, 0.5).s(`M${x + 2} ${y - 1}q-2 -3 0 -5t0 -4.4`, '#ffffff', 0.7, 0.42); }
  function bowl(B, c, rim, steamy) { B.f('M-9 -4Q-9 3 0 3Q9 3 9 -4Z', '#f2efe6').f('M3 -4Q9 -4 9 -4Q9 2 3 3Q7 -1 3 -4Z', '#d8d8d0').f(B.ell(0, -4, 9, 2.2), c).f(B.ell(-2.6, -4.4, 3.4, 0.8), shade(c, 0.32), 0.6).s('M-9 -4Q0 -1.6 9 -4', rim || '#e8e4da', 0.6); if (steamy) steam(B, 0, -6); }
  function teapot(B, item) {
    const hs = typeof _gwlTeaHerbs === 'function' ? _gwlTeaHerbs(String(item || '').replace(/^tea:/, '')) : [], p = hs.length ? gardenPlant(hs[0]) : null, tea = mix('#b8862e', (p && p.look && p.look.c) || '#b8862e', 0.3);
    B.f(B.ell(0, 1.6, 14, 3), '#2a1e10', 0.2);
    B.f(B.ell(-3, -7, 7.4, 6.6), '#3a8ac4').f(B.ell(-5, -9, 3, 2.4), '#ffffff', 0.35).f(B.ell(-3, -13.2, 3.6, 1.2), '#2a6a9c').f(B.circ(-3, -14.6, 1.1), '#2a6a9c');
    B.s('M4 -8q4 -1 5.4 -5', '#3a8ac4', 1.6).s('M-10.2 -9q-3 1.6 -0.8 5', '#3a8ac4', 1.3);
    B.f(B.rr(6, -5.4, 6.4, 4.4, 1.4), '#ffffff').f(B.ell(9.2, -5.4, 3.2, 0.9), tea).f(B.ell(9.2, -1, 4.8, 1.2), '#e0e4e8', 0.9);
    steam(B, 9.2, -7);
  }
  function food(B, id) {
    const crust = ['#e8b860', '#c88a3a', '#f4d890'];
    switch (id) {
      case 'fish-pie': case 'fruit-pie': {
        B.f(B.ell(0, -3.2, 9.6, 3.6), crust[1]).f(B.ell(0, -4, 9, 3.2), crust[0]).f(B.ell(-2.6, -4.8, 4, 1.3), crust[2], 0.7);
        if (id === 'fruit-pie') { for (let i = -2; i <= 2; i++) B.s(`M${i * 3.4 - 1.6} -6.6l2.6 5.4`, crust[1], 1.1, 0.9); B.f(B.ell(2, -3.6, 1.6, 0.7), '#8a2a4a', 0.7).f(B.ell(-4, -3, 1.4, 0.6), '#a83050', 0.6); }
        else { for (const sx of [-3, 0, 3]) B.s(`M${sx} -5l0.8 1.6`, crust[1], 0.9); steam(B, 0, -7); }
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; B.f(B.circ(Math.cos(a) * 8.6, -3.4 + Math.sin(a) * 3.1, 0.9), crust[i % 2 ? 1 : 0]); }
        return;
      }
      case 'honey-cake': { B.f('M-8 -2L8 -2L8 -8L-8 -8Z', '#d8a050').f('M-8 -8Q0 -10 8 -8L8 -7Q0 -9 -8 -7Z', '#f0c860').f(B.rect(-8, -5.4, 16, 1), '#f4e0b0', 0.8); B.f('M-6 -8q0 3 1 3q1 0 1 -3zM2 -8q0 2 1 2q1 0 1 -2z', '#e8a628', 0.9); B.f(B.ell(-3, -8.6, 3, 0.8), '#fff0b8', 0.6); return; }
      case 'pancakes': { for (let i = 0; i < 4; i++) B.f(B.ell(0, -2 - i * 1.7, 8.4, 2.4), i % 2 ? '#e8c070' : '#d8a858'); B.f(B.rr(-2, -10, 4, 2, 0.6), '#f8e8a0').f('M-6 -8.4q2 2 0 4M5 -8q1 2 0 3', '#e8a628', 0.85); return; }
      case 'bread': { B.f(B.ell(0, -4.6, 8.6, 5), '#b87a3a').f(B.ell(-1.4, -6, 6, 3.4), '#d09450').f(B.ell(-3, -7, 3, 1.4), '#e8b878', 0.7).s('M-4 -8l3 3M0 -9l3 3M4 -8l2 2', '#8a5228', 0.9); return; }
      case 'custard': bowl(B, '#f4d060'); B.f(B.ell(1.6, -4.4, 1.4, 0.5), '#e8a628', 0.8); return;
      case 'herb-omelette': case 'omelette': { B.f('M-8 -2Q0 -9 8 -2Q0 0 -8 -2Z', '#f0c840').f('M-6 -3Q0 -7 6 -3', '#f8dc70', 0.8); if (id === 'herb-omelette') for (const [a, b] of [[-3, -3.4], [1, -4.6], [4, -3]]) B.f(B.circ(a, b, 0.7), '#4e7a36'); else B.f(B.circ(-2, -3.4, 0.9), '#d8402a').f(B.circ(3, -3.6, 0.8), '#4e8a3a'); return; }
      case 'fish-feast': case 'baked-fish': {
        const fish = (fx, fy, s) => { B.f(`M${fx - 7 * s} ${fy}q${7 * s} ${-4.4 * s} ${12 * s} 0q${-5 * s} ${4.4 * s} ${-12 * s} 0z`, '#a8b0b4').f(`M${fx - 5 * s} ${fy - 0.4}q${5 * s} ${-2.4 * s} ${9 * s} 0`, '#d8dee0', 0.8).f(`M${fx + 5 * s} ${fy}l${3 * s} ${-2.4 * s}v${4.8 * s}z`, '#8a9498').f(B.circ(fx - 4.6 * s, fy - 0.6 * s, 0.6 * s), '#1c1512'); };
        if (id === 'fish-feast') { fish(-1, -4.4, 0.85); fish(1, -1.8, 0.85); } else { fish(0, -3, 1); B.f(B.ell(-3, -5, 1.6, 0.6), '#4e8a3a').f(B.ell(2, -5.4, 1.4, 0.6), '#5e9a44'); }
        B.f(B.ell(7, -2.4, 2, 1.3), '#f6e049').f(B.ell(6.6, -2.8, 0.8, 0.5), '#fff8b0', 0.8);
        return;
      }
      case 'fish-stew': bowl(B, '#e8d4a8', null, true); B.f(B.ell(-2, -4.2, 1.6, 0.6), '#f4f0e6').f(B.ell(2.4, -3.8, 1.2, 0.5), '#e88a4a'); return;
      case 'big-stew': { B.f('M-10 -2Q-11 -9 -9 -10H9Q11 -9 10 -2Q0 2 -10 -2Z', '#4a4e52').f('M-9 -10H9Q10 -9.4 9.6 -8.4H-9.6Q-10 -9.4 -9 -10Z', '#6a6e72').f(B.ell(0, -9.4, 8.4, 1.6), '#9a5a30').f(B.circ(-3, -9.6, 1), '#e88a3a').f(B.circ(2, -9.2, 0.9), '#5e9a44').f(B.circ(4.6, -9.8, 0.8), '#e8c060'); B.s('M-11 -8q-2 0 -2 2M11 -8q2 0 2 2', '#3a3e42', 1); steam(B, 0, -11); return; }
      case 'soup': bowl(B, '#e8843a', null, true); B.f(B.ell(-1, -4.4, 1.4, 0.5), '#f4e0c0', 0.8); return;
      case 'broth': bowl(B, '#b8b060', null, true); B.f(B.circ(-2, -4.2, 0.6), '#4e7a36').f(B.circ(2, -4, 0.6), '#4e7a36'); return;
      case 'compote': { B.f('M-8 -3Q-8 2 0 2Q8 2 8 -3Z', 'rgba(214,232,236,.7)').f(B.ell(0, -3, 8, 2), '#b8483a').f(B.circ(-3, -3.4, 1.4), '#d86a4a').f(B.circ(2, -3, 1.3), '#e8a628').f(B.ell(-1.6, -3.6, 2.4, 0.6), '#ffffff', 0.4); return; }
      case 'fruit-salad': bowl(B, '#e8c060'); for (const [a, b, c] of [[-4, -4.6, '#d8343c'], [-1, -4, '#9fc35a'], [2.4, -4.8, '#f2b33a'], [4.6, -4, '#6d3a8c'], [0.6, -5.4, '#e2273b']]) B.f(B.circ(a, b, 1.3), c); return;
      case 'flower-tea': case 'herb-tea': teapot(B, id === 'herb-tea' ? 'tea:mint' : 'tea:chamomile'); return;
      case 'petal-salad': { B.f(B.ell(0, -3, 8, 2.6), '#6a9a4a').f(B.ell(-2, -3.6, 4, 1.4), '#8aba5a', 0.8); for (const [a, b, c] of [[-4, -3.6, '#e8608a'], [0, -4.4, '#f6dc6a'], [3.6, -3.2, '#9b7fd1'], [1.4, -2.4, '#f4f2ea']]) B.f(B.ell(a, b, 1.2, 0.7), c); return; }
      default: B.f(B.ell(0, -3, 7, 2.6), '#b8a88a').f(B.ell(-1.6, -3.6, 3, 1), '#d8c8a8', 0.7);
    }
  }

  /* ---------- what each decoration in view carries, and its look's signature ---------- */
  function rowOf(id) { return window.GardenPaintedDecor && GardenPaintedDecor.row ? GardenPaintedDecor.row(id) : null; }
  function wantOf(d, m, W) {
    const def = d.def, night = m.tod === 'night' || m.tod === 'dusk', season = m.season || 'summer';
    // a larder shelf
    if (typeof gardenGrowShelfCap === 'function' && gardenGrowShelfCap(def)) {
      const P = GROW_SHELF_SPOTS[def.id]; if (!P) return null;
      let jars;
      if (m.visit) { jars = (typeof _gwlFriendJars === 'function' ? _gwlFriendJars(m, d) : []).map(r => ({ j: r.j })); }
      else { const now = m.now; jars = gardenGrowJarOrder(_gwlJarsOn(W, d.uid)).map(r => ({ j: r.j, setting: Number(r.s) > now, nm: r.nm, by: r.by ? 1 : 0 })); }
      if (!jars.length) return { none: true };
      const sig = 'sh|' + jars.map(r => r.j + (r.setting ? '*' : '') + (r.by ? '+' : '')).join(',') + '|' + (night ? 'n' : 'd');
      return { sig, box: [-39, -61, 39, -18], draw: (B) => shelf(B, P, jars, night) };
    }
    // a cider cask
    if (typeof gardenGrowIsCask === 'function' && gardenGrowIsCask(def)) {
      const C = gardenGrowCaskState(d, m), what = C.what || 'cider';
      return { sig: 'ck|' + (C.empty ? 'e' : C.stage + what), box: [-15, -29, 3, -16], draw: (B) => card(B, C.stage | 0, C.empty, what) };
    }
    // a drying rack
    const rcap = typeof gardenGrowRackCap === 'function' ? gardenGrowRackCap(def) : 0;
    if (rcap) {
      if (m.visit) return { none: true };
      const hung = _gwlRack(W, d.uid, rcap); if (!hung.length) return { none: true };
      const xs = [-10, 0, 10], rows = hung.map(r => ({ n: r.n, h: r.h, dry: _gwlDryReady(r, m.now) }));
      return { sig: 'dr|' + rows.map(r => r.n + r.h + (r.dry ? 'd' : '')).join(',') + '|' + season, box: [-18, -44, 18, -18], draw: (B) => { const K2 = kit(), rr = K2 ? K2.rng(K2.hash(d.uid)) : Math.random; for (const r of rows) bunch(B, rr, xs[r.n] || 0, r.h, r.dry); } };
    }
    // a picnic place
    const P = typeof gardenGrowPicnicOf === 'function' ? gardenGrowPicnicOf(def) : null;
    if (P) {
      const x = gardenGrowPicnics(m).find(q => q.d.uid === d.uid); if (!x || !x.codes.length) return { none: true };
      const items = x.rec ? x.rec.d.map(r => r[3] || '') : [];
      const sig = 'pc|' + x.codes.join(',') + '|' + items.join(',');
      const xs = P.dish.map(q => q[0]), ys = P.dish.map(q => q[1]);
      const box = [Math.min(...xs) - 16 * P.k, Math.min(...ys) - 18 * P.k, Math.max(...xs) + 16 * P.k, Math.max(...ys) + 6 * P.k];
      return { sig, box, draw: (B) => { x.codes.forEach((c, i) => { const q = P.dish[i]; if (q) plate(B, q[0], q[1], P.k, c, items[i]); }); } };
    }
    return null;
  }

  /* ---------- baking (one canvas, one texture), with the LRU ---------- */
  function bake(scene, key, box, sc, fn) {
    if (scene.textures.exists(key)) { touch(key); return true; }
    const t0 = performance.now(), [x0, y0, x1, y1] = box, k = K * sc, w = Math.ceil((x1 - x0) * k), h = Math.ceil((y1 - y0) * k);
    if (w < 2 || h < 2 || w > 2048 || h > 2048) return false;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const cx = c.getContext('2d', { willReadFrequently: true });
    cx.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    const K2 = kit(); if (!K2) return false;
    try { fn(K2.brush(cx)); cx.getImageData(0, 0, 1, 1); } catch (e) { lastError = String(e && e.stack || e); return false; }   // (reading a pixel makes the canvas pay for its drawing now, not at upload)
    scene.textures.addImage(key, c);
    tex.set(key, w * h * 4); bytes += w * h * 4;
    const ms = performance.now() - t0; bakes++; bakeMs += ms; if (ms > maxMs) maxMs = ms;
    return true;
  }
  function touch(key) { const b = tex.get(key); if (b == null) return; tex.delete(key); tex.set(key, b); }
  function evict(scene, keep) {
    if (bytes <= MAX_BYTES) return;
    for (const [key, b] of tex) { if (bytes <= MAX_BYTES * 0.85) break; if (keep.has(key)) continue; tex.delete(key); bytes -= b; try { if (scene && scene.textures.exists(key)) scene.textures.remove(key); } catch (e) { /* gone with its scene */ } }
  }
  const imgSvg = (key, box, sc) => `<g pointer-events="none"><image href="${key}" x="${(box[0] * sc).toFixed(1)}" y="${(box[1] * sc).toFixed(1)}" width="${((box[2] - box[0]) * sc).toFixed(1)}" height="${((box[3] - box[1]) * sc).toFixed(1)}"/></g>`;
  function reshow(S, svg) { if (!S || S.svg === svg) return; S.svg = svg; if (S.node) { try { S.node.remove(); } catch (e) { /* gone */ } S.node = null; } }
  function drop(L) { if (L && L.S) { try { L.S.remove(); } catch (e) { /* gone */ } } }
  function forgetAll() { tex.clear(); bytes = 0; queue.length = 0; for (const L of live.values()) drop(L); live.clear(); }
  function look() {
    const scene = window.GardenNative && GardenNative.active() && GardenNative.scene();
    if (!scene) { if (live.size) forgetAll(); sceneNow = null; return; }
    if (scene !== sceneNow) { forgetAll(); sceneNow = scene; }
    let m = null; try { m = gardenHere(); } catch (e) { return; }
    if (!m || m.worldPending) return;
    const W = m.visit ? null : _gdG().wd, keep = new Set(), want = new Set(), G = GARDEN_WORLD;
    for (const d of m.decor || []) {
      const w = d.def.w || 1, h = d.def.h || 1, fx = d.x + w / 2, fy = d.y + h;
      if (typeof _gwInView === 'function' && !_gwInView(fx, fy, 6)) continue;
      let X = null; try { X = wantOf(d, m, W); } catch (e) { lastError = String(e && e.stack || e); X = null; }
      if (!X || X.none) continue;
      want.add(d.uid);
      const R = rowOf(d.def.id), sc = (R && R.scale) || 0.8, key = 'gwl|' + gardenHash(d.def.id + '|' + X.sig).toString(36) + '|' + m.season;
      let L = live.get(d.uid);
      if (!L) { L = { sig: '', key: '', S: gardenWorldAdd({ svg: '<g pointer-events="none"></g>', x: fx, y: fy - 4 / G.cellH, z: fy + 0.004, lift: 0, hit: 0, ground: false, nodeAttrs: { 'pointer-events': 'none' } }) }; live.set(d.uid, L); }
      L.S.x = fx; L.S.y = fy - 4 / G.cellH; L.S.z = fy + 0.004;   // (just in front of the thing it stands on: the decoration sorts by its foot, and so does this)
      keep.add(key);
      if (scene.textures.exists(key)) { touch(key); L.key = key; reshow(L.S, imgSvg(key, X.box, sc)); }
      else if (!queue.some(q => q.key === key)) queue.push({ key, d: typeof _gw !== 'undefined' ? Math.hypot(fx - _gw.px, fy - _gw.py) : 0, job: () => bake(scene, key, X.box, sc, X.draw), after: () => { const L2 = live.get(d.uid); if (L2 && sceneNow && sceneNow.textures.exists(key)) { L2.key = key; reshow(L2.S, imgSvg(key, X.box, sc)); } } });
    }
    for (const [u, L] of live) if (!want.has(u)) { drop(L); live.delete(u); }
    queue.sort((a, b) => a.d - b.d);
    evict(scene, keep);
  }
  function pump() {
    if (!queue.length || !sceneNow) return;
    const t0 = performance.now();
    while (queue.length && performance.now() - t0 < BUDGET_MS) { const q = queue.shift(); try { if (q.job() !== false) q.after(); } catch (e) { lastError = String(e && e.stack || e); } break; }   // (one bake a frame)
  }
  function frame(now) {
    if (typeof _gw === 'undefined' || !_gw.on || (typeof document !== 'undefined' && document.hidden)) return;
    try { if (now - lastLook > 300) { lastLook = now; look(); } pump(); } catch (e) { lastError = String(e && e.stack || e); }
  }
  function status() { return { overlays: live.size, textures: tex.size, mb: +(bytes / 1048576).toFixed(2), queued: queue.length, bakes, meanMs: bakes ? +(bakeMs / bakes).toFixed(2) : 0, maxMs: +maxMs.toFixed(2), lastError }; }
  return { frame, status, forget: forgetAll, jar, plate };
})();
