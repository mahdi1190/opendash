/* ============================================================
   THE CITY AFTER DARK, 0: RULES. The people of the poor quarter and of the Red Lamps, the street at night, five cases.
   State lives in the city's own rows (team CIVIC: x.crime.*), so everybody in the garden shares it; where those are not there yet, in the
   garden's free-form map under cq.w.* (this page only). Row names, all under x.crime.:
     s.<scene> {d, k}   a scene was seen (k 1: skipped)      n.<find> day       something was found
     f.<flag>  word     a choice, or how something stands    r.<who>  -9..12    what somebody thinks of the people of this garden
     y.<why>   day      that kindness counted today          c.<case> {d, e}    a case: when it opened, and how it ended
   crGet crKeys crAsk(verb, o) crFlag(k, w) crFind(id) crRegard(who) crRegardMove(who, n, why) crSeen(scene) crNeed('words')
   crWhere(use, n)    a door by USE. The plan's own lots first (red-house, cabaret, clinic ...); where a map has none, the doors nearest to the
                      heart of the right quarter are dealt out in turn. No place is ever named here.
   Nothing here reads tasks, calendar, mail, money or anybody's real name.
   ============================================================ */
const _cr = { plan: null, planKey: '', verbs: {}, asking: '', local: false, on: false, civ: false };
const CR_SCENES = [];

/* ---------- the books ---------- */
function _crCivic() { return typeof civicPut === 'function' && typeof civicGet === 'function' && typeof civicAsk === 'function' && typeof civicOn === 'function'; }
function _crG() { return _usG(); }
/** A row. While a scene runs, what has just been said or found in it counts already (usOv: everybody in the scene stands on the same facts, whatever the wire does). */
function crGet(k) { const v = _usp.R && _usp.R.ov ? usOvGet(k) : undefined; return v !== undefined ? v === null ? undefined : v : _crRow(k); }
function _crRow(k) { return _crCivic() ? civicGet('x.crime.' + k) : _crG()['cq.w.' + k]; }
function crKeys(p) { p = p || ''; if (_crCivic()) return civicKeys('x.crime.' + p).map(k => k.slice(8)); return Object.keys(_crG()).filter(k => k.startsWith('cq.w.' + p)).map(k => k.slice(5)); }
function _crPut(k, v) { if (_crCivic()) { civicPut('x.crime.' + k, v == null ? null : v); } else { const G = _crG(); if (v == null) delete G['cq.w.' + k]; else G['cq.w.' + k] = v; _wdSave(); } _cr.need = null; try { document.dispatchEvent(new CustomEvent('opendash:crime', { detail: { k } })); } catch (e) { /* nobody listens */ } }
/** Ask the page that keeps the books. In your own garden: at once. */
function crAsk(verb, o) { if (_crCivic()) return civicAsk('crime', verb, o || {}); if (_usRole() !== 'own') return false; _crHear(verb, o || {}, 'host'); return true; }
function crTell(verb, o) { if (_crCivic() && typeof civicTell === 'function' && _usRole() === 'own') civicTell('crime', verb, o || {}); }
const _crWord = (s, n) => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9_-]+/g, '-').slice(0, n || 38);
function _crHear(verb, o, tag) { const f = _cr.verbs[verb]; if (!f) return; try { f(o || {}, tag); } catch (e) { console.error('[crime]', verb, e); } }
/** Yours alone, on this page. */
function crMine(k) { return _crG()['cq.p.' + k]; }
function crMineSet(k, v) { const G = _crG(); if (v == null) delete G['cq.p.' + k]; else G['cq.p.' + k] = v; _wdSave(); }

Object.assign(_cr.verbs, {
  flag(o) { if (_usRole() !== 'own' || !o.k) return; const k = _crWord(o.k); if (o.once && _crRow('f.' + k) != null) return; if (_crRow('f.' + k) !== o.v) _crPut('f.' + k, o.v == null ? null : _crWord(o.v, 24)); },
  find(o, tag) { if (_usRole() !== 'own' || !o.k) return; const k = _crWord(o.k); if (_crRow('n.' + k)) return; _crPut('n.' + k, _wdToday()); if (typeof _usLearn === 'function' && usDark() && _usData().packets[k]) _usLearn(k, '', tag || 'host'); crTell('found', { k }); _crFoundWord(k); },
  found(o, tag) { if (tag === 'host' && _usRole() !== 'own') _crFoundWord(_crWord(o.k)); },
  reg(o) { if (_usRole() !== 'own' || !o.w || !Number.isFinite(o.n)) return; const w = _crWord(o.w), y = o.y ? _crWord(o.y) : ''; if (y) { if (crGet('y.' + y) === _wdToday()) return; _crPut('y.' + y, _wdToday()); } const was = Number(_crRow('r.' + w)) || 0; _crPut('r.' + w, Math.max(-9, Math.min(12, was + Math.round(o.n)))); },
  open(o) { if (_usRole() !== 'own' || !o.k) return; const k = _crWord(o.k); if (!_crRow('c.' + k)) _crPut('c.' + k, { d: _wdToday() }); },
  end(o) { if (_usRole() !== 'own' || !o.k || !o.e) return; const k = _crWord(o.k), c = _crRow('c.' + k) || { d: _wdToday() }; if (c.e) return; _crPut('c.' + k, { d: c.d, e: _crWord(o.e, 20), x: _wdToday() }); const f = typeof CR_AFTER !== 'undefined' && CR_AFTER[k + '.' + _crWord(o.e, 20)]; if (f) _crEffects(f, 'crime-' + k); crTell('ended', { k, e: _crWord(o.e, 20) }); if (typeof _crEndCard === 'function') setTimeout(() => _crEndCard(k), 1800); },
  ended(o, tag) { if (tag === 'host' && _usRole() !== 'own' && typeof _crEndCard === 'function') setTimeout(() => _crEndCard(_crWord(o.k)), 1800); },
  seen(o) { if (_usRole() !== 'own' || !o.k) return; _crSceneSeen(_crWord(o.k), !!o.s); },
  effect(o) { if (_usRole() !== 'own') return; const e = typeof CR_EFFECTS !== 'undefined' && CR_EFFECTS[o.k]; if (!e) return; const y = 'e-' + _crWord(o.k, 30); if (!e.once) { if (crGet('y.' + y) === _wdToday()) return; _crPut('y.' + y, _wdToday()); } _crEffects([e]); },
});
/** What a verdict or a small thing does to the city. Without the city's books the number is kept, so nothing is lost when they arrive. */
function _crEffects(L, once) { for (const [i, e] of [].concat(L).entries()) { const q = Object.assign({}, e); if (q.flag) { try { if (typeof civicFlag === 'function') civicFlag(q.flag[0], q.flag[1]); } catch (x) { console.error('[crime] flag', x); } delete q.flag; } if (q.kind) { q.at = crDistrict(q.kind); delete q.kind; if (!q.at) delete q.at; } if (once) q.once = once + (i ? '-' + i : ''); if (typeof cityEffect === 'function') { try { cityEffect(q); } catch (x) { console.error('[crime] effect', x); } } } }
function crDistrict(kind) { try { return typeof civicByKind === 'function' && civicByKind(kind) || ''; } catch (e) { return ''; } }
/** How a quarter does, 0..100 each; the middle when nobody keeps count yet. */
function crQuarter(kind) { try { const id = crDistrict(kind), s = id && typeof civicState === 'function' && civicState().di[id]; if (s) return { homes: s.h, light: s.l, health: s.m, safety: s.s, trust: s.t }; } catch (e) { /* not yet */ } return { homes: 34, light: 20, health: 36, safety: 34, trust: 30 }; }

function crFlag(k, w) { if (w === undefined) return crGet('f.' + _crWord(k)); if (typeof usOv === 'function') usOv('f.' + _crWord(k), w == null ? null : _crWord(w, 24), true); return crAsk('flag', { k, v: w }); }
function crFind(id) { if (typeof usOv === 'function' && !crHas(id)) usOv('n.' + _crWord(id), 'yes', true); return crAsk('find', { k: id }); }
function crHas(id) { return !!crGet('n.' + id); }
function crRegard(who) { const n = crGet('r.' + who); return Number.isFinite(n) ? n : 0; }
function crRegardMove(who, n, why) { return crAsk('reg', { w: who, n, y: why || '' }); }
function crSeen(id) { return !!crGet('s.' + id); }
function crCase(id) { return crGet('c.' + id) || null; }
function crEnded(id, e) { const c = crCase(id); return !!(c && c.e && (!e || c.e === e)); }
/** stranger, known, trusted; cold when they have reason to be. */
function crTerms(who) { const n = crRegard(who); return n <= -3 ? 'cold' : n >= 6 ? 'trusted' : n >= 2 ? 'known' : 'stranger'; }
function _crSceneSeen(id, skipped) { const s = US_SCENES[id], had = crGet('s.' + id); if (!had) _crPut('s.' + id, skipped ? { d: _wdToday(), k: 1 } : { d: _wdToday() }); if (!s) return; if (skipped) for (const f of s.finds || []) if (!crHas(f)) _cr.verbs.find({ k: f }, 'host'); for (const f in s.flags || {}) if (crGet('f.' + f) == null) _crPut('f.' + f, s.flags[f]); if (s.opens && !crCase(s.opens)) _cr.verbs.open({ k: s.opens }); if (!had && s.done) s.done(skipped); if (skipped && s.ends && !crEnded(s.ends[0])) _cr.verbs.end({ k: s.ends[0], e: typeof s.ends[1] === 'function' ? s.ends[1]() : s.ends[1] }); }
/** Needs, all of them: s:scene c:find f:flag=word d1:scene (days since) r:who>=n (what they think) e:case e:case=ending o:case (open, not over) h:20-4 (hours) q:poor.light>=40 dark ; ! turns one round; a|b either. */
const CR_WEIGH = {};   // (w:key: what has been gathered, weighed by the case itself)
function crNeed(w) { if (!w) return true; return String(w).split(' ').filter(Boolean).every(t => t.split('|').some(_crNeed1)); }
function _crNeed1(t) {
  if (t[0] === '!') return !_crNeed1(t.slice(1)); if (t === 'dark') return usDark(); if (t === 'few') return usMine('few') === 1; const i = t.indexOf(':'), k = t.slice(0, i), v = t.slice(i + 1); let m;
  switch (k) {
    case 'w': return typeof CR_WEIGH[v] === 'function' && !!CR_WEIGH[v](); case 'my': return !!(_usp.R && _usp.R.note && _usp.R.note.has(v)); case 's': return crSeen(v); case 'c': return crHas(v); case 'f': { const [a, b] = v.split('='), q = crGet('f.' + a); return b === undefined ? q != null : q === b; } case 'e': { const [a, b] = v.split('='); return crEnded(a, b); } case 'o': return !!crCase(v) && !crEnded(v); case 't': return crTerms(v.split('=')[0]) === v.split('=')[1];
    case 'r': m = /^([a-z-]+)(>=|<=)(-?\d+)$/.exec(v); return !!m && (m[2] === '>=' ? crRegard(m[1]) >= Number(m[3]) : crRegard(m[1]) <= Number(m[3]));
    case 'h': { const [a, b] = v.split('-').map(Number), h = crHour(); return a < b ? h >= a && h < b : h >= a || h < b; }
    case 'q': m = /^(poor|lamps)\.(\w+)(>=|<=)(\d+)$/.exec(v); return !!m && (m[3] === '>=' ? crQuarter(m[1])[m[2]] >= Number(m[4]) : crQuarter(m[1])[m[2]] <= Number(m[4]));
    case 'n': m = /^([a-z0-9-]+)>=(\d+)$/.exec(v); return !!m && crKeys('n.' + m[1]).length >= Number(m[2]);
    default: if (/^d\d$/.test(k)) { const s = crGet('s.' + v); return !!s && (_cr.fast || _wdDaysBetween(s.d, _wdToday()) >= Number(k[1])); } return false;
  }
}
function crHour() { return typeof _gsHour === 'function' ? _gsHour() : 12; }
function crNight() { const h = crHour(); return h >= 19 || h < 5; }

/* ---------- which door ---------- */
/** use: [quarter, how many doors, what a plan's lots may be called, what the old map has that is most like it] */
const CR_USE = Object.freeze({
  'cabaret': ['lamps', 1, ['cabaret', 'theatre', 'dance'], ['net-loft']], 'red-house': ['lamps', 4, ['red-house']], 'night-cafe': ['lamps', 1, ['night-cafe', 'cafe']], 'mission': ['lamps', 1, ['mission']], 'bathhouse': ['lamps', 1, ['bathhouse', 'laundry']], 'watch-house': ['lamps', 1, ['watch-house', 'police'], ['watch-house']], 'sloane': ['lamps', 1, ['casino', 'hotel']], 'pawn': ['lamps', 1, ['pawn']],
  'soup-kitchen': ['poor', 1, ['soup-kitchen', 'chapel-hall']], 'boxing': ['poor', 1, ['boxing']], 'clinic': ['poor', 1, ['clinic', 'hospital']], 'washhouse': ['poor', 1, ['washhouse', 'laundry']], 'shebeen': ['poor', 1, ['shebeen', 'tavern'], ['stable']], 'tinker': ['poor', 1, ['tinker', 'smithy', 'cooper']], 'poor-home': ['poor', 6, ['poor-home']],
  'chemist': ['town', 1, ['chemist', 'apothecary'], ['garden-shop']], 'grocer': ['town', 1, ['grocer'], ['bakery']], 'barber': ['town', 1, ['barber'], ['inn']], 'printer': ['town', 1, ['printer'], ['post-office']], 'guildhall': ['town', 1, ['guildhall', 'court', 'bank'], ['land-office']], 'court': ['town', 1, ['court', 'guildhall', 'bank'], ['land-office']], 'landco': ['town', 1, ['land-office'], ['land-office']], 'school': ['town', 1, ['school'], ['schoolhouse']], 'good-house': ['town', 2, ['good-house', 'hotel'], ['cottage-tall']],
  'quay': ['shore', 1, ['fishmonger', 'cannery', 'net-loft'], ['tackle-shop', 'ld-boathouse']], 'landing': ['shore', 1, ['net-loft', 'cannery', 'chandler', 'boathouse', 'bait'], ['ld-boathouse', 'boat-shed']], 'tram': ['town', 1, ['tram', 'inn'], ['market-stall', 'post-office']],
});
const CR_HEART = Object.freeze({ lamps: [['cabaret', 'red-house', 'police', 'theatre'], ['net-loft', 'watch-house']], poor: [['soup-kitchen', 'clinic', 'candlemaker', 'pawn'], ['stable', 'ropewalk']], town: [['bank', 'school', 'post'], ['post-office', 'inn']], shore: [['fishmonger', 'boathouse', 'net-loft'], ['tackle-shop', 'ld-boathouse']] });
const _CR_HOUSE = /^(cottage|ld-house|bakery|inn$|post-office|schoolhouse|net-loft|ropewalk|watch-house|stable|garden-shop|land-office|tackle-shop|ld-boathouse|boat-shed|market-stall|low-row|hop-kiln|ld-barn|ld-smoke)/;
function _crMap() { let D = null; try { D = gardenIslandData(); } catch (e) { return null; } const C = typeof window !== 'undefined' && window.GardenCity7, live = C && C.lots && (window.GardenCity7Live || Number(GARDEN_WORLD.cols) >= 384); return { D, C: live ? C : null }; }
/** Every door on the map: {id, use, kind, x, y (the step in front of it)}. */
function _crDoors(M) {
  const out = []; if (M.C) for (const l of M.C.lots) { if (!l.door || !l.poly) continue; const P = l.poly, n = P.length, a = P[l.door.e], b = P[(l.door.e + 1) % n]; if (!a || !b) continue; let cx = 0, cy = 0; for (const p of P) { cx += p[0] / n; cy += p[1] / n; } const x = a[0] + (b[0] - a[0]) * l.door.u, y = a[1] + (b[1] - a[1]) * l.door.u; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L; if (nx * (x - cx) + ny * (y - cy) < 0) { nx = -nx; ny = -ny; } out.push({ id: l.id, use: l.use, kind: l.own || '', x: x + nx * 1.1, y: y + ny * 1.1, lot: l.id }); }
  else if (M.D && M.D.static) for (const s of M.D.static) { if (!s.door || !_CR_HOUSE.test(s.kind) || s.needs || s.w < 3 || s.kind === 'low-row-drowned') continue; out.push({ id: s.id, use: '', kind: s.kind, x: Number(s.door.x) + .5, y: Number(s.door.y) + 1.1, lot: '' }); }
  return out;
}
function _crMake() {
  const M = _crMap(); if (!M || !M.C && !(M.D && M.D.static)) return null; const doors = _crDoors(M), use = {}, taken = new Set(), heart = {}, D = []; try { if (typeof civicDistricts === 'function') D.push(...civicDistricts()); } catch (e) { /* not yet */ }
  const is = (d, L) => L && (L.includes(d.use) || L.includes(d.kind)), mid = (L) => ({ x: L.reduce((s, d) => s + d.x, 0) / L.length, y: L.reduce((s, d) => s + d.y, 0) / L.length });
  const lamp = D.find(d => d.kind === 'lamps'), off = (d) => (lamp && lamp.at && d.at ? Math.hypot(d.at[0] - lamp.at[0], d.at[1] - lamp.at[1]) : 1e9), inner = lamp ? D.filter(d => d.town === lamp.town && (d.kind === 'quarter' || d.kind === 'rich')).sort((a, b) => off(a) - off(b))[0] : null;   // 'town' is the part of the same city nearest to the lamps, not the next town along
  for (const q in CR_HEART) { const di = q === 'town' ? inner : D.find(d => d.kind === q); if (di && di.at) { heart[q] = { x: di.at[0], y: di.at[1] }; continue; } let L = []; for (const u of CR_HEART[q][M.C ? 0 : 1]) { L = doors.filter(d => d.use === u || d.kind === u); if (lamp && lamp.at) L.sort((a, b) => Math.hypot(a.x - lamp.at[0], a.y - lamp.at[1]) - Math.hypot(b.x - lamp.at[0], b.y - lamp.at[1])); if (L.length) break; } if (!L.length) L = doors; heart[q] = L.length ? { x: L[0].x, y: L[0].y } : { x: 0, y: 0 }; }
  const far = (d, q) => Math.hypot(d.x - heart[q].x, d.y - heart[q].y), put = (u, d) => { (use[u] = use[u] || []).push(d); taken.add(d.id); };
  for (const u in CR_USE) { const [q, n, lots, kinds] = CR_USE[u], L = doors.filter(d => d.use === u && !taken.has(d.id)).sort((a, b) => far(a, q) - far(b, q)); for (const d of L.slice(0, n)) put(u, d); if (use[u]) continue; const l = M.C ? lots : kinds || []; for (const k of l) { const m = doors.filter(d => !taken.has(d.id) && is(d, [k])).sort((a, b) => far(a, q) - far(b, q)); if (m.length && (!M.C || far(m[0], q) < 46)) { put(u, m[0]); break; } } }
  for (const u in CR_USE) { const [q, n] = CR_USE[u]; while ((use[u] || []).length < n) { let b = null, bd = 1e9; for (const d of doors) { if (taken.has(d.id) || d.use && d.use !== 'home' && d.use !== 'flats') continue; const r = far(d, q); if (r < bd) { bd = r; b = d; } } if (!b) for (const d of doors) { const r = far(d, q) + (use[u] || []).includes(d) * 1e3; if (r < bd) { bd = r; b = d; } } if (!b) break; put(u, b); } }
  for (const q in heart) { const L = Object.keys(CR_USE).filter(u => CR_USE[u][0] === q && use[u]).flatMap(u => use[u]); if (L.length && !D.some(d => d.kind === q)) { const m = mid(L); heart[q] = m; } }
  return { use, heart, doors, city: !!M.C };
}
function crPlan() { let key = ''; try { const D = gardenIslandData(); key = (D.id || '') + (D.version || '') + '|' + GARDEN_WORLD.cols + '|' + !!window.GardenCity7Live + '|' + (typeof civicDistricts === 'function'); } catch (e) { return null; } if (_cr.planKey !== key || !_cr.plan) { _cr.plan = _crMake(); _cr.planKey = _cr.plan ? key : ''; _cr.spots = new Map(); } return _cr.plan; }
/** {x, y, ok}: free ground in front of a door of that use. n picks among several; 'heart:lamps' is the middle of a quarter. */
function crWhere(use, n) {
  const P = crPlan(); if (!P) return { x: 0, y: 0, ok: false }; const key = use + '|' + (n || 0), had = _cr.spots.get(key); if (had) return had; let p = null;
  if (use.startsWith('heart:')) p = P.heart[use.slice(6)]; else { const L = P.use[use]; if (L && L.length) p = L[(n || 0) % L.length]; } if (!p) return { x: 0, y: 0, ok: false };
  let x = p.x, y = p.y, sure = false; try { sure = typeof _gw !== 'undefined' && _gw.on; if (sure && !_gwFree(x, y)) { const f = _gwNearestFreePt(x, y, 5); if (f) { x = f.x; y = f.y; } } } catch (e) { sure = false; } const r = { x, y, ok: true, exact: true, lot: p.lot || '', id: p.id }; if (sure) _cr.spots.set(key, r); return r;
}
/** Ground beside a door: k steps along the street, so that nobody stands on anybody. */
function crBeside(use, n, dx, dy) { const w = crWhere(use, n); if (!w.ok || !dx && !dy) return w; const key = 'b|' + use + '|' + (n || 0) + '|' + dx + '|' + dy, had = _cr.spots.get(key); if (had) return had; let q = { x: w.x + (dx || 0), y: w.y + (dy || 0) }; try { if (!_gwFree(q.x, q.y)) q = _gwNearestFreePt(q.x, q.y, 3) || w; } catch (e) { return w; } const r = { x: q.x, y: q.y, ok: true, exact: true }; _cr.spots.set(key, r); return r; }
