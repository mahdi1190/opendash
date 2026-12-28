/* ============================================================
   FOLK TO PLAY WITH, step 12: the Moments book, its first ten pages. Now and then, when you have stood a moment and the right villager is
   near you at the right kind of place, hour and weather, a short wordless scene plays (folk3's director: soft bars, the camera settles,
   Skip in the corner): Pip tries to catch a falling leaf in his hat and misses five times. Each one you see adds a pressed-flower page to
   the Moments book in the Journal, with a hint at the next. Every five pages a framed pressing comes for your cottage wall. Friends in
   your garden see the moment at the same time (it is public: mo|play), and it goes in their book too. Watch again from the page.
   - The ten (P3_MOMENTS, P3_MOMENT_SCENES in 94-garden-p3folk-2moments.js): each asks for a kind of thing, a terrain or what the villager
     is doing, an hour, a season and weather; the stage is wherever the villager is (rule 17). No Hollin, nothing near the story, Pip never
     in deep water.
   - At most one in twenty minutes and three a day; ones you have not seen first; one you have seen plays again at most once a day.
   - The pictures (falling leaves, a heap of soil, the moon on the water, frogs and their notes, a gust and a flying map, bees, a beetle,
     splashes, a snow mole) are still sprites moved by CSS, made once a moment and freed after it; a friend's screen plays the same from
     the time since the moment began (row.g), at the stage it was given.
   Rewards: each new page 1 XP; at five and ten pages a framed pressing for your wall (hf-p3-moments-1, -2); the ribbon "Moments".
   Saved: p3mo.<id> (the day you saw it), p3mor.<id> (seen again today), p3mx ({ d, n, at }: moments today and when the last began).
   ============================================================ */
const _p3mo = { S: [], stillT: 0, lastTry: 0, frogs: [], notes: null, croakT: 0, hushT: 0, sel: '', endT: 0 };
const P3_MO_GAP = 20, P3_MO_DAY = 3;   // (vale minutes between two; how many a day)
/* ---------- what each moment needs: by kind, terrain, what they are doing, the hour, the season and the weather ---------- */
function _p3moAfterRain(m, h) { return !!(m && m.rain && !m.rain.now && m.rain.last && m.now - m.rain.last < h * 3600000); }
function _p3moWater(x, y, r) { for (const rr of [0.8, 1.4, 2, r || 2.4]) for (let a = 0; a < 8; a++) { const t = (() => { try { return gardenTerrainAt(x + Math.cos(a * Math.PI / 4) * rr, y + Math.sin(a * Math.PI / 4) * rr * 0.8); } catch (e) { return ''; } })(); if (t === 'water' || t === 'deep') return { x: x + Math.cos(a * Math.PI / 4) * rr, y: y + Math.sin(a * Math.PI / 4) * rr * 0.8, side: Math.cos(a * Math.PI / 4) >= 0 ? 1 : -1 }; } return null; }
function _p3moTree(x, y, r) { try { if ((typeof _p3aTrunks === 'function' ? _p3aTrunks() : []).some(t => Math.hypot(t.x - x, (t.y - y) * 1.2) < r)) return true; return gardenAffordThings().some(t => /tree|oak/.test(String(t.kind || '')) && Math.hypot(t.x - x, t.y - y) < r); } catch (e) { return false; } }
function _p3moKindNear(kinds, x, y, r) { let best = null, bd = r; try { for (const t of gardenAffordThings()) { if (!kinds.includes(t.kind)) continue; const d = Math.hypot(t.x - x, t.y - y); if (d < bd) { bd = d; best = t; } } } catch (e) { best = null; } return best; }
function _p3moAct(V) { return String((V && V.entry && V.entry.act) || ''); }
function _p3moGround(x, y) { try { return gardenTerrainAt(x, y); } catch (e) { return ''; } }
/** Is this moment on, here and now, for this villager? The context its pictures need, or null. relax: watching again (no hour or weather). */
function _p3moCtx(row, m, V, relax) {
  if (!V || V.x == null) return null;
  const tod = m.tod, s = m.season, rain = !!(m.rain && m.rain.now), act = _p3moAct(V), x = V.x, y = V.y, ok = (c) => relax || c;
  switch (row.id) {
    case 'leaf-hat': return ok(s === 'autumn' && tod === 'day') && _p3moTree(x, y, relax ? 6 : 3) ? {} : null;
    case 'flowerpot': return ok((s === 'spring' || s === 'summer') && (tod === 'dawn' || _p3moAfterRain(m, 3)) && act === 'tend') && /^(open-grass|snow)$/.test(_p3moGround(x, y)) ? {} : null;
    case 'back-to-back': { const w = _p3moWater(x, y, 2.6); return ok((tod === 'dusk' || tod === 'night') && !rain && act === 'fish') && w && p3Out('wick') ? { wet: w } : null; }
    case 'frog-choir': { const w = _p3moWater(x, y, 2.2); return ok((s === 'spring' || s === 'summer') && tod === 'dusk' && _p3moAfterRain(m, 8)) && w ? { wet: w } : null; }
    case 'map-gust': { if (!ok(s !== 'winter' && tod === 'day' && !rain && p3Seed('gust', m.today) % 3 === 0 && ['read', 'sit', 'sitout'].includes(act))) return null; let B = null; try { for (const t of gardenAffordThings()) { if (!['lamp', 'signpost', 'milestone', 'notice-board', 'postbox'].includes(t.kind) || Math.hypot(t.x - x, t.y - y) > 7) continue; let q = { x: t.x, y: t.y, w: t.w || 1 }; try { q = gardenAffordDrawnBase(t) || q; } catch (e) { /* the plan's */ } const dir = q.x >= x ? 1 : -1; if (_p3moWater(q.x, q.y, 0.8) || !p3StandOk(q.x - dir * 0.9, q.y + 0.25)) continue; if (!B || Math.hypot(q.x - x, q.y - y) < Math.hypot(B.x - x, B.y - y)) B = q; } } catch (e) { B = null; } return { post: B }; }
    case 'bee-count': { if (!ok((s === 'spring' || s === 'summer') && (tod === 'dawn' || (tod === 'day' && (typeof _vfrMinute === 'function' ? _vfrMinute() : 720) < 690)))) return null; const fruit = typeof _p3cFruitTrees === 'function' && _p3cFruitTrees().some(f => Math.hypot(f.x - x, f.y - y) < 5); const skep = _p3moKindNear(['p3-bee-bole', 'beehive', 'skep'], x, y, 5); return fruit || skep || relax ? {} : null; }
    case 'snail-race': { if (!ok(!rain && tod === 'day' && (act === 'post' || act === 'wander'))) return null; for (const dir of [1, -1]) if ([0.7, 1.3, 1.9].every(d => p3StandOk(x + dir * d, y))) return { dir }; return null; }
    case 'puddles': { if (!ok(rain || _p3moAfterRain(m, 3))) return null; let P = []; try { P = (typeof gardenPetPuddles === 'function' ? gardenPetPuddles() : []) || []; } catch (e) { P = []; } const near = P.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y) && Math.hypot(p.x - x, p.y - y) < 6 && !_p3moWater(p.x, p.y, 1.2)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, 3); return near.length >= 2 ? { puddles: near.map(p => ({ x: p.x, y: p.y })) } : null; }
    case 'umbrella': return ok(rain) ? {} : null;
    case 'snow-mole': return ok(s === 'winter' && ['tend', 'wander', 'look'].includes(act)) && /^(snow|open-grass)$/.test(_p3moGround(x, y)) && (relax || _p3moGround(x, y) === 'snow' || (m.rain && m.rain.snow)) && p3StandOk(x + 1, y) ? {} : null;
  }
  return null;
}
/* ---------- the trigger: every two seconds, a few compares ---------- */
function _p3moTick(m) {
  if (m.visit || !(typeof gardenFolkLive === 'function' && gardenFolkLive()) || typeof _vfr === 'undefined' || !_vfr.on) return;
  if (p3Walking()) { _p3mo.stillT = performance.now(); return; }
  if (performance.now() - _p3mo.stillT < 3000 || p3Busy() || _p3.door || (typeof _wd !== 'undefined' && _wd.t < 40)) return;
  try { if ((typeof _hsInside === 'function' && _hsInside()) || (typeof _gw !== 'undefined' && _gw.boat) || (typeof gardenWorldCovered === 'function' && gardenWorldCovered())) return; } catch (e) { return; }
  const W = _p3W(), now = _p3mNow(m), X = W.p3mx && W.p3mx.d === m.today ? W.p3mx : { d: m.today, n: 0, at: -1e9 };
  if (X.n >= P3_MO_DAY || now - X.at < P3_MO_GAP) return;
  const rows = P3_MOMENTS.filter(r => !W['p3mo.' + r.id]).concat(P3_MOMENTS.filter(r => W['p3mo.' + r.id] && W['p3mor.' + r.id] !== m.today));
  for (const row of rows) {
    const V = p3V(row.who); if (!V || !p3Out(row.who) || V.drive || V.visit || V.hold || !V.arrived || !gardenFolkFree(row.who, 'scene')) continue;
    if (Math.hypot(V.x - _gw.px, V.y - _gw.py) > 12) continue;
    const ctx = _p3moCtx(row, m, V, false); if (!ctx) continue;
    if (_p3moPlay(row, ctx, m, false)) { W.p3mx = { d: m.today, n: X.n + 1, at: now }; _p3Save(); return; }
  }
}
/** Play one (watching it again: no rewards, the cast where they are). */
function _p3moPlay(row, ctx, m, replay) {
  _p3moClear();
  const ok = p3Moment('p3m-' + row.id, { public: !replay, replay: !!replay, teller: row.who }, Object.assign({ moment: row.id }, ctx || {}));
  if (!ok) return false;
  _p3mo.endT = 0;
  if (!replay) _p3moSeen(row, m);
  return true;
}
/** A page for the book (yours, or a friend's who saw it in your garden): 1 XP, and at five and ten a framed pressing for your wall. */
function _p3moSeen(row, m) {
  const W = _p3W(), today = (m && m.today) || _p3Today();
  if (W['p3mo.' + row.id]) { W['p3mor.' + row.id] = today; _p3Save(); return; }
  W['p3mo.' + row.id] = today; W['p3mor.' + row.id] = today; W.vxh = W.vxh || 1; _p3Save();
  p3Xp('moment.' + row.id, 1);
  const n = P3_MOMENTS.filter(r => W['p3mo.' + r.id]).length;
  setTimeout(() => {
    p3Toast(`A new page in your Moments book: ${row.fname}, pressed. It is in your Field Journal.`, 'flower-2');
    if (n >= 5 && p3Grant('moments-1', { 'decor:hf-p3-moments-1': 1 })) setTimeout(() => p3Toast('Five pages! A framed pressing of their flowers for your cottage wall is in your house chest.', 'gift'), 2600);
    if (n >= 10 && p3Grant('moments-2', { 'decor:hf-p3-moments-2': 1 })) setTimeout(() => p3Toast('Ten pages! A second framed pressing for your wall is in your house chest.', 'gift'), 2800);
  }, 1400);
}
/* ---------- the pictures in the world ---------- */
function _p3moSprite(id, x, y, svg, ms, o) {
  o = o || {};
  let S = null; try { S = wdSprite({ id: 'p3mo-' + id, x, y, still: !o.update, ground: true, hit: 0, svg, lift: o.lift || 0, z: o.z != null ? o.z : null, update: o.update || function () { } }); } catch (e) { return null; }
  _p3mo.S.push(S);
  if (ms) setTimeout(() => { try { S.remove(); } catch (e) { /* gone */ } _p3mo.S = _p3mo.S.filter(q => q !== S); }, ms);
  return S;
}
function _p3moClear() { for (const S of _p3mo.S) { try { S.remove(); } catch (e) { /* gone */ } } _p3mo.S = []; _p3mo.frogs = []; _p3mo.notes = null; _p3mo.croakT = 0; }
function _p3moTeller(S) { const id = S && S.R && S.R.actors ? S.R.actors.get('teller') : ''; return id ? p3V(id) : null; }
function _p3moWith(S) { const id = S && S.R && S.R.actors ? S.R.actors.get('with') : ''; return id ? p3V(id) : null; }
function _p3moAt(S) { const V = _p3moTeller(S); return V ? { x: V.x, y: V.y, face: V.face || 1 } : S && S.R && S.R.stage ? { x: S.R.stage.x, y: S.R.stage.y, face: 1 } : null; }
/** Leaves falling round someone: five to the ground, the sixth onto their head (it stays). */
function _p3moLeavesSvg(seed) {
  const r = GART.rng('p3mol' + seed), cols = ['#c8642e', '#e08a2e', '#b8442a', '#d8a030', '#c8582a', '#e09a3a'];
  let s = '';
  for (let i = 0; i < 6; i++) {
    const last = i === 5, x0 = (r() - 0.5) * 30, x1 = last ? 1 : (r() < 0.5 ? -1 : 1) * (10 + r() * 16), y1 = last ? -40 : -1 + r() * 3;
    s += `<g class="p3mo-leaf${last ? ' is-last' : ''}" style="--x0:${x0.toFixed(1)}px;--x1:${x1.toFixed(1)}px;--y1:${y1.toFixed(1)}px;animation-delay:${(i * 1.15 + (last ? 0.4 : 0)).toFixed(2)}s"><path d="M-4 0Q-3 -4 0 -5Q3 -4 4 0Q2 2 0 2.6Q-2 2 -4 0Z" fill="${cols[i]}"/><path d="M0 2.6V-4.6" stroke="#7a3a1a" stroke-width=".5"/></g>`;
  }
  return s;
}
function _p3moHeapSvg(k) {
  const A = GART, r = A.rng('p3moh'), h = k ? 9 : 3;
  let s = A.P('#2a2018', A.ell(0, 1, 14, 3), 0.22) + A.P('#4a3220', `M-13 1Q-10 ${-h * 0.7} -3 ${-h}Q4 ${-h - 1.4} 9 ${-h * 0.6}Q13 -2 13 1Z`) + A.P('#6a4a30', `M-10 0Q-7 ${-h * 0.6} -2 ${-h * 0.9}Q3 ${-h * 0.95} 6 ${-h * 0.5}Q4 -1 -10 0Z`, 0.9);
  for (let i = 0; i < 6; i++) s += A.P(r() < 0.5 ? '#3a2618' : '#7a5a3a', A.circ((r() - 0.5) * 24, -r() * h * 0.6, 0.7 + r() * 0.6), 0.85);
  return `<g class="p3mo-heap">${s}</g>`;
}
function _p3moMoonSvg() {
  return '<g class="p3mo-moon"><ellipse cx="0" cy="0" rx="20" ry="4.6" fill="#f4f0d8" opacity=".22"/><ellipse cx="0" cy="0" rx="9" ry="2.6" fill="#fffbe6" opacity=".55"/>'
    + '<path class="p3mo-shim" d="M-16 -1h8M-4 1h10M6 -1.6h8M-10 2.4h6" stroke="#fffbe6" stroke-width=".9" opacity=".7"/></g>';
}
function _p3moFrogSvg(sing, i) {
  const c = ['#5a8a3a', '#6a9a44', '#4e7a34'][i % 3];
  return '<ellipse cx="0" cy=".8" rx="5.4" ry="1.4" fill="#1e2a16" opacity=".25"/>'
    + `<path d="M-5 0Q-6 -3 -3.6 -4.6Q-3.6 -7 -1.6 -7Q0 -6.6 0 -5.4Q0 -6.6 1.6 -7Q3.6 -7 3.6 -4.6Q6 -3 5 0Z" fill="${c}"/><path d="M-4.4 -.4Q-4.6 -3 -2.6 -4.2" stroke="#8ab85a" stroke-width=".7" fill="none" opacity=".7"/>`
    + '<circle cx="-1.8" cy="-6" r="1" fill="#f4e8a0"/><circle cx="1.8" cy="-6" r="1" fill="#f4e8a0"/><circle cx="-1.8" cy="-6" r=".45" fill="#1a1a10"/><circle cx="1.8" cy="-6" r=".45" fill="#1a1a10"/>'
    + (sing ? `<ellipse class="p3mo-pouch" style="animation-delay:${(i * 0.17).toFixed(2)}s" cx="0" cy="-2.6" rx="2.4" ry="1.8" fill="#d8e8a0" opacity=".9"/>` : '');
}
function _p3moNotesSvg() { let s = ''; for (let i = 0; i < 5; i++) s += `<g class="p3mo-note" style="--nx:${((i % 2 ? 1 : -1) * (4 + i * 2)).toFixed(0)}px;animation-delay:${(i * 0.42).toFixed(2)}s"><path d="M0 0V-6l3.4 -1.2V-1.4" stroke="#3a3428" stroke-width=".8" fill="none"/><ellipse cx="-1" cy="0" rx="1.4" ry="1" fill="#3a3428"/></g>`; return s; }
function _p3moGustSvg(dir) { let s = ''; for (let i = 0; i < 4; i++) s += `<path class="p3mo-gust" style="animation-delay:${(i * 0.22).toFixed(2)}s" d="M${-30 * dir} ${-14 - i * 7}q${14 * dir} -6 ${30 * dir} 0t${30 * dir} 0" stroke="#f4f4ec" stroke-width="1.2" fill="none" opacity=".7"/>`; return `<g>${s}</g>`; }
function _p3moMapSvg(wrapped) {
  if (wrapped) return '<g class="p3mo-flap"><path d="M-6 -30Q0 -34 6 -30L7 -18Q0 -22 -7 -18Z" fill="#efe4c4"/><path d="M-6 -30Q0 -34 6 -30L6.6 -26Q0 -30 -6.6 -26Z" fill="#d8c8a0" opacity=".8"/><path d="M-4 -26l8 .6M-4 -23l7 .4" stroke="#a8442e" stroke-width=".5" opacity=".7"/></g>';
  return '<g class="p3mo-tumble"><path d="M-7 -5L7 -6.4L6 5L-6 6Z" fill="#efe4c4"/><path d="M-7 -5L0 -5.8L-.6 5.6L-6 6Z" fill="#fff8e4" opacity=".7"/><path d="M-4 -2l8 -.4M-4 1l6 -.2" stroke="#a8442e" stroke-width=".6" opacity=".7"/><path d="M2 -4q2 2 0 5" stroke="#3f7fa8" stroke-width=".6" fill="none"/></g>';
}
function _p3moBeesSvg() { let s = ''; for (let i = 0; i < 5; i++) s += `<g class="p3mo-orbit" style="--r:${(9 + i * 3).toFixed(1)}px;animation-duration:${(1.6 + i * 0.35).toFixed(2)}s;animation-delay:${(-i * 0.5).toFixed(2)}s"><g class="p3mo-bee"><g transform="scale(1.9)"><ellipse cx="0" cy="0" rx="1.8" ry="1.2" fill="#e8b020"/><path d="M-.4 -1.1v2.2M.8 -1.1v2.2" stroke="#2a2010" stroke-width=".6"/><ellipse cx="-.4" cy="-1.6" rx="1.2" ry=".8" fill="#ffffff" opacity=".75"/></g></g></g>`; return s; }
function _p3moBeetleSvg(dir) { return `<g transform="scale(${dir} 1)"><ellipse cx="0" cy=".6" rx="4.6" ry="1.2" fill="#1e1a10" opacity=".25"/><g class="p3mo-legs"><path d="M-2 -1l-2 2M0 -1l-.6 2.4M2 -1l2 2" stroke="#2a2418" stroke-width=".6"/></g><ellipse cx="0" cy="-2" rx="3.6" ry="2.4" fill="#2e4a3a"/><ellipse cx="-.8" cy="-2.8" rx="1.6" ry=".9" fill="#6a9a7a" opacity=".6"/><circle cx="3.6" cy="-1.8" r="1.3" fill="#1e2a22"/><path d="M4.6 -2.6l1.6 -1.4M4.6 -1.6l1.8 -.6" stroke="#1e2a22" stroke-width=".4"/></g>`; }
function _p3moShapeSvg() {
  return '<g class="p3mo-shape"><path d="M-26 0Q-24 -6 -14 -6Q-6 -9 4 -7Q12 -8 18 -5Q26 -4 26 0Q22 4 12 4Q4 6 -6 5Q-18 5 -26 0Z" fill="#c8d4e0" opacity=".55"/>'
    + '<path d="M-14 -5Q-12 -12 -6 -11M-14 4Q-12 10 -6 9M10 -6Q14 -12 18 -9M10 4Q14 10 18 8" stroke="#a8b8cc" stroke-width="2.2" fill="none" opacity=".55"/>'
    + '<path d="M18 -2Q24 -3 25 -1" stroke="#98a8bc" stroke-width="1" fill="none" opacity=".6"/><ellipse cx="-20" cy="-1" rx="4" ry="2" fill="#e8f0f8" opacity=".5"/></g>';
}
/* the host's pictures (the director's fx steps: S the playing moment, C this lane's context for it) */
p3On('fx', (S) => { const p = _p3moAt(S); if (p) _p3moSprite('leaves', p.x, p.y + 0.06, _p3moLeavesSvg(S.id), 14000); }, 'p3m-leaves');
p3On('fx', (S) => { const p = _p3moAt(S); if (!p) return; const side = p.face < 0 ? -1 : 1, at = [[0.6 * side, 0.12], [-0.6 * side, 0.12], [0, 0.55]].map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy })).find(q => /^(open-grass|snow|sand)$/.test(_p3moGround(q.x, q.y)) && p3StandOk(q.x, q.y)); if (!at) return; const x = at.x, y = at.y; const H = _p3moSprite('heap', x, y, _p3moHeapSvg(0), 13000); setTimeout(() => { if (H) wdArt(H, _p3moHeapSvg(1)); }, 700); [400, 1500, 2400].forEach(t => setTimeout(() => { try { _glFx(x, y - 0.1, 'soil', {}); } catch (e) { /* quiet */ } }, t)); }, 'p3m-soil');
p3On('fx', (S) => { const p = _p3moAt(S); if (p) { try { _glFx(p.x + 0.5, p.y, 'soil', {}); } catch (e) { /* quiet */ } } }, 'p3m-soilend');
p3On('fx', (S, C) => { const w = (C && C.wet) || (S.R.names.get('wet')); const p = _p3moAt(S); if (!p) return; const x = w ? w.x : p.x + 2, y = w ? w.y + 0.3 : p.y - 0.6; _p3moSprite('moon', x, y, _p3moMoonSvg(), 16000, { z: y - 0.5 }); }, 'p3m-moon');
p3On('fx', (S, C) => {
  const V = _p3moTeller(S), Wv = _p3moWith(S); if (!V || !Wv) return;
  const side = C && C.wet ? C.wet.side : (V.face || 1), to = [0.72, 0.95, 1.2].map(d => ({ x: V.x - side * d, y: V.y + 0.04 })).find(q => p3StandOk(q.x, q.y)) || { x: V.x - side * 0.9, y: V.y + 0.2 };
  C.back = to; C.side = side;
  gardenFolkDrive(Wv.id, { by: 'scene', to, gait: 'r', noTalk: true, face: { x: V.x - side * 4, y: V.y } });
  [0, 500, 1000].forEach(t => setTimeout(() => { try { _glFx(Wv.x, Wv.y - 1.2, 'petals', { c: ['#8a6a4a', '#c8b090'], lift: 30 }); } catch (e) { /* quiet */ } }, t));
}, 'p3m-land');
p3On('fx', (S, C) => { const Wv = _p3moWith(S), V = _p3moTeller(S); if (!Wv || !V) return; const side = (C && C.side) || 1; if (C && C.back) { Wv.x = C.back.x; Wv.y = C.back.y; } gardenFolkPose(Wv.id, 'sit', { x: V.x - side * 4, y: V.y }); }, 'p3m-sit');
p3On('fx', (S, C) => {
  const p = _p3moAt(S); if (!p) return; const w = (C && C.wet) || { x: p.x + 1.4, y: p.y, side: 1 };
  _p3mo.frogs = [];
  const pts = [];
  for (const [u, v] of [[0.55, 0.35], [0.2, 0.75], [0.85, -0.1], [-0.2, 0.9], [1.05, 0.5]]) {
    const x = p.x + (w.x - p.x) * u + (v * 0.6), y = p.y + (w.y - p.y) * u + v * 0.4;
    if (pts.some(q => Math.hypot(q.x - x, q.y - y) < 0.55)) continue;
    const t = _p3moGround(x, y); if (t === 'water' || t === 'deep' || Math.hypot(x - p.x, y - p.y) < 0.6) continue;
    pts.push({ x, y }); if (pts.length >= 4) break;
  }
  pts.forEach((q, i) => { const F = _p3moSprite('frog' + i, q.x, q.y, _p3moFrogSvg(false, i), 16000); if (F) _p3mo.frogs.push(F); });
  C.frogs = pts;
}, 'p3m-frogs');
function _p3moSing(on, at) {
  _p3mo.frogs.forEach((F, i) => { try { wdArt(F, _p3moFrogSvg(on, i)); } catch (e) { /* gone */ } });
  if (on) { if (!_p3mo.notes && at) _p3mo.notes = _p3moSprite('notes', at.x, at.y, _p3moNotesSvg(), 16000, { lift: 12 }); else if (_p3mo.notes) wdArt(_p3mo.notes, _p3moNotesSvg()); const t0 = performance.now(); _p3mo.croakT = t0; let nth = 0; const croak = () => { if (_p3mo.croakT !== t0) return; try { _glSound('croak'); } catch (e) { /* quiet */ } setTimeout(croak, 520 + (nth++ * 97) % 260); }; croak(); }
  else { _p3mo.croakT = 0; if (_p3mo.notes) wdArt(_p3mo.notes, ''); }
}
p3On('fx', (S, C) => { const f = C && C.frogs && C.frogs[0]; _p3moSing(true, f ? { x: f.x, y: f.y - 0.1 } : _p3moAt(S)); }, 'p3m-notes');
p3On('fx', () => _p3moSing(false), 'p3m-hush');
p3On('fx', (S, C) => {
  const V = _p3moTeller(S); if (!V) return;
  const post = C && C.post, dir = post ? (post.x >= V.x ? 1 : -1) : (V.face || 1), to = post ? { x: post.x - dir * 0.05, y: post.y + 0.02 } : { x: V.x + dir * 2.4, y: V.y + 0.4 };
  _p3moSprite('gust', V.x, V.y, _p3moGustSvg(dir), 4000, { lift: 20 });
  try { gardenSfx('swish'); } catch (e) { /* quiet */ }
  const x0 = V.x + dir * 0.3, y0 = V.y, t0 = performance.now(), dur = 1700;
  const M = _p3moSprite('map', x0, y0, _p3moMapSvg(false), 30000, { lift: 26, update(dt, Sp) { const k = Math.min(1, (performance.now() - t0) / dur), e = k * k * (3 - 2 * k); Sp.x = x0 + (to.x - x0) * e; Sp.y = y0 + (to.y - y0) * e; Sp.lift = post ? 26 + Math.sin(k * Math.PI) * 30 : 26 * (1 - e) + Math.sin(k * Math.PI) * 26; if (k >= 1 && !Sp._landed) { Sp._landed = true; Sp.update = function () { }; wdArt(Sp, post ? _p3moMapSvg(true) : '<g transform="translate(0 0) scale(1 .45)">' + _p3moMapSvg(false) + '</g>'); Sp.lift = post ? 0 : 1; } } });
  C.map = M; C.to = to; C.dir = dir;
}, 'p3m-gust');
p3On('fx', (S, C) => { const V = _p3moTeller(S); if (!V || !C || !C.to) return; const at = [0.75, 1, 1.3].map(d => ({ x: C.to.x - C.dir * d, y: C.to.y + 0.25 })).find(q => p3StandOk(q.x, q.y)) || { x: C.to.x - C.dir * 0.9, y: C.to.y + 0.4 }; gardenFolkDrive(V.id, { by: 'scene', to: at, gait: 'w', noTalk: true, face: { x: C.to.x, y: C.to.y } }); }, 'p3m-fetch');
p3On('fx', (S, C) => { const V = _p3moTeller(S); if (C && C.map) { try { C.map.remove(); } catch (e) { /* gone */ } } if (V) p3HoldProp(V.id, 'maproll'); }, 'p3m-unwrap');
p3On('fx', (S) => { const p = _p3moAt(S); if (p) _p3moSprite('bees', p.x, p.y + 0.02, _p3moBeesSvg(), 13000, { lift: 44 }); try { _glSound('buzz'); setTimeout(() => _glSound('buzz'), 1800); } catch (e) { /* quiet */ } }, 'p3m-bees');
p3On('fx', (S, C) => {
  const V = _p3moTeller(S); if (!V) return; const dir = (C && C.dir) || 1, x0 = V.x + dir * 0.35, y0 = V.y + 0.28, t0 = performance.now();
  _p3moSprite('beetle', x0, y0, _p3moBeetleSvg(dir), 15000, { update(dt, Sp) { const k = Math.min(1, (performance.now() - t0) / 9200); Sp.x = x0 + dir * 1.62 * k; } });
  C.dir = dir;
}, 'p3m-beetle');
p3On('fx', (S, C) => { const V = _p3moTeller(S); if (!V) return; const dir = (C && C.dir) || 1; gardenFolkDrive(V.id, { by: 'scene', to: { x: V.x + dir * 1.78, y: V.y }, gait: 'w', speed: 9.6, noTalk: true, face: dir }); }, 'p3m-inch');
p3On('fx', (S, C) => {
  const V = _p3moTeller(S); if (!V || !C || !C.puddles) return; const P = C.puddles.slice(0, 3), W = GARDEN_WORLD;
  const hop = (k) => {
    if (!gardenSceneBusy() || k >= P.length) return;
    const q = P[k], last = k === P.length - 1;
    gardenFolkDrive(V.id, { by: 'scene', to: { x: q.x, y: q.y }, gait: 'r', noTalk: true, pose: 'jump', then: () => {
      try { _glFx(q.x, q.y, 'splash', { n: last ? 16 : 8 }); if (typeof gardenPetStepEffect === 'function') gardenPetStepEffect({ x: q.x * W.cellW, y: W.sky + q.y * W.cellH, size: last ? 2.3 : 1.6, track: 'none' }); _glSound('pop'); } catch (e) { /* quiet */ }
      const D = gardenFolkDriven(V.id); if (D) { D.pose = last ? 'shrug' : 'jump'; if (last) D.lift = -5; }
      setTimeout(() => hop(k + 1), last ? 0 : 1300);
    } });
  };
  hop(0);
}, 'p3m-hops');
p3On('fx', (S) => { const V = _p3moTeller(S), Wv = _p3moWith(S); if (!V || !Wv) return; const side = V.x <= Wv.x ? -1 : 1, to = [0.75, 0.95, 1.2].map(d => ({ x: Wv.x + side * d, y: Wv.y + 0.05 })).find(q => p3StandOk(q.x, q.y)) || { x: Wv.x + side * 0.9, y: Wv.y + 0.2 }; gardenFolkDrive(V.id, { by: 'scene', to, gait: 'w', noTalk: true, face: { x: Wv.x, y: Wv.y } }); }, 'p3m-shelter');
p3On('fx', (S) => { const p = _p3moAt(S); if (!p) return; [0, 900, 1800, 2700].forEach((t, i) => setTimeout(() => { try { _glFx(p.x + [-0.3, 0.22, -0.08, 0.36][i], p.y, 'flurry', { n: 7 }); } catch (e) { /* quiet */ } }, t)); }, 'p3m-flurry');
p3On('fx', (S) => { const V = _p3moTeller(S); if (!V) return; _p3moSprite('shape', V.x, V.y + 0.04, _p3moShapeSvg(), 16000, { z: V.y - 0.4 }); gardenFolkDrive(V.id, { by: 'scene', to: { x: V.x + 1, y: V.y + 0.05 }, gait: 'w', noTalk: true, face: { x: V.x, y: V.y } }); }, 'p3m-shape');
/* a friend's screen: the same pictures, from the stage it was given, by the time since the moment began */
const _P3_MO_GUEST = Object.freeze({
  leaves: (st) => _p3moSprite('leaves', st.x, st.y + 0.06, _p3moLeavesSvg('g'), 14000),
  soil: (st) => { const H = _p3moSprite('heap', st.x + 0.6, st.y + 0.12, _p3moHeapSvg(0), 12000); setTimeout(() => { if (H) wdArt(H, _p3moHeapSvg(1)); }, 700); },
  moon: (st) => { const w = _p3moWater(st.x, st.y, 2.6); _p3moSprite('moon', w ? w.x : st.x + 2, w ? w.y + 0.3 : st.y - 0.6, _p3moMoonSvg(), 15000); },
  frogs: (st) => { const w = _p3moWater(st.x, st.y, 2.2) || { x: st.x + 1.4, y: st.y }; _p3mo.frogs = []; [[0.55, 0.35], [0.2, 0.75], [0.85, -0.1], [-0.2, 0.9]].forEach(([u, v], i) => { const x = st.x + (w.x - st.x) * u + v * 0.6, y = st.y + (w.y - st.y) * u + v * 0.4; const t = _p3moGround(x, y); if (t === 'water' || t === 'deep') return; const F = _p3moSprite('frog' + i, x, y, _p3moFrogSvg(false, i), 15000); if (F) _p3mo.frogs.push(F); }); },
  notes: (st) => _p3moSing(true, { x: st.x + 0.5, y: st.y }),
  hush: () => _p3moSing(false),
  gust: (st) => _p3moSprite('gust', st.x, st.y, _p3moGustSvg(1), 4000, { lift: 20 }),
  bees: (st) => _p3moSprite('bees', st.x, st.y + 0.02, _p3moBeesSvg(), 12000, { lift: 44 }),
  beetle: (st) => { const t0 = performance.now(), x0 = st.x + 0.35; _p3moSprite('beetle', x0, st.y + 0.28, _p3moBeetleSvg(1), 13000, { update(dt, Sp) { Sp.x = x0 + 1.62 * Math.min(1, (performance.now() - t0) / 9200); } }); },
  splashes: (st, who) => { [0, 1300, 2600].forEach((t, k) => setTimeout(() => { try { const F = typeof _vfg !== 'undefined' && _vfg.V && _vfg.V.get(who), at = F && Number.isFinite(F.x) ? F : { x: st.x + k * 0.9, y: st.y + 0.2 }; _glFx(at.x, at.y, 'splash', { n: k === 2 ? 16 : 8 }); } catch (e) { /* quiet */ } }, 600 + t)); },
  rain: () => { },
  flurry: (st) => { [0, 900, 1800, 2700].forEach((t, i) => setTimeout(() => { try { _glFx(st.x + [-0.3, 0.22, -0.08, 0.36][i], st.y, 'flurry', { n: 7 }); } catch (e) { /* quiet */ } }, t)); },
  moleshape: (st) => _p3moSprite('shape', st.x, st.y + 0.04, _p3moShapeSvg(), 12000),
});
p3On('guestFx', (G) => {
  if (!G || !/^p3m-/.test(String(G.id || ''))) return;
  const row = P3_MOMENT_BY.get(G.id.slice(4)); if (!row) return;
  if (!G.p3) { G.p3 = { i: 0 }; _p3moClear(); _p3moSeen(row, _p3M()); }   // (you saw it too: the page goes in your own book)
  const secs = (performance.now() - G.t0) / 1000, st = G.R && G.R.stage; if (!st) return;
  while (G.p3.i < row.g.length && row.g[G.p3.i][0] <= secs) { const f = _P3_MO_GUEST[row.g[G.p3.i][1]]; G.p3.i++; if (f) { try { f(st, row.who); } catch (e) { /* only a picture */ } } }
});
p3On('tick', (m, n) => {
  if (_p3mo.S.length && !(typeof gardenSceneBusy === 'function' && gardenSceneBusy())) { if (!_p3mo.endT) _p3mo.endT = performance.now(); else if (performance.now() - _p3mo.endT > 2500) { _p3moClear(); _p3mo.endT = 0; } }
  if (n % 2 === 0) { try { _p3moTick(m); } catch (e) { console.error('[p3folk] moments', e); } }
});
p3On('end', () => { _p3moClear(); });
p3On('facts', () => { const W = _p3W(); return { p3Moments: P3_MOMENTS.filter(r => W['p3mo.' + r.id]).length }; });
/* ---------- the book: pressed flowers on paper (the Journal's 'Moments' ribbon, hook H20) ---------- */
const P3_FLOWERS = Object.freeze({
  maple: () => '<path d="M0 50V6" stroke="#8a5a2a" stroke-width="2" stroke-linecap="round"/><path d="M0 8L-4 0L-16 4L-12 -6L-26 -12L-18 -16L-22 -28L-10 -22L-8 -36L-2 -28L0 -44L2 -28L8 -36L10 -22L22 -28L18 -16L26 -12L12 -6L16 4L4 0Z" fill="#c8602e"/><path d="M0 8L-4 0L-16 4L-12 -6L-26 -12L-18 -16L-22 -28L-10 -22L-8 -36L-2 -28L0 -44Z" fill="#e08a42" opacity=".75"/><path d="M0 8L0 -40M0 2L-20 -24M0 2L20 -24M0 4L-22 -11M0 4L22 -11" stroke="#8a3418" stroke-width=".8" opacity=".7" fill="none"/>',
  forget: () => { let s = '<path d="M-4 52Q-6 20 2 -10Q6 -26 12 -34M2 6Q-14 -4 -18 -20M0 26Q14 20 20 6" stroke="#5e7a40" stroke-width="1.6" fill="none"/><ellipse cx="-10" cy="30" rx="9" ry="3.4" transform="rotate(-30 -10 30)" fill="#6a8a44"/><ellipse cx="10" cy="14" rx="8" ry="3" transform="rotate(24 10 14)" fill="#7a9a52"/>'; for (const [x, y, r] of [[12, -36, 6], [4, -24, 5.4], [18, -24, 5], [-18, -22, 6], [-10, -30, 5], [20, 4, 5.6], [-2, -8, 4.4]]) { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2; s += `<circle cx="${(x + Math.cos(a) * r * 0.55).toFixed(1)}" cy="${(y + Math.sin(a) * r * 0.55).toFixed(1)}" r="${(r * 0.42).toFixed(1)}" fill="#6a98d8"/>`; } s += `<circle cx="${x}" cy="${y}" r="${(r * 0.26).toFixed(1)}" fill="#f2d050"/>`; } return s; },
  daisy: () => { let s = '<path d="M0 54Q-2 20 0 -10" stroke="#5e7a40" stroke-width="1.8" fill="none"/><path d="M0 30Q-16 26 -22 14Q-10 16 0 24" fill="#6a8a44"/>'; for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; s += `<ellipse cx="${(Math.cos(a) * 12).toFixed(1)}" cy="${(-20 + Math.sin(a) * 12).toFixed(1)}" rx="7" ry="2.2" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${(Math.cos(a) * 12).toFixed(1)} ${(-20 + Math.sin(a) * 12).toFixed(1)})" fill="#fbf8ec" stroke="#e2d8c0" stroke-width=".4"/>`; } return s + '<circle cx="0" cy="-20" r="6" fill="#e8b828"/><circle cx="-1.6" cy="-21.6" r="2.4" fill="#f8d850" opacity=".8"/>'; },
  marigold: () => { let s = '<path d="M0 54Q2 24 0 -6" stroke="#4e6a34" stroke-width="2" fill="none"/><path d="M0 26Q-24 30 -24 12Q-24 -2 -6 8Q-2 14 0 26Z" fill="#4e7a3a"/><path d="M-6 22Q-16 18 -18 10" stroke="#3a5a2a" stroke-width=".7" fill="none"/>'; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2; s += `<ellipse cx="${(Math.cos(a) * 9).toFixed(1)}" cy="${(-18 + Math.sin(a) * 9).toFixed(1)}" rx="8" ry="6" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(0)} ${(Math.cos(a) * 9).toFixed(1)} ${(-18 + Math.sin(a) * 9).toFixed(1)})" fill="#f2c41e"/>`; } return s + '<circle cx="0" cy="-18" r="5" fill="#e89a1a"/><circle cx="-3" cy="-21" r="2.6" fill="#fff4a0" opacity=".6"/>'; },
  dandelion: () => { let s = '<path d="M0 54Q-4 20 0 -14" stroke="#6a8a44" stroke-width="1.6" fill="none"/>'; for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, x = Math.cos(a) * 16, y = -26 + Math.sin(a) * 16; s += `<path d="M0 -26L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#d8d4c8" stroke-width=".45"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.3" fill="#f4f2ea" opacity=".9"/>`; } s += '<circle cx="0" cy="-26" r="2.6" fill="#a89a6a"/>'; for (const [x, y] of [[22, -44], [28, -30], [16, -52]]) s += `<path d="M${x} ${y}l3 4" stroke="#c8c4b8" stroke-width=".4"/><circle cx="${x}" cy="${y}" r="1.4" fill="#f4f2ea"/>`; return s; },
  blossom: () => { let s = '<path d="M-24 46Q-6 20 6 -4Q12 -16 20 -22" stroke="#6a4a30" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="-8" cy="22" rx="9" ry="3.6" transform="rotate(-40 -8 22)" fill="#6a8a44"/><ellipse cx="14" cy="4" rx="8" ry="3.2" transform="rotate(30 14 4)" fill="#7a9a52"/>'; for (const [cx, cy, r] of [[6, -12, 1], [20, -26, 0.8]]) { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(a) * 8 * r, y = cy + Math.sin(a) * 8 * r; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(6 * r).toFixed(1)}" fill="#fbf2f2"/><circle cx="${(x + Math.cos(a) * 3 * r).toFixed(1)}" cy="${(y + Math.sin(a) * 3 * r).toFixed(1)}" r="${(3 * r).toFixed(1)}" fill="#f0b8c4" opacity=".75"/>`; } s += `<circle cx="${cx}" cy="${cy}" r="${(2.6 * r).toFixed(1)}" fill="#c87a8a"/><circle cx="${cx}" cy="${cy}" r="${(1.2 * r).toFixed(1)}" fill="#f2d060"/>`; } return s; },
  clover: () => { let s = '<path d="M0 54Q2 26 -2 -4" stroke="#5e7a40" stroke-width="1.6" fill="none"/><path d="M0 30Q8 30 14 22" stroke="#5e7a40" stroke-width="1.2" fill="none"/>'; for (const a of [-90, 30, 150]) { const r = a * Math.PI / 180, x = 14 + Math.cos(r) * 7, y = 22 + Math.sin(r) * 7; s += `<path d="M14 22Q${(x + Math.cos(r + 1) * 6).toFixed(1)} ${(y + Math.sin(r + 1) * 6).toFixed(1)} ${(x + Math.cos(r) * 4).toFixed(1)} ${(y + Math.sin(r) * 4).toFixed(1)}Q${(x + Math.cos(r - 1) * 6).toFixed(1)} ${(y + Math.sin(r - 1) * 6).toFixed(1)} 14 22Z" fill="#5e8a3a"/>`; } for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2, rr = 3 + (k % 3) * 2.4; s += `<ellipse cx="${(Math.cos(a) * rr).toFixed(1)}" cy="${(-14 + Math.sin(a) * rr).toFixed(1)}" rx="2.6" ry="1.4" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${(Math.cos(a) * rr).toFixed(1)} ${(-14 + Math.sin(a) * rr).toFixed(1)})" fill="${k % 2 ? '#f0d0dc' : '#fbecf0'}"/>`; } return s; },
  buttercup: () => { let s = '<path d="M0 54Q0 30 -8 4M0 34Q10 18 14 -8M-2 40Q-18 34 -22 24" stroke="#5e7a40" stroke-width="1.4" fill="none"/><path d="M-2 40Q-14 46 -26 36Q-18 30 -8 34Q-20 26 -14 20Q-4 28 -2 40Z" fill="#6a8a44"/>'; for (const [x, y, r] of [[-8, 0, 1], [14, -12, 0.8]]) { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2, px = x + Math.cos(a) * 6 * r, py = y + Math.sin(a) * 6 * r; s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(5.6 * r).toFixed(1)}" fill="#f8d020"/><circle cx="${(px - 1.4 * r).toFixed(1)}" cy="${(py - 1.4 * r).toFixed(1)}" r="${(2 * r).toFixed(1)}" fill="#fff8b0" opacity=".7"/>`; } s += `<circle cx="${x}" cy="${y}" r="${(2.2 * r).toFixed(1)}" fill="#c8a018"/>`; } return s; },
  violet: () => { let s = '<path d="M0 54Q6 30 2 2" stroke="#5e7a40" stroke-width="1.6" fill="none"/><path d="M0 34Q-22 36 -20 18Q-18 8 -4 16Q-2 24 0 34Z" fill="#5e8a3a"/><path d="M2 24Q22 22 22 8Q18 0 8 10Q4 16 2 24Z" fill="#6a9a44"/>'; s += '<ellipse cx="-6" cy="-18" rx="6" ry="9" transform="rotate(-24 -6 -18)" fill="#7a4aa8"/><ellipse cx="6" cy="-18" rx="6" ry="9" transform="rotate(24 6 -18)" fill="#7a4aa8"/><ellipse cx="-9" cy="-6" rx="6.4" ry="4.4" transform="rotate(-14 -9 -6)" fill="#8a5ab8"/><ellipse cx="9" cy="-6" rx="6.4" ry="4.4" transform="rotate(14 9 -6)" fill="#8a5ab8"/><ellipse cx="0" cy="2" rx="6.4" ry="6" fill="#9a6ac8"/>'; return s + '<path d="M0 -2V5M-2.4 -1L-3 4M2.4 -1L3 4" stroke="#3a1e5a" stroke-width=".6" opacity=".8"/><circle cx="0" cy="-4" r="1.6" fill="#f2d050"/>'; },
  snowdrop: () => '<path d="M0 54Q-2 10 6 -20Q10 -30 16 -30" stroke="#5e7a40" stroke-width="1.6" fill="none"/><path d="M-6 54Q-14 20 -8 -6Q-6 20 -2 54Z" fill="#6a8a54"/><path d="M4 54Q12 24 10 -2Q14 22 8 54Z" fill="#5e7a4a"/><ellipse cx="16" cy="-28" rx="2.4" ry="2.2" fill="#6a9a44"/><path d="M16 -26Q8 -18 10 -6Q14 -10 16 -14Q18 -10 22 -6Q24 -18 16 -26Z" fill="#fbfbf6" stroke="#d8dcd0" stroke-width=".5"/><path d="M13 -12Q16 -8 19 -12" stroke="#7aaa5a" stroke-width="1" fill="none"/>',
});
function _p3moPage(key, big) {
  const f = P3_FLOWERS[key]; let art = ''; try { art = f ? f() : ''; } catch (e) { art = ''; }
  return `<svg class="p3mo-press" viewBox="-40 -56 80 112" width="${big ? 150 : 46}" height="${big ? 210 : 64}" aria-hidden="true"><g opacity=".9">${art}</g>${big ? '<path d="M-18 -50l14 4M18 46l-14 4" stroke="#e8dcb8" stroke-width="6" opacity=".75"/>' : ''}</svg>`;
}
/** The villager in the moment's pose, faded, as a little vignette beside the flower (drawn once, from the runner's own drawing). */
function _p3moVignette(row) {
  const S = P3_MOMENT_SCENES['p3m-' + row.id], st = S && S.steps.find(x => x.pose === 'teller' && x.p), pose = st ? st.p : 'idle', r = VALE_FOLK_ROW.get(row.who);
  let svg = ''; try { svg = typeof _vfrMarkup === 'function' && r ? _vfrMarkup({ id: row.who, row: r, drive: null }, pose, false, 1, false, 's') : ''; } catch (e) { svg = ''; }
  return svg ? `<svg class="p3mo-vig" viewBox="-34 -84 68 92" width="96" height="130" aria-hidden="true">${svg}</svg>` : '';
}
function gardenMomentsBookTab(left, right, m) {
  const W = _p3W(), seen = (r) => !!W['p3mo.' + r.id];
  const h = left.appendChild(_gjEl('div', 'gj-ptitle')); h.innerHTML = '<h3>Moments</h3><i class="gj-hand">pressed between the pages</i>';
  const grid = left.appendChild(_gjEl('div', 'p3mo-grid'));
  if (!_p3mo.sel || !P3_MOMENT_BY.has(_p3mo.sel)) { const last = P3_MOMENTS.filter(seen).sort((a, b) => String(W['p3mo.' + b.id]).localeCompare(String(W['p3mo.' + a.id])))[0]; _p3mo.sel = last ? last.id : P3_MOMENTS[0].id; }
  P3_MOMENTS.forEach((r, i) => {
    const b = grid.appendChild(_gjEl('button', 'p3mo-thumb' + (seen(r) ? ' is-seen' : '') + (_p3mo.sel === r.id ? ' is-on' : ''))); b.type = 'button';
    b.setAttribute('aria-label', seen(r) ? r.title : 'An empty page');
    b.innerHTML = (seen(r) ? _p3moPage(r.flower, false) : '<span class="p3mo-blank" aria-hidden="true">?</span>') + `<small>${i + 1}</small>`;
    b.onclick = () => { _p3mo.sel = r.id; if (typeof _gjRepaint === 'function') _gjRepaint(); };
  });
  left.appendChild(_gjEl('p', 'gj-hand p3mo-foot', 'Little things the folk do when they think nobody is looking. Stand still a while, and you may see one.'));
  const row = P3_MOMENT_BY.get(_p3mo.sel), page = right.appendChild(_gjEl('div', 'p3mo-pagebox'));
  if (row && seen(row)) {
    page.innerHTML = `<div class="p3mo-art">${_p3moPage(row.flower, true)}${_p3moVignette(row)}</div>`;
    page.appendChild(_gjEl('h4', null, row.title));
    page.appendChild(_gjEl('p', 'gj-hand', row.line));
    page.appendChild(_gjEl('small', 'muted', 'Pressed: ' + row.fname + '. Seen ' + (typeof _gjDay === 'function' ? _gjDay(W['p3mo.' + row.id]) : W['p3mo.' + row.id]) + '.'));
    const acts = page.appendChild(_gjEl('div', 'gj-acts'));
    acts.appendChild(_gdpBtn('Watch again', { icon: 'play', kind: 'btn-ghost', run: () => {
      try { if (typeof gardenPopupClose === 'function') gardenPopupClose(); } catch (e) { /* not a pop-up */ }
      setTimeout(() => { const mm = _p3M(), V = p3V(row.who), ctx = mm && V ? _p3moCtx(row, mm, V, true) : null; if (!(ctx && _p3moPlay(row, ctx, mm, true))) { try { wdTalk({ name: row.title, art: p3Art(row.who), lines: ['You remember it like this.', row.line], actions: [], at: null, bye: 'Close' }); } catch (e) { /* fine */ } } }, 420);
    } }));
  } else if (row) {
    page.innerHTML = '<div class="p3mo-art p3mo-empty"><span aria-hidden="true">?</span></div>';
    page.appendChild(_gjEl('h4', null, 'An empty page'));
    page.appendChild(_gjEl('p', 'gj-hand', row.hint));
  }
  const next = P3_MOMENTS.find(r => !seen(r) && r !== row);
  if (next && row && seen(row)) page.appendChild(_gjEl('p', 'gj-hand p3mo-next', 'Another page waits: ' + next.hint.charAt(0).toLowerCase() + next.hint.slice(1)));
}
p3On('dev', (id, force) => {
  const m = _p3M(); if (!id) return P3_MOMENTS.map(r => r.id + (_p3W()['p3mo.' + r.id] ? ' (seen)' : '')).join(' | ');
  const row = P3_MOMENT_BY.get(id); if (!row) return 'no such moment';
  const V = p3V(row.who); if (!V || V.x == null) return row.who + ' is not about';
  if (force === 'near' && typeof _gw !== 'undefined') { const q = typeof _gwNearestFreePt === 'function' ? _gwNearestFreePt(V.x - 1.2, V.y + 2.6, 3) : null; if (q) { _gw.px = q.x; _gw.py = q.y; _gw.path = []; if (_gw.cam) { _gw.cam.dirty = true; _gw.cam.snap = true; } } }
  const ctx = _p3moCtx(row, m, V, true) || {};
  const ok = _p3moPlay(row, ctx, m, false);
  return ok ? 'playing ' + id : 'cannot play here: ' + (typeof _vscWhy === 'function' ? _vscWhy(P3_SCENES['p3m-' + id]) : '');
}, 'moment');
p3On('dev', (sel) => { if (sel) _p3mo.sel = sel; const W = _p3W(); if (sel === 'all') { for (const r of P3_MOMENTS) W['p3mo.' + r.id] = W['p3mo.' + r.id] || _p3Today(); _p3Save(); } try { if (typeof _gj !== 'undefined') _gj.sec = 'moments'; gardenPopupOpen('journal'); } catch (e) { /* none */ } return 'book'; }, 'book');
