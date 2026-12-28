/* ============================================================
   GROW SOMETHING NEW with friends (FUN-ROADMAP Phase 5, G1). Friends are trusted: everything works in a friend's garden too.
     gardenGrowWire(m)            (H3) the snapshot field `gw`: v (this garden understands grow acts), h the colours its bees bred
                                  [x, y, hue], hv its hives [x, y, the honey each makes now, jars in all]. Cleaned with the same
                                  function a friend's page and server use (gardenGrowClean), so a row is never refused
     gardenGrowVisitAct(t, a, m)  (H34) on a live visit, Collect at a friend's hive asks for their next jar (intent `honey`)
     gardenGrowHostIntent(ev, put, m)   (H33) the host's page: the hive's current two-day jar goes to the friend
     gardenGrowVisitDone(b, P)    the host said yes: the jar is yours, "from Sam's vale"
     gardenGrowDiaryWhat(e, n, who)     "Sam took a jar of clover honey from your hive"
     gardenGrowFriendTakes(fid)   does that friend's app take cuttings by post (their copy has gw)
   Seen on a saved copy: bred colours (gw.h, 94-garden-grow-1cross.js) and what each hive makes (gw.hv, 94-garden-grow-2bees.js).
   ============================================================ */
function gardenGrowWire(m) {
  if (!m || !Array.isArray(m.plants)) return null;
  const h = [], hv = [], W = _gdG().wd;
  for (const p of m.plants) if (p.bred && h.length < 60) h.push([p.x, p.y, p.bred]);
  for (const d of m.decor || []) {
    if (!d.def.effect || d.def.effect.kind !== 'hive' || hv.length >= 8) continue;
    let honey = 'garden'; try { const info = gardenGrowHiveInfo(d, m); honey = info && info.honey ? info.honey : 'garden'; } catch (e) { honey = 'garden'; }
    const pv = W['gw.hv.' + d.uid]; hv.push([d.x, d.y, honey, Math.min(9999, Math.max(0, Math.floor(Number(pv && pv.n) || 0)))]);
  }
  // (G2) wild ground: your wildflower patches, what you left in your swap box, and homes with a guest in them
  const md = typeof gardenGrowPatchWire === 'function' ? gardenGrowPatchWire(m) : [], sb = typeof gardenGrowSwapWire === 'function' ? gardenGrowSwapWire() : [], gh = typeof gardenGrowHomesWire === 'function' ? gardenGrowHomesWire(m) : [];
  // (G3) the larder and the long table: shelves and their jars, casks and their cards, picnics laid out, trees named (v 3: friends may put a jar up and lay a dish)
  const lw = typeof gardenGrowLarderWire === 'function' ? gardenGrowLarderWire(m) : { sh: [], ck: [] }, pc = typeof gardenGrowPicnicWire === 'function' ? gardenGrowPicnicWire(m) : [], tr = typeof gardenGrowSapWire === 'function' ? gardenGrowSapWire(m) : [];
  const fm = typeof gardenSoilWire === 'function' ? gardenSoilWire(m) : [];   // (4.0, v 4) the soil: friends may hoe, water, weed and feed it
  const fs = typeof gardenStallWire === 'function' ? gardenStallWire(m) : [];   // (4.0) what is out on your farm stall
  return gardenGrowClean(Object.assign({ v: 4, h, hv }, fm.length ? { fm } : {}, fs.length ? { fs } : {}, md.length ? { md } : {}, sb.length ? { sb } : {}, gh.length ? { gh } : {}, lw.sh.length ? { sh: lw.sh } : {}, lw.ck.length ? { ck: lw.ck } : {}, pc.length ? { pc } : {}, tr.length ? { tr } : {}));
}
function _gwfFirst(m) { return m && m.visit && m.visit.name ? String(m.visit.name).split(/\s+/)[0] : 'your friend'; }
function gardenGrowVisitAct(t, a, m) {
  if (t !== 'collect' || !a || !a.uid || !m || !m.visit) return null;
  const d = gardenDecorById(m, a.uid); if (!d || !d.def.effect || d.def.effect.kind !== 'hive') return null;
  const s = m.visit.snap, who = _gwfFirst(m);
  if (!s || !s.gw) return _gdNo(`${who}’s Freeflo does not share honey yet: once it is updated, you can.`);
  if (!m.visit.live) return _gdNo(`Come when ${who} is in their garden, and you can share a jar.`);
  if (typeof _gdvHow === 'function' && !_gdvHow('honey')) return _gdNo(`${who}’s garden is not open for that just now.`);
  const info = gardenGrowHiveInfo(d, m);
  return _gdvDo('honey', { p: d.def.id, x: d.x, y: d.y, item: info && info.honey ? info.honey : 'garden' }, '', typeof _ghNodeOf === 'function' ? _ghNodeOf(a.uid) : null);
}
function gardenGrowHostIntent(ev, put, m, W) {
  void W;
  if (ev && (ev.t === 'sow' || ev.t === 'mow' || ev.t === 'swap')) return _gwfWildIntent(ev, put, m);   // (G2) wild ground
  if (ev && ev.t === 'farm') return gardenSoilHostIntent(ev, put, m);   // (4.0) your soil, a friend's hands
  if (ev && ev.t === 'shelf') return _gwfShelfIntent(ev, put, m);   // (G3) a friend's jar onto your shelf
  if (ev && ev.t === 'spread' && typeof gardenGrowSpreadIntent === 'function') return gardenGrowSpreadIntent(ev, put, m);   // (G3) a friend's dish on your cloth (94-garden-grow-7picnic.js)
  if (!ev || ev.t !== 'honey') return 'kind';
  const d = (m.decor || []).find(q => q.x === ev.x && q.y === ev.y && q.def.id === ev.p && q.def.effect && q.def.effect.kind === 'hive'); if (!d) return 'gone';
  const info = gardenGrowHiveInfo(d, m); if (!info) return 'gone';
  if (!info.ready) return info.soon || 'The hive has no jar ready just now';
  const g = _gdG(), hvk = 'gw.hv.' + d.uid, mark = _gdMark([['led', info.key], ['wd', hvk]]);
  g.led[info.key] = { d: m.today, k: 'hy', x: 0, n: 1, by: ev.f };   // (the jar went to a friend: nothing for this garden's bag, the slot is used)
  const pv = g.wd[hvk] && typeof g.wd[hvk] === 'object' ? g.wd[hvk] : null; g.wd[hvk] = { n: (pv ? Number(pv.n) || 0 : 0) + 1, k: info.honey };
  return put(mark, { u: d.uid, noUndo: true, item: info.honey });
}
/** (G2) a friend in your garden: seed thrown on your grass (a patch "sown by you and Sam"), a path mown, a swap at your box. The same
 *  rules as your own page; it costs this garden nothing, and what they take from your box is what you left there for friends. */
function _gwfWildIntent(ev, put, m) {
  const g = _gdG(), W = g.wd, today = m.today, fk = gardenHash('gw|' + ev.f).toString(36);
  if (ev.t === 'sow') {
    const w = gardenGrowSowWrite(m, ev.p, ev.fx / 10, ev.fy / 10, fk, m.now); if (w.why) return w.why;
    if (typeof _gwm !== 'undefined') _gwm.cache.clear();
    return put(w.mark, { noUndo: true, u: w.u, item: ev.p });
  }
  if (ev.t === 'mow') {
    const rec = W['gw.md.' + ev.u]; if (!rec || typeof rec !== 'object') return 'gone';
    const bits = parseInt(String(ev.item).slice(1), 36) || 0, R = (Number(rec.r) || GROW_MEADOW.r0) / 10;
    const codes = _gwmCellsOf(rec.fx / 10, rec.fy / 10, R).filter(c => c.i < 16 && (bits >> c.i) & 1).map(c => c.code); if (!codes.length) return 'gone';
    const mark = gardenGrowMowWrite(ev.u, codes, today); if (!mark) return 'gone';
    if (typeof _gwm !== 'undefined') _gwm.cache.clear();
    return put(mark, { noUndo: true, u: ev.u });
  }
  // a swap at your box: they take a packet you left for friends, and leave one of theirs with their note
  const mine = (typeof _gwsMine === 'function' ? _gwsMine(W) : []).find(r => r.p === ev.item); if (!mine) return 'That packet has gone from the box';
  const theirs = Object.keys(W).filter(k => k.startsWith('gw.sb.' + today + '.f' + fk + '.')).length; if (theirs >= GROW_SWAP.perDay) return 'Three swaps a day at one box';
  const nk = today + '.f' + fk + '.' + (gardenHash(String(ev.i)) % 46656).toString(36), mark = _gdMark([['wd', 'gw.sb.' + mine.key], ['wd', 'gw.sb.' + nk]]);
  W['gw.sb.' + mine.key] = Object.assign({}, W['gw.sb.' + mine.key], { gone: today, by: 'f:' + fk });
  W['gw.sb.' + nk] = { p: ev.p, from: 'f:' + fk, n: GROW_SWAP_NOTE_IDS.includes(ev.u) ? ev.u : 'well', d: today, my: 0 };
  return put(mark, { noUndo: true, item: ev.item });
}
/** (G3) a friend in your garden put a jar of theirs on your shelf: it stands there with their name on the label (by: their key, on this
 *  device only). It costs this garden nothing; their page paid the jar on this page's yes. */
function _gwfShelfIntent(ev, put, m) {
  const d = (m.decor || []).find(q => q.x === ev.x && q.y === ev.y && q.def.id === ev.p); if (!d || typeof gardenGrowShelfCap !== 'function' || !gardenGrowShelfCap(d.def)) return 'gone';
  if (!GROW_JAR_RE.test(String(ev.item || ''))) return 'kind';
  const S = gardenGrowShelves(m).find(x => x.d.uid === d.uid); if (!S || S.free <= 0) return 'The shelf is full';
  const mark = [];
  if (!_gwlShelve(m, [String(ev.item)], { by: gardenHash('gw|' + ev.f).toString(36), mark, onlyUid: d.uid })) return 'The shelf is full';
  return put(mark, { noUndo: true, u: d.uid, item: ev.item });
}
function gardenGrowVisitDone(b, P) {
  if (P && P.f && (P.t === 'shelf' || P.t === 'spread')) {   // (G3) your jar is on their shelf; your dish is on their cloth
    let who = 'your friend'; try { who = _gwfFirst(gardenHere()); } catch (e) { /* the words will do */ }
    const name = P.t === 'shelf' ? (typeof gardenGrowJar === 'function' && gardenGrowJar(P.f.item) ? gardenGrowJar(P.f.item).name : 'Your jar') : (typeof _gwpName === 'function' ? _gwpName(P.f.item) : 'Your dish');
    gardenToast(P.t === 'shelf' ? `${name}: on ${who}’s shelf, with your name on the label` : `${name}: on ${who}’s cloth. Two cooks: a feast, if it is the other half`, { icon: P.t === 'shelf' ? 'archive' : 'utensils', kind: 'ok' });
    return;
  }
  if (P && P.f && P.t === 'swap') {   // (G2) the packet you took from their box is yours
    const g = _gdG(), today = _gdToday(), lk = 'gw.' + today + '.swap.v' + String(b.i || '').slice(0, 40); if (!b.i || g.led[lk]) return;
    const item = (P.f.r ? 'myst:' : 'seed:') + P.f.item, def = gardenPlant(P.f.item);
    g.led[lk] = { d: today, k: 'gw', i: { [item]: 1 }, x: _gwcXp(g, today, GROW_SWAP.xp.swap), n: 1 };
    _gscSaveGarden();
    let who = 'your friend'; try { who = _gwfFirst(gardenHere()); } catch (e) { /* the words will do */ }
    gardenToast(P.f.r ? `A packet with no name on it, from ${who}’s box` : `${def ? def.name : 'Seeds'} from ${who}’s swap box`, { icon: 'repeat', kind: 'ok' });
    return;
  }
  if (!P || P.t !== 'honey' || !P.f) return;
  const g = _gdG(), today = _gdToday(), lk = 'gw.vh.' + String(b.i || '').slice(0, 40); if (!b.i || g.led[lk]) return;
  const honey = P.f.item && gardenGrowHoney(P.f.item) ? P.f.item : 'garden', H = gardenGrowHoney(honey), item = honey === 'garden' ? 'honey' : 'honey:' + honey;
  g.led[lk] = { d: today, k: 'hy', i: { [item]: 1 }, x: GROW_ECON.honey, n: 1 };
  if (honey !== 'garden') { const hk = 'gw.hk.' + honey, pk = g.wd[hk] && typeof g.wd[hk] === 'object' ? g.wd[hk] : null; g.wd[hk] = { d: (pk && pk.d) || today, n: (pk ? Number(pk.n) || 0 : 0) + 1 }; }
  _gscSaveGarden();
  try { if (typeof _gwHeldUp === 'function') _gwHeldUp(_gwbJarFrag(H), 1700); } catch (e) { /* only a flourish */ }
  let who = 'your friend'; try { const m = gardenHere(); who = _gwfFirst(m); } catch (e) { /* the words will do */ }
  gardenToast(`A jar of ${H.name.toLowerCase()} from ${who}’s vale`, { icon: 'droplet', kind: 'ok' });
}
function gardenGrowDiaryWhat(e, n, who) {
  if (e && e.t === 'sow') { const d = gardenPlant(e.item || e.p); return n > 1 ? `${who} threw wildflower seed on your grass ${n} times` : `${who} threw ${d ? String(d.name).toLowerCase() : 'wildflower'} seed on your grass`; }   // (G2)
  if (e && e.t === 'farm') { const w = { till: 'hoed some of your ground', smooth: 'smoothed some of your ground over', water: 'watered your rows', weed: 'pulled weeds in your rows', feed: 'spread compost on your rows' }[e.item] || 'worked in your rows'; return `${who} ${w}`; }
  if (e && e.t === 'mow') return `${who} mowed a path through your wildflowers`;
  if (e && e.t === 'shelf') { const J = typeof gardenGrowJar === 'function' ? gardenGrowJar(e.item) : null; return n > 1 ? `${who} put ${n} jars on your shelf` : `${who} put a jar of ${J ? J.name.toLowerCase() : 'something good'} on your shelf`; }   // (G3)
  if (e && e.t === 'spread') return n > 1 ? `${who} laid ${n} dishes at your picnic` : `${who} laid ${typeof _gwpName === 'function' ? _gwpLower(_gwpName(e.item)) : 'a dish'} at your picnic`;
  if (e && e.t === 'swap') { const d = gardenPlant(e.item); return n > 1 ? `${who} swapped ${n} packets at your seed box` : `${who} took ${d ? String(d.name).toLowerCase() : 'a'} seed from your swap box and left one of theirs`; }
  if (!e || e.t !== 'honey') return '';
  const H = gardenGrowHoney(e.item) || gardenGrowHoney('garden');
  return n > 1 ? `${who} took ${n} jars of honey from your hives` : `${who} took a jar of ${H.name.toLowerCase()} from your hive`;
}
/** (G3) A friend's copy says their app has a larder (a jar by post goes up on their shelf). */
function gardenGrowFriendTakesJars(fid) {
  try { const d = typeof gardenSocialFriendCached === 'function' ? gardenSocialFriendCached(fid) : null, s = d && d.garden && d.garden.snap; return !!(s && s.gw && (s.gw.v || 1) >= 3); } catch (e) { return false; }
}
/** A friend's copy says their app knows grow things (cuttings by post can be opened there). */
function gardenGrowFriendTakes(fid) {
  try { const d = typeof gardenSocialFriendCached === 'function' ? gardenSocialFriendCached(fid) : null, s = d && d.garden && d.garden.snap; return !!(s && s.gw && s.gw.v); } catch (e) { return false; }
}
