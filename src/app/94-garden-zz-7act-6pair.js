/* ============================================================
   THINGS FOR TWO: some of the things to play with (94-garden-zz-7act-5play.js) have a second place: the other end of the see-saw, the
   other stool, somebody behind the swing to push. Whoever comes second is offered that place; you, a friend or a villager, all alike.
     GARDEN_PAIR_ROWS   kind | words for the second place | the line in your journal | what a villager says as they join you
   Where the second place is and how a body looks in it is the model's own business (V.USE[kind].pair, src/vale3d/79-use.js). By kind only.
   The second place is a move of its own (GARDEN_ACTS['p2-<kind>']). Both go on until you walk off.
     _gapOn(t)              who is on a thing now: { a: the first place, b: the second } (names, '' for nobody)
     gardenPairTick()       you: who is with you, and the little it earns       (gartActFrame)
     gardenPairFolk(now)    a villager with nothing better to do comes and joins you, on the garden's own computer       (_vfrFrame)
   ============================================================ */
const GARDEN_PAIR_ROWS = Object.freeze(`
see-saw|Sit on the other end|Found out what the see-saw is for. It takes two people and a certain trust.|I should warn you, I had a big lunch.
swing|Give them a push|Pushed somebody on the swing until they asked me to stop, and then once more.|Hold on. I was asked to leave the last place for this.
tree-swing|Give them a push|Pushed somebody right out past the leaves. They came back different.|Say when. I shan’t listen, but say it.
roundabout|Climb on for a ride|Rode the roundabout while somebody else did the work.|Not too fast. I have opinions about soup, and they are recent.
draughts-table|Sit down and play them|Played somebody at draughts. We are not discussing the result.|I play red. I have always played red. Don’t ask what happened to the other red.
rowing-boat|Get in as well|Two of us in a tied-up boat, going nowhere, at a good pace.|Lovely. Don’t untie anything.
swan-boat|Take the other pedals|Pedalled the swan together. It looked at both of us.|You steer. It doesn’t like me.
cart|Sit up beside them|Sat up on the cart with company and watched the road not move.|Budge up. Where are we pretending to go?
piano|Take the low notes|Played a duet on the piano. It was four hands and roughly one tune.|I’ll do the low end. It suits my mood.
photo-board|Be the other half|Put two faces through the board. For a moment we were very happily somebody else.|Do I look married? I’ve been told I don’t.
brazier|Share the fire|Warmed our hands and said nothing, which was the best part.|Don’t mind me. My hands have been cold since about October.
mine-cart|Sit on the coal|Rode the tub while somebody else pushed. This is how the big houses got built.|Mind the bumps. That’s my good coat on that coal.
handbells|Take the other bells|Rang the handbells between us, and only hit one of us.|You do the odd ones. I’ll do the ones that are left.
ball|Kick it back|Kicked a ball back and forth with somebody until we both forgot what we had come out for.|I was very nearly picked for the village, once. Somebody else was free.
quoits|Take turns|Took turns at the rings. We agreed not to keep score, and both kept score.|I’ll have you know I once did this for money. A penny.
coconut-shy|Take turns|Took turns throwing things at wooden faces. It is more use than talking about it.|That one in the middle never paid me back.
skittles|Take turns|Bowled against somebody. The tenth place in the row is still empty.|Nine of them. There were always ten when I was a lad.
barrel-organ|Dance to it|Danced to the organ in front of everybody, meaning a duck.|Oh, I know this one. Nobody’s ever proud of knowing this one.
gramophone|Dance to it|Danced to the same four bars, over and over, and didn’t mind.|Same four bars? Good. I only know four bars’ worth of steps.
`.trim().split('\n').map(l => { const [kind, verb, first, say] = l.split('|'); return Object.freeze({ kind, verb, first, say }); }));
const GARDEN_PAIR = new Map(GARDEN_PAIR_ROWS.map(r => [r.kind, r]));
for (const r of GARDEN_PAIR_ROWS) { const P = GARDEN_PLAY.get(r.kind); if (P) GARDEN_ACTS['p2-' + r.kind] = Object.freeze({ verb: r.verb, dir: 'n', ms: P.ms, sound: P.sound, first: r.first, play: r.kind, two: 1, wire: 'look', enter: {} }); }
const _gpr = { since: new Map(), cool: new Map(), at: 0 };
/** The move somebody is making, if it is one of these. */
function _gprRow(id) { const R = id && GARDEN_ACTS[id]; return R && R.play && GARDEN_PAIR.has(R.play) ? R : null; }
/** Who is on a thing: friends, villagers and (me: true) you. */
function _gapOn(t, me) {
  const on = { a: '', b: '', ai: '', bi: '' }, put = (R, x, y, name, id) => { if (R && R.play === t.kind && Math.hypot(x - t.x, y - t.y) < 3 && (gardenPlayNear(t.kind, x, y) || t).id === t.id) { /* (tables in a row: they sit at the nearest, not at both) */ const k = R.two ? 'b' : 'a'; if (!on[k]) { on[k] = name || 'Somebody'; on[k + 'i'] = id || ''; } } };
  if (me && typeof _ga !== 'undefined' && _ga.cur && _ga.cur.doing) put(_ga.cur.row, _ga.cur.x, _ga.cur.y, 'you');
  if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) { if (!A || A.me || A.rm || A.away || !gardenFriendHere(A)) continue; const at = A.actAt || A; put(_gprRow(A.actWant || A.actId), at.x, at.y, A.n || 'Your friend'); }
  if (typeof _vfr !== 'undefined' && _vfr.on) { for (const V of _vfr.list || []) { if (V.inside || V.x == null || V.hold) continue; if (V.visit) { if (V.visit.pair === t.id && V.visit.arr) put(GARDEN_ACTS[V.visit.word], t.x, t.y, V.row.name, V.id); } else if (V.arrived && V.entry && V.entry.spot && V.entry.spot.src === t.id) put(_gprRow(_vfrWorkWord(V.entry)), t.x, t.y, V.row.name, V.id); } }
  else if (typeof _vfg !== 'undefined') for (const V of _vfg.V.values()) put(_gprRow(V.a), V.x, V.y, V.row && V.row.name, V.id);
  return on;
}
const _gprName = (n) => String(n || '').replace(/^The /, 'the ');
/** You, on one of these: somebody with you is worth a little once a day for each kind, and a line in your journal the first time. */
function gardenPairTick() {
  const c = _ga.cur; if (!c || !c.doing || !_gprRow(c.id) || !c.spot || !c.spot.play) return;
  const t = c.spot.play, on = _gapOn(t), who = c.row.two ? on.a : on.b, id = c.row.two ? on.ai : on.bi; if (who === (c.mate || '')) return;
  c.mate = who; if (!who) return;
  const kind = c.row.play; _gaFirst({ id: 'p2-' + kind, row: GARDEN_ACTS['p2-' + kind] });
  try { if (coHere()) _grGive('pair.' + kind, { x: 10, 'mat:timber': 1 }); } catch (e) { /* not ready */ }
  try { if (id && coHere() && typeof _wkAdd === 'function') { const W = _wdG(), k = 'pp.' + id; if (W[k] !== _wdToday()) { W[k] = _wdToday(); _wkAdd(id, 1); _wdSave(); } } } catch (e) { /* no villagers */ }   // (good company: once a day each)
}
/** At the end of a go: round again, until you walk off. True when it goes on. */
function gardenPairAgain(c) {
  if (!c || !_gprRow(c.id) || performance.now() - (c.since || (c.since = c.t0)) > 30 * 60000) return false;
  c.t0 = performance.now(); c.playT = c.t0; if (c.mate && c.row.sound) { try { gardenSfx(c.row.sound); } catch (e) { /* quiet */ } }
  if (c.mate && c.row.play === 'ball') { c.kept = (c.kept || 0) + 1; if (c.kept === 10 || c.kept === 25 || c.kept % 50 === 0) { try { gardenToast(`That’s ${c.kept} there and back without losing it.`); if (c.kept === 25 && coHere()) _grGive('rally', { x: 15 }); } catch (e) { /* fine */ } } } else c.kept = 0;
  _gaTell(c.id, c.x, c.y); return true;
}
/* ---------- a villager joins in ---------- */
function _gprUsers() {
  const out = []; const c = typeof _ga !== 'undefined' && _ga.cur;
  if (c && c.doing && _gprRow(c.id) && c.spot && c.spot.play) out.push({ t: c.spot.play, two: !!c.row.two, who: 'me' });
  if (typeof _gll !== 'undefined' && _gll.actors) for (const [k, A] of _gll.actors) { const R = A && !A.me && !A.rm && !A.away && _gprRow(A.actId); if (!R) continue; const t = gardenPlayNear(R.play, A.x, A.y); if (t) out.push({ t, two: !!R.two, who: 'f' + k }); }
  let one = 0; for (const V of _vfr.list || []) { if (one || V.visit || V.inside || V.hold || !V.arrived || !V.entry || !V.entry.spot || Math.hypot(V.x - _gw.px, V.y - _gw.py) > 24) continue; const R = _gprRow(_vfrWorkWord(V.entry)); if (!R || gardenHash(V.id + V.entry.t0) % 3) continue; const t = gardenPlayThings().find(q => q.id === V.entry.spot.src); if (t) { one = 1; out.push({ t, two: false, who: 'v' + V.id }); } }   // (they keep each other company too, now and then)
  return out;
}
const GPR_FAR = 18, GPR_STAY = 5 * 60000;
function gardenPairFolk(now) {
  if (now - _gpr.at < 700) return; _gpr.at = now;
  const users = _gprUsers(), keys = new Set(users.map(u => u.t.id + '|' + u.who)); for (const k of _gpr.since.keys()) if (!keys.has(k)) _gpr.since.delete(k);
  for (const V of _vfr.list || []) {
    const v = V.visit; if (!v || !v.pair || v.table) continue; const u = users.find(q => q.t.id === v.pair);
    if (u && !(v.arr && now - v.arr > GPR_STAY)) { v.gone = 0; v.until = now + 60000; if (v.arr && !v.said) { v.said = 1; if (Math.hypot(V.x - _gw.px, V.y - _gw.py) < 9) try { wdAmbient(`${V.row.name}: “${GARDEN_PAIR.get(v.kind).say}”`, 6500, 'folk'); } catch (e) { /* quiet */ } } }
    else if (!v.gone) v.gone = now; else if (now - v.gone > 1600) { v.until = 0; _gpr.cool.set(v.pair, now + 45000); }
  }
  for (const u of users) {
    const key = u.t.id + '|' + u.who; if (!_gpr.since.has(key)) _gpr.since.set(key, now);
    if (now - _gpr.since.get(key) < (u.who[0] === 'v' ? 9000 : 3000) || now < (_gpr.cool.get(u.t.id) || 0) || (u.t.layer || 0) !== 0) continue;
    const on = _gapOn(u.t, true); if (u.two ? on.a : on.b) continue; if ((_vfr.list || []).some(V => V.visit && V.visit.pair === u.t.id)) continue;
    let best = null, bd = GPR_FAR; for (const V of _vfr.list || []) { if (V.x == null || V.inside || V.hold || V.visit || V.drive || V.greet || 'v' + V.id === u.who || !V.entry || V.entry.act === 'sleep' || V.entry.inside || V.entry.offmap) continue; const d = Math.hypot(V.x - u.t.x, V.y - u.t.y) + (V.entry.spot && V.entry.spot.work ? 5 : 0); if (d < bd) { bd = d; best = V; } }
    if (!best) continue; const s = _gapStand(u.t, null, null, !u.two), at = _gwFree(s.x, s.y) ? { x: s.x, y: s.y } : _gwNearestFreePt(s.x, s.y, 2.5); if (!at) continue;
    best.visit = { at, until: now + 60000, pair: u.t.id, kind: u.t.kind, word: (u.two ? 'p-' : 'p2-') + u.t.kind }; best.mark = false; best.path = null; best.pathFor = ''; best.arrived = false;
    if (u.who === 'me' && bd > 5) try { wdAmbient(`${best.row.name} has seen you and is coming over.`, 4000, 'folk'); } catch (e) { /* quiet */ }
  }
}
