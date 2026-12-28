/* ============================================================
   PHASE 1: TODAY'S ODD THING (FUN-ROADMAP: "Each day one thing is just a bit wrong somewhere: a teacup up a tree, a boot on a roof, a
   fish in the birdbath. The notice board gives a short riddle. Find it, tap it, and it does something silly ... About 150, placed by
   kind, so they turn up anywhere.").

   Which: P1_ODD (94-garden-p1pockets-0rules.js), 30 objects each on the KINDS of host it fits (a tree's crown, a home's roof, a bird
   bath's bowl, a seat, a well's rim, the top of a sign, lamp or post, a boat; the water's edge; open grass or sand), picked by the day
   and the garden's own seed among the rows whose host this layout has, in open land and not within 6 cells of where you arrive. Where:
   on the host's own drawn picture (a crown's leaves, a roof's ridge read from its pixels), or a cell of that terrain. Never a place.
   The riddle: a little paper pinned to the corner of every notice board ("Read the pinned note"); read it again for a hint and which way.
   Finding it: walk up and press E, or click it: it does its silly thing (hops off, pours out a frog, flies away...) and is gone for the
   day. The first find of the day: 15 coins and 3 XP; a card for each new odd thing (the Field Journal's keepsakes); every ten different,
   a present from Bramble; 25 different, the ribbon Odd one out.
   Friends see yours where it is (the snapshot's p1.od: a day, a row, a point and a lift, no thing's id) and can find it too: their own
   reward, once a day for each friend's garden; live, your page hears who found it (intent p1 / odd: the diary).
   SAVES: g.wd 'p1.odd' (today's: { d, i, x, y, l }), 'p1.oddf' (the day you found it), 'p1.oddk.<object>' (first found), ledger lines.
   ============================================================ */
const P1ODD = Object.freeze({ near: 6, reach: 1.5, coins: 15, xp: 3, visitCoins: 10, visitXp: 2, gifts: Object.freeze(['dc-raven-post', 'old-watering-can', 'dc-sleeping-cat', 'dc-buoy', 'wishing-well']) });
const _p1d = { day: '', key: '', pick: null, sprite: null, notes: new Map(), anim: null, reads: 0, readDay: '', foundV: new Set(), boards: null, boardsAt: 0 };

/* ---------- the objects' pictures (feet at 0, 0; about a third of your height, so they can be spotted) ---------- */
const _p1dSh = (rx) => `<ellipse cx="0" cy="1" rx="${rx}" ry="${(rx * .3).toFixed(1)}" fill="#1e1a12" opacity=".28"/>`;
const P1ODD_ART = Object.freeze({
  teacup: () => _p1dSh(7) + '<path d="M-6 -9h12q0 9 -6 9q-6 0 -6 -9z" fill="#f4f0e6"/><path d="M-6 -9h12q0 3 -1 5h-10q-1 -2 -1 -5z" fill="#ffffff"/><path d="M6 -7q4 0 3 3q-1 2 -4 2" stroke="#e8e2d4" stroke-width="1.4" fill="none"/><path d="M-4.6 -5.5h9" stroke="#3a6aa8" stroke-width="1.2"/><ellipse cx="0" cy="-9" rx="6" ry="1.4" fill="#8a5a32"/><ellipse cx="0" cy="-.5" rx="5" ry="1" fill="#d8d0c0"/>',
  boot: () => _p1dSh(9) + '<path d="M-5 -16h7v10q6 0 8 3v3h-15z" fill="#6a4426"/><path d="M-5 -16h7v3h-7z" fill="#8a5a32"/><path d="M-5 -2h15v2h-15z" fill="#2e1e12"/><path d="M-3 -13l4 0M-3 -10l4 0" stroke="#d8c8a0" stroke-width=".9"/><path d="M-4 -15l1 13" stroke="#ffffff" stroke-width="1" opacity=".2"/>',
  fish: () => _p1dSh(9) + '<path d="M-9 -4q4 -6 11 -4q4 1 6 4q-2 3 -6 4q-7 2 -11 -4z" fill="#c8a050"/><path d="M-9 -4q4 -6 11 -4q2 .5 3 1.5q-6 -1 -14 2.5z" fill="#e8c878"/><path d="M8 -4l4 -4v8z" fill="#a8803a"/><circle cx="-5.6" cy="-5" r="1.1" fill="#1e1a12"/><path d="M-1 -6q1 2 0 4" stroke="#a8803a" stroke-width=".8" fill="none"/>',
  hat: () => _p1dSh(10) + '<ellipse cx="0" cy="-2" rx="11" ry="3" fill="#d8b868"/><path d="M-6 -2q0 -9 6 -9q6 0 6 9z" fill="#e8c878"/><path d="M-6 -4.5h12v2h-12z" fill="#c8483a"/><ellipse cx="-2" cy="-8" rx="3" ry="1.4" fill="#fff4c8" opacity=".5"/>',
  kettle: () => _p1dSh(8) + '<path d="M-7 0q-1 -10 7 -11q8 1 7 11z" fill="#8a9aa8"/><path d="M-6 -2q0 -7 6 -8q-4 3 -4 9z" fill="#c8d4dc" opacity=".7"/><path d="M7 -6l5 -4" stroke="#6a7a88" stroke-width="2.4" stroke-linecap="round"/><path d="M-5 -11q5 -6 10 0" stroke="#3a3a40" stroke-width="1.6" fill="none"/><ellipse cx="0" cy="-11" rx="2" ry="1" fill="#3a3a40"/>',
  duck: () => _p1dSh(7) + '<path d="M-7 -3q0 -5 6 -5h5q3 0 3 3q0 3 -4 4h-8q-2 0 -2 -2z" fill="#f4d030"/><circle cx="3" cy="-10" r="4" fill="#f4d030"/><path d="M6 -10l4 1l-4 1.4z" fill="#f08a2a"/><circle cx="4" cy="-11" r=".9" fill="#1e1a12"/><ellipse cx="-3" cy="-5" rx="3" ry="1.4" fill="#fff4a0" opacity=".7"/>',
  umbrella: () => _p1dSh(8) + '<path d="M0 -14v13q0 2 -2 2" stroke="#3a2a1a" stroke-width="1.4" fill="none"/><path d="M-11 -12q11 -12 22 0q-3 -2 -5.5 0q-3 -2 -5.5 0q-3 -2 -5.5 0q-3 -2 -5.5 0z" fill="#3a6aa8"/><path d="M-11 -12q11 -12 22 0q-6 -6 -11 -5z" fill="#5a8ac8" opacity=".6"/>',
  sock: () => _p1dSh(6) + '<path d="M-4 -16h7v9q5 1 5 5q-1 3 -6 2l-6 -2z" fill="#e8e2d4"/><path d="M-4 -14h7M-4 -11h7M-4 -8h7" stroke="#c84a4a" stroke-width="1.6"/><path d="M-4 -16h7v1.6h-7z" fill="#3a6aa8"/>',
  pie: () => _p1dSh(9) + '<path d="M-10 -2q0 -6 10 -7q10 1 10 7z" fill="#d89a5a"/><path d="M-10 -2h20v2h-20z" fill="#b87a3a"/><path d="M-6 -5l2 -2M0 -7v-1M5 -5l-2 -2" stroke="#8a4a2a" stroke-width="1"/><ellipse cx="-3" cy="-6" rx="4" ry="1.2" fill="#f4c88a" opacity=".6"/><path d="M-2 -11q-1 -3 1 -5M2 -11q1 -3 -1 -5" stroke="#ffffff" stroke-width="1" opacity=".4" fill="none"/>',
  clock: () => _p1dSh(7) + '<circle cx="0" cy="-8" r="7" fill="#c84a3a"/><circle cx="0" cy="-8" r="5.4" fill="#f8f4e8"/><path d="M0 -8v-3.4M0 -8l2.4 1.4" stroke="#2a1a10" stroke-width="1" stroke-linecap="round"/><circle cx="-5" cy="-15" r="2.4" fill="#d8b45a"/><circle cx="5" cy="-15" r="2.4" fill="#d8b45a"/><path d="M-4 0l1.4 -2M4 0l-1.4 -2" stroke="#8a2a20" stroke-width="1.6"/>',
  'watering-can': () => _p1dSh(9) + '<path d="M-7 0v-9q0 -2 2 -2h8q2 0 2 2v9z" fill="#6a9a7a"/><path d="M5 -7l7 -6" stroke="#5a8a6a" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="12.6" cy="-13.6" rx="2" ry="1.2" fill="#4a7a5a"/><path d="M-5 -11q4 -6 8 0" stroke="#4a7a5a" stroke-width="1.6" fill="none"/><path d="M-6 -9v8" stroke="#a8d0b8" stroke-width="1.2" opacity=".6"/>',
  scarf: () => _p1dSh(9) + '<path d="M-10 -9q10 -4 20 0q-10 3 -20 0z" fill="#c84a4a"/><path d="M6 -8l2 9l-4 -1z" fill="#c84a4a"/><path d="M-8 -9h3M-2 -10h3M4 -9h3" stroke="#f4e0a0" stroke-width="1.4"/><path d="M5 0l4 1M5 -2l4 1" stroke="#f4e0a0" stroke-width=".8"/>',
  pumpkin: () => _p1dSh(9) + '<ellipse cx="0" cy="-6" rx="9" ry="6.4" fill="#e8822a"/><path d="M-3 -12q-1 6 0 12M3 -12q1 6 0 12M0 -12.4v12" stroke="#c8621a" stroke-width="1.2" fill="none"/><path d="M0 -12q0 -4 3 -5" stroke="#5a7a2a" stroke-width="2" fill="none"/><ellipse cx="-4" cy="-9" rx="3" ry="2" fill="#ffb060" opacity=".6"/>',
  spoon: () => _p1dSh(8) + '<path d="M-8 -2l12 -8" stroke="#a8784a" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="7" cy="-12" rx="4" ry="2.8" fill="#b8885a" transform="rotate(-34 7 -12)"/><ellipse cx="6" cy="-12.6" rx="1.6" ry="1" fill="#e0b880" opacity=".7"/>',
  lantern: () => _p1dSh(6) + '<path d="M0 -20v3" stroke="#3a2a1a" stroke-width="1"/><ellipse cx="0" cy="-10" rx="6" ry="7" fill="#e85a4a"/><path d="M-6 -10h12M-5 -14h10M-5 -6h10" stroke="#c83a2a" stroke-width=".8"/><ellipse cx="0" cy="-10" rx="3" ry="4" fill="#ffd890" opacity=".6"/><path d="M-3 -17h6M-3 -3h6" stroke="#2a2a2a" stroke-width="1.6"/>',
  bucket: () => _p1dSh(8) + '<path d="M-7 -12h14l-2 12h-10z" fill="#8a9aa4"/><ellipse cx="0" cy="-12" rx="7" ry="1.8" fill="#4a6a8a"/><path d="M-7 -12q7 -9 14 0" stroke="#4a4a50" stroke-width="1.2" fill="none"/><path d="M-6 -9h12" stroke="#6a7a84" stroke-width="1.4"/><path d="M-5 -10v9" stroke="#c8d4dc" stroke-width="1.2" opacity=".6"/>',
  book: () => _p1dSh(8) + '<path d="M-8 -2l2 -8h14l-2 8z" fill="#3a6a5a"/><path d="M-8 -2h14l2 -8" stroke="#2a4a3e" stroke-width="1" fill="none"/><path d="M-7 -3.6h13" stroke="#f4ecd8" stroke-width="1.6"/><path d="M-2 -8h6" stroke="#d8b45a" stroke-width="1"/>',
  cake: () => _p1dSh(7) + '<path d="M-7 0v-7l7 -4l7 4v7z" fill="#f4dcb0"/><path d="M-7 -7l7 -4l7 4l-7 3z" fill="#f8e8c8"/><path d="M-7 -4h14" stroke="#c84a6a" stroke-width="1.8"/><circle cx="0" cy="-10" r="1.8" fill="#d82a3a"/>',
  carrot: () => _p1dSh(7) + '<path d="M-8 -3q8 -6 15 -3l-15 4z" fill="#f08a2a"/><path d="M-5 -3.6l2 1M-1 -4.6l2 1M3 -5l1.6 .8" stroke="#c8621a" stroke-width=".8"/><path d="M7 -6q3 -4 6 -4M7 -6q4 -1 6 1M7 -6q2 -5 2 -7" stroke="#4a8a3a" stroke-width="1.4" fill="none"/>',
  bell: () => _p1dSh(7) + '<path d="M-7 -2q0 -10 7 -10q7 0 7 10z" fill="#d8a840"/><path d="M-7 -2h14v2h-14z" fill="#a87a28"/><path d="M0 -12v-5" stroke="#6a4426" stroke-width="2.4"/><circle cx="0" cy="1" r="1.6" fill="#8a6020"/><path d="M-4 -9q1 -2 3 -2" stroke="#fff4c0" stroke-width="1.2" fill="none" opacity=".7"/>',
  mitten: () => _p1dSh(6) + '<path d="M-5 0v-10q0 -5 5 -5q5 0 5 5v4l3 -2q2 1 0 3l-3 3v2z" fill="#c8383a"/><path d="M-5 -2h10v2h-10z" fill="#f4ecd8"/><path d="M-2 -11l2 2l2 -2" stroke="#f4ecd8" stroke-width=".9" fill="none"/>',
  anchor: () => _p1dSh(8) + '<path d="M0 -16v15" stroke="#4a5058" stroke-width="2.4"/><circle cx="0" cy="-17" r="2.2" fill="none" stroke="#4a5058" stroke-width="1.6"/><path d="M-4 -12h8" stroke="#4a5058" stroke-width="2"/><path d="M-8 -6q2 6 8 6q6 0 8 -6" stroke="#4a5058" stroke-width="2.2" fill="none"/><path d="M-9 -7l1.4 2.6l1.8 -2z M9 -7l-1.4 2.6l-1.8 -2z" fill="#4a5058"/>',
  egg: () => _p1dSh(6) + '<ellipse cx="0" cy="-7" rx="5.6" ry="7.4" fill="#e8dcc0"/><circle cx="-2" cy="-9" r=".9" fill="#a8805a"/><circle cx="2" cy="-5" r="1.1" fill="#a8805a"/><circle cx="1" cy="-11" r=".7" fill="#a8805a"/><ellipse cx="-2" cy="-10" rx="1.6" ry="2.6" fill="#ffffff" opacity=".6"/>',
  cheese: () => _p1dSh(9) + '<path d="M-9 0v-6l9 -5l9 5v6z" fill="#f4c840"/><path d="M-9 -6l9 -5l9 5l-9 2z" fill="#f8dc70"/><circle cx="-3" cy="-3" r="1.4" fill="#d8a420"/><circle cx="4" cy="-2" r="1" fill="#d8a420"/>',
  trumpet: () => _p1dSh(9) + '<path d="M-10 -6h12" stroke="#d8a840" stroke-width="2"/><path d="M2 -6l8 -4v8z" fill="#e8c060"/><circle cx="-10" cy="-6" r="1.6" fill="#a87a28"/><path d="M-4 -8v4M-1 -8v4" stroke="#a87a28" stroke-width="1.2"/>',
  kite: () => _p1dSh(6) + '<path d="M0 -24l7 8l-7 12l-7 -12z" fill="#e85a7a"/><path d="M0 -24v20M-7 -16h14" stroke="#c83a5a" stroke-width=".9"/><path d="M0 -4q3 3 0 5t1 4" stroke="#3a3a3a" stroke-width=".8" fill="none"/><path d="M0 -24l7 8h-7z" fill="#f48aa0" opacity=".7"/>',
  candle: () => _p1dSh(6) + '<ellipse cx="0" cy="-1" rx="6" ry="2" fill="#d8b45a"/><rect x="-2.6" y="-12" width="5.2" height="11" rx="1" fill="#f4ecd8"/><path d="M0 -12v-2" stroke="#2a1a10" stroke-width=".8"/><path d="M0 -19q2.6 3 0 5q-2.6 -2 0 -5z" fill="#ffc860"/>',
  jam: () => _p1dSh(6) + '<rect x="-5" y="-11" width="10" height="11" rx="2" fill="#b8283a"/><rect x="-5.4" y="-13" width="10.8" height="3" fill="#e8dcc0"/><path d="M-5.4 -13l2 -1h7l2 1" fill="#c8a06a"/><rect x="-3" y="-8" width="6" height="4" fill="#f4ecd8"/><path d="M-3.4 -10v8" stroke="#ffffff" stroke-width="1" opacity=".4"/>',
  ball: () => _p1dSh(6) + '<circle cx="0" cy="-6" r="6" fill="#d8383a"/><path d="M-6 -6q6 3 12 0" stroke="#f4ecd8" stroke-width="1.4" fill="none"/><ellipse cx="-2" cy="-9" rx="2" ry="1.2" fill="#ffffff" opacity=".6"/>',
  crown: () => _p1dSh(7) + '<path d="M-7 0v-8l3.5 3l3.5 -5l3.5 5l3.5 -3v8z" fill="#f4d050"/><path d="M-7 -2h14" stroke="#e8a030" stroke-width="1.4"/><path d="M-7 -8l3.5 3l3.5 -5" stroke="#fff4b0" stroke-width=".8" fill="none" opacity=".8"/>',
});
function p1OddSvg(objId, o) {
  const fn = P1ODD_ART[objId] || P1ODD_ART.teacup, k = (o && o.k) || 1.2;
  const glint = o && o.glint === false ? '' : `<g transform="translate(9 -15)"><g class="ad-twinkle"><path d="M0 -3.4L.8 -.8L3.4 0L.8 .8L0 3.4L-.8 .8L-3.4 0L-.8 -.8z" fill="#fff8d0"/></g></g>`;
  return `<g transform="scale(${k})">${fn()}</g>${glint}`;
}

/* ---------- where: the hosts this layout has, by kind and terrain ---------- */
function _p1dOpen(x, y) {
  try { if (typeof gardenZoneLockAt === 'function' && gardenZoneLockAt(Math.floor(x), Math.floor(y))) return false; } catch (e) { /* open */ }
  try { if (typeof gardenAreaOpenAt === 'function' && !gardenAreaOpenAt(Math.floor(x), Math.floor(y))) return false; } catch (e) { /* open */ }
  const st = (gardenIslandData().anchors || {}).start || GARDEN_WORLD.start || { x: 48, y: 54 };
  return Math.hypot(x - st.x, y - st.y) > P1ODD.near;
}
/** Every host of each kind of place, worked out at most once a minute (and when the layout changes): { crown: [...], roof: [...], ... },
 *  each { x, y (cells: the resting point's foot), lift (world px above it), z (sorting), words } */
function _p1dHosts() {
  const key = (typeof gardenAffordRev === 'function' ? gardenAffordRev() : 0) + '|' + (typeof gardenIslandData === 'function' ? gardenIslandData().id : '') + '|' + (p1Visiting() ? 'v' : 'm');
  const now = performance.now();
  if (_p1d.hosts && _p1d.hostsKey === key && now - _p1d.hostsAt < 60000) return _p1d.hosts;
  const H = GARDEN_H || 41, W = GARDEN_WORLD, out = {}; for (const k of Object.keys(P1_ODD_HOST)) out[k] = [];
  let things = []; try { things = gardenAffordThings(); } catch (e) { things = []; }
  const kindOf = t => t.kind || '';
  for (const t of things) {
    if (!t || !Number.isFinite(t.x) || !Number.isFinite(t.y) || !_p1dOpen(t.x, t.y)) continue;
    const k = kindOf(t);
    if (k === 'building' && typeof houseHomeWord === 'function' && houseHomeWord(t)) {
      const B = typeof _hsOutBox === 'function' ? _hsOutBox(t.id) : null, roof = B && typeof _hsOutRoof === 'function' ? _hsOutRoof(B) : null; if (!B || !roof) continue;
      const dx = B.w * ((p1Hash(t.id) % 2) ? .16 : -.16), top = roof.at(dx); if (top == null || top > -H) continue;
      out.roof.push({ x: (B.cx + dx) / W.cellW, y: (B.foot + 2 - W.sky) / W.cellH, lift: -top - 1, z: .02, words: 'on a roof', id: t.id });
      continue;
    }
    for (const [hk, Hr] of Object.entries(P1_ODD_HOST)) {
      if (!Hr.kinds.includes(k) || hk === 'crown' || hk === 'roof' || hk === 'edge' || hk === 'ground') continue;
      const K = typeof GARDEN_KINDS !== 'undefined' ? GARDEN_KINDS[k] || {} : {};
      const lift = hk === 'bowl' ? H * .42 : hk === 'seat' ? H * .34 : hk === 'rim' ? H * .55 : hk === 'deck' ? H * .22 : hk === 'top' ? (K.top ? K.top * .72 : H * 1.35) : H * .4;
      out[hk].push({ x: t.x, y: t.y - .04, lift, z: .03, words: t.name || K.name || 'something', id: t.id });
    }
  }
  // trees: the painted trunks, up in the leaves
  try { const trunks = typeof _gwPaintedTrunks === 'function' ? _gwPaintedTrunks(gardenIslandData()) : []; for (const b of trunks) { if (b.sp === 'water') continue; const x = (b.x0 + b.x1) / 2, y = b.y1; if (!_p1dOpen(x, y)) continue; const big = Math.max(.6, Math.min(1.3, (b.x1 - b.x0) / .4)); out.crown.push({ x: x + .28, y, lift: H * 2.5 * big, z: .06, words: 'a tree' }); } } catch (e) { /* no trees */ }
  _p1d.hosts = out; _p1d.hostsKey = key; _p1d.hostsAt = now;
  return out;
}
/** Terrain hosts (the water's edge; open grass or sand): a few seeded cells, sampled only when today's pick needs them (a short loop). */
function _p1dCells(kind, out) {
  if (out[kind].length) return out[kind];
  const W = GARDEN_WORLD, rnd = gardenRand('p1odd-cells|' + kind + '|' + _gdToday()), t0 = performance.now();
  for (let i = 0; i < 260 && out[kind].length < 12 && performance.now() - t0 < 12; i++) {
    const x = Math.floor(rnd() * W.cols), y = Math.floor(rnd() * W.rows), t = gardenTerrainAt(x + .5, y + .5);
    if (t !== 'open-grass' && t !== 'sand') continue;
    if (!_p1dOpen(x + .5, y + .5)) continue;
    const wet = gardenTerrainAt(x + .5, y - .5) === 'water' || gardenTerrainAt(x + 1.5, y + .5) === 'water' || gardenTerrainAt(x - .5, y + .5) === 'water';
    if (kind === 'edge' ? wet : !wet) out[kind].push({ x: x + .5, y: y + .55, lift: 0, z: .02, words: kind === 'edge' ? 'the water’s edge' : t === 'sand' ? 'the sand' : 'the grass' });
  }
  return out[kind];
}
function _p1dSeed() { try { const g = _gdG(); return String(g.since || '') + '|' + (gardenIslandData().id || ''); } catch (e) { return 'vale'; } }
coFindOn('od.', { had: (k) => p1Get('oddf', '') === k.slice(3), list: () => p1Get('oddf', '') === _gdToday() ? ['od.' + _gdToday()] : [], give(k, own, E) { const g = _gdG(), at = (_owAway() ? 'p1.oddv.' + _gdv.fid + '.' + p1DayNum(_gdToday()) : 'p1.odd.' + _gdToday()); if (!_owAway()) p1Set('oddf', _gdToday()); if (g.led[at]) return false; g.led[at] = { d: _gdToday(), k: 'p1', c: E.c, x: E.x, i: {}, n: 1 }; } });
/** Today's odd thing in your garden: { i (row), row, obj, x, y, lift, z } (worked out once a day and kept, so it stays put). */
function _p1dToday() {
  const today = _gdToday();
  if (_p1d.pick && _p1d.day === today) return _p1d.pick;
  const saved = p1Get('odd', null);
  if (saved && saved.d === today && P1_ODD[saved.i]) { _p1d.day = today; _p1d.pick = { i: saved.i, row: P1_ODD[saved.i], obj: p1OddObj(P1_ODD[saved.i].obj), x: saved.x / 10, y: saved.y / 10, lift: saved.l, z: .04 }; return _p1d.pick; }
  if (typeof _gw === 'undefined' || !_gw.on) return null;
  try { if (window.GardenNative && GardenNative.active() && GardenNative.isReady && !GardenNative.isReady()) return null; } catch (e) { return null; }   // (worked out with the world drawn, so its hosts are where they are drawn: never from a half-loaded garden)
  const hosts = _p1dHosts(), dn = p1DayNum(today), terrain = new Set(['edge', 'ground']), tried = new Set();
  let i = -1;
  for (let k = 0; k < 4; k++) {   // (a terrain row is checked by sampling cells only when it is the pick: never for every row)
    i = p1OddPick(_p1dSeed() + (k ? '|' + k : ''), dn, row => !tried.has(row.on) && (terrain.has(row.on) || (hosts[row.on] || []).length > 0));
    if (i < 0) break;
    const on = P1_ODD[i].on; if (!terrain.has(on) || _p1dCells(on, hosts).length) break;
    tried.add(on); i = -1;
  }
  if (i < 0) { _p1d.day = today; _p1d.pick = null; return null; }
  const row = P1_ODD[i], list = hosts[row.on], h = list[p1Hash(_p1dSeed() + '|' + dn + '|' + row.id) % list.length];
  const pick = { i, row, obj: p1OddObj(row.obj), x: h.x, y: h.y, lift: Math.round(h.lift), z: h.z || .04 };
  p1Set('odd', { d: today, i, x: Math.round(pick.x * 10), y: Math.round(pick.y * 10), l: pick.lift });
  _p1d.day = today; _p1d.pick = pick;
  return pick;
}
/** The odd thing on screen now: yours (unless you found it today), or on a visit your friend's from their snapshot. */
function _p1dHere() {
  if (p1Visiting()) {
    let snap = null, fid = ''; try { const m = gardenHere(); snap = m.visit && m.visit.snap; fid = String(m.visit.fid || ''); } catch (e) { snap = null; }
    const od = snap && snap.p1 && snap.p1.od; if (!od) return null;
    const row = p1OddRow(od[1]); if (!row) return null;
    const mine = p1DayNum(_gdToday()); if (Math.abs(od[0] - mine) > 1) return null;   // (yesterday's copy: gone)
    if (coFound('od.' + gardenDay(), false)) return null;
    if (_p1d.foundV.has(fid + '|' + od[0]) || p1Get('oddv.' + fid, 0) === od[0]) return null;
    return { i: od[1], row, obj: p1OddObj(row.obj), x: od[2] / 10, y: od[3] / 10, lift: od[4], z: .04, visit: true, fid, dn: od[0], hid: od[5] === 1 };
  }
  if (p1Get('oddf', '') === _gdToday()) return null;
  return _p1dToday();
}

/* ---------- on screen: the thing itself, and a note pinned to every notice board ---------- */
function _p1dShow() {
  const P = _p1dHere(), key = P ? P.i + '|' + P.x + '|' + P.y + '|' + P.lift + '|' + (P.visit ? P.fid : '') : '';
  if (_p1d.anim) return;
  if (key === _p1d.key && (!_p1d.sprite || (_p1d.sprite.node && _p1d.sprite.node.isConnected) || !_p1d.sprite.node)) return;
  _p1d.key = key;
  if (_p1d.sprite) { try { _p1d.sprite.remove(); } catch (e) { /* gone */ } _p1d.sprite = null; }
  if (!P) return;
  _p1d.sprite = wdSprite({ id: 'p1-odd', x: P.x, y: P.y, z: P.y + P.z, lift: P.lift, still: true, svg: p1OddSvg(P.obj.id), hit: .7, hitUp: 30, label: 'Something odd', cursor: 'hand', onClick: () => _p1dFind() });
}
function _p1dBoards() {
  const now = performance.now(); if (_p1d.boards && now - _p1d.boardsAt < 5000) return _p1d.boards;
  let things = []; try { things = gardenAffordThings(); } catch (e) { things = []; }
  _p1d.boards = things.filter(t => t.kind === 'notice-board' && t.src !== 'decor'); _p1d.boardsAt = now;
  return _p1d.boards;
}
function _p1dNotePos(t) {
  const W = GARDEN_WORLD, B = typeof _hsOutBox === 'function' ? _hsOutBox(t.id) : null;
  if (B) return { x: (B.cx + B.w * .3) / W.cellW, y: (B.foot + 2 - W.sky) / W.cellH, lift: Math.max(12, B.h * .62), zs: B.rec && Number.isFinite(B.rec.depth) ? (B.rec.depth - W.sky) / W.cellH : null };   // zs: the board's own drawing order
  return { x: t.x + (t.w || 1) * .28, y: t.y, lift: (GARDEN_H || 41) * 1.1 };
}
function _p1dNoteSvg() { return '<g transform="rotate(-6)"><rect x="-5.4" y="-7" width="10.8" height="13" rx=".8" fill="#2a2018" opacity=".22" transform="translate(1 1)"/><rect x="-5.4" y="-7" width="10.8" height="13" rx=".8" fill="#f6efdc"/><path d="M-3.6 -3h7M-3.6 -.6h6M-3.6 1.8h7M-3.6 4.2h4" stroke="#6a5a44" stroke-width=".7" opacity=".7"/><circle cy="-6.4" r="1.3" fill="#c84a3a"/><path d="M-1 -7.4l.8 .8" stroke="#ffffff" stroke-width=".5" opacity=".7"/></g>'; }
function _p1dNotes() {
  const P = _p1dHere(), keep = new Set();
  if (P) for (const t of _p1dBoards()) {
    keep.add(t.id); if (_p1d.notes.has(t.id)) { const S = _p1d.notes.get(t.id); if (!S.node || S.node.isConnected) continue; try { S.remove(); } catch (e) { /* gone */ } _p1d.notes.delete(t.id); }
    const q = _p1dNotePos(t);
    _p1d.notes.set(t.id, wdSprite({ id: 'p1-note-' + t.id, x: q.x, y: q.y, z: (q.zs != null ? q.zs : q.y) + .03, lift: q.lift, still: true, svg: _p1dNoteSvg(), hit: .45, hitUp: 16, label: 'A note pinned to the board', cursor: 'hand', onClick: () => _p1dRead(t) }));
  }
  for (const [id, S] of _p1d.notes) if (!keep.has(id)) { try { S.remove(); } catch (e) { /* gone */ } _p1d.notes.delete(id); }
}
function _p1dClear() { if (_p1d.sprite) { try { _p1d.sprite.remove(); } catch (e) { /* gone */ } _p1d.sprite = null; } for (const S of _p1d.notes.values()) { try { S.remove(); } catch (e) { /* gone */ } } _p1d.notes.clear(); _p1d.key = ''; _p1d.anim = null; }

/* ---------- the riddle ---------- */
function _p1dDir(dx, dy) { const a = Math.atan2(-dy, dx) * 180 / Math.PI, k = Math.round(((a + 360) % 360) / 45) % 8; return ['east', 'north-east', 'north', 'north-west', 'west', 'south-west', 'south', 'south-east'][k]; }
function _p1dRead(t) {
  const P = _p1dHere();
  if (!P) { p1Say('A note pinned to the board: “Nothing odd today. Or is there?” Somebody has crossed it out and written “No.”', { icon: 'search' }); return; }
  const today = _gdToday(); if (_p1d.readDay !== today) { _p1d.readDay = today; _p1d.reads = 0; }
  _p1d.reads++;
  let line = `A note pinned to the board, in Bramble’s tidy hand: “${P.row.riddle}”`;
  if (_p1d.reads > 1) { const far = Math.hypot(P.x - t.x, P.y - t.y); line += ` Underneath, smaller: “${P.row.hint} ${far < 4 ? 'Very near here.' : `Somewhere to the ${_p1dDir(P.x - t.x, P.y - t.y)} of this board.`}”`; }
  else line += ' (Read it again for a hint.)';
  p1Say(line, { icon: 'search', ms: 9000 });
}

/* ---------- finding it ---------- */
function _p1dFind() {
  const P = _p1dHere(); if (!P || _p1d.anim) return;
  const S = _p1d.sprite; if (!S) return;
  _p1dAnim(S, P);
  const say = (extra) => setTimeout(() => p1Say(P.row.line + (extra ? ' ' + extra : ''), { icon: 'sparkles', ms: 7000 }), 350);
  if (P.visit) {
    _p1d.foundV.add(P.fid + '|' + P.dn); p1Set('oddv.' + P.fid, P.dn);
    const k = 'p1.oddv.' + P.fid + '.' + P.dn, g = _gdG();
    if (!g.led[k]) { g.led[k] = { d: _gdToday(), k: 'p1', c: P1ODD.visitCoins, x: P1ODD.visitXp, i: {}, n: 1 }; _p1dCard(P.obj.id); _gdSaveQuiet(); say(`You found your friend’s odd thing! +${P1ODD.visitCoins} coins.`); }
    else say('');
    coFind('od.' + gardenDay(), null, { c: P1ODD.coins, x: P1ODD.xp });
    const live = typeof _glvLive === 'function' && _glvLive();
    try { if (live) _gdvDo('p1', { item: 'odd', u: String(P.dn) }); } catch (e) { /* only the diary */ }
    if (live && !P.hid) setTimeout(() => { try { gardenToast('You found it first! Hide it again, for the others?', { icon: 'search', timeout: 10000, action: { label: 'Hide it again', run: () => _p1dHideAgain(P) } }); } catch (e) { /* only an offer */ } }, 2600);
    return;
  }
  const today = _gdToday(), g = _gdG(), k = 'p1.odd.' + today;
  p1Set('oddf', today); coFind('od.' + today, null, { c: P1ODD.visitCoins, x: P1ODD.visitXp });
  let extra = '';
  if (!g.led[k]) { g.led[k] = { d: today, k: 'p1', c: P1ODD.coins, x: P1ODD.xp, i: {}, n: 1 }; extra = `Today’s odd thing, found! +${P1ODD.coins} coins.`; }
  const fresh = _p1dCard(P.obj.id); if (fresh) extra += ' A new card for your Field Journal.';
  const n = _p1dKinds(), gift = n > 0 && n % 10 === 0 ? P1ODD.gifts.find(d => !g.led['p1.oddp.' + d] && gardenDecor(d)) : '';
  if (fresh && gift) { g.led['p1.oddp.' + gift] = { d: today, k: 'p1', i: { ['decor:' + gift]: 1 }, n: 0 }; extra += ` ${n} different odd things! Bramble sends ${p1A(gardenDecor(gift).name)} for your garden, “for spotting what is out of place”.`; }
  _gdSaveQuiet(); p1Snap();
  say(extra.trim());
}
/** On a visit: hide it again nearby, on another host of the same kind (worked out here, the same world on both screens; their page checks it). */
function _p1dHideAgain(P) {
  const hosts = _p1dHosts(), list = (P.row.on === 'edge' || P.row.on === 'ground') ? _p1dCells(P.row.on, hosts) : hosts[P.row.on] || [];
  const near = list.map(h => ({ h, d: Math.hypot(h.x - P.x, h.y - P.y) })).filter(o => o.d >= 2.5 && o.d <= 8).sort((a, b) => a.d - b.d);
  if (!near.length) { p1Say('There is nowhere else of that sort nearby to hide it. You put it back where it was.', { icon: 'search' }); return; }
  const h = near[p1Hash(P.fid + '|' + P.dn) % Math.min(3, near.length)].h, W = GARDEN_WORLD;
  const r = _gdvDo('p1', { item: 'hide', fx: Math.max(0, Math.min(W.cols * 10, Math.round(h.x * 10))), fy: Math.max(0, Math.min(W.rows * 10, Math.round(h.y * 10))), u: String(Math.max(0, Math.min(255, Math.round(h.lift)))) });
  if (r && r.ok !== false) p1Say(`You hide it again, ${h.words === 'a tree' ? 'up in the next tree' : h.words === 'on a roof' ? 'on a roof nearby' : 'nearby'}. Now the others must look again.`, { icon: 'search' });
}
function _p1dCard(objId) { const k = 'oddk.' + objId; if (p1Get(k, '')) return false; p1Set(k, _gdToday()); return true; }
function _p1dKinds() { let n = 0; for (const k of Object.keys(_gdG().wd)) if (k.startsWith('p1.oddk.')) n++; return n; }
/** What it does when you find it (moves only: the drawing is made once): hop away, fly up, roll, splash, or a little shake and a puff. */
function _p1dAnim(S, P) {
  const act = P.row.act, x0 = S.x, lift0 = S.lift, dir = p1Hash(P.row.id) % 2 ? 1 : -1;
  _p1d.anim = { t: 0 };
  if (!gardenMotionOn()) { _p1dGone(); return; }
  try { gpTone(act === 'ring' ? [880, 1175, 880] : act === 'pop' || act === 'sneeze' ? [660, 990] : [523, 784], { len: .14, gap: .09, vol: .05 }); } catch (e) { /* no sound */ }
  S.still = false;
  S.update = (dt) => {
    const A = _p1d.anim; if (!A) return; A.t += dt; const t = A.t;
    if (act === 'hop') { S.x = x0 + dir * t * 1.8; S.lift = Math.max(0, lift0 * Math.max(0, 1 - t * 1.2)) + Math.abs(Math.sin(t * 9)) * 9; if (t > 1.7) _p1dGone(); }
    else if (act === 'fly' || act === 'unfold') { S.lift = lift0 + t * t * 60 + t * 20; S.x = x0 + Math.sin(t * 3) * .4; if (t > 2.2) _p1dGone(); }
    else if (act === 'roll') { S.x = x0 + dir * t * 2.4; S.lift = Math.max(0, lift0 - t * 120); if (t > 1.4) _p1dGone(); }
    else if (act === 'splash') { S.x = x0 + dir * t * 1.4; S.lift = lift0 + Math.sin(Math.min(1, t / 1.1) * Math.PI) * 50 - (t > 1.1 ? (t - 1.1) * 80 : 0); if (t > 1.5) _p1dGone(); }
    else { S.x = x0 + Math.sin(t * 40) * .04 * Math.max(0, 1 - t); S.lift = lift0 + (t > .8 ? (t - .8) * 30 : 0); if (t > 1.3) _p1dGone(); }
    S.tf = null;
  };
}
function _p1dGone() { const S = _p1d.sprite; _p1d.anim = null; _p1d.sprite = null; _p1d.key = 'gone'; if (S) { try { S.remove(); } catch (e) { /* gone */ } } }

/* ---------- the feature ---------- */
p1Feature({
  id: 'odd',
  tick() { try { _p1dShow(); _p1dNotes(); } catch (e) { _p1Err('odd show', e); } },
  painted() { _p1d.key = ''; _p1d.boards = null; for (const S of _p1d.notes.values()) { try { S.remove(); } catch (e) { /* gone */ } } _p1d.notes.clear(); },
  end() { _p1dClear(); },
  rows(px, py, out) {
    const P = _p1d.sprite && !_p1d.anim ? _p1dHere() : null;
    if (P && Math.hypot(P.x - px, (P.y - py) * 1.3) <= P1ODD.reach + (P.lift > 60 ? 1 : 0)) out.push({ key: 'p1:odd', src: 'p1:odd', act: 'p1-odd', words: 'Look at the ' + P.obj.a.replace(/^(a|an) /, ''), x: P.x, y: P.y, promptY: P.y - Math.max(1.2, (P.lift + 26) / GARDEN_WORLD.cellH), pri: .7, run: () => { _p1dFind(); return true; } });
    if (_p1d.notes.size) for (const t of _p1dBoards()) { if (!_p1d.notes.has(t.id)) continue; const q = _p1dNotePos(t); if (Math.hypot(q.x - px, (q.y - py) * 1.3) > 1.6) continue; out.push({ key: 'p1:note:' + t.id, src: 'p1:note:' + t.id, act: 'p1-note', words: 'Read the pinned note', x: q.x, y: q.y, promptY: q.y - Math.max(1.6, (q.lift + 20) / GARDEN_WORLD.cellH), pri: .1, run: () => { _p1dRead(t); return true; } }); }
  },
  wire(o) {   // friends see it where it is: a day, a row, a point and a lift
    if (p1Visiting()) return;
    const P = _p1dToday(); if (!P) return;
    const W = GARDEN_WORLD;
    o.od = [Math.max(0, Math.min(99999, p1DayNum(_gdToday()))), Math.max(0, Math.min(255, P.i)), Math.max(0, Math.min(W.cols * 10, Math.round(P.x * 10))), Math.max(0, Math.min(W.rows * 10, Math.round(P.y * 10))), Math.max(0, Math.min(255, Math.round(P.lift))), p1Get('oddh', '') === _gdToday() ? 1 : 0];
  },
  facts(out) { out.p1Odd = _p1dKinds(); },
  shelf(left) {   // the Field Journal's keepsakes: a card for each odd thing found
    const h = left.appendChild(document.createElement('div')); h.className = 'gj-ptitle'; h.innerHTML = '<h3>Odd things</h3><i class="gj-hand">found where they should not be</i>';
    const shelf = left.appendChild(document.createElement('div')); shelf.className = 'gj-grid gj-shelf p1-shelf';
    for (const O of P1_ODD_OBJ) { const day = p1Get('oddk.' + O.id, ''), c = shelf.appendChild(document.createElement('div')); c.className = 'gj-card' + (day ? ' is-caught' : ' is-unheard'); c.innerHTML = `<span class="gj-cart${day ? '' : ' gj-sil'} p1-odd-art"><svg viewBox="-14 -24 28 28" aria-hidden="true">${p1OddSvg(O.id, { k: 1, glint: false })}</svg></span>${day ? `<b>${esc(O.a.charAt(0).toUpperCase() + O.a.slice(1))}</b><small>${esc(typeof _gjDay === 'function' ? _gjDay(day) : day)}</small>` : '<b class="gj-q">? ? ?</b><small class="gj-clue">“Read the note on a notice board.”</small>'}`; }
  },
  host: {
    odd(ev, put) { return put([], { noUndo: true, item: 'odd', u: ev.u }); },
    /** a friend who found it first hides it again: on a host of the same kind, within 8 cells of where it was */
    hide(ev, put) {
      const today = _gdToday(), cur = p1Get('odd', null); if (!cur || cur.d !== today || !P1_ODD[cur.i]) return 'There is nothing odd here today';
      if (p1Get('oddh', '') === today) return 'Somebody hid it again already today';
      const fx = Number(ev.fx) / 10, fy = Number(ev.fy) / 10, row = P1_ODD[cur.i];
      if (!Number.isFinite(fx) || !Number.isFinite(fy) || Math.hypot(fx - cur.x / 10, fy - cur.y / 10) > 8.5) return 'Too far from where it was';
      const hosts = _p1dHosts(), list = row.on === 'edge' || row.on === 'ground' ? _p1dCells(row.on, hosts) : hosts[row.on] || [];
      if (!list.some(h => Math.hypot(h.x - fx, h.y - fy) < .9)) return 'It would not stay there';
      p1Set('odd', { d: today, i: cur.i, x: Math.round(fx * 10), y: Math.round(fy * 10), l: Math.max(0, Math.min(255, Number(ev.u) || 0)) });
      p1Set('oddh', today); p1Set('oddf', ''); coDel('fd.od.' + today); _p1d.pick = null; _p1d.key = '';
      setTimeout(() => { try { p1Say(`${typeof _gscFirst === 'function' ? _gscFirst(ev.f) : 'A friend'} hid today’s odd thing again. Read the pinned note: it has moved.`, { icon: 'search', ms: 7000 }); } catch (e) { /* quiet */ } p1Snap(); }, 0);
      return put([], { noUndo: true, item: 'hide' });
    },
  },
  diary: { odd(e, n, who) { return `${who} found your odd thing today`; }, hide(e, n, who) { return `${who} hid your odd thing again`; } },
  done: { odd() { /* (your own reward was paid when you found it) */ }, hide() { /* (said when it was sent) */ } },
});
