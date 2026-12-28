/* ============================================================
   YOUR FARM STALL (team GROW, Fleetwater 4.0): put out what you grew, and people of the towns come by, say what they think of it, and buy it or do not.
   How it looks and who walks up: src/vale3d/65l-grow-stall.js.
     gardenStalls()             the stalls of the garden you stand in: { uid, x, y, w, home, trays: [[item, n]], tier, coins, log }
     gardenStallCalls(s, ms)    who is there at that moment: [{ k, id, r (resident), say, step 'come|look|say|pay|go', u, x, y, dx, dy, sp, side, deal }]
     gardenStallRows(px, py)    what E can do at one
     gardenStallFrame()         counts what was sold (called each frame, works a few times a second)
   WHO COMES is read from the clock, the stall and the day alone, so two players see the same person walk up. They come from as far as open ground
   goes. What they think: their own likes (94-garden-city-1who-*.js), your price, how well they know you, and a mood that lasts a day.
   Somebody who cannot make up their mind can be talked round, once.
   WHILE YOU ARE AWAY the box on the counter is an honesty box: fewer come, some leave a note.
   SAVED in garden.wd: 'fs.<uid>' = { t: [[item, n]], p: price 0-2, c: your coins in the box, a: last visit counted, l: [[who, item, n, note]], n: sold }.
   WITH FRIENDS: they do all of this too, and are paid for what they brought (.o, .f): 94-garden-grow-f9together.js.
   Numbers to balance: GARDEN_PACE.stall (94-garden-grow-f0pace.js).
   ============================================================ */
const GST = Object.freeze({ slot: 34000, pace: 1.3, look: 3.4, say: 3.6, pay: 2.6, near: 24, reach: 22, trays: 6, full: 10, take: 5, open: [6.5, 21.5] });
const _gst = { list: [], key: '', at: 0, ways: new Map(), who: new Map(), deal: new Map(), round: new Map(), pool: null, said: new Map(), tick: 0, busy: new Set(), bubbles: new Map() };
/* {i} the thing, {n} your price for one */
const GST_SAY = Object.freeze({
  buy: Object.freeze({
    veg: ['Mud still on it. That is how you know somebody was honest.', 'I shall make soup. I shall tell people it was my idea.', 'My doctor will be unbearable about this.', 'Finally, something that did not travel further than I did.', 'It has a crooked look. So do I. We will get on.'],
    fruit: ['I meant to take one home. We both know it will not get that far.', 'It smells the way August used to.', 'I will say it is for a pie. There will be no pie.', 'Do not wrap it. I have a long walk and no character.'],
    flower: ['For my wife. Or for the argument we are about to have.', 'I am putting these where the visitors will see them, and the neighbour.', 'Nobody has bought me flowers since the spring, so I have taken it over.', 'For a grave. She would have haggled.'],
    herb: ['One pinch and people think you were raised by somebody.', 'That is the smell of my mother forgiving me.', 'It covers a great deal, does it not. In the kitchen I mean.'],
    milk: ['Still warm. I shall not ask her name.', 'I will carry it like a baby, and with the same worry.'],
    cheese: ['It smells like a decision. I will take it.', 'My lodger will move out. Two birds.', 'That is not a cheese, that is company.'],
    honey: ['Somebody small worked very hard for this. I will eat it standing up.', 'For my throat. My throat is on toast.'],
    egg: ['Still warm. Tell her I said thank you.', 'An egg is the only thing that has never lied to me.'],
    jar: ['I shall hide it behind the flour and then lose it.', 'You wrote the label yourself. I will keep the jar.'],
    any: ['I did not come out for this. That is how it always starts.', 'Put it in the bag before I think.', 'I like a stall. Nobody follows you round it.'] }),
  buyer: ['I buy for the boats. {i}, as many as you will let me, and I pay double. Do not tell the baker.', 'Double. Do not thank me, I sell them for four times that.', 'The captain’s wife asked for {i}. One does not come back without {i}.'],
  love: ['Oh. You have {i}. I had stopped asking people.', 'So it is true about the {i}. Do not tell me the price. Tell me the price.', 'I dreamt of {i} on Tuesday. I will take more than is decent.', 'All the way here I told myself there would be no {i}. Look at that.'],
  cheap: ['At that price I worry about you.', 'Are you sure? I would have paid more. I should not have said that.', 'You are too kind to be in business.'],
  dear: ['{n} coins? For that it should introduce itself.', 'I see you have met the landlord’s sister. She prices like this too.', 'For {n} I expect it to do the washing up.', 'I only wanted to eat it, not marry it.', 'I will walk up and down first. If I come back, you have won.'],
  cold: Object.freeze({
    fish: ['It is looking at me.', 'No. We have history, fish and I.'], flower: ['They only die, and then I have to feel something.', 'I sneeze. It is not about you.'], veg: ['Vegetables. I had those once.', 'I was a poor child. I have eaten my share of {i}.'], fruit: ['Too sweet for me. I said that about my second husband.', 'I have no teeth for it, and no patience.'],
    any: ['Hm. No. It is very well arranged, though.', 'Not for me. Somebody will love it. Somebody loved my cousin.', 'I came to look. I have looked.', 'I would only leave it on the sill and feel guilty.'] }),
  doubt: ['Is it fresh? Everybody says it is fresh.', 'I have {i} at home. Not as nice as this. Paid for, though.', 'I could. I could also not. I have been like this all week.', 'What would you even do with {i}?', 'I promised somebody I would stop buying things from strangers.'],
  won: ['You should be in politics. Give me one.', 'All right. But I am telling people you forced me.', 'I know what you are doing. It is working.'],
  lost: ['No, no. Now I am certain I do not want it.', 'You had me, and then you kept talking.', 'I shall sleep on it. That means no.'],
  empty: ['Nothing left. I knew I should have skipped the hat.', 'An empty stall. Very modern.', 'Sold out? Then it must have been good. I hate that.'],
  you: ['Picked this morning.', 'The last buyer cried a little.', 'I would keep it, but I have eaten nine.', 'My hen recommends it.', 'It is ugly because it is real.', 'Take it home. If you hate it, lie to me.'],
  note: ['Took {q}. The money is right. Count it if you like, I would.', 'Nobody here, so I talked to your {i} for a while. Better than most evenings.', 'Left two coins more. You will need them for a sign that stands straight.', 'I took {q}, thank you. A goose watched me pay. It nodded.', 'I had no change, so I took {q} and will think of you.', 'I was going to steal it. Then I read your prices and was ashamed for both of us.', 'Lovely {i}. My mother says hello. She has not spoken since Easter, so well done.', 'Came for a look, left with {q}. You are a danger to the public.', 'If you have more {i} on Thursday, put some under the counter for me. Knock twice. There is no door, but still.'],
});
const GST_PRICE = Object.freeze([['A friend’s price', 'heart'], ['A fair price', 'scale'], ['A cheeky price', 'sparkles']]);

function gardenStallOn() { return !!(window.Vale3D && Vale3D.height) && typeof _gw !== 'undefined' && _gw.on && _gw.px < GARDEN_ROOM_X && !(typeof gardenLayer === 'function' && gardenLayer()) && typeof cityHomes === 'function' && gardenFun() !== 'off'; }
const _gstPace = () => (typeof GARDEN_PACE !== 'undefined' && GARDEN_PACE.stall) || { tier: [.85, 1.15, 1.6], away: 10, most: 10 };
const _gstTag = (item) => { const s = String(item); if (/^milk:/.test(s)) return 'milk'; if (/^cheese:/.test(s)) return 'cheese'; if (/^jar:/.test(s)) return 'jar'; try { return _gpIngTag(s) || 'any'; } catch (e) { return 'any'; } };
function gardenStallName(item) { const s = String(item), c = s.indexOf(':'), k = s.slice(0, c), id = s.slice(c + 1); try { if (k === 'crop') return String(gardenPlant(id).name).replace(/ tree$/i, ''); if (k === 'fish') return gardenFishDef(id.replace(/-\d$/, '')).name; if (s === 'egg') return 'Egg'; return gardenGrowItemName(s) || s; } catch (e) { return s; } }
/** The thing in a sentence: 'leeks', 'clover honey'; with a number: 'one leek', '3 jars of clover honey'. */
function gardenStallWords(item, n) {
  const s = String(item), name = gardenStallName(s).toLowerCase(), many = (w) => (/^(sweetcorn|garlic|kale|rhubarb|basil|mint|water-mint|rosemary|thyme|sage|parsley|chives|coriander|wheat|barley|rice|hops|flax|watercress|lavender|asparagus|broccoli|saffron|sea kale|wild garlic|cow parsley|samphire|coffee|thrift|heather|bell heather|columbine|clover)$/.test(w) ? w : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(s|x|ch|sh|tomato|potato|mango)$/.test(w) ? w + 'es' : w + 's');
  const J = /^(jar|pail|jug|bottle) of (.+)$/.exec(name); if (n == null) return J ? J[2] : /^cheese:/.test(s) || /jam|chutney|pickle|cordial|wine|beer|gin|cider|perry/.test(name) ? name : many(name); if (J) return n > 1 ? `${n} ${J[1]}s of ${J[2]}` : `one ${J[1]} of ${J[2]}`; if (/^(cheese|jar):/.test(s) || many(name) === name) return `some ${name}`; return n > 1 ? `${n} ${many(name)}` : `one ${name}`;
}
function _gstArt(item, px) { const s = String(item), c = s.indexOf(':'), k = s.slice(0, c), id = s.slice(c + 1); try { if (k === 'crop') return gardenIconSvg(id, { kind: 'plant', stage: 4, px }); if (k === 'fish') return gardenCatchSvg('fish', id.replace(/-\d$/, ''), px, { uid: 'gst' + id }); return gardenGrowItemSvg(s, px) || (typeof _gdxItemIcon === 'function' ? _gdxItemIcon(s, px) : ''); } catch (e) { return ''; } }
/** What one of them costs at this stall. */
const _gstBase = (item) => gardenSellPrice(item) || (item === 'egg' ? 6 : 0);
function gardenStallPrice(item, tier) { return Math.max(1, Math.round(_gstBase(item) * _gstPace().tier[tier == null ? 1 : tier] * (item.startsWith('fish:') && typeof gardenSetOn === 'function' && gardenSetOn('fishday') ? 1.25 : 1))); }

/* ---------- the stalls ---------- */
function _gstRec(uid) { const r = _gdG().wd['fs.' + uid]; return r && typeof r === 'object' ? r : null; }
function gardenStalls() {
  const now = performance.now(); if (now - _gst.at < 700) return _gst.list; _gst.at = now; let m = null; try { m = gardenHere(); } catch (e) { return _gst.list; } if (!m || m.worldPending) return _gst.list;
  const far = m.visit ? (m.visit.snap && m.visit.snap.gw && m.visit.snap.gw.fs) || [] : null, out = [];
  for (const d of m.decor || []) { if (!(d.def && d.def.effect && d.def.effect.kind === 'stall4')) continue; const f = far && far.find(q => q[0] === d.x && q[1] === d.y), co = far && gcoStallRow(d.x, d.y), r = co || (far ? (f ? { t: f[2], p: f[3] } : null) : _gstRec(d.uid)), F = !far && r && r.f; out.push({ co: !far || !!co, every: !!(co && co.e), mine: co ? co.m : r && r.c || 0, theirs: F ? Object.values(F).reduce((a, n) => a + n, 0) : 0, uid: d.uid, sid: 'st' + d.x + ',' + d.y, x: d.x + (d.def.w || 1) / 2, y: d.y + (d.def.h || 1), home: d, visit: !!far, trays: r && Array.isArray(r.t) ? r.t : [], tier: r ? r.p == null ? 1 : r.p : 1, coins: r && r.c || 0, log: r && r.l || [], rec: r, at: r && r.a || 0 }); }
  return _gst.list = out;
}
/** For a friend's copy of the garden: [x, y, [[item, n]], price]. */
function gardenStallWire(m) { const out = []; for (const d of (m && m.decor) || []) { if (!(d.def && d.def.effect && d.def.effect.kind === 'stall4')) continue; const r = _gstRec(d.uid); if (r && r.t && r.t.length) out.push([d.x, d.y, r.t.slice(0, GST.trays).map(q => [String(q[0]).slice(0, 40), Math.min(99, q[1])]), r.p == null ? 1 : r.p]); if (out.length > 3) break; } return out; }
function _gstNew(uid) { const g = _gdG(), r = _gstRec(uid); return g.wd['fs.' + uid] = r || { t: [], p: 1, c: 0, a: _gdNow(), l: [], n: 0 }; }

/* ---------- the way there: over open ground from every side, as far as it goes ---------- */
function _gstWays(s) {
  const key = s.sid + '|' + s.x + ',' + s.y, had = _gst.ways.get(s.uid), now = performance.now(); if (had && had.key === key && now - had.t < 90000) return had.L;
  const R = GST.reach, W = R * 2 + 1, sx = Math.floor(s.x), sy = Math.floor(s.y + .55), ox = sx - R, oy = sy - R, D = new Int16Array(W * W).fill(-1), F = new Int32Array(W * W).fill(-1), Q = [R * W + R], H = typeof gardenFarmHeight === 'function' ? gardenFarmHeight : () => 0; D[Q[0]] = 0;
  for (let i = 0; i < Q.length; i++) { const c = Q[i], cx = c % W, cy = (c - cx) / W, h = H(ox + cx + .5, oy + cy + .5); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = cx + a, y = cy + b, n = y * W + x; if (x < 0 || y < 0 || x >= W || y >= W || D[n] >= 0) continue; if (!gardenWalkable(ox + x, oy + y) || gardenSoilTilled(ox + x, oy + y) || Math.abs(H(ox + x + .5, oy + y + .5) - h) > .75) { D[n] = 0; F[n] = -2; continue; } D[n] = D[c] + 1; F[n] = c; Q.push(n); } }
  // the furthest place in each of twelve directions, then the line there pulled straight
  const best = []; for (const c of Q) { const x = c % W - R, y = (c - (c % W)) / W - R, q = Math.hypot(x, y); if (q < 5) continue; const a = Math.floor((Math.atan2(y, x) / Math.PI + 1) * 6) % 12; if (!best[a] || q > best[a].q) best[a] = { q, c }; }
  const far = Math.max(0, ...best.filter(Boolean).map(b => b.q)), L = [], free = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .3); for (let i = 1; i < n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; for (const [u, v] of [[-.24, -.24], [.24, -.24], [-.24, .24], [.24, .24]]) { const gx = Math.floor(x + u), gy = Math.floor(y + v); if (!gardenWalkable(gx, gy) || gardenSoilTilled(gx, gy)) return false; } } return true; };
  for (const b of best) { if (!b || b.q < Math.min(11, far * .7)) continue; const P = []; for (let c = b.c; c >= 0; c = F[c]) P.push([ox + c % W + .5, oy + (c - (c % W)) / W + .5]); const out = [P[0]]; let i = 0; while (i < P.length - 1) { let j = Math.min(P.length - 1, i + 24); while (j > i + 1 && !free(P[i], P[j])) j--; out.push(P[j]); i = j; } let l = 0; const T = out.map((p, k) => { if (k) l += Math.hypot(p[0] - out[k - 1][0], (p[1] - out[k - 1][1]) * .8); return [p[0], p[1], l]; }); if (l > 3) L.push({ P: T, l }); }
  _gst.ways.set(s.uid, { key, t: now, L }); return L;
}
/** Where d along a way is; a way is kept from its far end to the counter. */
function _gstAlong(w, d, out) { const P = w.P; d = Math.max(0, Math.min(w.l, d)); let k = 0; while (k < P.length - 2 && P[k + 1][2] <= d) k++; const p = P[k], q = P[k + 1], n = q[2] - p[2], u = n > 0 ? (d - p[2]) / n : 0; out.x = p[0] + (q[0] - p[0]) * u; out.y = p[1] + (q[1] - p[1]) * u; out.dx = q[0] - p[0]; out.dy = q[1] - p[1]; return out; }

/* ---------- who comes, and what they think ---------- */
/** The people whose homes are nearest to a stall. */
function _gstPool(s) { const key = Math.round(s.x) + ',' + Math.round(s.y); if (_gst.pool && _gst.pool.key === key) return _gst.pool.L; const seen = new Set(), L = [], H = cityHomes().filter(h => h.door).map(h => [Math.hypot(h.door.x - s.x, (h.door.y - s.y) * .8), h]).sort((a, b) => a[0] - b[0]); for (const [, h] of H) { for (const id of h.who || []) if (!seen.has(id) && cityResident(id)) { seen.add(id); L.push(id); } if (L.length >= 60) break; } _gst.pool = { key, L }; return L; }
const _gstRnd = (t) => (gardenHash(t) >>> 3) % 1000 / 1000;
function _gstWho(s, k) {
  const id = s.sid + '|' + k; let w = _gst.who.get(id); if (w) return w; const L = _gstPool(s); if (!L.length) return null; const day = _gdToday(); w = L[gardenHash(id + day) % L.length]; for (let j = 1; j < 4; j++) { const o = _gst.who.get(s.sid + '|' + (k - j)); if (o === w) { w = L[(gardenHash(id + day) + 7 * j) % L.length]; } } if (_gst.who.size > 400) _gst.who.clear(); _gst.who.set(id, w); return w;
}
const _gstHit = (L, item) => (L || []).some(q => q === item || q === 'honey' && /^honey/.test(item) || !q.includes(':') && _gstTag(item) === q);
/** What they make of what lies there: { verdict 'buy|doubt|cold|dear|empty', item, n, price, say }. */
function _gstThink(s, k, id, trays, tier) {
  const r = cityResident(id) || {}, day = _gdToday(), lk = r.likes || {}, grand = r.temper === 'grand' || /gentry|merchant/.test(r.kind || ''), pick = (L, salt) => L[gardenHash(id + '|' + day + '|' + k + (salt || '')) % L.length]; if (!trays.length) return { verdict: 'empty', say: pick(GST_SAY.empty) };
  if (!s.visit && k % 3 === 0 && typeof gardenWorkMerchant === 'function' && gardenWorkMerchant()) { const L = trays.filter(q => q[1] > 0), q = L[gardenHash('b' + day + k) % Math.max(1, L.length)]; if (q) return { verdict: 'buy', item: q[0], n: Math.min(5, q[1]), price: gardenStallPrice(q[0], tier) * 2, say: pick(GST_SAY.buyer).replace(/^\{i\}/, gardenStallWords(q[0])).replace(/\{i\}/g, gardenStallWords(q[0])) }; }
  let b = null; for (const [item, have] of trays) { if (have < 1) continue; const love = _gstHit(lk.love, item), like = _gstHit(lk.like, item), cold = _gstHit(lk.cold, item), v = (love ? 1.5 : like ? .85 : cold ? -.7 : .4) + _gstRnd(id + item + day) * .85 + _gstRnd(k + item) * .25 + (typeof cityHeart === 'function' ? cityHeart(id) * .08 : 0); if (!b || v > b.v) b = { v, item, have, love, cold }; } if (!b) return { verdict: 'empty', say: pick(GST_SAY.empty) };
  const cost = [.3, 0, grand ? -.2 : -.62][tier], v = b.v + cost, price = gardenStallPrice(b.item, tier), tag = _gstTag(b.item), name = gardenStallWords(b.item), put = (t) => t.replace(/\{i\}/g, name).replace(/\{n\}/g, price), n = Math.min(b.have, 1 + (v > 1.35 ? 1 : 0) + (v > 1.9 ? 1 : 0) + (b.love ? 1 : 0));
  if (v >= .72) return { verdict: 'buy', item: b.item, n, price, say: put(b.love ? pick(GST_SAY.love) : tier === 0 && gardenHash(id + k) % 3 === 0 ? pick(GST_SAY.cheap) : pick(GST_SAY.buy[tag] && gardenHash(k + id) % 5 ? GST_SAY.buy[tag] : GST_SAY.buy.any)) };
  if (v >= .46) return { verdict: 'doubt', item: b.item, n: 1, price, say: put(pick(GST_SAY.doubt)), won: _gstRnd('w' + id + day + k) < .72 };
  return b.v >= .72 ? { verdict: 'dear', item: b.item, price, say: put(pick(GST_SAY.dear)) } : { verdict: 'cold', item: b.item, price, say: put(pick(GST_SAY.cold[tag] || GST_SAY.cold.any)) };
}
const _gstHour = () => { try { return cityClock().s / 3600; } catch (e) { return 12; } };
/** Does anybody come in this slot. */
function _gstComes(s, k) { return _gstRnd('c' + s.sid + k) < .86 || s.every || !s.visit && typeof gardenSetOn === 'function' && gardenSetOn('fishday'); }
/** Who is there now. */
function gardenStallCalls(s, ms) {
  const out = [], h = _gstHour(), K = Math.floor(ms / GST.slot); if (h < GST.open[0] || h > GST.open[1]) return out; const W = _gstWays(s); if (!W.length || !s.trays.length && !_gst.deal.has(s.sid + '|' + K) && !_gst.deal.has(s.sid + '|' + (K - 1))) return out;
  for (let k = K - 2; k <= K; k++) {
    if (!_gstComes(s, k)) continue; const id = _gstWho(s, k); if (!id) continue; const A = W[gardenHash('in' + s.sid + k) % W.length], B = W[gardenHash('out' + s.sid + k) % W.length], t = (ms - k * GST.slot) / 1000, side = (k % 3 - 1) * .62, tc = A.l / GST.pace; let u = t; const c = { k, id, r: cityResident(id), side, say: '', deal: null, sp: 0, step: '' }, face = () => { c.dx = 0; c.dy = -1; };
    const key = s.sid + '|' + k; let d = _gst.deal.get(key); const ends = () => { c.x = s.x + side; c.y = s.y + .62; face(); };
    if (u < tc) { _gstAlong(A, u * GST.pace, c); const near = Math.max(0, 1 - (tc - u) / 1.4); c.x += side * near; c.sp = GST.pace; c.step = 'come'; out.push(c); continue; } u -= tc;
    if (!d) { if (u > 2.5) continue; if (s.visit && s.co && u < 1.3) { ends(); c.step = 'look'; c.u = 0; out.push(c); continue; } /* (the garden's own page says what they think) */ _gst.deal.set(key, d = _gstThink(s, k, id, s.trays, s.tier)); if (!s.visit) gcoDeal(s, k, d); d.t = ms; if (_gst.deal.size > 60) _gst.deal.delete(_gst.deal.keys().next().value); } c.deal = d;
    if (u < GST.look) { ends(); c.step = 'look'; c.u = u / GST.look; out.push(c); continue; } u -= GST.look; const talk = GST.say + (d.verdict === 'doubt' ? 3.4 : 0);
    if (u < talk) { ends(); c.step = 'say'; c.u = u / talk; c.say = d.after && u > d.after ? d.end : d.say; out.push(c); continue; } u -= talk; const buys = d.verdict === 'buy' || d.verdict === 'doubt' && d.talked && d.won;
    if (buys && u < GST.pay) { ends(); c.step = 'pay'; c.u = u / GST.pay; out.push(c); continue; } if (buys) u -= GST.pay; c.has = buys ? d.item : '';
    if (u < B.l / GST.pace) { _gstAlong(B, B.l - u * GST.pace, c); c.dx = -c.dx; c.dy = -c.dy; c.x += side * Math.max(0, 1 - u / 1.4); c.sp = GST.pace; c.step = 'go'; out.push(c); }
  }
  return out;
}

/* ---------- sold ---------- */
/** Count one deal at home: off the tray, into the box. */
function _gstSell(uid, d, id, away) { const r = _gstRec(uid); if (!r) return 0; const i = r.t.findIndex(q => q[0] === d.item && q[1] > 0); if (i < 0) return 0; const n = Math.min(d.n, r.t[i][1]); for (const [f, m] of Object.entries(_gcoOut(r, d.item, n))) if (f) r.f = Object.assign({}, r.f, { [f]: Math.min(99999, ((r.f || {})[f] || 0) + m * d.price) }); else r.c = Math.min(99999, (r.c || 0) + m * d.price); _gcoSoon(); r.n = (r.n || 0) + n; if (away) r.l = (r.l || []).concat([[id, d.item, n, gardenHash(id + d.item + _gdToday()) % GST_SAY.note.length]]).slice(-6); return n; }
/** Those who came while nobody was here. */
function _gstAway(s) {
  const r = s.rec, now = _gdNow(), P = _gstPace(); if (!r || !r.t || !r.t.length) return; const gap = now - (r.a || now), step = P.away * 60000 / (gardenAlphaAll() ? 4 : 1); if (gap < step * 1.5) return; const N = Math.min(P.most, Math.floor(gap / step)); let sold = 0; for (let j = 0; j < N && r.t.length; j++) { const k = Math.floor(r.a / step) + j + 1e7, id = _gstWho(s, k); if (!id) break; const d = _gstThink(s, k, id, r.t, r.p == null ? 1 : r.p); if (d.verdict === 'buy') sold += _gstSell(s.uid, d, id, true); }
  r.a = now; _gdSaveQuiet(); _gst.at = 0; if (sold) setTimeout(() => gardenToast(`${sold} thing${sold > 1 ? 's' : ''} sold at your stall while you were away.`, { icon: 'coins' }), 1800);
}
function gardenStallFrame() {
  const now = performance.now(); if (now < _gst.tick) return; _gst.tick = now + 240; _gst.busy.clear(); const on = gardenStallOn(), G = _usGuests().length ? [..._gll.actors.values()].filter(A => A.f && Number.isFinite(A.x)) : []; if (!on && !G.length) return; const ms = _gdNow();
  for (const s of gardenStalls()) {
    const near = on && Math.hypot(s.x - _gw.px, (s.y - _gw.py) * .8) < GST.near || G.some(A => Math.hypot(s.x - A.x, (s.y - A.y) * .8) < GST.near);   /* (a friend alone at your stall sells too) */ if (!s.visit && s.rec) { if (!near) continue; if (ms - (s.rec.a || 0) > 90000) _gstAway(s); else if (ms - (s.rec.a || 0) > 20000) { s.rec.a = ms; _gdSaveQuiet(); } } if (!near) continue;
    for (const c of gardenStallCalls(s, ms)) { _gst.busy.add(c.id); const d = c.deal; if (c.step === 'say' && c.say && d.told !== c.say) { d.told = c.say; if (Math.hypot(c.x - _gw.px, (c.y - _gw.py) * .8) < 9) { gardenStallSpeak(c.id, c.say, () => c.x, () => c.y); if (typeof cityVoice === 'function') cityVoice(c.id, c.say); } }
      if (c.step === 'pay' && !d.paid) { d.paid = 1; gardenStallPaid(s, c); if (!s.visit) { _gstSell(s.uid, d, c.id); _gdSaveQuiet(); _gst.at = 0; if (typeof _ctyPoints === 'function' && !_gst.said.has(c.id + _gdToday())) { _gst.said.set(c.id + _gdToday(), 1); _ctyPoints(c.id, 1); } } } }
  }
}
/** The moment of paying, for the eyes and ears. */
function gardenStallPaid(s, c) { document.dispatchEvent(new CustomEvent('opendash:stall', { detail: { s, c } })); if (Math.hypot(c.x - _gw.px, (c.y - _gw.py) * .8) < 11) setTimeout(() => gardenSfx('stallcoins'), 620); }

/* ---------- words over a head ---------- */
function gardenStallSpeak(id, text, x, y) {
  const box = _ghBox(); if (!box) return; const old = _gst.bubbles.get(id); if (old) old.el.remove(); const el = document.createElement('div'); el.className = 'gst-say'; el.setAttribute('role', 'status'); const r = cityResident(id), m = typeof _ctyMem === 'function' ? _ctyMem(id) : {}; if (id !== 'me') { const b = document.createElement('b'); b.textContent = r ? m.f ? cityFirst(r) : 'The ' + r.trade : ''; el.appendChild(b); } else el.classList.add('is-me'); const p = document.createElement('span'); p.textContent = text; el.appendChild(p); box.appendChild(el);
  _gst.bubbles.set(id, { el, x, y, until: performance.now() + 1500 + text.length * 62 }); if (!_gst.raf) { const f = () => { const now = performance.now(), chip = box.querySelector('.gt-tip'), C = chip && chip.offsetWidth ? chip.getBoundingClientRect() : null, B0 = C && box.getBoundingClientRect(); for (const [k, b] of _gst.bubbles) { if (now > b.until || !b.el.isConnected) { b.el.classList.add('is-gone'); const e = b.el; setTimeout(() => e.remove(), 260); _gst.bubbles.delete(k); continue; } const q = Vale3D.project(b.x(), b.y(), k === 'me' ? 1.62 : 1.66), w = b.el.offsetWidth / 2, W = box.clientWidth; b.el.style.display = q.behind ? 'none' : ''; if (C && Math.abs(C.left + C.width / 2 - B0.left - q.x) < w + C.width / 2 && q.y > C.top - B0.top - 8 && q.y - b.el.offsetHeight < C.bottom - B0.top + 4) q.y = C.top - B0.top - 10; b.el.style.transform = `translate(${Math.round(Math.max(w + 8, Math.min(W - w - 8, q.x)))}px,${Math.round(Math.max(b.el.offsetHeight + 62, q.y))}px) translate(-50%,-100%)`; } _gst.raf = _gst.bubbles.size ? requestAnimationFrame(f) : 0; }; _gst.raf = requestAnimationFrame(f); }
}

/* ---------- the rows ---------- */
/** What you carry that people would buy, the dearest first. */
function _gstBag() { const w = gardenWallet(), out = []; for (const [item, n] of Object.entries(w.items || {})) { if (n < 1 || !/^(crop|milk|cheese|honey|jar|fish|bq|brew|jug)\b|^egg$/.test(item)) continue; const p = _gstBase(item); if (!p) continue; out.push({ item, n, p }); } return out.sort((a, b) => b.p - a.p || (a.item < b.item ? -1 : 1)).slice(0, 12); }
function _gstPut(s0, item) {
  _gst.at = 0; const s = gardenStalls().find(q => q.uid === s0.uid) || s0, had = s.trays.find(q => q[0] === item), have = gardenHas(item), n = Math.min(GST.take, have, GST.full - (had ? had[1] : 0)); if (n < 1) { gardenToast(have ? 'That tray is as full as it gets.' : 'You have none left.', { icon: 'package' }); return false; } if (!had && s.trays.length >= GST.trays) { gardenToast('All six trays are in use.', { icon: 'package' }); return false; }
  return gcoDo('put', { s: _gstAt(s), i: item, n }, [item, n]) && n;
}
const _gstAt = (s) => s.home.x + ',' + s.home.y;
/** Whose money it is, in one line: only when there is somebody to share it with. */
function _gstWhose(s) { if (s.visit) { const f = _gcoFriend(); return ` What you bring pays you, what is ${f}’s pays ${f}.`; } const o = s.rec && s.rec.o || {}, f = Object.values(o).flatMap(w => Object.keys(w))[0]; if (!f) return ''; const N = _glhByName(f); return ` What is yours pays you, what ${N} brought pays ${N}.`; }
function _gstAsk(s) { return _gstChoose({ x: s.x, y: s.home.y }, 'What shall go out?', 'Five at a time. Six trays.' + _gstWhose(s), (it) => `${gardenStallName(it)}: ${gardenStallPrice(it, s.tier)} coins each`, (it) => { const n = _gstPut(s, it); if (n) gardenGrowDo('stallput', 700, { x: s.x, y: s.y, id: it }); return n; }); }
/** Out of your store, a handful at a time: on to a stall, into a basket. put(item) -> how many went. */
function _gstChoose(at, title, sub, label, put) {
  const bag = _gstBag(); if (!bag.length) { gardenToast('Your basket is empty. Pick, milk or fish something first.', { icon: 'package' }); return true; }
  const items = bag.map(b => ({ svg: _gstArt(b.item, 34), n: b.n, label: label(b.item), keep: true, run: (btn) => { const n = put(b.item); if (!n) return; gardenSfx('crate'); const left = gardenHas(b.item), i = btn && btn.querySelector('.gd-slotn'); if (i) i.textContent = left; if (btn && !left) btn.classList.add('is-off'); } }));
  const el = gardenBubbleOpen(at, { title, sub, items, cls: 'is-plot gst-ask' }), b = el && el.querySelector('.gd-bub-btn'); if (b) b.focus({ preventScroll: true }); return true;
}
function _gstBox(s) { gardenGrowDo('stallbox', 900, { x: s.x, y: s.y }); if (!s.visit) gardenSfx('stallcoins'); gcoDo('box', { s: _gstAt(s) }); if (s.visit && !s.mine) gardenToast(`${s.coins} coins, all ${_gcoFriend()}’s: in their purse.`, { icon: 'coins' }); return true; }
function _gstNotes(s) {
  const L = s.log.slice(); if (!L.length) return true; gcoDo('notes', { s: _gstAt(s) }); const one = ([id, item, n, i]) => { const p = cityResident(id); return { who: p ? p.name : 'Somebody', text: GST_SAY.note[i % GST_SAY.note.length].replace(/\{i\}/g, gardenStallWords(item)).replace(/\{q\}/g, gardenStallWords(item, n)) }; };
  const N = L.slice(-3).map(one), T = wdTalk({ name: 'Notes under the box', lines: N.map(q => `“${q.text}” ${q.who}`), at: { x: s.x, y: s.home.y }, bye: 'Put them away', closeQuiet: true }); if (T && T.el) T.el.classList.add('gst-notes'); gardenSfx('paper'); return true;
}
function _gstPriceNext(s) { const p = (s.tier + 1) % 3; if (!gcoDo('price', { s: _gstAt(s) })) return true; gardenSfx('tick'); gardenToast(['A friend’s price. People will take more, and pity you.', 'A fair price: a little over what the shops pay.', 'A cheeky price. The rich will not notice. The others will.'][p], { icon: 'coins' }); return true; }
function _gstBackIn(s) { if (!s.trays.length || !gcoDo('in', { s: _gstAt(s) })) return true; gardenGrowDo('stallput', 700, { x: s.x, y: s.y }); gardenSfx('crate'); return true; }
/** Say something for it. Once each. */
function _gstTalked(s, c) { const d = c.deal; if (!d || d.talked) return false; d.talked = 1; if (c.t0 == null) { const W = _gstWays(s), A = W[gardenHash('in' + s.sid + c.k) % W.length]; c.t0 = A.l / GST.pace + GST.look; } d.end = GST_SAY[d.won ? 'won' : 'lost'][gardenHash(c.id + c.k) % 3]; d.after = Math.min(GST.say + 1.2, (_gdNow() - c.k * GST.slot) / 1000 - c.t0 + 1.9); if (!s.visit) gcoTalked(s, c.k); return true; }
function _gstTalk(s, c) { if (!_gstTalked(s, c)) return true; if (s.visit) gcoDo('talk', { s: _gstAt(s), k: c.k }); try { for (const e of document.querySelectorAll('.gst-say')) e.remove(); } catch (e) { /* theirs fades */ } const t = GST_SAY.you[gardenHash(c.id + c.k) % GST_SAY.you.length]; gardenStallSpeak('me', t, () => _gw.px, () => _gw.py); gardenGrowDo('stalltalk', 1400, { x: c.x, y: c.y }); return true; }
/** How far (px, py) is from a stall's edge. */
function _gstFar(s, px, py) { return Math.hypot(Math.max(0, Math.abs(px - s.x) - (s.home.def.w || 2) / 2), Math.max(0, py > s.y ? py - s.y : s.home.y - py) * .9); }
function gardenStallRows(px, py) {
  if (!gardenStallOn()) return []; const out = []; for (const s of gardenStalls()) {
    const far = _gstFar(s, px, py); if (far > 2.6) continue; let pri = 1.9; const row = (k, words, icon, run) => { out.push({ key: 'stall:' + s.uid + k, act: 'stall', words, icon, src: 'b2:' + s.uid, x: Math.max(s.x - .8, Math.min(s.x + .8, px)), y: s.y, promptY: s.y - 2, pri, run }); pri -= .22; };
    if (s.co) for (const c of gardenStallCalls(s, _gdNow())) if (c.step === 'say' && c.deal && c.deal.verdict === 'doubt' && !c.deal.talked) { const W = _gstWays(s), A = W[gardenHash('in' + s.sid + c.k) % W.length]; c.t0 = A.l / GST.pace + GST.look; out.push({ key: 'stall:t' + c.k, act: 'stall', words: 'Say something for it', icon: 'message-circle', src: 'stall:' + c.id, x: c.x, y: c.y, stand: { x: px, y: py }, promptY: c.y - 2.3, pri: 6, run: () => _gstTalk(s, c) }); }   /* (stand: it is offered whichever way you face) */
    if (!s.co || far > 1.25) continue; const all = s.coins + s.theirs; if (all) row('box', `Empty the box (${all} coin${all === 1 ? '' : 's'}${s.mine < all ? ', ' + (s.mine || 'none') + ' of them yours' : ''})`, 'coins', () => _gstBox(s)); if (s.log.length) row('note', 'Read the notes they left', 'scroll-text', () => _gstNotes(s)); row('put', s.trays.length ? 'Put out more' : 'Put something out to sell', 'package', () => _gstAsk(s)); row('price', GST_PRICE[s.tier][0] + ': change it', 'coins', () => _gstPriceNext(s)); if (s.trays.length) row('in', 'Take it all back in', 'package', () => _gstBackIn(s));
  } return out;
}
if (typeof _gsSfx !== 'undefined') Object.assign(_gsSfx, {
  stallcoins: (c, o, t, R) => { let u = t; for (let i = 0; i < 5; i++) { _gsTone(c, o, u, { type: 'triangle', f: _gsJ(R, 3100, .18), f2: 2700, d: .09, a: .001, peak: .06 }); _gsTone(c, o, u, { f: _gsJ(R, 5200, .1), d: .05, a: .001, peak: .025 }); u += .05 + R() * .07; } },
  crate: (c, o, t, R) => { for (let i = 0; i < 4; i++) _gsHiss(c, o, t + i * .07 + R() * .02, { type: 'lowpass', f: _gsJ(R, 620, .3), q: 1.6, a: .002, d: .07, peak: .16 }); },
});
/* somebody at your stall is not also in the street */
Promise.resolve().then(() => { /* eslint-disable no-func-assign */ if (typeof cityOut !== 'function') return; const out0 = cityOut; cityOut = function (x, y, r) { const L = out0(x, y, r); return _gst.busy.size ? L.filter(q => !_gst.busy.has(q.id)) : L; }; });
