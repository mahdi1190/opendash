/* WHAT NOW, 4: what goes on in the squares (94-garden-zz-9play-*.js): evenings, the crowd, couriers, shifts, forts. A source for nowIdeas(), see 94-garden-zzz-now-0list.js. */
const NOW_PLAY = Object.freeze({
  crowd: ['Hide in the crowd', 'eye', 'Borrow a coat, run three errands, be nobody.', 'crowd'],
  courier: ['Ride a courier round', 'bike', 'Four parcels, six eggs, and cobbles all the way.', 'courier'],
  shift: ['Work a shift', 'briefcase', 'They are one short today. They will not ask about experience.', 'shift'],
  snow: ['Fight over a snow fort', 'snowflake', 'Two walls each. The south wall has a grudge.', 'snow'],
});
nowAdd('squares', (C) => {
  const T = C.near(playTowns().map(t => ({ t, x: t.bx, y: t.by }))); if (!T.length) return []; const out = [], E = eveNow(), W = _wdG(), a = T[0];
  if (E) out.push({ k: 'p:eve', kind: 'town', icon: 'party-popper', title: E.row.name, why: E.u < 0 ? 'People are gathering on every square. Bring a coat.' : 'It is on now, on every square.', x: a.x, y: a.y + 1.2, two: 1, top: 1 });
  const L = Object.keys(NOW_PLAY).filter(g => g !== 'snow' || _snoLies(a.x, a.y)).map(g => [g, (Number(W['vn.' + g]) || 0) * 12 + gardenHash(C.seed + g) % 60]).sort((p, q) => p[1] - q[1]);
  for (const [g] of L) { if (out.length > 2) break; if (!_nowSquare(g, a)) continue; const w = NOW_PLAY[g]; out.push({ k: 'p:' + g, kind: 'game', icon: w[1], title: w[0], why: `${a.t.name}, on the board. ${w[2]}`, x: a.x, y: a.y + 1.2, two: 1 }); }
  return out;
});
/** Is it to be had on that square. Of a town still far off only what every town has: the rest is worked out as one comes nearer. */
function _nowSquare(g, a) { if (a.far > 50) return g !== 'courier'; const r = _play.offer.find(q => q.id === g); try { return !!r && (!r.on || !!r.on(a.t)); } catch (e) { return false; } }
