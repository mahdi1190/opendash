/* ============================================================
   TALK, the script and its rules (team PEOPLE, Fleetwater 4.1). A talk is turns: they say something, you answer, they answer THAT.
   Each person has one file (94-garden-talk-p-*.js) of plain text, which is what anybody reads and mends. Pure: no page, no garden.

     == id  cond cond ...  ["what they call out to you"]    a talk. The first one in the file whose conditions hold is the one you get, once.
     @name                                                  a place in it (the start has no name)
     Words.                                                 a line, said by them. One thought.
     [cond cond] Words.                                     only if that holds
     *lean                                                  what their body does with the next line (TK_DO)
     (hob) Words.                                           somebody else within earshot says it (TK_NEAR); nobody near: left out
     ~1 Words.   ~2 Words.                                  only the one who opened the talk, or only the other one, hears it
     = Words.                                               read off a paper, not said
     - kind | Words. > name +flag                           an answer of yours: how you say it, what you say, where it leads, what stays
     -2 kind | Words. > name                                only the other one may give this
     & +flag $12 decor:lantern heart                        what comes of this place: remembered, coins, a thing, they like you better
     > name                                                 goes on there by itself
     ?? same>a diff>b 12>c one>d                            both of you answer, neither sees the other's, and it goes by what you both said
     ?king one>a two>b both>c none>d                        the same, and one of the first three answers was the right one
   CONDITIONS: a flag of theirs (met), of somebody else (hob.letter), at least so many minutes ago (hob.letter:20), not (!met), and what is
   so just now (TK_NOW). In the words: {one} {two} the names of who opened it and of the other, {a} {b} what each answered, {fish} {pet}.
   ============================================================ */
const TK_DO = Object.freeze(['lean', 'turn', 'laugh', 'smile', 'sad', 'wary', 'angry', 'surprised', 'pour', 'point', 'shrug', 'nod', 'hold', 'huff']);
const TK_NOW = Object.freeze(['friend', 'alone', 'bar', 'out', 'rain', 'snow', 'late', 'evening', 'morning', 'fish', 'pet', 'hat', 'away', 'won']);
const TK_TONES = Object.freeze({ kind: 'kind', cheeky: 'cheeky', blunt: 'blunt', nosy: 'nosy', lie: 'a lie' });
const TK_NEAR = Object.freeze({ billie: 'wilhelmina-stokes', hob: 'hob-garrity', harriet: 'harriet-lowe', hanne: 'hanne-vibert', bastian: 'bastian-roe' });
/** Everybody who can talk: id -> { id, key, text, word [..], T (read when first needed) }. */
const TK_WHO = new Map();
/** One person's talks. key: the short name others know them by; word: what they say in passing when there is nothing new. */
function tkWrite(id, key, word, text) { TK_WHO.set(id, { id, key, word, text, T: null }); }
const _tkWords = (s) => s.trim().split(/\s+/).filter(Boolean);
/** What follows an answer or a '&': {go, set [], c coins, i {item: n}, heart} */
function _tkFx(L) { const o = { go: '', set: [], c: 0, i: {}, heart: 0 }; for (let n = 0; n < L.length; n++) { const t = L[n]; if (t === '>') o.go = L[++n] || ''; else if (t[0] === '+') o.set.push(t.slice(1)); else if (t[0] === '$') o.c += Number(t.slice(1)) || 0; else if (t === 'heart') o.heart++; else if (t.includes(':')) o.i[t] = (o.i[t] || 0) + 1; else throw new Error('what is ' + t); } return o; }
/** The talks of one person, read from their text: [{id, cond [], hey, N: Map(name -> {lines, ans, fx, go, both})}]. Throws with the line that is wrong. */
function tkRead(text) {
  const out = []; let T = null, N = null, act = '';
  const node = (name) => { N = { lines: [], ans: [], fx: null, go: '', both: null, king: false }; if (T.N.has(name)) throw new Error('two places called ' + name + ' in ' + T.id); T.N.set(name, N); act = ''; };
  text.split('\n').forEach((raw, i) => {
    const s = raw.trim(); if (!s) return; let m;
    try {
      if (s.startsWith('==')) { m = /^==\s*([a-z0-9]+)([^"]*)(?:"(.*)")?$/.exec(s); if (!m) throw new Error('a talk begins == id'); T = { id: m[1], cond: _tkWords(m[2]), hey: m[3] || '', N: new Map() }; out.push(T); node('start'); return; }
      if (!T) throw new Error('before the first talk');
      if (s[0] === '@') { node(s.slice(1)); return; }
      if (s[0] === '*') { act = s.slice(1); if (!TK_DO.includes(act)) throw new Error('nobody can *' + act); return; }
      if (s[0] === '&') { N.fx = _tkFx(_tkWords(s.slice(1))); return; }
      if (s[0] === '>') { N.go = s.slice(1).trim(); return; }
      if (s[0] === '?') { m = /^\?(\?|king)\s+(.*)$/.exec(s); N.king = m[1] === 'king'; N.both = {}; for (const q of _tkWords(m[2])) { const [k, v] = q.split('>'); N.both[k] = v; } return; }
      if ((m = /^-([12]?)\s*(?:\[([^\]]*)\]\s*)?([a-z]+)\s*\|\s*(.*?)(?:\s+(>\s*\S.*|\+\S.*))?$/.exec(s))) { if (!TK_TONES[m[3]]) throw new Error('no such tone: ' + m[3]); N.ans.push({ by: Number(m[1]) || 0, cond: _tkWords(m[2] || ''), tone: m[3], text: m[4], fx: _tkFx(_tkWords((m[5] || '').replace(/>(\S)/, '> $1'))) }); return; }
      const L = { to: 0, cond: [], who: '', paper: false, act, text: s }; act = '';
      if ((m = /^\[([^\]]*)\]\s*(.*)$/.exec(L.text))) { L.cond = _tkWords(m[1]); L.text = m[2]; } if ((m = /^~([12])\s*(.*)$/.exec(L.text))) { L.to = Number(m[1]); L.text = m[2]; }
      if ((m = /^\(([a-z]+)\)\s*(.*)$/.exec(L.text))) { if (!TK_NEAR[m[1]]) throw new Error('nobody called ' + m[1]); L.who = TK_NEAR[m[1]]; L.text = m[2]; } if (L.text[0] === '=') { L.paper = true; L.text = L.text.slice(1).trim(); } if (!L.text) throw new Error('a line with no words'); N.lines.push(L);
    } catch (e) { throw new Error('line ' + (i + 1) + ': ' + e.message + '\n  ' + s); }
  });
  return out;
}
/** What is wrong with somebody's talks, in words: places nobody gets to, answers that lead nowhere, too many of them, lines too long to be said. [] when all is well. */
function tkFaults(W) {
  const bad = [], seen = new Set(); let L; try { L = tkRead(W.text); } catch (e) { return [W.key + ', ' + e.message]; }
  for (const T of L) { if (seen.has(T.id)) bad.push(W.key + ': two talks called ' + T.id); seen.add(T.id); const to = new Set(['start']), say = (t) => bad.push(W.key + '.' + T.id + ' ' + t); for (const [n, N] of T.N) { const goes = [...N.ans.map(a => a.fx.go).filter(Boolean), ...(N.go ? [N.go] : []), ...Object.values(N.both || {})]; for (const g of goes) { to.add(g); if (g !== 'end' && !T.N.has(g)) say('@' + n + ' leads to @' + g + ', which is not there'); } if (N.ans.length && !N.both && N.ans.some(a => !a.fx.go && !N.go)) say('@' + n + ': an answer that leads nowhere'); if (N.ans.length > 5) say('@' + n + ': ' + N.ans.length + ' answers'); for (const q of N.lines) if (q.text.length > 150) say('@' + n + ': a line of ' + q.text.length); for (const a of N.ans) if (a.text.length > 70) say('@' + n + ': an answer of ' + a.text.length); if (!N.lines.length) say('@' + n + ' says nothing'); } for (const n of T.N.keys()) if (!to.has(n)) say('@' + n + ' is never reached'); }
  return bad;
}
