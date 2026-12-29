/* ============================================================
   THE MOUSE AND THE PIANO, in some homes: a pianola plays by itself and the cat sleeps on it as long as nobody plays a wrong note. You are the mouse, the cheese is at the far
   end, and the only keys you may stand on are those the paper is playing just now. Five cheeses, each to livelier music. (The kit: docs/dev/GARDEN_ROOM_GAMES.md)
   The music is made as it goes: a chord every bar, and runs of its notes going up and down the keys, each held until the next has begun. So a run is a way across.
   ============================================================ */
{
const K = RGK, { clamp, lerp, mix, alpha, shade, TAU } = K;
const N = 15, X0 = 155, KW = 86, KY = 566, KF = 806, ROLL = 250, BAR = 536, LOOK = 2.5, STAND = 752, HOME = -1, FAR = N, PAPER = 118, NEED = 5;
const CHORD = [[0, 2, 4], [5, 0, 2], [3, 5, 0], [4, 6, 1], [0, 2, 4], [2, 4, 6], [3, 5, 0], [4, 6, 1]], STEP = [0, 2, 4, 5, 7, 9, 11], freq = (i) => 261.63 * 2 ** ((Math.floor(i / 7) * 12 + STEP[((i % 7) + 7) % 7]) / 12);
const kx = (i) => (i <= HOME ? 78 : i >= FAR ? 1522 : X0 + KW * (i + .5)), SHARP = [0, 1, 3, 4, 5];
const LV = [{ beat: .74, len: 1.9, gap: 6, rest: 0 }, { beat: .66, len: 1.74, gap: 6, rest: .06 }, { beat: .58, len: 1.62, gap: 7, rest: .1 }, { beat: .5, len: 1.55, gap: 7, rest: .12 }, { beat: .44, len: 1.5, gap: 8, rest: .12 }];
const ell = (g, x, y, a, b, r) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), r || 0, 0, TAU); };
const FUR = '#8a6a52', FUR2 = '#5e4436', PALE = '#e8d3b4';

roomGame({
  id: 'mouse-piano', name: 'The Mouse and the Piano', at: ['home'], icon: 'music', tip: 'Look at the piano, low down', how: 'Hop only onto keys the piano is already playing. The cat knows this tune.',
  hint: 'In somebody’s home a piano plays to a cat. There are crumbs on it.', max: 100, unit: 'points', stars: [34, 60, 86], keeper: { score: 76, line: 'So that is where the cheese goes. I had blamed my husband.' },
  lines: [['The cat enjoyed the solo. The mouse did not.', 'A bold new piece, for one paw.'], ['One supper. The critics slept badly.', 'Some of it was music. Some of it was cheese.'], ['Hardly a wrong note, and hardly any cheese left.', 'The cat dreamt of a very small pianist.'], ['The cat was awake the whole time. It did not want to clap.', 'Encore, says the hole in the wall.']],
  make(ctx) {
    const { rand, sfx, bits, bake } = ctx, G = { t: 0, notes: [], tb: 1.2, beat: 0, waves: [], lv: 0, at: HOME, x: kx(HOME), hop: null, next: null, off: 0, wrong: 0, wake: 0, cheese: 0, load: false, crumbs: 0, hits: 0, key: new Array(N).fill(0), paw: null, tail: 0, z: 0, ear: 0, over: 0, sum: 0, still: 0, squash: 0, face: 1, down: 0, prowl: 0, bad: [] };
    const now = (i, before, after) => G.notes.find(n => n.i === i && n.a <= G.t + (before || 0) && n.b >= G.t - (after || 0));

    /* ---------- the music ---------- */
    const near = (i, dir, B) => { const C = CHORD[Math.floor(B / 4) % 8]; for (let j = i + dir; j >= 0 && j < N; j += dir) if (C.includes(j % 7)) return j; return -1; };
    function write() {
      while (G.tb < G.t + LOOK + .6) {
        const L = LV[G.lv], B = G.beat; if (B % L.gap === 0) G.waves.push({ i: -1, d: 1 }); if (B % L.gap === Math.floor(L.gap / 2)) G.waves.push({ i: N, d: -1 });
        for (const w of G.waves) { const j = near(w.i, w.d, B); if (w.n && !w.r && rand() < L.rest) { w.n.b += L.beat; w.r = 1; continue; } w.r = 0; if (j < 0) { w.out = 1; continue; } w.i = j; const old = G.notes.find(n => n.i === j && n.b > G.tb - .12); if (old) { old.b = Math.max(old.b, G.tb + L.beat * L.len); w.n = old; continue; } w.n = { i: j, a: G.tb, b: G.tb + L.beat * L.len, crumb: rand() < .16 ? 1 : 0 }; G.notes.push(w.n); }
        G.waves = G.waves.filter(w => !w.out); G.tb += L.beat; G.beat++;
      }
      G.notes = G.notes.filter(n => n.b > G.t - .7);
    }

    /* ---------- the mouse ---------- */
    function go(i) {
      if (G.paw || G.over) return; if (G.hop) { G.next = i; return; } const reach = 3, k = clamp(i, G.at - reach, G.at + reach); if (k === G.at) { G.squash = .5; return; } if (k < 0 && G.at < 0) return;
      const d = Math.abs(kx(k) - G.x); G.hop = { from: G.x, a: G.at, to: k, t: 0, T: .17 + d * .00042, h: 50 + d * .2 }; G.face = k > G.at ? 1 : -1; G.at = null; G.off = 0; sfx.pop(.22, 700);
    }
    function land(k) {
      G.at = k; G.x = kx(k); G.squash = 1; G.hop = null; G.off = 0; G.wrong = 0;
      if (k >= FAR) { sfx.knock(.3, 700); if (!G.load) { G.load = true; sfx.chord([784, 988, 1175], .06); ctx.pop('Cheese', 1490, 640, { size: 40 }); bits.burst('dust', 1510, 760, 5); } }
      else if (k <= HOME) { sfx.knock(.3, 500); if (G.load) { G.load = false; G.cheese++; sfx.chord([523, 659, 784, 1047], .08); ctx.pop(['One home', 'Two home', 'Three home', 'Four home', 'And supper'][G.cheese - 1] || 'More', 190, 640, { size: 46 }); bits.burst('star', 90, 740, 14); G.lv = Math.min(4, G.cheese); if (G.cheese === 2 && !G.prowl) G.prowl = .01; if (G.cheese >= NEED) end(1); } }
      else { const n = now(k, .2, .14); if (n) { G.hits++; n.trod = 1; sfx.pop(.16, freq(k) * 2); bits.burst('star', G.x, STAND + 6, 2, { k: .5, s: .6 }); if (n.crumb === 1) { n.crumb = 2; G.crumbs++; ctx.pop('+', G.x, STAND - 60, { size: 40, c: '#ffd870' }); sfx.chime(freq(k) * 2, .8); } } else plonk(k, .34); }
      if (G.next != null) { const q = G.next; G.next = null; if (q !== G.at) go(q); }
    }
    function plonk(k, much) { G.wrong = 1; G.wake = Math.min(1.02, G.wake + much); const f = freq(k); sfx.chord([f * .5, f * .53, f * .56], .004, 2); sfx.thud(.6); ctx.shake(.4); G.bad.push({ x: kx(k), t: 0 }); G.ear = 1; ctx.pop(['Plonk', 'Plink', 'Clang', 'Blonk'][k % 4], kx(k), 660, { size: 42, c: '#ff9a7a' }); if (G.wake >= 1) strike(); }
    function strike() { G.paw = { t: 0, x: G.x, y: STAND, hit: 0 }; G.next = null; G.hop = null; if (G.at == null) G.at = 7; sfx.hiss(.8, .4); }
    function end(all) { if (G.over) return; G.over = .001; G.all = all; ctx.after(all ? 2.6 : 1.8, () => { const q = G.cheese / NEED; ctx.finish(G.cheese * 13 + Math.min(10, G.crumbs) + q * 13 * clamp(1 - G.sum / 24, 0, 1) + (all ? clamp((PAPER - G.done) / 3.6, 0, 12) : 0) + (G.load && !all ? 5 : 0), all && G.sum < 1.2 ? { line: 'Not one wrong note. The cat has asked who the pianist was.' } : null); }); G.done = G.t; }
    const keyAt = (x) => (x < X0 ? HOME : x > X0 + N * KW ? FAR : clamp(Math.floor((x - X0) / KW), 0, N - 1));
    write();

    return {
      dbg: G, now, kx,
      down(x) { G.down = 1; go(keyAt(x)); }, move(x, y) { G.hover = y > 520 ? keyAt(x) : null; ctx.cursor(G.hover == null ? '' : 'pointer'); }, up() {},
      step(dt) {
        G.t += dt; G.squash *= Math.exp(-dt * 9); G.ear *= Math.exp(-dt * 1.2); G.z += dt; for (const b of G.bad) b.t += dt; G.bad = G.bad.filter(b => b.t < 1.4); G.tail += dt * (1 + G.wake * 2.5);
        if (G.over) { G.over += dt; } else if (G.t > PAPER) { ctx.pop('The paper has run out', 800, 420, { size: 54, life: 1.8 }); end(0); return; }
        if (!G.over || G.over < 1) write(); const said = []; for (const n of G.notes) if (!n.said && n.a <= G.t) { n.said = 1; if (G.t - n.a < .3) said.push(freq(n.i)); } if (said.length) sfx.chord(said.sort((a, b) => a - b), .012, .62);
        for (let i = 0; i < N; i++) K.spring(G.key, i, now(i) || G.at === i && !G.hop ? 1 : 0, dt, { k: 900, d: 38 });
        if (G.paw) { const p = G.paw; p.t += dt; if (!p.hit && p.t > .42) { p.hit = 1; ctx.shake(1.6); sfx.thud(1.3); const i = keyAt(p.x); if (i >= 0 && i < N) sfx.chord([freq(i) * .5, freq(i) * .56, freq(i) * .6], .01, 1.6); bits.burst('dust', p.x, STAND, 14); G.fly = { x: p.x, y: STAND, t: 0, load: G.load }; if (G.load) bits.burst('chip', p.x, STAND - 40, 12, { c: ['#f0c850', '#e0a83a'] }); G.load = false; } if (p.t > 1.7) { G.paw = null; G.fly = null; G.at = HOME; G.x = kx(HOME); G.wake = .3; G.squash = 1; sfx.pop(.4, 400); } G.sum += 0; return; }
        if (G.hop) { const h = G.hop; h.t += dt; G.x = lerp(h.from, kx(h.to), clamp(h.t / h.T, 0, 1)); if (h.t >= h.T) land(h.to); }
        else if (G.at >= 0 && G.at < N && !G.over) { if (now(G.at, .12)) { G.off = 0; if (G.wrong) G.wrong = 0; } else { G.off += dt; if (!G.wrong && G.off > .36) plonk(G.at, .3); else if (G.wrong && G.off > .5) { G.wake += dt * .22; if (G.wake >= 1) strike(); } } }
        G.sum += G.wake * dt; if (!G.wrong && !G.over) G.wake = Math.max(0, G.wake - dt * .045); if (!G.over && G.wake < .3 && Math.random() < dt * .3) sfx.hold('air', .2);
        sfx.hold('air', G.wake < .5 && !G.over ? clamp(Math.sin(G.z * 1.5), 0, 1) * .16 : 0, { f: 300 });
        // half way through the cat wants a stretch: its tail comes down among the keys
        if (G.prowl) { G.prowl += dt; if (G.prowl > 9) G.prowl = .01; }
        const s = sweep(); if (s && G.at >= 0 && G.at < N && !G.hop && Math.abs(s - G.x) < 26 && !G.tick) { G.tick = 1; const to = clamp(G.at + (s > G.x ? -1 : 1), 0, N - 1); ctx.pop('Tickle', G.x, 660, { size: 34 }); G.wake = Math.min(.96, G.wake + .06); go(to); } if (!s) G.tick = 0;
      },
      draw(g, W, H, v) {
        bake('back', v.x, v.y, v.w, v.h, q => back(q, v)).draw(g); roll(g); bake('case', v.x, v.y, v.w, v.h, q => frame(q, v)).draw(g);
        keys(g); cat(g); furniture(g); if (!G.fly) mouse(g, G.x, STAND - lift(), G.load); else { const f = G.fly, t = G.paw ? G.paw.t - .42 : 0, u = clamp(t / 1.1, 0, 1); g.save(); mouse(g, lerp(f.x, 70, u), STAND - Math.sin(u * Math.PI) * 380, false, u * -15); g.restore(); }
        if (G.paw) paw(g); else tail(g);
        const li = 1 + (ctx.calm ? 0 : Math.sin(G.t * 8) * .012 + Math.sin(G.t * 19) * .008); K.lamp(g, v, 640, 520, 1080 * li, { dark: '#2c2140', warm: '#ffb055' }); K.glow(g, 88, 300, 230 * li, '#ffc060', .5); K.glow(g, 1522, 716, 120, '#ffd870', G.load ? .08 : .25);
        for (let i = 0; i < N; i++) { const n = now(i); if (n) K.glow(g, kx(i), 700, 92, '#ffd070', .26 * clamp((n.b - G.t) * 2.2, .25, 1)); }
        if (ctx.playing && !G.hits && G.cheese === 0 && !G.hop && G.at === HOME) { const n = G.notes.filter(n => n.i < 4 && n.b > G.t + .5).sort((a, b) => a.a - b.a)[0]; if (n) K.hand(g, kx(n.i), 780, n.a <= G.t + .1, .95); }
      },
    };
    function lift() { const h = G.hop; if (h) { const u = clamp(h.t / h.T, 0, 1); return Math.sin(u * Math.PI) * h.h; } return G.at >= 0 && G.at < N ? -G.key[G.at] * 13 : 0; }
    function sweep() { if (!G.prowl || G.paw || G.over) return 0; const u = G.prowl / 9; if (u < .45 || u > .92) return 0; return lerp(1080, 420, (u - .45) / .47) + Math.sin(u * 30) * 20; }

    /* ---------- the room and the piano ---------- */
    function back(q, v) {
      K.plaster(q, v.x, v.y, v.w, 460 - v.y, { c: '#4f6257', sheen: 0, edge: 0 }); q.save(); q.globalAlpha = .28; for (let j = 0, y = v.y; y < 460; y += 74, j++) for (let x = v.x - (j % 2) * 46; x < v.x + v.w; x += 92) { q.fillStyle = '#93a48a'; for (const s of [-1, 1]) { ell(q, x + s * 11, y + 20, 7, 20, s * .55); q.fill(); ell(q, x + s * 7, y + 46, 5, 13, -s * .7); q.fill(); } ell(q, x, y + 8, 6, 15); q.fill(); } q.restore();
      // pictures on the wall: somebody's grandfather, and a fish the cat is fond of
      const pic = (x, y, w, h, fn) => { K.cast(q, { y: 9, blur: 16 }, z => K.wood(z, x, y, w, h, { c: '#a8783c', r: 5 })); K.paper(q, x + 13, y + 13, w - 26, h - 26, { c: '#d8c49a' }); q.save(); q.beginPath(); q.rect(x + 13, y + 13, w - 26, h - 26); q.clip(); fn(x + w / 2, y + h / 2); q.restore(); };
      pic(170, 20, 128, 158, (x, y) => { q.fillStyle = '#6a7a72'; q.fillRect(x - 60, y - 80, 120, 160); q.fillStyle = '#2e2a30'; ell(q, x, y + 66, 50, 48); q.fill(); q.fillStyle = '#dba888'; ell(q, x, y - 4, 24, 30); q.fill(); q.fillStyle = '#efe6d6'; ell(q, x, y + 22, 22, 24); q.fill(); q.fillStyle = '#2a1c18'; ell(q, x - 9, y - 8, 2.6, 3); q.fill(); ell(q, x + 9, y - 8, 2.6, 3); q.fill(); q.fillRect(x - 26, y - 40, 52, 12); q.fillRect(x - 18, y - 62, 36, 26); });
      pic(1330, 34, 190, 118, (x, y) => { q.fillStyle = '#7fa6a4'; q.fillRect(x - 90, y - 60, 180, 120); q.fillStyle = '#d8784a'; ell(q, x - 8, y, 44, 22); q.fill(); K.poly(q, [[x + 28, y], [x + 66, y - 24], [x + 58, y], [x + 66, y + 24]]); q.fill(); q.fillStyle = '#fff'; ell(q, x - 32, y - 5, 6, 6); q.fill(); q.fillStyle = '#222'; ell(q, x - 33, y - 5, 3, 3); q.fill(); });
      K.wood(q, v.x, 452, v.w, 14, { c: '#7a5234' }); K.planks(q, v.x, 466, v.w, v.y + v.h - 466, { n: 6, c: '#5a3c28' }); K.fill(q, 'paper', '#ecdcb4'); q.fillRect(X0 - 14, ROLL, N * KW + 28, BAR - ROLL);
    }
    function frame(q, v) {
      const L = X0 - 14, R = X0 + N * KW + 14, c = '#6e3f28', body = (x, y, w, h, o) => K.wood(q, x, y, w, h, Object.assign({ c }, o));
      K.cast(q, { y: 0, x: 0, blur: 34, a: .6 }, z => { K.wood(z, 6, 214, L - 6, 700, { c, vert: 1 }); K.wood(z, R, 214, 1594 - R, 700, { c, vert: 1 }); }); body(L - 4, 214, R - L + 8, ROLL - 210, {}); K.cast(q, { y: 10, blur: 16 }, z => K.wood(z, -8, 196, 1616, 26, { c: '#84502f', r: 9 }));
      for (const x of [44, 1502]) { q.save(); K.rr(q, x - 6, 262, 66, 210, 10); q.fillStyle = 'rgba(24,8,0,.32)'; q.fill(); K.wood(q, x, 268, 54, 198, { c: '#7c4a2e', r: 7, vert: 1 }); q.restore(); } // brass candle arm, and its candle
      K.blob(q, 92, 440, 60, 16, .5); K.metal(q, 60, 418, 56, 14, { r: 7 }); K.metal(q, 82, 380, 12, 44, { r: 4 }); q.fillStyle = '#efe4c8'; K.rr(q, 76, 322, 24, 62, 5); q.fill(); q.fillStyle = 'rgba(120,80,30,.25)'; q.fillRect(91, 326, 8, 56); 
      const sh = q.createLinearGradient(0, ROLL, 0, ROLL + 46); sh.addColorStop(0, 'rgba(20,6,0,.75)'); sh.addColorStop(1, 'rgba(20,6,0,0)'); q.fillStyle = sh; q.fillRect(L, ROLL, R - L, 46); for (const [x, s] of [[L, 1], [R, -1]]) { const g2 = q.createLinearGradient(x, 0, x + s * 24, 0); g2.addColorStop(0, 'rgba(20,6,0,.6)'); g2.addColorStop(1, 'rgba(20,6,0,0)'); q.fillStyle = g2; q.fillRect(Math.min(x, x + s * 24), ROLL, 24, BAR - ROLL); }
      K.metal(q, L, BAR - 8, R - L, 20, { r: 3 }); for (let i = 0; i < N; i++) { q.fillStyle = '#2a1a0c'; K.rr(q, kx(i) - 17, BAR - 1, 34, 6, 3); q.fill(); } K.cloth(q, L, BAR + 12, R - L, KY - BAR - 8, { c: '#8a2f34', folds: 0 }); K.text(q, 'Humm & Daughters', 800, 234, { font: 'sign', size: 20, c: '#e0b860' });
    }
    function furniture(g) {
      bake('blocks', -10, 640, 1620, 270, (q) => {
        K.cast(q, { y: -4, blur: 18, a: .5 }, z => K.wood(z, -10, 846, 1620, 64, { c: '#7c4a2e' }));
        for (const [x, w] of [[2, 144], [1454, 144]]) K.cast(q, { y: 0, blur: 16 }, z => K.wood(z, x, 772, w, 84, { c: '#8a5434', r: 8 }));
        q.fillStyle = '#1a0c08'; q.beginPath(); q.moveTo(20, 774); q.lineTo(20, 716); q.arc(56, 716, 36, Math.PI, 0); q.lineTo(92, 774); q.fill(); q.lineWidth = 9; q.strokeStyle = '#a06a40'; q.stroke(); K.glow(q, 54, 750, 44, '#ffb050', .55); q.fillStyle = '#c84a3a'; K.rr(q, 34, 744, 18, 14, 3); q.fill(); q.fillStyle = '#e8d8b0'; ell(q, 68, 760, 10, 5); q.fill();
        K.blob(q, 1522, 776, 74, 12, .5); q.fillStyle = '#d9e2de'; ell(q, 1522, 771, 62, 11); q.fill(); q.fillStyle = '#4a7a9a'; q.lineWidth = 2; q.strokeStyle = '#4a7a9a'; ell(q, 1522, 770, 52, 8); q.stroke();
      }).draw(g);
      for (let i = 0; i < NEED - G.cheese - (G.load ? 1 : 0); i++) cheese(g, i > 3 ? 1522 : 1500 + (i % 2) * 44, 764 - Math.floor(i / 2) * 32, 1);
      for (let i = 0; i < G.cheese; i++) cheese(g, 122, 768 - i * 25, .6);
      // how long the paper is still: the spool on the right
      const u = clamp(1 - G.t / PAPER, 0, 1), y = 370; K.blob(g, 1530, y + 8, 46, 46, .4); g.fillStyle = '#8a5a34'; ell(g, 1529, y, 40, 40); g.fill(); g.fillStyle = '#ecdcb4'; ell(g, 1529, y, 10 + 28 * u, 10 + 28 * u); g.fill(); g.strokeStyle = 'rgba(120,80,30,.4)'; g.lineWidth = 1.5; for (let r = 14; r < 10 + 28 * u; r += 5) { ell(g, 1529, y, r, r); g.stroke(); } g.save(); g.translate(1529, y); g.rotate(G.t * 1.2); g.fillStyle = '#c89a48'; g.fillRect(-9, -3, 18, 6); g.fillRect(-3, -9, 6, 18); g.restore(); if (u < .15 && Math.sin(G.t * 8) > 0) { g.strokeStyle = '#ff8a60'; g.lineWidth = 4; ell(g, 1529, y, 44, 44); g.stroke(); }
    }
    function cheese(g, x, y, s) { bake('ch' + s, -40, -44, 80, 60, (q) => { q.scale(s, s); K.blob(q, 0, 4, 34, 7, .4); K.poly(q, [[-26, 2], [24, 2], [28, -14], [-8, -34]]); q.fillStyle = '#e0a634'; q.fill(); K.poly(q, [[-26, 2], [24, 2], [28, -14], [-26, -12]]); q.fillStyle = '#f4ce5c'; q.fill(); K.poly(q, [[-26, -12], [28, -14], [-8, -34]]); q.fillStyle = '#ffe28a'; q.fill(); q.fillStyle = '#c88a24'; ell(q, -10, -5, 5, 4); q.fill(); ell(q, 10, -8, 4, 3); q.fill(); ell(q, 2, -21, 4, 2.4); q.fill(); }).draw(g, x, y); }
    function roll(g) {
      const L = X0 - 14, w = N * KW + 28, h = BAR - ROLL, v = h / LOOK; g.save(); g.beginPath(); g.rect(L, ROLL, w, h); g.clip(); g.strokeStyle = 'rgba(150,100,50,.17)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= N; i++) { g.moveTo(X0 + i * KW, ROLL); g.lineTo(X0 + i * KW, BAR); } g.stroke(); g.fillStyle = 'rgba(150,100,50,.12)'; const o = (G.t * v) % 57; for (let y = ROLL - 57 + o; y < BAR; y += 57) g.fillRect(L, y, w, 1.5);
      for (const n of G.notes) { const y1 = BAR - (n.a - G.t) * v, y0 = BAR - (n.b - G.t) * v, x = kx(n.i), on = n.a <= G.t; if (y1 < ROLL || y0 > BAR) continue; const a = Math.min(y1, BAR + 10); K.rr(g, x - 21, y0 + 2, 42, a - y0 - 4, 14); g.fillStyle = on ? '#ffb84a' : '#4a2a1c'; g.fill(); if (!on) { g.save(); g.clip(); g.fillStyle = 'rgba(255,170,80,.2)'; g.fillRect(x - 21, y0 + 9, 42, a - y0); g.restore(); } g.strokeStyle = on ? '#fff0c0' : 'rgba(255,246,220,.75)'; g.lineWidth = 2; g.stroke(); if (n.crumb === 1) { const cy = Math.min(y1 - 20, BAR - 18); g.fillStyle = '#ffdc6a'; ell(g, x, cy, 10, 8, .4); g.fill(); g.fillStyle = '#c88a24'; ell(g, x - 2, cy, 2.4, 2); g.fill(); } }
      g.restore();
    }
    function keys(g) {
      const paint = (q, on) => { const w = KW - 3, x = -w / 2; q.fillStyle = shade('#f3e8cf', on ? .97 : 1); K.rr(q, x, KY, w, KF - KY, 5); q.fill(); const s = q.createLinearGradient(0, KY, 0, KF); s.addColorStop(0, 'rgba(60,30,10,.5)'); s.addColorStop(.25, 'rgba(60,30,10,.08)'); s.addColorStop(.9, 'rgba(255,255,255,.25)'); s.addColorStop(1, 'rgba(120,80,40,.1)'); q.fillStyle = s; q.fill(); q.fillStyle = 'rgba(90,60,30,.2)'; q.fillRect(x + w - 4, KY, 4, KF - KY); q.fillStyle = 'rgba(255,255,255,.55)'; q.fillRect(x + 2, KY + 40, 2.5, KF - KY - 46); K.rr(q, x, KF - 4, w, 46, 4); q.fillStyle = '#d3bf98'; q.fill(); q.fillStyle = 'rgba(70,36,12,.25)'; q.fillRect(x, KF + 24, w, 18); };
      g.fillStyle = '#160a06'; g.fillRect(X0 - 8, KY - 4, N * KW + 16, 300); const A = bake('wk', -KW / 2, KY - 2, KW, 300, q => paint(q, 0));
      for (let i = 0; i < N; i++) { const d = G.key[i] * 13, x = kx(i), n = now(i); A.draw(g, x, d); if (n || G.hover === i && !n) { K.rr(g, x - KW / 2 + 2, KY + d, KW - 5, KF - KY - 2, 5); if (n) { const k = clamp((n.b - G.t) * 1.8, .12, 1); g.fillStyle = `rgba(255,190,70,${.5 * k})`; g.fill(); } if (G.hover === i) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fill(); } } if (n && n.crumb === 1 && n.a <= G.t) { g.fillStyle = '#ffd04a'; ell(g, x + 14, KF - 26 + d, 9, 7, .4); g.fill(); g.fillStyle = '#b87a1c'; ell(g, x + 12, KF - 26 + d, 2.2, 1.8); g.fill(); } if (d > 2) { const s = g.createLinearGradient(x - KW / 2, 0, x + KW / 2, 0); s.addColorStop(0, 'rgba(30,10,0,.4)'); s.addColorStop(.16, 'rgba(30,10,0,0)'); s.addColorStop(.9, 'rgba(30,10,0,0)'); s.addColorStop(1, 'rgba(30,10,0,.3)'); g.fillStyle = s; g.fillRect(x - KW / 2 + 1, KY + 12, KW - 3, KF - KY); } if (G.at === i && G.off > .02 && !G.wrong) { K.rr(g, x - KW / 2 + 2, KY + d, KW - 5, KF - KY - 2, 5); g.fillStyle = `rgba(255,70,40,${.35 + .3 * Math.sin(G.t * 40)})`; g.fill(); } }
      const B = bake('bk', -30, KY - 4, 64, 160, (q) => { K.blob(q, 4, KY + 132, 30, 14, .5); q.fillStyle = '#120c10'; K.rr(q, -25, KY - 2, 50, 138, 5); q.fill(); q.fillStyle = '#332a30'; K.rr(q, -19, KY - 2, 38, 122, 5); q.fill(); const s = q.createLinearGradient(-19, 0, 19, 0); s.addColorStop(0, 'rgba(255,230,190,.35)'); s.addColorStop(.35, 'rgba(255,230,190,.04)'); q.fillStyle = s; q.fill(); q.fillStyle = 'rgba(255,230,190,.3)'; q.fillRect(-15, KY + 112, 30, 3); });
      for (let i = 0; i < N - 1; i++) if (SHARP.includes(i % 7)) B.draw(g, X0 + (i + 1) * KW, 0); g.fillStyle = 'rgba(16,4,0,.45)'; g.fillRect(X0 - 8, KY - 4, N * KW + 16, 9);
      for (const b of G.bad) { g.strokeStyle = `rgba(255,120,80,${.7 * (1 - b.t / 1.4)})`; g.lineWidth = 5; for (const e of [0, .3]) { const r = (b.t + e) * 190; ell(g, b.x, 700, r, r * .4); g.stroke(); } }
    }

    /* ---------- who is in it ---------- */
    function mouse(g, x, y, load, spin) {
      const h = G.hop, u = h ? clamp(h.t / h.T, 0, 1) : 0, q = G.squash, sx = 1 + q * .24 - (h ? .1 : 0), sy = 1 - q * .26 + (h ? .08 : 0), t = G.t; if (!spin) K.blob(g, x, STAND + 6 + (G.at >= 0 && G.at < N ? G.key[G.at] * 13 : 0), 42 * (h ? .7 : 1), 9, h ? .3 : .5);
      g.save(); g.translate(x, y); if (spin) g.rotate(spin); else if (h) g.rotate(lerp(-.4, .35, u) * G.face); else if (G.off > .02) g.rotate(Math.sin(t * 34) * .1); g.scale(G.face * sx * 1.3, sy * 1.3);
      g.lineCap = 'round'; g.strokeStyle = '#d89a8c'; g.lineWidth = 5; g.beginPath(); g.moveTo(-30, -14); const w = Math.sin(t * 5) * 7; g.bezierCurveTo(-54, -8 + w, -60, -34 - w, -78, -24 + w + (h ? 14 : 0)); g.stroke();
      const c = '#b0a29a'; const F = (px, py, a, b, r, k) => { const s = g.createRadialGradient(px - a * .2, py - b * .5, a * .1, px, py, a * 1.15); s.addColorStop(0, mix(k || c, '#fff4e0', .4)); s.addColorStop(.6, k || c); s.addColorStop(1, shade(k || c, .62)); g.fillStyle = s; ell(g, px, py, a, b, r); g.fill(); };
      const run = h ? 1 : 0; g.fillStyle = '#d89a8c'; for (const [px, s] of [[-18, -1], [16, 1]]) { ell(g, px + s * run * 9, 1 - run * 3, 10, 4.5, s * run * .5); g.fill(); } F(-6, -20, 32, 21, -.08); g.fillStyle = 'rgba(255,240,220,.5)'; ell(g, -2, -9, 22, 9); g.fill();
      F(22, -52 + 6, 13, 14, -.3); F(26, -30, 21, 16, .14); F(10, -48, 15, 16, -.2); g.fillStyle = '#e8a89a'; ell(g, 10, -47, 9, 10, -.2); g.fill(); g.fillStyle = '#1c1210'; const bl = t % 3.1 < .12; ell(g, 31, -35, 3.8, bl ? .8 : 4.6 + G.ear * 1.6); g.fill(); g.fillStyle = '#fff'; if (!bl) { ell(g, 32.4, -37, 1.4, 1.4); g.fill(); } g.fillStyle = '#e07a7a'; ell(g, 47, -27, 4, 3.4); g.fill(); g.strokeStyle = 'rgba(60,40,34,.6)'; g.lineWidth = 1.2; g.beginPath(); for (const a of [-.3, 0, .3]) { g.moveTo(40, -25); g.lineTo(58, -24 + a * 30 + Math.sin(t * 14) * 1.5); } g.stroke();
      // a red scarf, so you never lose sight of yourself
      g.strokeStyle = '#c83a34'; g.lineWidth = 8; g.beginPath(); g.moveTo(8, -34); g.quadraticCurveTo(14, -20, 24, -15); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(8, -32); g.quadraticCurveTo(-8, -38 - run * 10, -22, -32 - run * 16 + w * .5); g.stroke(); if (load) { g.save(); g.translate(-12, -36); g.rotate(-.12); cheese(g, 0, 0, .8); g.restore(); } g.restore();
    }
    function cat(g) {
      const w = G.wake, br = ctx.calm ? 0 : Math.sin(G.z * 1.5) * (1 - w), aw = G.paw || G.over && G.all ? 1 : clamp((w - .3) * 2, 0, 1), up = G.paw ? 1 : clamp((w - .55) * 1.6, 0, 1), F = (x, y, a, b, r, c) => { c = c || FUR; const s = g.createRadialGradient(x - a * .25, y - b * .6, a * .08, x, y, a * 1.1); s.addColorStop(0, mix(c, '#ffe6c0', .36)); s.addColorStop(.55, c); s.addColorStop(1, shade(c, .56)); g.fillStyle = s; ell(g, x, y, a, b, r); g.fill(); };
      K.blob(g, 830, 202, 290, 20, .6); g.save(); g.translate(0, 0); F(900, 130 - br * 3, 190, 80 + br * 4, 0); F(1015, 148, 82, 58, 0); g.save(); ell(g, 900, 130 - br * 3, 190, 80 + br * 4); g.clip(); g.strokeStyle = alpha(FUR2, .75); g.lineWidth = 17; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = 770 + i * 50; g.beginPath(); g.moveTo(x, 38); g.quadraticCurveTo(x + 26, 78, x + 8, 122 - (i % 2) * 14); g.stroke(); } g.restore(); g.fillStyle = 'rgba(30,14,4,.28)'; ell(g, 890, 200, 180, 16); g.fill();
      F(740, 194, 62, 17, .05, PALE); F(1010, 196, 52, 15, 0, PALE); // the head, on its paws
      const hx = 668, hy = 142 - up * 36 + br * 2, el = -.1 - G.ear * .35 - w * .1; g.save(); g.translate(hx, hy); g.rotate(-.05 + up * .05 + Math.sin(G.t * 30) * G.ear * .015);
      for (const s of [-1, 1]) { g.save(); g.translate(s * 50, -44); g.rotate(s * (.32 + el * (s < 0 ? 1 : .4)) + (s < 0 ? Math.sin(G.t * 18) * G.ear * .2 : 0)); K.poly(g, [[-26, 14], [0, -46], [26, 14]]); g.fillStyle = FUR2; g.fill(); K.poly(g, [[-13, 10], [0, -26], [13, 10]]); g.fillStyle = '#d89a88'; g.fill(); g.restore(); }
      F(0, 0, 82, 62, 0); g.strokeStyle = alpha(FUR2, .85); g.lineWidth = 9; g.lineCap = 'round'; for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(s * 20, -56); g.lineTo(s * 14, -32); g.stroke(); } for (const s of [-1, 1]) for (const e of [0, 1]) { g.beginPath(); g.moveTo(s * 78, -4 + e * 18); g.lineTo(s * 58, 0 + e * 14); g.stroke(); } F(-17, 24, 24, 18, 0, PALE); F(17, 24, 24, 18, 0, PALE); g.fillStyle = '#d88478'; K.poly(g, [[-9, 8], [9, 8], [0, 18]]); g.fill();
      const look = clamp((G.x - hx) / 420, -1, 1); for (const s of [-1, 1]) { const o = clamp(s < 0 ? aw * 1.5 : aw * 1.7 - .7, 0, 1), ex = s * 33, ey = -10; if (o < .08) { g.strokeStyle = '#33201a'; g.lineWidth = 5; g.beginPath(); g.arc(ex, ey - 7, 15, .4, Math.PI - .4); g.stroke(); } else { g.fillStyle = '#e8c04a'; ell(g, ex, ey, 17, 16 * o); g.fill(); g.save(); ell(g, ex, ey, 17, 16 * o); g.clip(); g.fillStyle = '#1a120e'; ell(g, ex + look * 7, ey + 4, 5 + up * 5, 15); g.fill(); g.fillStyle = '#fff'; ell(g, ex + look * 7 - 3, ey - 4, 3, 3); g.fill(); g.restore(); g.strokeStyle = '#33201a'; g.lineWidth = 4; ell(g, ex, ey, 17, 16 * o); g.stroke(); } }
      g.strokeStyle = 'rgba(255,244,224,.75)'; g.lineWidth = 2; g.beginPath(); for (const s of [-1, 1]) for (const e of [-1, 0, 1]) { g.moveTo(s * 30, 24 + e * 5); g.lineTo(s * 104, 22 + e * 15 + br * 2); } g.stroke(); if (G.paw) { g.fillStyle = '#5a2420'; ell(g, 0, 36, 13, 12); g.fill(); } else { g.strokeStyle = '#4a2c22'; g.lineWidth = 3; g.beginPath(); g.moveTo(-12, 26); g.quadraticCurveTo(0, 34, 0, 18); g.quadraticCurveTo(0, 34, 12, 26); g.stroke(); } g.restore(); F(612, 199, 44, 15, 0, PALE); F(700, 203, 38, 13, 0, PALE); g.restore();
      if (w < .3 && !G.over) for (let i = 0; i < 3; i++) { const u = (G.z * .28 + i / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI) * .8; K.text(g, 'z', 560 - u * 70 + Math.sin(u * 6) * 8, 100 - u * 80, { size: 24 + u * 18, c: '#fff0d0' }); g.globalAlpha = 1; }
    }
    function furLine(g, pts, w0, w1, c) { for (const [q, k] of [[shade(c, .55), 1], [c, .8], [mix(c, '#ffe6c0', .3), .3]]) { g.strokeStyle = q; g.lineCap = g.lineJoin = 'round'; const n = 22; for (let i = 0; i < n; i++) { const P = (u) => { const a = 1 - u; return [a * a * a * pts[0][0] + 3 * a * a * u * pts[1][0] + 3 * a * u * u * pts[2][0] + u * u * u * pts[3][0], a * a * a * pts[0][1] + 3 * a * a * u * pts[1][1] + 3 * a * u * u * pts[2][1] + u * u * u * pts[3][1]]; }, a = P(i / n), b = P((i + 1) / n); g.lineWidth = lerp(w0, w1, i / n) * k; g.beginPath(); g.moveTo(a[0] - (1 - k) * 4, a[1]); g.lineTo(b[0] - (1 - k) * 4, b[1]); g.stroke(); } } }
    function tail(g) { const s = sweep(), a = Math.sin(G.tail * 1.1) * 46 + G.wake * Math.sin(G.tail * 6) * 24, u = G.prowl ? G.prowl / 9 : 0, k = s ? K.step(.45, .52, u) * (1 - K.step(.86, .92, u)) : 0, ex = lerp(1120 + a, s || 1120, k), ey = lerp(420 + Math.sin(G.tail) * 14, 746, k); g.save(); g.shadowColor = 'rgba(20,6,0,.45)'; g.shadowBlur = 14; g.shadowOffsetX = 8; g.shadowOffsetY = 6; g.lineWidth = 1; g.restore(); furLine(g, [[1070, 168], [1190, 190], [1130 + a * .3, 320], [ex, ey]], 38, 26, FUR); g.fillStyle = FUR2; ell(g, ex, ey, 14, 17); g.fill(); }
    function paw(g) { const p = G.paw, t = p.t, u = t < .28 ? K.ease.out(t / .28) * .55 : t < .42 ? lerp(.55, 1, (t - .28) / .14) : t < .9 ? 1 : 1 - K.ease.io(clamp((t - .9) / .6, 0, 1)), y = lerp(200, STAND - 14, u), x = lerp(760, p.x, clamp(u * 1.3, 0, 1)); K.blob(g, p.x, STAND + 8, 80 * u, 16 * u, .5); furLine(g, [[770, 170], [770, 60], [x, y - 330 * u], [x, y]], 66, 50, FUR); g.fillStyle = PALE; ell(g, x, y, 46, 32); g.fill(); g.strokeStyle = 'rgba(80,50,30,.6)'; g.lineWidth = 4; g.beginPath(); for (const e of [-15, 15]) { g.moveTo(x + e, y + 8); g.lineTo(x + e, y + 28); } g.stroke(); }
  },
});
}
