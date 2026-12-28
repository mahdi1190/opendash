/* ============================================================
   THE CITY AS SOMETHING YOU CAN RUN, 0: RULES. PURE: no page, no clock, no saved state, no random number that is not a hash of a day.
   The page, the host's page and the local server (lib/friends/live.mjs) all run this file, so a friend's message is checked by the same words everywhere.

   THE CITY'S BOOKS are a flat map of small rows, owned by the garden (a visitor's page never writes them; it asks, the host's page answers):
     day   {d: the last day closed, n: days somebody was here, c: crime 0..100, x: corruption 0..100, q: quiet days since}
     tax   0..20 (percent)                       po.<policy>   0..2 (CV_POLICIES)
     di.<district> {h, l, m, s, t}               homes, light, health (m), safety, trust, each 0..100
     pj.<project>.<district> {st: 0 collecting, 1 works, 2 done, p: paid, c: price, n: days worked, d, b: who began it}
     g.<id> {d, c: coins (+ in, - out), w: what for (a word of CV_LINES), a: where or whom, b: who, p: coins that went straight there and never through the chest, x: 1 the line is a lie, 2 found out}   gb {d, c} the older pages
     of.<office> {w: who, d}                     who: a CV_WHO id, or a player's tag ('host', 'f...')
     el {n: the day number it falls on, st: 0 none, 1 campaign, w: the last winner, d, s: 1 early}   ca.<who> {d, p: 'pledge,pledge'}   wk.<who>.<district> 0..12 (doors, posters, speeches there)
     rp.<who> {n: standing -20..60, g: coins given}   iv.<who> {c: put into shops, a: where, d}   wn.<who> {k: why, n: the fine, d}
     mt {k: motion, a: where, d, st: 1 talking, 2 voted, sp: {who: argument}, sc: {councillor: -9..9}, v: 'ynayn', b}   fv.<councillor> {n: -3..3, k: what you promised, d, b}
     dk {k: the paper on the mayor's desk, d}    dk.<paper> {o: the choice, d, b}
     in.<day>-<n> {k: the kind of trouble, a: where, st: 0 going on, 1 put right, 2 over, h: the hour, o: how, b}   sn.<sign>.<district> 1..99 (names on a petition)
     nw.<day>-<n> {k: headline, a, b, n}         wa {d, p: stopped in the poorest quarter, o: stopped elsewhere, f: something found}   fl.<flag> word
     x.<team>.<anything>  small rows other files keep here (the cases): any flat object, number or word, up to 600 letters
   MESSAGES (gl:cv): {ops: [{o, k, a, b, n, x, t}]}. Text is text: it is escaped wherever it is shown.
   ============================================================ */
const CV_OPS_MAX = 12, CV_TEXT_MAX = 700;
const CV_ASK = Object.freeze(['hi', 'pay', 'got', 'begin', 'fund', 'stand', 'door', 'poster', 'speech', 'call', 'speak', 'trade', 'vote', 'desk', 'office', 'policy', 'tax', 'audit', 'till', 'invest', 'draw', 'fine', 'jail', 'in', 'sign', 'effect', 'x', 'say']);
const CV_TOLD = Object.freeze(['row', 'del', 'fresh', 'ready', 'who', 'paid', 'back', 'give', 'said', 'x']);
const _cvId = (v, n) => typeof v === 'string' && v.length <= (n || 40) && /^[a-z0-9][a-z0-9_-]*$/i.test(v);
const _cvInt = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const _cvDay = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
const _cvObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const _cvClamp = (v, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 100 : b, v));
function _cvText(v, max) { return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 140) : ''; }
/** The same number for the same words, on every machine. */
function cvHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; }
function cvRoll(s) { return cvHash(s) / 4294967296; }
function _cvPick(v, spec) { if (!_cvObj(v)) return null; const out = {}; for (const k of Object.keys(spec)) { if (v[k] === undefined) continue; if (!spec[k](v[k])) return null; out[k] = v[k]; } return out; }
const _cvTag = (v) => _cvId(v, 24), _cvP = (v) => _cvInt(v, 0, 100), _cvMoney = (v) => _cvInt(v, -99999, 99999);
const _cvMap = (ok, max) => (v) => _cvObj(v) && Object.keys(v).length <= max && Object.keys(v).every(k => _cvTag(k) && ok(v[k]));
const CV_ROW = Object.freeze({
  day: (v) => _cvPick(v, { d: _cvDay, n: (x) => _cvInt(x, 0, 99999), c: _cvP, x: _cvP, q: (x) => _cvInt(x, 0, 9999) }),
  tax: (v) => (_cvInt(v, 0, 20) ? v : null),
  gb: (v) => _cvPick(v, { d: _cvDay, c: _cvMoney }),
  el: (v) => _cvPick(v, { n: (x) => _cvInt(x, 0, 99999), st: (x) => _cvInt(x, 0, 1), w: _cvTag, d: _cvDay, s: (x) => x === 1 }),
  mt: (v) => _cvPick(v, { k: _cvId, a: _cvId, d: _cvDay, st: (x) => _cvInt(x, 1, 2), sp: _cvMap((x) => _cvId(x, 16), 8), sc: _cvMap((x) => _cvInt(x, -20, 20), 5), v: (x) => typeof x === 'string' && /^[yna]{0,16}$/.test(x), b: _cvTag }),
  dk: (v) => _cvPick(v, { k: _cvId, d: _cvDay }),
  wa: (v) => _cvPick(v, { d: _cvDay, p: (x) => _cvInt(x, 0, 999), o: (x) => _cvInt(x, 0, 999), f: (x) => _cvInt(x, 0, 999) }),
  'po.': (v) => (_cvInt(v, 0, 2) ? v : null),
  'di.': (v) => { const r = _cvPick(v, { h: _cvP, l: _cvP, m: _cvP, s: _cvP, t: _cvP }); return r && Object.keys(r).length === 5 ? r : null; },
  'pj.': (v) => _cvPick(v, { st: (x) => _cvInt(x, 0, 2), p: (x) => _cvInt(x, 0, 99999), c: (x) => _cvInt(x, 1, 99999), n: (x) => _cvInt(x, 0, 99), d: _cvDay, b: _cvTag }),
  'g.': (v) => _cvPick(v, { d: _cvDay, c: _cvMoney, w: _cvId, a: _cvId, b: _cvTag, x: (x) => _cvInt(x, 1, 2), p: (x) => _cvInt(x, 0, 9999) }),
  'of.': (v) => _cvPick(v, { w: _cvTag, d: _cvDay }),
  'ca.': (v) => _cvPick(v, { d: _cvDay, p: (x) => typeof x === 'string' && /^[a-z,-]{0,80}$/.test(x) }),
  'wk.': (v) => (_cvInt(v, 0, 12) ? v : null),
  'rp.': (v) => _cvPick(v, { n: (x) => _cvInt(x, -20, 60), g: (x) => _cvInt(x, 0, 999999) }),
  'iv.': (v) => _cvPick(v, { c: (x) => _cvInt(x, 0, 9999), a: _cvId, d: _cvDay }),
  'wn.': (v) => _cvPick(v, { k: _cvId, n: (x) => _cvInt(x, 0, 999), d: _cvDay }),
  'fv.': (v) => _cvPick(v, { n: (x) => _cvInt(x, -3, 3), k: _cvId, d: _cvDay, b: _cvTag }),
  'dk.': (v) => _cvPick(v, { o: (x) => _cvInt(x, 0, 3), d: _cvDay, b: _cvTag }),
  'in.': (v) => _cvPick(v, { k: _cvId, a: _cvId, st: (x) => _cvInt(x, 0, 2), h: (x) => _cvInt(x, 0, 23), o: _cvId, b: _cvTag }),
  'sn.': (v) => (_cvInt(v, 1, 99) ? v : null),
  'nw.': (v) => _cvPick(v, { k: _cvId, a: _cvId, b: _cvTag, n: (x) => _cvInt(x, -99999, 99999) }),
  'fl.': (v) => (_cvId(v, 24) ? v : null),
  'x.': (v) => _cvLoose(v),
});
/** A small free row: a number, a word, a line, or a flat object of those. */
function _cvLoose(v) { const one = (x) => typeof x === 'number' ? Number.isFinite(x) && Math.abs(x) <= 1e9 : typeof x === 'string' ? x.length <= 400 && !/[\u0000-\u001f]/.test(x) : typeof x === 'boolean'; if (one(v)) return v; if (!_cvObj(v)) return null; const ks = Object.keys(v); if (ks.length > 16 || !ks.every(k => /^[A-Za-z][A-Za-z0-9_]{0,15}$/.test(k) && one(v[k]))) return null; return JSON.stringify(v).length <= 600 ? Object.assign({}, v) : null; }
const _CV_KEY = /^[a-z]{1,3}(\.[A-Za-z0-9][A-Za-z0-9_-]{0,39}){0,3}$/;
function _cvRowSpec(k) { if (typeof k !== 'string' || k.length > 90 || !_CV_KEY.test(k)) return null; const i = k.indexOf('.'), p = i < 0 ? k : k.slice(0, i + 1); return Object.prototype.hasOwnProperty.call(CV_ROW, p) ? CV_ROW[p] : null; }
/** A row as it may be kept: cleaned, or null when the key or the value is not one of ours. */
function cvRowClean(k, v) { const f = _cvRowSpec(k); if (!f || v == null) return null; const r = f(v); return r === undefined ? null : r; }
function cvOpClean(op, toHost) {
  if (!_cvObj(op) || !(toHost ? CV_ASK : CV_TOLD).includes(op.o)) return null; const out = { o: op.o };
  if (op.k !== undefined) { if (typeof op.k !== 'string' || op.k.length > 90 || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(op.k)) return null; out.k = op.k; }
  for (const f of ['a', 'b']) if (op[f] !== undefined) { if (!_cvId(op[f], 40)) return null; out[f] = op[f]; }
  if (op.n !== undefined) { if (!_cvInt(op.n, -99999, 99999)) return null; out.n = op.n; }
  if (op.x !== undefined) { if (!_cvInt(op.x, 0, 10000)) return null; out.x = op.x; }
  if (op.t !== undefined) { if (typeof op.t !== 'string' || op.t.length > CV_TEXT_MAX) return null; out.t = op.o === 'row' || op.o === 'effect' || op.o === 'x' ? op.t : _cvText(op.t); }
  if (out.o === 'row') { let v; try { v = JSON.parse(out.t); } catch (e) { return null; } const c = out.k ? cvRowClean(out.k, v) : null; if (c == null) return null; out.t = JSON.stringify(c); }
  if (out.o === 'effect') { let v; try { v = JSON.parse(out.t || '{}'); } catch (e) { return null; } const c = cvEffectClean(v); if (!c) return null; out.t = JSON.stringify(c); }
  if (out.o === 'x' && out.t !== undefined) { let v; try { v = JSON.parse(out.t); } catch (e) { return null; } if (v !== null && _cvLoose(v) == null) return null; }
  return out;
}
/** Why a whole message body is not one, or ''. (The server refuses it then.) */
function cvBodyBad(body, toHost) { if (!_cvObj(body) || !Array.isArray(body.ops) || !body.ops.length || body.ops.length > CV_OPS_MAX) return 'ops'; for (const o of body.ops) if (!cvOpClean(o, toHost)) return 'op'; return ''; }
/** cityEffect's own shape: {at, homes, light, health, safety, trust, crime, corr, coins, rep, news, why}. Numbers are steps, not totals, and never larger than 25. */
function cvEffectClean(v) { return _cvPick(v, { at: _cvId, homes: _cvStep, light: _cvStep, health: _cvStep, safety: _cvStep, trust: _cvStep, crime: _cvStep, corr: _cvStep, rep: _cvStep, coins: (x) => _cvInt(x, -300, 300), news: _cvId, why: _cvId, once: _cvId }); }
function _cvStep(x) { return _cvInt(x, -25, 25); }

/* ---------- the numbers of the game ---------- */
const CV = Object.freeze({
  week: 2,                    // a city week is two days on which somebody was here. Days nobody came do not count, so nobody comes home to a lost election
  term: 4,                    // city weeks between elections
  start: 260, taxStart: 8,    // coins in the chest, and percent
  dayOut: 40,                 // coins the city can hand one player in a day, whatever for
  tillMax: 40, tillKeep: 60,  // a hand in the till: at most so much, and never the last of it
  investMax: 240, investPay: 0.02, investDay: 6,
  payMax: 400, sign: 20, recall: 24, pages: 21, newsKeep: 14,
});
const CV_NEEDS = Object.freeze([['h', 'homes', 'Homes'], ['l', 'light', 'Light'], ['m', 'health', 'Health'], ['s', 'safety', 'Safety'], ['t', 'trust', 'Trust']]);
/** Where a kind of quarter begins. A district's kind comes from the plan. */
const CV_KINDS = Object.freeze({
  poor: { h: 22, l: 6, m: 28, s: 30, t: 16, w: 3 }, lamps: { h: 46, l: 62, m: 40, s: 32, t: 30, w: 2 }, rich: { h: 84, l: 86, m: 80, s: 80, t: 66, w: 2 },
  quarter: { h: 64, l: 66, m: 62, s: 60, t: 52, w: 3 }, town: { h: 60, l: 56, m: 60, s: 64, t: 54, w: 2 }, village: { h: 58, l: 36, m: 62, s: 74, t: 60, w: 1 },
});
/** What can be done to a place. for: the kinds of district; price in the garden's coins; days: days of work; up: what it does there; keep: coins a day afterwards; look: what the streets show (V.district(id).looks). */
const CV_PROJECTS = Object.freeze([
  { id: 'lamps', name: 'Street lamps', for: ['poor', 'village', 'town'], price: 140, days: 2, keep: 1, up: { l: 46, s: 10, t: 8 }, crime: -5, say: 'Posts, glass, oil and a man with a ladder.' },
  { id: 'roofs', name: 'Mended roofs', for: ['poor'], price: 190, days: 3, up: { h: 24, m: 8, t: 8 }, say: 'Slate over tin. The buckets can go back to being buckets.' },
  { id: 'pump', name: 'A second pump', for: ['poor'], price: 90, days: 1, up: { m: 16, h: 6, t: 5 }, say: 'The first one is for four hundred people and leans.' },
  { id: 'clinic', name: 'The clinic, open every day', for: ['poor'], price: 240, days: 2, keep: 3, up: { m: 26, t: 9 }, say: 'At present one must be ill on a Tuesday or a Friday.' },
  { id: 'school', name: 'An evening school for grown-ups', for: ['poor', 'quarter'], price: 160, days: 2, keep: 2, up: { t: 12, s: 4, h: 3 }, crime: -3, say: 'Reading, sums, and how to answer a landlord’s letter.' },
  { id: 'playground', name: 'A playground', for: ['poor', 'town'], price: 110, days: 1, up: { t: 8, m: 5, h: 3 }, say: 'Swings. The bench beside them is for the grown-ups, who will use it more.' },
  { id: 'bridge', name: 'A footbridge to the market', for: ['poor'], price: 420, days: 4, up: { h: 8, m: 5, s: 6, t: 14 }, crime: -2, say: 'The market is two hundred yards away. The road there is a mile and a half.' },
  { id: 'sewers', name: 'Proper drains', for: ['poor'], price: 460, days: 4, up: { m: 30, h: 12, t: 6 }, say: 'Nobody will ever thank you for it. Everybody will stop holding their nose.' },
  { id: 'trees', name: 'Trees and window boxes', for: ['poor', 'lamps', 'quarter', 'town'], price: 60, days: 1, up: { h: 6, m: 4, t: 5 }, say: 'Limes, mostly. They do not mind bad company.' },
  { id: 'library', name: 'A library branch', for: ['poor', 'town'], price: 200, days: 2, keep: 1, up: { t: 12, h: 4, s: 3 }, say: 'Six hundred books, one stove, no questions.' },
  { id: 'rule', name: 'A house rule for the Red Lamps', for: ['lamps'], price: 150, days: 2, up: { s: 30, m: 12, t: 18 }, crime: -4, corr: -4, vote: 1, policy: ['raids', 0], say: 'A doorman, a doctor, a lock that opens from inside, and a Watch that comes when it is called. Written by the women who work there.' },
  { id: 'refuge', name: 'A treatment house for Hush', for: ['lamps', 'poor'], price: 320, days: 3, keep: 3, up: { m: 24, s: 12, t: 9 }, crime: -8, say: 'Twelve beds, a nurse, and a door nobody writes down.' },
  { id: 'reform', name: 'A straight Watch', for: ['city'], price: 280, days: 3, up: {}, crime: -4, corr: -22, vote: 1, say: 'Better pay, numbers on collars, and a complaints desk with somebody at it.' },
]);
const CV_PROJECT = Object.freeze(Object.fromEntries(CV_PROJECTS.map(p => [p.id, p])));
/** How the city is run. 0..2 each; the first word is the kindest or the slackest, not the best. */
const CV_POLICIES = Object.freeze({
  search: { name: 'Stop and search', start: 2, words: ['Only with a reason written down', 'With a receipt', 'As the sergeant sees fit'] },
  raids: { name: 'Raids on the Red Lamps', start: 1, words: ['None', 'When there is a complaint', 'Every week, with the Echo invited'] },
  beats: { name: 'Where the Watch walks', start: 1, words: ['Evenly, by lamplight', 'Mostly the market and the hill', 'Mostly Tallow End'] },
});
const CV_OFFICES = Object.freeze({
  mayor: { name: 'Mayor', npc: 'vell', job: 'The chain, the room, and the desk.' },
  treasurer: { name: 'Treasurer', npc: 'stane', job: 'The key to the chest, and the ledger that goes with it.' },
  captain: { name: 'Captain of the Watch', npc: 'thacke', job: 'Who is stopped, who is raided, and where the lanterns go at night.' },
  editor: { name: 'Editor of the Echo', npc: 'editor', job: 'What the city believes on a weekday.' },
});
/** People of public life. lean: what they vote for (poor, order, money, lamps, land, docks, change). */
const CV_WHO = Object.freeze({
  vell: { name: 'Augustin Vell', title: 'Mayor', age: 58 },
  stane: { name: 'Petra Stane', title: 'Councillor, the Land Company', age: 51, seat: 1, lean: { poor: -4, order: 2, money: 3, lamps: -2, land: 5, docks: 0, change: -3 }, want: 'land' },
  grieb: { name: 'Otto Grieb', title: 'Councillor, publican', age: 60, seat: 2, lean: { poor: -2, order: 3, money: 1, lamps: 1, land: 0, docks: 2, change: -2 }, want: 'beer' },
  marrow: { name: 'Ida Marrow-Lyle', title: 'Councillor, reformer', age: 43, seat: 3, lean: { poor: 4, order: -1, money: -1, lamps: 3, land: -4, docks: 1, change: 4 }, want: 'credit' },
  finch: { name: 'Canon Bede Finch', title: 'Councillor, the cathedral', age: 77, seat: 4, lean: { poor: 2, order: 1, money: 0, lamps: -2, land: 0, docks: 0, change: -1 }, want: 'roof', shy: 1 },
  tarrant: { name: 'Rennie Tarrant', title: 'Councillor, the docks', age: 49, seat: 5, lean: { poor: 1, order: 0, money: 1, lamps: 0, land: -1, docks: 5, change: 0 }, want: 'docks' },
  thacke: { name: 'Rosalind Thacke', title: 'Captain of the Watch', age: 47 }, dray: { name: 'Colm Dray', title: 'Sergeant', age: 44 }, quill: { name: 'Nessa Quill', title: 'Constable', age: 28 }, plumm: { name: 'Wat Plumm', title: 'Constable', age: 52 },
  editor: { name: 'Lucan Pryor', title: 'Editor of the Echo', age: 55 }, amma: { name: 'Amma Sedge', title: 'the kitchen', age: 61 }, dav: { name: 'Dav Sedge', title: 'boxer', age: 27 }, tamsin: { name: 'Tamsin Osier', title: 'nurse', age: 39 }, reeve: { name: 'Mother Reeve', title: 'storyteller', age: 80 }, jory: { name: 'Jory Fenn', title: 'tinker', age: 46 }, magda: { name: 'Magda Rook', title: 'the Red Lamps', age: 44 },
});
const CV_COUNCIL = Object.freeze(['stane', 'grieb', 'marrow', 'finch', 'tarrant']);
/** Why money moved. Every line in the ledger is one of these. lie: the words a crooked line hides behind. */
const CV_LINES = Object.freeze({
  tax: 'Rates and market dues', gift: 'A gift to the city', project: 'Works', wages: 'Wages of the Watch', keep: 'Upkeep', kitchen: 'The soup kitchen', clinic: 'The clinic’s cupboard', rent: 'Somebody’s rent', fine: 'A fine', invest: 'Lent to a shop', pay: 'Return to a lender', back: 'Recovered', till: 'Sundries', desk: 'By the mayor’s hand', inquiry: 'The inquiry', poster: 'Printing', case: 'By order of the court',
  allowance: 'Night allowance, Sgt Dray', drains: 'Drainage advice, the Land Company', candles: 'Candles for the council room', coal: 'Coal, delivered to a private house', lunch: 'A working lunch', paper: 'Friendly notices in the Echo',
});
const CV_LIES = Object.freeze(['allowance', 'drains', 'candles', 'coal', 'lunch', 'paper']);
/** Who a crooked line belongs to, when somebody looks at it twice. */
const CV_LIE_WHO = Object.freeze({ allowance: 'dray', drains: 'stane', candles: 'vell', coal: 'vell', lunch: 'grieb', paper: 'editor' });

/* ---------- standing, votes, elections ---------- */
const CV_PLEDGES = Object.freeze({
  lamps: { t: 'Lamps for every street', like: ['poor', 'village'], cold: [], topic: 'poor' }, books: { t: 'The ledger, open on a table', like: ['quarter', 'town', 'poor'], cold: ['rich'], topic: 'change' }, rates: { t: 'Lower rates', like: ['rich', 'quarter', 'town'], cold: ['poor'], topic: 'money' },
  watch: { t: 'More lanterns, more Watch', like: ['rich', 'quarter', 'village'], cold: ['poor', 'lamps'], topic: 'order' }, straight: { t: 'A Watch you need not pay twice', like: ['poor', 'lamps', 'quarter'], cold: [], topic: 'change' }, rule: { t: 'Safety, not raids', like: ['lamps', 'poor'], cold: ['rich', 'village'], topic: 'lamps' },
  rents: { t: 'No evictions in winter', like: ['poor', 'lamps', 'town'], cold: ['rich'], topic: 'poor' }, docks: { t: 'A fair hour for a fair day', like: ['town', 'quarter'], cold: ['rich'], topic: 'docks' },
});
/** Things that can be put to the council. on: what it is about, how much; pass: what happens. A project's own motion is 'fund'. */
const CV_MOTIONS = Object.freeze({
  fund: { t: 'That the city pay for it', on: { poor: 2, money: -1 }, need: 'project' },
  taxup: { t: 'That the rates go up by two in the hundred', on: { money: -3, change: 1 } }, taxdown: { t: 'That the rates come down by two in the hundred', on: { money: 3, poor: -1 } },
  receipts: { t: 'That nobody be stopped without a reason written down', on: { order: -2, poor: 2, change: 1 }, policy: ['search', 0] }, hand: { t: 'That the Watch be given a free hand', on: { order: 3, poor: -2 }, policy: ['search', 2] },
  noraids: { t: 'That the raids on the Red Lamps stop', on: { lamps: 3, order: -1 }, policy: ['raids', 0] }, inquiry: { t: 'That there be an inquiry into the Watch', on: { change: 3, order: -1, poor: 1 }, cost: 60 },
  evict: { t: 'That no family be put out in winter', on: { poor: 2, land: -3 }, flag: 'winter' }, open: { t: 'That the ledger lie open in the porch', on: { change: 2, land: -2, money: 1 }, flag: 'open' }, dockhour: { t: 'That a day on the docks be ten hours', on: { docks: 3, money: -1 }, flag: 'dockhour' },
});
const CV_ARGS = Object.freeze({ figures: { money: 2, change: 1, order: 1 }, person: { poor: 2, lamps: 2 }, shame: { change: 2, poor: 1, land: -1, money: -1 }, order: { order: 2, money: 1, land: 1 }, joke: { docks: 2, order: 1, change: -1 } });
/** How a councillor feels about a motion: above 0 yes, below 0 no; the shy one abstains inside 2. sp: arguments made, fv: what is owed. */
function cvLean(who, motion, rows, args) {
  const W = CV_WHO[who], M = CV_MOTIONS[motion]; if (!W || !W.lean || !M) return 0; let s = 0; for (const k in M.on) s += (W.lean[k] || 0) * M.on[k] / 3;
  for (const a of args || []) { const A = CV_ARGS[a]; if (!A) continue; for (const k in A) s += A[k] * (W.lean[k] > 0 ? 1 : W.lean[k] < 0 ? -.5 : .3) * .8; }
  const f = rows['fv.' + who]; if (f) s += f.n * 2; const d = rows.day; if (d && who === 'stane') s -= d.x > 45 ? .5 : 0; return Math.round(s * 10) / 10;
}
function cvVote(who, motion, rows, args) { const s = cvLean(who, motion, rows, args); return Math.abs(s) < (CV_WHO[who].shy ? 2.4 : .3) ? 'a' : s > 0 ? 'y' : 'n'; }
/** Support in one district, for everybody who stands: {who: share 0..1}. ds: [{id, kind}]. */
function cvPolls(rows, ds) {
  const day = rows.day || { c: 40, x: 50 }, who = ['vell', 'grieb', 'marrow']; for (const k in rows) if (k.startsWith('ca.')) who.push(k.slice(3)); const all = {}, by = {}; let sum = 0;
  for (const D of ds) {
    const di = rows['di.' + D.id]; if (!di) continue; const p = {}, mean = (di.h + di.l + di.m + di.s + di.t) / 5; let tot = 0;
    p.vell = 10 + di.t * .16 - day.x * .06 - (rows['fl.vellout'] ? 9 : 0); p.grieb = 5 + (100 - di.s) * .06 + (D.kind === 'rich' || D.kind === 'village' ? 3 : 0) - (D.kind === 'poor' ? 4 : 0); p.marrow = 5 + (D.kind === 'poor' || D.kind === 'lamps' ? 4 : 0) + (100 - mean) * .03;
    for (const w of who) { if (!rows['ca.' + w]) continue; const rp = rows['rp.' + w] || { n: 0 }, pl = String(rows['ca.' + w].p || '').split(',').filter(Boolean); let s = 5 + Math.max(-4, rp.n * .32) + (rows['wk.' + w + '.' + D.id] || 0) * 1.15; for (const q of pl) { const P = CV_PLEDGES[q]; if (P) s += P.like.includes(D.kind) ? 2.6 : P.cold.includes(D.kind) ? -2.2 : .3; } if (rows['wn.' + w]) s -= 4; p[w] = s; }
    const inc = rows['of.mayor'] && rows['of.mayor'].w; if (p[inc] != null) p[inc] += di.t > 40 ? 3 : -1;   // the one in the room gets the thanks, and the blame
    for (const w of who) { p[w] = Math.max(.5, p[w]); tot += p[w]; } const wt = (CV_KINDS[D.kind] || CV_KINDS.town).w * (D.homes || 10); by[D.id] = {}; for (const w of who) { by[D.id][w] = p[w] / tot; all[w] = (all[w] || 0) + by[D.id][w] * wt; } sum += wt;
  }
  for (const w in all) all[w] /= sum || 1; const top = Object.keys(all).sort((a, b) => all[b] - all[a] || (a < b ? -1 : 1)); return { all, by, top };
}

/* ---------- a day passes ---------- */
/** Where a district is heading, from its kind, what was built and how the city is run. */
function cvAim(D, rows) {
  const K = CV_KINDS[D.kind] || CV_KINDS.town, a = { h: K.h, l: K.l, m: K.m, s: K.s, t: K.t };
  for (const p of CV_PROJECTS) { const r = rows['pj.' + p.id + '.' + D.id]; if (r && r.st === 2) for (const k in p.up) a[k] += p.up[k]; }
  const se = rows['po.search'], ra = rows['po.raids'], be = rows['po.beats'], day = rows.day || { c: 40, x: 50 }, tax = rows.tax == null ? CV.taxStart : rows.tax;
  if (D.kind === 'poor') { a.t += se === 0 ? 14 : se === 1 ? 6 : -4; a.s += be === 0 ? 8 : be === 2 ? 2 : 0; if (be === 2) a.t -= 6; if (rows['fl.winter']) { a.h += 6; a.t += 6; } }
  if (D.kind === 'lamps') { a.s += ra === 0 ? 8 : ra === 2 ? -10 : 0; a.t += ra === 0 ? 8 : ra === 2 ? -10 : 0; }
  if (D.kind === 'rich' || D.kind === 'quarter') { a.s += be === 1 ? 4 : 0; a.t -= Math.max(0, tax - 8) * 1.2; } a.t += Math.max(0, 8 - tax) * .6;
  a.s -= (day.c - 40) * .25; a.t -= (day.x - 40) * .2; for (const k in a) a[k] = _cvClamp(Math.round(a[k])); return a;
}
/** What a day's rates bring in, before anything is spent. */
function cvIncome(rows, ds) { const tax = rows.tax == null ? CV.taxStart : rows.tax; let q = 0; for (const D of ds) { const di = rows['di.' + D.id]; if (di) q += (di.h * .5 + di.t * .5) / 100 * (CV_KINDS[D.kind] || CV_KINDS.town).w; } return Math.round(tax * Math.sqrt(q) * .95 * (tax > 14 ? 1 - (tax - 14) * .05 : 1)); }
/** One day, pure: rows and the plan's districts in, a list of [key, row] out. quiet: nobody was here, so nothing gets worse, no trouble starts and no page of the calendar is used up. */
function cvStep(rows, ds, d, quiet) {
  const out = [], day = rows.day, n = day.n + (quiet ? 0 : 1); let cr = day.c, co = day.x; const put = (k, v) => out.push([k, v]); let light = 0, safe = 0, ln = 0;
  for (const D of ds) {
    const di = rows['di.' + D.id]; if (!di) continue; const a = cvAim(D, rows), r = {}; for (const k in a) { const g = a[k] - di[k]; r[k] = _cvClamp(di[k] + (g > 0 ? Math.min(g, g > 14 ? 3 : 1) : quiet ? 0 : Math.max(g, g < -14 ? -2 : -1))); } if (JSON.stringify(r) !== JSON.stringify(di)) put('di.' + D.id, r);
    if (D.kind === 'poor' || D.kind === 'lamps') { light += r.l; safe += r.s; ln++; }
  }
  let cut = 0, clean = 0, keep = 0, works = 0;
  for (const k in rows) if (k.startsWith('pj.')) {
    const r = rows[k], p = CV_PROJECT[k.split('.')[1]]; if (!p) continue; if (r.st === 2) { cut += p.crime || 0; clean += p.corr || 0; keep += p.keep || 0; continue; } if (r.st !== 1) continue; works++; const m = r.n + 1;
    if (m >= p.days) { put(k, Object.assign({}, r, { n: p.days, st: 2 })); const id = k.split('.')[2], di = (out.find(q => q[0] === 'di.' + id) || [0, rows['di.' + id]])[1]; if (di) { const q = Object.assign({}, di); for (const u in p.up) q[u] = _cvClamp(q[u] + Math.ceil(p.up[u] / 2)); put('di.' + id, q); } put('nw.' + d + '-' + p.id, { k: 'done-' + p.id, a: id }); if (p.policy) put('po.' + p.policy[0], p.policy[1]); } else put(k, Object.assign({}, r, { n: m }));
  }
  const goal = _cvClamp(Math.round(66 - (ln ? light / ln : 30) * .16 - (ln ? safe / ln : 30) * .28 + cut * .7 + (rows['fl.dockhour'] ? -2 : 0)), 6, 95), cg = _cvClamp(Math.round(58 + clean + (rows['fl.open'] ? -10 : 0) + (rows['fl.drayout'] ? -10 : 0) + (rows['fl.staneout'] ? -8 : 0)), 3, 95);
  cr += Math.sign(goal - cr) * (goal < cr || !quiet ? 1 : 0); co += Math.sign(cg - co) * (cg < co || !quiet ? 1 : 0); put('day', { d, n, c: _cvClamp(cr), x: _cvClamp(co), q: quiet ? (day.q || 0) + 1 : 0 });
  if (quiet) return out;
  const wages = 9 + (rows['pj.reform.city'] && rows['pj.reform.city'].st === 2 ? 3 : 0); put('g.' + d + '-tax', { d, c: cvIncome(rows, ds), w: 'tax' }); put('g.' + d + '-wages', { d, c: -wages, w: 'wages' }); if (keep) put('g.' + d + '-keep', { d, c: -keep, w: 'keep' });
  if (cvRoll('lie|' + d) < co / 95) { const w = CV_LIES[cvHash('lw|' + d) % CV_LIES.length]; if (!(w === 'allowance' && rows['fl.drayout'] || w === 'drains' && rows['fl.staneout'])) put('g.' + d + '-' + w, { d, c: -(3 + cvHash('lc|' + d) % 7), w, x: 1 }); }
  const se = rows['po.search'], base = se === 0 ? 2 : se === 1 ? 5 : 11; put('wa', { d, p: base + cvHash('wp|' + d) % (se === 0 ? 2 : 5), o: 1 + cvHash('wo|' + d) % 3, f: cvHash('wf|' + d) % (se === 0 ? 3 : 2) });
  const poor = ds.filter(D => D.kind === 'poor'), lamps = ds.filter(D => D.kind === 'lamps'), other = ds.filter(D => D.kind === 'quarter' || D.kind === 'town'), many = 1 + (cvRoll('in|' + d) < cr / 70 ? 1 : 0) + (cvRoll('in2|' + d) < (cr - 25) / 120 ? 1 : 0); const had = new Set();
  for (let i = 0; i < many; i++) { const can = cvTroubles(rows).filter(t => !had.has(t.id)), T = can[cvHash('ik|' + d + i) % can.length]; if (!T) break; had.add(T.id); const L = T.at === 'poor' && poor.length ? poor : T.at === 'lamps' && lamps.length ? lamps : other.length ? other : ds, D = L[cvHash('ia|' + d + i) % L.length]; if (D) put('in.' + d + '-' + i, { k: T.id, a: D.id, st: 0, h: T.h[0] + cvHash('ih|' + d + i) % (T.h[1] - T.h[0] + 1) }); }
  return out;
}
/** Trouble in the streets, and when it can happen. Never without a reason in the numbers. */
const CV_TROUBLE = Object.freeze([
  { id: 'pickpocket', at: 'market', h: [9, 19], if: (r) => r.day.c > 12 }, { id: 'burglary', at: 'market', h: [7, 11], if: (r) => r.day.c > 24 }, { id: 'fight', at: 'lamps', h: [18, 23], if: (r) => r.day.c > 18 }, { id: 'cart', at: 'market', h: [8, 17], if: (r) => r.day.c > 16 },
  { id: 'search', at: 'poor', h: [10, 21], if: (r) => r['po.search'] !== 0 }, { id: 'bribe', at: 'lamps', h: [19, 23], if: (r) => r.day.x > 30 && !r['fl.drayout'] }, { id: 'raid', at: 'lamps', h: [20, 23], if: (r) => r['po.raids'] > 0 && !(r['po.raids'] === 1 && r.day.x < 35) }, { id: 'eviction', at: 'poor', h: [8, 12], if: (r) => !r['fl.winter'] && !r['fl.staneout'] },
  { id: 'lost', at: 'poor', h: [9, 18], if: () => true }, { id: 'busker', at: 'market', h: [10, 20], if: () => true },
]);
function cvTroubles(rows) { return CV_TROUBLE.filter(t => t.if(rows)); }
/** The first page of the books, for a city nobody has touched yet. */
function cvStart(ds, d) {
  const out = [['day', { d, n: 1, c: 48, x: 56, q: 0 }], ['tax', CV.taxStart], ['gb', { d: '2000-01-01', c: CV.start }], ['el', { n: 1 + CV.week * CV.term, st: 0, w: 'vell' }]];
  for (const k in CV_POLICIES) out.push(['po.' + k, CV_POLICIES[k].start]); for (const k in CV_OFFICES) out.push(['of.' + k, { w: CV_OFFICES[k].npc, d }]);
  for (const D of ds) out.push(['di.' + D.id, cvFirst(D)]); out.push(['nw.' + d + '-0', { k: 'first' }]); return out;
}
function cvFirst(D) { const K = CV_KINDS[D.kind] || CV_KINDS.town, r = {}; for (const [k] of CV_NEEDS) r[k] = _cvClamp(K[k] + cvHash('di|' + D.id + k) % 7 - 3); return r; }
/** What the streets show, in steps 0..4, from the five numbers. 3D and words both read this. */
function cvLooks(di, D, rows) {
  const s = (v, a, b, c, e) => (v >= e ? 4 : v >= c ? 3 : v >= b ? 2 : v >= a ? 1 : 0), done = (p) => { const r = rows && rows['pj.' + p + '.' + D.id]; return r && r.st === 2 ? 1 : 0; };
  return { lamps: Math.max(done('lamps') ? 3 : 0, s(di.l, 15, 35, 55, 75)), boards: 4 - s(di.h, 20, 34, 48, 62), washing: s(di.t, 14, 28, 44, 60), plants: s((di.t + di.h) / 2 + done('trees') * 22, 18, 34, 50, 66), paint: s(di.h, 26, 42, 58, 74), rubbish: 4 - s((di.m + di.h) / 2, 22, 34, 46, 60), fires: di.h < 50 && di.l < 70 ? 4 - s(di.h, 16, 30, 42, 50) : 0, people: s((di.s + di.t) / 2, 18, 32, 46, 62), patrol: rows && rows['po.beats'] === 2 && D.kind === 'poor' ? 3 : rows && rows['po.beats'] === 0 ? 1 : D.kind === 'poor' ? 0 : 2 };
}
