/* ============================================================
   THE ROOM GAMES, two pairs of hands on ONE bench: a row that says `both: true` is offered "Together" as well. One round, one bench, one score, and both are paid for it.
   Each page runs the whole game; what a hand has done is told, and one of them (the lead) says what the bench does by itself. So nobody waits for the line, and whoever
   pauses, leaves or loses it leaves a game behind that goes on.

   ctx.two is null, unless a round is shared. Then (take it once at the top of make(): const two = ctx.two):
     two.lead              is it this page that decides what happens by itself (who walks, who wins)? It changes hands: ask each time
     two.rng(key)          luck that is the same on both pages: one for each net, load, picture (never ctx.rand() after the first, the pages would drift apart)
     two.hands             the others at the bench now: [{ w, name, colour, x, y, down, grip }], x and y already smooth
     two.grip(text)        what I have in my hand, told with my pointer, '' for nothing (up to 16 of A-Za-z0-9_.:-)
     two.set(key, n, text) two.get(key) -> { n, v } or null, two.each(f(key, row))      what stays so: also for somebody who comes late or has been away. Read it in make()
     two.tell(what, text)  happens once, now        two.say(text)   what the lead has to say all the time (up to 44 of the same letters), sent about 7 times a second
     two.me                my number, for a key of my own
   What comes in is given to two(what, ...) of what make() returns:  ('set', key, row)  ('tell', w, what, text)  ('say', text, w).
   ctx.finish(score): whoever says it first has said it for both.
   ============================================================ */
withOn('rb', {
  name: (id) => _rgtName(id), ok: (id) => { const g = ROOM_GAMES.get(id); return !!g && !!g.both; }, ask: (r, who) => `${who} wants to do ${_rgtName(r.what)} with you, at one bench.`, late: (r, who) => `${who} is at ${_rgtName(r.what)}. There is room at the bench.`,
  quiet: (r) => !!_rgs.on && _rgs.on.row.id === r.what && (_rgs.on.state === 'card' || _rgs.on.state === 'end'), open: (r) => gardenRoomGame(r.what, undefined, r),
});
const _rgbOn = (T) => !!T.two && T.two.kind === 'rb';
/** The round of a friend's that is on for this game, of either kind: one bench first. */
const _rgtFind = (id) => withFind('rb', id) || withFind('rg', id);
function _rgbDuo(T, r) {
  const near = (q) => q.here && q.st === 'in' && !_rgtRead(r.live(q.w)).rest, sure = (q) => near(q) && !_rgtRead(r.live(q.w)).fresh, D = {
    get me() { return _wtMe(); }, rng: (k) => RGK.rng(r.seed + '|' + k),
    /** (Whoever has just come, or come back from a pause, hears first how it stands, and does not lead for a moment.) */
    get lead() { const me = _wtMe(), L = r.others().filter(sure); return !L.length || !_rgbFresh(T) && !L.some(q => q.w < me); },
    get hands() { const L = []; for (const q of r.others()) { const G = T.ghosts.get(q.w); if (G && near(q) && performance.now() - G.at < 3500) L.push({ w: q.w, name: q.name, colour: q.colour, x: G.x, y: G.y, down: G.down, grip: G.grip || '' }); } return L; },
    grip: (t) => { T.grip = String(t || '').replace(/[^A-Za-z0-9_.:-]/g, '').slice(0, 16); }, say: (t) => { T.word = String(t || '').replace(/[^A-Za-z0-9_.:-]/g, '').slice(0, 44); },
    set: (k, n, t) => r.put(k, n, t), get: (k) => r.got(k), each: (f) => { for (const [k, q] of r.x) f(k, q); }, tell: (what, t) => r.tell(what, t),
  }; return D;
}
const _rgbFresh = (T) => performance.now() - (T.freshAt || -1e9) < 2500;
/** Something came in for the game. */
function _rgbHear(T, ...a) { const G = T.game; if (!_rgbOn(T) || !G || typeof G.two !== 'function' || T.over) return; try { G.two(...a); } catch (e) { if (T.bad++ < 3) console.error('[room games] ' + T.row.id, e); } }
/** One of us is through with it: both are. */
function _rgbOver(T, res) { if (!_rgbOn(T) || T.over || !res) return; if (T.state === 'pause' || T.state === 'count') { _rgsCard(T); T.state = 'play'; } if (T.state === 'play') T.ctx.finish(res.n); }
/** What the end card says of it. */
function _rgbPanel(T) { const L = T.two.who().filter(q => !q.me && q.st !== 'no'), n = Number(gpGet('rg.b.' + T.row.id, 0)) || 0; return `<p class="rgs-verdict">${esc(L.length ? 'You and ' + L.map(q => q.name).join(' and ') : 'You')}, at one bench.</p>${n ? `<div class="rgs-facts"><span><i>${esc(T.keeper.name)}</i><b>${T.row.keeper.score}</b></span><span><i>Your best together</i><b>${n}</b></span></div>` : ''}`; }
