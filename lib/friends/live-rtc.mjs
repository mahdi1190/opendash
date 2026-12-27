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
//   gl:rtc e:  hi      I can do this (an older app drops the kind and nothing else happens)
//              offer / answer   {i: the attempt, d: the page's session description}
//              over    everything after this comes by the channel: what came by it earlier is held until this arrives, so nothing overtakes
//              down    this attempt is over
//   page e:    start, offer, answer, env, close, fast   (server -> page, on /api/events, with the tab they are for)
//              offer, answer, open, in, beat, down      (page -> server, POST /api/garden-live/rtc)

export const RTC = Object.freeze({
  tryMs: 20000, beatMs: 20000, holdMs: 4000, holdMax: 300, goodMs: 30000,
  hiGaps: [8000, 30000, 120000], again: 3000, gaps: [15000, 60000, 300000, 900000],
});

/**
 * signal(id, body) sends gl:rtc in that friend's session; turn(id, fn) runs fn after what is already on its way to them;
 * receive(env, id) is the engine's; emit(ev) reaches the open tabs; allowed(id) -> may we connect directly (both sides see an address);
 * isDirect(id): a TCP link is open (it is as good: no channel then); onUp(id) / onDown(id): the road changed.
 */
export function createRtc({ signal, turn, receive, emit, allowed, isDirect = () => false, ice = () => [], newId, now = Date.now, stats = {}, onUp = () => {}, onDown = () => {} }) {
  const peers = new Map();
  const quiet = (p) => Promise.resolve(p).catch(() => {});
  const get = (id, offers) => {
    let P = peers.get(id);
    if (!P || P.offers !== offers) { if (P) drop(id); P = { id, offers, i: '', tab: '', st: 'idle', cap: false, hiN: 0, next: 0, fails: 0, tryAt: 0, openAt: 0, beat: 0, out: false, inOk: false, held: [], holdT: 0, rtt: 0, fast: false }; peers.set(id, P); }
    return P;
  };
  const tellPage = (P, e, more = {}) => emit({ k: 'rtc', e, f: P.id, i: P.i, ...(P.tab ? { tab: P.tab } : {}), ...more });
  const fast = (id) => { const P = peers.get(id); return !!P && ((P.st === 'open' && P.out) || (P.cap && isDirect(id))); };
  function sayFast(P, force) { const on = fast(P.id); if (on !== P.fast || (force && on)) { P.fast = on; emit({ k: 'rtc', e: 'fast', f: P.id, on }); } }

  /** Back to idle. The page is told unless it was the one that said so. */
  function reset(P, pageKnows) {
    const was = P.st, wasOut = P.out;
    clearTimeout(P.holdT); P.holdT = 0; P.held = []; P.out = false; P.inOk = false; P.st = 'idle';
    if (!pageKnows && P.i) tellPage(P, 'close');
    P.i = ''; P.tab = ''; P.rtt = 0;
    if (was === 'open' && now() - P.openAt >= RTC.goodMs) { P.fails = 0; P.next = now() + RTC.again; }
    else if (was !== 'idle') { P.next = now() + RTC.gaps[Math.min(P.fails, RTC.gaps.length - 1)]; P.fails++; }
    sayFast(P);
    return wasOut;
  }
  /** This attempt, or the open channel, is over. tell: the friend hears it (by the other road). */
  function fail(P, { tell = true, pageKnows = false } = {}) {
    if (P.st === 'idle') return;
    const i = P.i, was = P.st;
    stats[was === 'open' ? 'rtcDown' : 'rtcFailed'] = (stats[was === 'open' ? 'rtcDown' : 'rtcFailed'] || 0) + 1;
    reset(P, pageKnows);
    if (tell) quiet(signal(P.id, { e: 'down', i }));
    if (was === 'open') onDown(P.id);
  }
  /** The road under this visit is being laid again: the channel goes too, and is tried again later. */
  function close(id) { const P = peers.get(id); if (P && P.st !== 'idle') reset(P, false); }
  /** The visit is over: nothing is said to anybody but the page. */
  function drop(id) { const P = peers.get(id); if (!P) return; if (P.st !== 'idle') reset(P, false); P.cap = false; sayFast(P); peers.delete(id); }

  /** Called when a visit goes live and on every tick, for everybody here. offers: I am the visitor. */
  function look(id, offers) {
    const P = get(id, offers), t = now();
    if (P.st === 'try' && t - P.tryAt > RTC.tryMs) fail(P);
    else if (P.st === 'open' && t - P.beat > RTC.beatMs) fail(P);   // (the page went without a word)
    sayFast(P, true);
    if (P.st !== 'idle' || t < P.next || P.asking) return;
    P.asking = true;
    quiet(Promise.resolve(allowed(id)).then((ok) => {
      if (!ok || peers.get(id) !== P || P.st !== 'idle') return;
      if (!P.offers) return;
      if (!P.cap) {
        if (P.hiN >= RTC.hiGaps.length) { P.next = Infinity; return; }
        P.next = now() + RTC.hiGaps[P.hiN++];
        quiet(signal(id, { e: 'hi' }));
        return;
      }
      if (isDirect(id)) return;
      P.i = newId(); P.tab = ''; P.st = 'try'; P.tryAt = now();
      stats.rtcTried = (stats.rtcTried || 0) + 1;
      tellPage(P, 'start', { ice: ice() });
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
      P.cap = true;
      if (offers) { P.next = 0; look(id, true); } else { quiet(signal(id, { e: 'hi' })); sayFast(P); }
      return;
    }
    if (b.e === 'offer') {
      if (offers || !b.i || !b.d) return;
      if (P.st !== 'idle') { const was = P.st; reset(P, false); if (was === 'open') onDown(id); }
      if (!hostTab) { quiet(signal(id, { e: 'down', i: b.i })); return; }
      P.cap = true; P.i = b.i; P.tab = hostTab; P.st = 'try'; P.tryAt = now();
      tellPage(P, 'offer', { d: b.d, ice: ice() });
      return;
    }
    if (!b.i || b.i !== P.i || P.st === 'idle') return;
    if (b.e === 'answer') { if (offers && P.st === 'try' && P.tab && b.d) tellPage(P, 'answer', { d: b.d }); return; }
    if (b.e === 'over') { P.overIn = b.i; letIn(P); return; }
    if (b.e === 'down') fail(P, { tell: false });
  }
  /** What a page says. {own: false}: this attempt is not that tab's (another tab has it, it is over, this server restarted): it closes its end. */
  async function page({ tab, e, f, i, d, l, rtt }) {
    const P = peers.get(f);
    if (!P || !i || P.i !== i || P.st === 'idle' || !tab || (P.tab && P.tab !== tab)) return { own: false };
    if (e === 'offer' || e === 'answer') {
      if (P.st !== 'try' || P.offers !== (e === 'offer') || !d) return { own: false };
      P.tab = tab;
      const r = await signal(f, { e, i, d });
      if (!(r && r.sent) && P.i === i) fail(P, { tell: false });
      return { own: P.i === i };
    }
    if (P.tab !== tab) { if (e === 'down' && !P.tab) fail(P, { tell: false, pageKnows: true }); return { own: false }; }
    P.beat = now();
    if (e === 'open') {
      if (P.st !== 'try') return { own: true };
      P.st = 'open'; P.openAt = now();
      stats.rtcOpen = (stats.rtcOpen || 0) + 1;
      if (P.overIn === i) letIn(P);
      else { P.holdT = setTimeout(() => letIn(P), RTC.holdMs); if (P.holdT.unref) P.holdT.unref(); }
      quiet(signal(f, { e: 'over', i }));
      quiet(turn(f, () => { if (P.i === i && P.st === 'open') { P.out = true; sayFast(P); onUp(f); } }));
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
    if (e === 'down') fail(P, { pageKnows: true });
    return { own: false };
  }
  return {
    look, recheck, heard, page, drop, close, fast,
    has: (id) => { const P = peers.get(id); return !!P && P.st === 'open' && P.out; },
    /** loose: only the newest matters, so it may be lost or come out of turn (a step of a walk). */
    send(id, env, loose) { const P = peers.get(id); if (!P || P.st !== 'open' || !P.out) return false; stats.rtcOut = (stats.rtcOut || 0) + 1; tellPage(P, 'env', { env, ...(loose ? { u: 1 } : {}) }); return true; },
    /** The page that carried these is going (a reload, another tab took over). */
    pageGone(offers) { for (const P of [...peers.values()]) if (P.offers === offers && P.st !== 'idle') fail(P); },
    keep(ids) { for (const id of [...peers.keys()]) if (!ids.has(id)) drop(id); },
    view: () => [...peers.values()].map(P => ({ f: P.id, st: P.st, on: P.st === 'open' && P.out, rtt: P.rtt, fails: P.fails })),
  };
}
