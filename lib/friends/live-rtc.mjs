// lib/friends/live-rtc.mjs - the browser-to-browser road for a live garden (docs/dev/GARDEN_TOGETHER.md section 4). Pure: no node: imports.
//
// Two pages in a garden open a WebRTC data channel to each other (src/app/94-garden-live-8rtc.js), so nothing needs a port opened on a
// router. The pages are only the wire: what they carry are the SAME envelopes, sealed by this server for that friend and opened by theirs,
// which then go through every check a message from the relay's room does (engine.receive 'room': kind, rate, session, counter, level).
// So a new gl: kind needs nothing here, and a page never sees a message this server refused.
//
// The visitor offers, the host answers. The offer and the answer travel as gl:rtc, sealed, by whatever road is open: the DTLS fingerprints
// in them are what ties the channel to the friend. The relay's room stays open underneath, idle and free, as the road back.
//
//   gl:rtc e:  hi      I can do this {d: '2': and I take "more"} (an older app drops the kind, or does not read d, and nothing else happens).
//                      From the host to a visitor who already knows: try now (a page came back, a network changed, "Try again")
//              offer / answer   {i: the attempt, d: the page's session description}
//              ping / pong {i}   how long a word takes by the other road, every pingMs while that is the road
//              more    {i, d}  what the page finds after that: more addresses, and a new way there for a channel that stands. Between the two
//                      pages only; always by the other road, which is why it has a counter of its own (live.mjs fromVisitor, fromHost)
//              over    everything after this comes by the channel: what came by it earlier is held until this arrives, so nothing overtakes
//              down    this attempt is over
//   page e:    start, offer, answer, more, mend, env, close, fast, road {st, on, able, rtt, why, again}   (server -> page, on /api/events, with the tab they are for)
//              got, offer, answer, more, open, in, beat, quiet, back, down, net, again   (page -> server, POST /api/garden-live/rtc)
//
// Why an attempt failed is kept in a few words (WHY_RE): the kinds of addresses each side had, how far it came, how long it took. Never an address.

export const RTC = Object.freeze({
  tryMs: 25000, sayMs: 3000, beatMs: 75000, holdMs: 4000, holdMax: 300, goodMs: 30000, pingMs: 15000, v: 2,
  hiGaps: [2000, 4000, 8000, 20000, 60000, 300000], again: 1000, gaps: [1000, 3000, 8000, 20000, 60000, 180000, 300000], wasMs: 15000, stillMs: 6500, asideMs: 2500, whys: 6,
});
export const WHY_RE = /^[a-z0-9 ,:>+-]{1,120}$/;

/**
 * signal(id, body) sends gl:rtc in that friend's session; turn(id, fn) runs fn after what is already on its way to them;
 * receive(env, id) is the engine's; emit(ev) reaches the open tabs; allowed(id) -> may we connect directly (both sides see an address);
 * onQuiet(id): the page hears nothing in the channel, or its network changed: is the relay's road still there?
 * isDirect(id): a TCP link is open (it is as good: no channel then); onUp(id) / onDown(id): the road changed.
 */
export function createRtc({ signal, turn, receive, emit, allowed, isDirect = () => false, ice = () => [], newId, now = Date.now, stats = {}, onUp = () => {}, onDown = () => {}, onQuiet = () => {} }) {
  const peers = new Map();
  const HI = { e: 'hi', d: String(RTC.v) };
  const quiet = (p) => Promise.resolve(p).catch(() => {});
  const get = (id, offers) => {
    let P = peers.get(id);
    if (!P || P.offers !== offers) { if (P) drop(id); P = { id, offers, i: '', tab: '', st: 'idle', cap: false, hiN: 0, next: 0, fails: 0, tryAt: 0, pingAt: 0, pingI: '', relay: 0, told: '', sayAt: 0, ack: false, ver: 1, why: '', whyAt: 0, openAt: 0, beat: 0, out: false, inOk: false, held: [], holdT: 0, rtt: 0, fast: false, quiet: false, was: false, asideTo: 0 }; peers.set(id, P); }
    return P;
  };
  /** The channel stands but does not carry just now: my page hears nothing in it, or my page itself stands still (no sign of it: what is handed to it waits), or they miss something that went into it a while ago. */
  const still = (P) => P.quiet || now() - P.beat > RTC.stillMs || now() < P.asideTo;
  const tellPage = (P, e, more = {}) => emit({ k: 'rtc', e, f: P.id, i: P.i, ...(P.tab ? { tab: P.tab } : {}), ...more });
  const fast = (id) => { const P = peers.get(id); return !!P && ((P.st === 'open' && P.out && !still(P)) || (P.cap && isDirect(id))); };
  function sayFast(P, force) { const on = fast(P.id); if (on !== P.fast || (force && on)) { P.fast = on; emit({ k: 'rtc', e: 'fast', f: P.id, on }); } }

  /** The next try at its time, not at the next tick (the engine's is every 3 s). */
  function soon(P) {
    clearTimeout(P.soonT); P.soonT = 0;
    const ms = P.next - now();
    if (!P.offers || !(ms < 10000)) return;
    P.soonT = setTimeout(() => { P.soonT = 0; if (peers.get(P.id) === P && P.st === 'idle') look(P.id, true); }, Math.max(0, ms) + 20);
    if (P.soonT.unref) P.soonT.unref();
  }
  const viewOf = (P) => ({ f: P.id, st: P.st, on: P.st === 'open' && P.out, rtt: P.st === 'open' ? P.rtt : 0, relay: P.relay, fails: P.fails, able: P.cap, ...(P.why ? { why: P.why, ago: Math.round((now() - P.whyAt) / 1000) } : {}), ...(P.st === 'idle' && P.offers && P.next > now() && P.next < Infinity ? { again: Math.round((P.next - now()) / 1000) } : {}) });
  /** What the garden shows of it (Direct, or Through the relay): told when it changes. */
  function sayRoad(P) {
    const v = viewOf(P), key = [v.st, v.on, v.able, Math.round(v.relay / 20), v.why || ''].join('|');
    if (key === P.told) return;
    P.told = key; emit({ k: 'rtc', e: 'road', f: P.id, st: v.st, on: v.on, able: v.able, relay: v.relay, why: v.why || '', direct: isDirect(P.id) });
  }
  /** Back to idle. The page is told unless it was the one that said so. gently: it was taken down for something else, which is no failure of its own. Where it was open once in this visit the way exists: the next try is never minutes away. */
  function reset(P, pageKnows, gently) {
    const was = P.st, wasOut = P.out;
    clearTimeout(P.holdT); P.holdT = 0; P.held = []; P.out = false; P.inOk = false; P.quiet = false; P.st = 'idle';
    if (!pageKnows && P.i) tellPage(P, 'close');
    P.lastI = P.i; P.i = ''; P.tab = ''; P.rtt = 0; P.ack = false; P.said = null;
    if (was === 'open' && now() - P.openAt >= RTC.goodMs) { P.fails = 0; P.next = now() + RTC.again; }
    else if (gently) P.next = now() + RTC.again;
    else if (was !== 'idle') { P.next = now() + Math.min(P.was ? RTC.wasMs : Infinity, RTC.gaps[Math.min(P.fails, RTC.gaps.length - 1)]); P.fails++; }
    sayFast(P); sayRoad(P); soon(P);
    return wasOut;
  }
  /** What the page said about it, or as much as this server knows. */
  function noteWhy(P, was, why) {
    const s = `${was === 'open' ? 'was open' : 'did not open'}, ${Math.round((now() - (was === 'open' ? P.openAt : P.tryAt)) / 1000)} s, ${typeof why === 'string' && WHY_RE.test(why) ? why : P.ack ? 'page said nothing' : 'no page answered'}`;
    P.why = s; P.whyAt = now();
    stats.rtcWhy = [...(stats.rtcWhy || []), s].slice(-RTC.whys);
  }
  /** Said to the page, and again until it answers: its event stream may not be open yet. */
  const ask = (P, e, more) => { P.said = { e, more }; P.sayAt = now(); tellPage(P, e, more); };
  /** This attempt, or the open channel, is over. tell: the friend hears it (by the other road). */
  function fail(P, { tell = true, pageKnows = false, why = '' } = {}) {
    if (P.st === 'idle') return;
    const i = P.i, was = P.st;
    stats[was === 'open' ? 'rtcDown' : 'rtcFailed'] = (stats[was === 'open' ? 'rtcDown' : 'rtcFailed'] || 0) + 1;
    noteWhy(P, was, why);
    reset(P, pageKnows);
    if (tell) quiet(signal(P.id, { e: 'down', i }));
    if (was === 'open') onDown(P.id);
  }
  /** The road under this visit is being laid again: the channel goes too, and is tried again later. */
  function close(id) { const P = peers.get(id); if (P && P.st !== 'idle') reset(P, false, true); }
  /** The visit is over: nothing is said to anybody but the page. */
  function drop(id) { const P = peers.get(id); if (!P) return; if (P.st !== 'idle') reset(P, false); P.cap = false; sayFast(P); clearTimeout(P.soonT); peers.delete(id); }

  /** Called when a visit goes live and on every tick, for everybody here. offers: I am the visitor. */
  function look(id, offers) {
    const P = get(id, offers), t = now();
    if (P.st === 'try' && t - P.tryAt > RTC.tryMs) fail(P);
    else if (P.st === 'try' && P.said && !P.ack && t - P.sayAt >= RTC.sayMs) ask(P, P.said.e, P.said.more);
    else if (P.st === 'open' && t - P.beat > RTC.beatMs) fail(P);   // (the page went without a word)
    sayFast(P, true); sayRoad(P);
    if (P.cap && P.ver >= 2 && !P.out && t - P.pingAt >= RTC.pingMs) { P.pingAt = t; P.pingI = newId(); quiet(signal(id, { e: 'ping', i: P.pingI })); }
    if (P.st !== 'idle' || t < P.next || P.asking) return;
    P.asking = true;
    quiet(Promise.resolve(allowed(id)).then((ok) => {
      if (!ok || peers.get(id) !== P || P.st !== 'idle') return;
      if (!P.offers) return;
      if (!P.cap) {
        P.next = now() + RTC.hiGaps[Math.min(P.hiN++, RTC.hiGaps.length - 1)];
        quiet(signal(id, HI)); soon(P);
        return;
      }
      if (isDirect(id)) return;
      P.i = newId(); P.tab = ''; P.st = 'try'; P.tryAt = now();
      stats.rtcTried = (stats.rtcTried || 0) + 1;
      ask(P, 'start', { ice: ice(), v: P.ver });
    }).finally(() => { P.asking = false; }));
  }
  /** Somebody switched "Connect directly" off, or it was never on for them. */
  async function recheck() { for (const P of [...peers.values()]) if (P.st !== 'idle' && !await allowed(P.id)) fail(P); }

  function letIn(P) {
    clearTimeout(P.holdT); P.holdT = 0;
    if (P.inOk || P.st !== 'open') return;
    P.inOk = true;
    const l = P.held; P.held = [];
    for (const env of l) quiet(receive(env, P.id));
  }
  /** gl:rtc from a friend whose session was checked. hostTab: the tab that hosts my garden. */
  async function heard(id, b, { offers, hostTab = '' }) {
    if (!await allowed(id)) return;
    const P = get(id, offers);
    if (b.e === 'hi') {
      P.cap = true; P.ver = b.d === '2' ? 2 : 1;
      if (offers) { P.next = 0; P.fails = 0; look(id, true); } else { quiet(signal(id, HI)); sayFast(P); }
      return;
    }
    if (b.e === 'ping') { if (b.i) quiet(signal(id, { e: 'pong', i: b.i })); return; }
    if (b.e === 'pong') { if (b.i && b.i === P.pingI) { P.pingI = ''; const d = now() - P.pingAt; P.relay = P.relay ? Math.round(P.relay * 0.6 + d * 0.4) : d; sayRoad(P); } return; }
    if (b.e === 'offer') {
      if (offers || !b.i || !b.d) return;
      if (P.st !== 'idle') { const was = P.st; reset(P, false); if (was === 'open') onDown(id); }
      if (!hostTab) { quiet(signal(id, { e: 'down', i: b.i })); return; }
      P.cap = true; P.i = b.i; P.tab = hostTab; P.st = 'try'; P.tryAt = now();
      ask(P, 'offer', { d: b.d, ice: ice(), v: P.ver });
      return;
    }
    if (!b.i || b.i !== P.i || P.st === 'idle') return;
    if (b.e === 'answer') { if (offers && P.st === 'try' && P.tab && b.d) tellPage(P, 'answer', { d: b.d }); return; }
    if (b.e === 'more') { if (b.d) tellPage(P, 'more', { d: b.d }); return; }
    if (b.e === 'over') { P.overIn = b.i; letIn(P); return; }
    if (b.e === 'down') fail(P, { tell: false });
  }
  /** What a page says. {own: false}: this attempt is not that tab's (another tab has it, it is over, this server restarted): it closes its end. */
  async function page({ tab, e, f, i, d, l, rtt, why }) {
    const P = peers.get(f);
    if (e === 'net' || e === 'again') { if (e === 'net') onQuiet(f); wake(f); return { own: true }; }
    if (P && e === 'down' && i && P.lastI === i && P.why.endsWith('page said nothing') && WHY_RE.test(why || '')) { P.lastI = ''; P.why = P.why.replace('page said nothing', why); if (stats.rtcWhy) stats.rtcWhy[stats.rtcWhy.length - 1] = P.why; sayRoad(P); return { own: false }; }
    if (!P || !i || P.i !== i || P.st === 'idle' || !tab || (P.tab && P.tab !== tab)) return { own: false };
    P.ack = true;
    if (e === 'got') { if (!P.tab) P.tab = tab; return { own: true }; }
    if (e === 'more') { if (d && P.ver >= 2) quiet(signal(f, { e, i, d })); return { own: true }; }
    if (e === 'offer' || e === 'answer') {
      if (P.st !== 'try' || P.offers !== (e === 'offer') || !d) return { own: false };
      P.tab = tab;
      const r = await signal(f, { e, i, d });
      if (!(r && r.sent) && P.i === i) fail(P, { tell: false, why: 'could not be sent' });
      return { own: P.i === i };
    }
    if (P.tab !== tab) { if (e === 'down' && !P.tab) fail(P, { tell: false, pageKnows: true, why }); return { own: false }; }
    P.beat = now();
    if (e === 'open') {
      if (P.st !== 'try') return { own: true };
      P.st = 'open'; P.openAt = now(); P.was = true; P.quiet = false;
      stats.rtcOpen = (stats.rtcOpen || 0) + 1;
      if (P.overIn === i) letIn(P);
      else { P.holdT = setTimeout(() => letIn(P), RTC.holdMs); if (P.holdT.unref) P.holdT.unref(); }
      quiet(signal(f, { e: 'over', i }));
      quiet(turn(f, () => { if (P.i === i && P.st === 'open') { P.out = true; sayFast(P); sayRoad(P); onUp(f); } }));
      return { own: true };
    }
    if (e === 'in') {
      for (const env of Array.isArray(l) ? l.slice(0, 64) : []) {
        stats.rtcIn = (stats.rtcIn || 0) + 1;
        if (P.st === 'open' && P.inOk) quiet(receive(env, f));
        else if (P.held.length < RTC.holdMax) P.held.push(env);   // (their "over" is still on the other road, or my page has not said "open" yet)
      }
      return { own: true };
    }
    if (e === 'beat') { if (Number.isFinite(rtt) && rtt >= 0) P.rtt = Math.min(60000, Math.round(rtt)); return { own: true }; }
    if (e === 'quiet' || e === 'back') { const q = e === 'quiet'; if (P.st === 'open' && P.quiet !== q) { P.quiet = q; if (q) { stats.rtcQuiet = (stats.rtcQuiet || 0) + 1; onQuiet(f); } sayFast(P); } return { own: true }; }
    if (e === 'down') fail(P, { pageKnows: true, why });
    return { own: false };
  }
  /** Try now, whatever went before: somebody asked, a network changed, or a page that carries it is here (again). The host asks the visitor, who offers. */
  function wake(id) {
    for (const P of id ? [peers.get(id)] : [...peers.values()].filter(q => !q.offers)) {   // (no id: everybody visiting me)
      if (!P || P.st !== 'idle') continue;
      P.fails = 0; P.next = 0; P.hiN = 0;
      if (P.offers) look(P.id, true); else quiet(Promise.resolve(allowed(P.id)).then((ok) => ok && signal(P.id, HI)));
    }
  }
  return {
    look, wake, recheck, heard, page, drop, close, fast,
    has: (id) => { const P = peers.get(id); return !!P && P.st === 'open' && P.out; },
    /** The relay's road is new: a channel that is quiet can be given a new way now (what the pages said about it before may have gone with the old road). */
    mend(id) { for (const P of id ? [peers.get(id)] : [...peers.values()]) if (P && P.st === 'open' && P.quiet) tellPage(P, 'mend'); },
    /** They miss what went into the channel a while ago: by the other road for a moment. */
    aside(id) { const P = peers.get(id); if (P && P.st === 'open') P.asideTo = now() + RTC.asideMs; },
    /** loose: only the newest matters, so it may be lost or come out of turn (a step of a walk). other: the relay is open to them, which carries it while the channel is quiet (it may overtake what is in the channel: every word has a number). twice: by both channels, whichever comes first (one lost packet holds up the sure one for a second). */
    send(id, env, loose, other, twice) { const P = peers.get(id); if (!P || P.st !== 'open' || !P.out || (other && still(P))) return false; stats.rtcOut = (stats.rtcOut || 0) + 1; tellPage(P, 'env', { env, ...(loose ? { u: 1 } : twice ? { d: 1 } : {}) }); return true; },
    /** The page that carried these is going (a reload, another tab took over). */
    pageGone(offers) { for (const P of [...peers.values()]) if (P.offers === offers && P.st !== 'idle') fail(P); },
    keep(ids) { for (const id of [...peers.keys()]) if (!ids.has(id)) drop(id); },
    view: () => [...peers.values()].map(viewOf),
  };
}
