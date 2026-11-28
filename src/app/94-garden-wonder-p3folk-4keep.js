/* ============================================================
   FOLK TO PLAY WITH, step 4: friendship keepsakes. When you become better friends with someone (nodding terms, friends, good friends,
   old friends), they come to your cottage door at a calm moment with something of theirs for your garden (P3_KEEP): Tam's lucky trowel,
   Wick's spare quill, Quince's honey with a saying on the lid. A short moment at the door: they hold it out, one line, and it is in your
   bag. At old friends it is a small build they really use: put it out and Wick sits on his owl perch some nights, Bramble pins a map on his
   map table some afternoons, Hollin sits on his log bench some dawns (P3_BUILD_USE: their places are laid out by each build's own drawn
   footprint, wherever you put it). Missed them: it waits wrapped on your step (the base's parcel), then goes into your mailbox.
   Step 3 stays folk's own keepsake in the talk (WK_KEEPSAKE) for the seven who have one; Hollin and Perpetua bring theirs to the door.
   Rewards: the keepsakes (placeable: friends see them once put out), the builds bring the folk to your garden; the ribbon "Kept close".
   Saved: p3k.<id> (the last step this lane brought; ledger plg.p3-k-<id>-<step> once ever).
   ============================================================ */
const _p3k = { sig: '', t: 0 };
/** Their words at your door for a step (their own friendship line when folk's talk has one for that step, else P3_KEEP's). */
function _p3kLine(id, h) { const W = P3_KEEP_WORDS[id]; return (W && W[h]) || (typeof WK_HEART_LINES !== 'undefined' && WK_HEART_LINES[id] && WK_HEART_LINES[id][h - 1]) || 'Here. For your garden. I wanted you to have it.'; }
function _p3kGive(id, h) {
  const d = P3_KEEP[id] && P3_KEEP[id][h]; if (!d) return false;
  const W = _p3W(); W['p3k.' + id] = Math.max(Number(W['p3k.' + id]) || 0, h); _p3Save();
  const got = p3Grant('k-' + id + '-' + h, { ['decor:' + d]: 1 });
  if (got) setTimeout(() => p3Toast(`A keepsake from ${p3Name(id)}: ${p3DecorName(d).replace(/^(A|An) /, 'a ').replace(/^The /, 'the ')}. It is in your bag: put it out where you like.`, 'gift'), 900);
  return got;
}
/** Each tick (every 20 s): whoever has a step due asks to come to your door (the base keeps it to one visit a day, by priority). */
function _p3kTick(m) {
  if (m.visit || typeof wdKinHeart !== 'function') return;
  const W = _p3W(), here = typeof _vfr !== 'undefined' && _vfr.rows ? _vfr.rows.map(r => r.id) : [];
  for (const id of Object.keys(P3_KEEP)) {
    if (!here.includes(id)) continue;
    const had = Number(W['p3k.' + id]) || 0, h = p3KeepDue(id, wdKinHeart(id), had); if (!h) continue;
    const d = P3_KEEP[id][h]; if (typeof GardenPaintedDecor !== 'undefined' && !GardenPaintedDecor.has(d)) continue;   // (never a keepsake that is not painted yet)
    p3DoorWant(id, 'keep', {
      carry: 'parcel',
      arrive: (V, done) => {
        _p3kGive(id, h);
        const ok = p3Moment('p3-keepsake', { teller: id, lines: [_p3kLine(id, h)], replay: true }, { who: id, prop: 'k:' + d });
        if (ok && _p3.door) _p3.door.waitScene = true;
        else { try { wdTalk({ name: p3Name(id), art: p3Art(id), lines: [_p3kLine(id, h)], actions: [], at: { x: V.x, y: V.y }, bye: 'Thank you', onClose: () => done(true) }); } catch (e) { done(true); } }
      },
      missed: () => { W['p3k.' + id] = Math.max(Number(W['p3k.' + id]) || 0, h); _p3Save(); p3ParcelLeave(id, { item: 'decor:' + d, key: 'k-' + id + '-' + h, words: _p3kLine(id, h) }); },
    });
  }
  // a build put out, moved or taken in: the folk's places by them are laid out again (once, when you stand)
  const sig = _p3kBuilds().map(b => b.t.id + '@' + b.t.x.toFixed(1) + ',' + b.t.y.toFixed(1)).join('|');
  if (sig !== _p3k.sig) { const first = _p3k.sig === ''; _p3k.sig = sig; if (!first || sig) p3Changed(); }
}
/** The keepsake builds standing in your garden now, each with whose it is. */
function _p3kBuilds() {
  const out = []; let T = []; try { T = gardenAffordThings(); } catch (e) { T = []; }
  const byKind = new Map(Object.entries(P3_BUILD_USE).map(([who, U]) => [U.kind, who]));
  for (const t of T) { const who = byKind.get(t.kind); if (who && t.src === 'decor') out.push({ t, who, U: P3_BUILD_USE[who] }); }
  return out;
}
function _p3kWetNear(x, y) { for (const [dx, dy] of [[1.3, 0], [-1.3, 0], [0, -1.1], [0, 1.1], [1.6, -0.8], [-1.6, -0.8]]) { try { const t = gardenTerrainAt(x + dx, y + dy); if (t === 'water' || t === 'deep') return true; } catch (e) { return false; } } return false; }
/** The folk's places by their builds (the planner books them like any bench): stand points from each build's own drawn footprint. */
p3On('things', (m) => {
  const out = [];
  for (const { t, who, U } of _p3kBuilds()) {
    let B = { x: t.x, y: t.y, w: t.w || 1 }; try { if (typeof gardenAffordDrawnBase === 'function') B = gardenAffordDrawnBase(t) || B; } catch (e) { /* the plan's */ }
    const x = B.x + U.u * (B.w || 1), y = B.y + U.dy;
    if (U.wet && !_p3kWetNear(x, y)) continue;   // (a chute or a rod rest away from the water is only a decoration)
    if (U.clip !== 'sit' && !p3StandOk(x, y)) continue;
    const face = U.u > 0.2 ? -0.6 : U.u < -0.2 ? 0.6 : 0;
    out.push(p3Place('bu-' + who + '-' + t.id, 'bu', who, x, y, { act: 'use', blocks: U.blocks.slice(), w: U.w, seat: U.seat, deg: 90, look: { x: x + face, y: U.clip === 'sit' ? y + 0.05 : y - 0.2 }, p3: { mix: true, seasons: U.seasons ? U.seasons.slice() : null, dry: !!U.dry } }));
  }
  return out;
});
/** You can read Bramble's map table: a page of his map of your garden, in his voice. */
p3On('rows', (px, py) => {
  const out = [];
  for (const { t, who } of _p3kBuilds()) {
    if (who !== 'bramble' || Math.hypot(t.x - px, (t.y + 0.5 - py) * 1.3) > 2) continue;
    out.push({ key: 'p3-maptable:' + t.id, act: 'p3', src: 'p3mt:' + t.id, run: () => _p3kMapPage(), words: 'Read Bramble’s map', x: t.x, y: t.y, promptY: t.y - 1.6, pri: 0.6 });
  }
  return out;
});
function _p3kMapPage() {
  let n = 0, trees = 0; try { const m = gardenHere(); n = (m.decor || []).length; trees = (m.plants || []).filter(p => p.def && p.def.cat === 'tree').length; } catch (e) { /* a blank page */ }
  wdPage({ title: 'Bramble’s map of your garden', text: [
    'Your garden, as surveyed by me, Bramble, on several afternoons, at this very table.',
    `I count ${n} things you have put out${trees ? ` and ${trees} tree${trees === 1 ? '' : 's'}` : ''}. I have drawn every one. The well is a little too far to the left. Not on the map: in your garden.`,
    'One corner of this map is wrong. I will not say which. Finding it is half the fun of a map.',
  ], sign: 'B.' });
}
p3On('tick', (m, n) => { if (n % 20 === 3) { try { _p3kTick(m); } catch (e) { console.error('[p3folk] keep', e); } } });
p3On('facts', () => {
  const W = _p3W(); let n = 0;
  for (const id of Object.keys(P3_KEEP)) { const had = Number(W['p3k.' + id]) || 0; for (const h of Object.keys(P3_KEEP[id])) if (Number(h) <= had) n++; }
  try { const g = _gdG(); if (typeof WK_KEEPSAKE !== 'undefined') for (const id of Object.keys(WK_KEEPSAKE)) if (g.led['wk.' + id + '.3']) n++; } catch (e) { /* none */ }
  return { p3Keep: n };
});
p3On('dev', (id, pts) => {
  const who = id || 'tam';
  if (pts != null) { const W = _p3W(); W['fh.' + who] = Number(pts); delete W['p3k.' + who]; delete W.p3dv; _p3Save(); }
  _p3.doorQ.clear(); _p3kTick(_p3M());
  return JSON.stringify({ who, heart: typeof wdKinHeart === 'function' ? wdKinHeart(who) : 0, had: _p3W()['p3k.' + who] || 0, queued: [..._p3.doorQ.keys()] });
}, 'keep');
