/* ============================================================
   FOLK TO PLAY WITH: what friends see of it, cleaned (PURE; the friends server loads this file too: lib/friends/garden.mjs P3_FILE).
   Six optional fields inside the snapshot's `wd`, each kept only when it fits exactly (GARDEN_SCHEMA's rows say the same, so a friend's
   server never has a field that makes the whole snapshot invalid). Older snapshots have none of them; an older app's schema drops them.
     ft  [[id, x10, y10, c1, c2, c3, k, item, n]]   friend treasure: your tins (at most 2)
     fl  [[name, ...]]                              the names scratched on each tin's lid (first names as shown, at most 6)
     bd  'MM-DD'                                    your garden birthday, only when you chose "Tell my friends"
     rm  [kind, item, stage, carrier, day, size]    the rumour going round about you
     hr  [villager, day number, seed]               who has come to tea in your house today
     ro  [[decor id, x, y, villager]]               the rosettes the folk have pinned on what you made (at most 6)
   Self-contained: its own lists and patterns, nothing from the page.
   ============================================================ */
const P3_WIRE_FOLK = Object.freeze(['angler', 'thistle', 'pip', 'tam', 'bramble', 'quince', 'wick', 'hollin', 'perpetua']);
const P3_WIRE_CALLERS = Object.freeze(['thistle', 'pip', 'tam', 'bramble', 'quince', 'wick']);
const P3_WIRE_RUMOURS = Object.freeze(['fish', 'bug', 'dig', 'win', 'veg']);
function _p3wInt(v, lo, hi) { return Number.isInteger(v) && v >= lo && v <= hi; }
function _p3wId(v, max) { return typeof v === 'string' && v.length <= (max || 40) && /^[a-z0-9][a-z0-9-]*$/.test(v); }
function _p3wName(v) { if (typeof v !== 'string') return ''; const s = v.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16); return s; }
/** wdIn: the raw snapshot's wd; wdOut: the cleaned one (gardenSnapshotClean made it). Writes the fields that fit; nothing else. */
function gardenP3Clean(wdIn, wdOut) {
  if (!wdIn || typeof wdIn !== 'object' || !wdOut || typeof wdOut !== 'object') return;
  const W = typeof GARDEN_WORLD !== 'undefined' && GARDEN_WORLD ? GARDEN_WORLD : { cols: 96, rows: 96 };
  // friend treasure: the tins and the names on their lids (a list of tins and a list of lids, the same order)
  if (Array.isArray(wdIn.ft)) {
    const ft = [], fl = [];
    for (let i = 0; i < wdIn.ft.length && ft.length < 2; i++) {
      const r = wdIn.ft[i];
      if (!Array.isArray(r) || r.length < 9) continue;
      const [id, x, y, c1, c2, c3, k, item, n] = r;
      if (typeof id !== 'string' || !/^t[0-9a-z]{1,7}$/.test(id) || !_p3wInt(x, 0, W.cols * 10) || !_p3wInt(y, 0, W.rows * 10) || !_p3wInt(n, 0, 99)) continue;
      const card = (c) => typeof c === 'string' && (c === '' || /^[a-z][a-z0-9-]{0,15}$/.test(c));
      if (!card(c1) || !card(c2) || !card(c3) || !['', 'seed', 'decor', 'fish', 'bug'].includes(k) || !(item === '' || (typeof item === 'string' && /^[a-z0-9][a-z0-9-]{0,39}$/.test(item)))) continue;
      if ((k === '') !== (item === '')) continue;
      ft.push([id, x, y, c1, c2, c3, k, item, n]);
      const lid = Array.isArray(wdIn.fl) && Array.isArray(wdIn.fl[i]) ? wdIn.fl[i].map(_p3wName).filter(Boolean).slice(0, 6) : [];
      fl.push(lid);
    }
    if (ft.length) { wdOut.ft = ft; wdOut.fl = fl; }
  }
  // your garden birthday (only sent when you said so)
  if (typeof wdIn.bd === 'string' && /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(wdIn.bd)) wdOut.bd = wdIn.bd;
  // the rumour going round
  if (Array.isArray(wdIn.rm) && wdIn.rm.length >= 6) {
    const [k, item, st, by, d, n] = wdIn.rm;
    if (P3_WIRE_RUMOURS.includes(k) && _p3wId(item, 40) && _p3wInt(st, 0, 3) && P3_WIRE_FOLK.includes(by) && _p3wInt(d, 0, 99999) && _p3wInt(n, 0, 999)) wdOut.rm = [k, item, st, by, d, n];
  }
  // who came to tea today
  if (Array.isArray(wdIn.hr) && wdIn.hr.length >= 3) { const [id, d, s] = wdIn.hr; if (P3_WIRE_CALLERS.includes(id) && _p3wInt(d, 0, 99999) && _p3wInt(s, 0, 9999)) wdOut.hr = [id, d, s]; }
  // rosettes: a decoration of the catalogue's, at its own cell, pinned by one of the folk
  if (Array.isArray(wdIn.ro)) {
    const ro = [];
    for (const r of wdIn.ro) {
      if (ro.length >= 6) break;
      if (!Array.isArray(r) || r.length < 4) continue;
      const [d, x, y, who] = r;
      if (!_p3wId(d, 40) || !_p3wInt(x, 0, W.cols) || !_p3wInt(y, 0, W.rows) || !P3_WIRE_FOLK.includes(who)) continue;
      if (typeof gardenDecor === 'function' && !gardenDecor(d)) continue;
      ro.push([d, x, y, who]);
    }
    if (ro.length) wdOut.ro = ro;
  }
}
