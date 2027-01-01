/* ============================================================
   PLAYING TOGETHER, page to page (docs/dev/GARDEN_TOGETHER.md section 4; the server's half is lib/friends/live-rtc.mjs).
   Two pages in one garden open a WebRTC data channel, so what they say need not go round by the relay. This page is only the wire: this
   computer's server hands it envelopes already sealed for the friend, and it hands theirs back unopened. Nothing here reads a message.

     gardenRtcEvent(ev)     ev.e: start, offer, answer, more, env, close, fast, road (from 94-garden-live-1core.js gardenLiveOnEvent)
     gardenRtcFast(f)       may walks go often? With no f: to anybody here
     gardenRtcInfo()        [{f, open, rtt}], for checks
     gardenRoad(f)          {on, st, ms, text, note}: the road to them and how long a word takes, for the sign (94-garden-live-8sync.js _glyPaint)
   Two channels: r keeps order and loses nothing; u is for the steps of a walk, where only the newest matters. One packet lost holds up everything in r
   for a second, so what is small enough for one packet goes by u as well (ev.d): the first copy counts, the other is dropped by its id at their server.
   The offer goes at once and the addresses follow as they are found ("more", to a friend whose app takes them: ev.v 2); an older one gets one
   message with all of them. A channel that goes quiet, or a network that changed, gets a new way there (ICE restart) without being closed.
   Quiet for a moment (a stop of either page, a gap in the line): the channel is kept, and what is said goes by the relay until it is heard
   again ("quiet", "back" to the server). It used to go on into the silent channel for nine seconds, then the channel was thrown away.
   ============================================================ */
const _GLPTP = Object.freeze({ gatherMs: 2500, afterMs: 600, moreMs: 60, moreMax: 24, guess: 8, tickMs: 500, pingMs: 2000, asideMs: 1200, ownMs: 1500, deadMs: 45000, quietMs: 3200, mendMs: 4000, mendSoonMs: 900, saySilentMs: 2500, beatMs: 5000, sayMs: 6000, sayTries: 5, stuck: 1024 * 1024, late: 16 * 1024, twice: 1150, sdp: 2600, inMax: 600, batch: 24, batchBytes: 48 * 1024 });
const _glptp = { by: new Map(), fast: new Set(), road: new Map() };   // friend id -> the channel to them; road: what the server last said of it
function gardenRtcFast(f) { return f === undefined ? _glptp.fast.size > 0 : _glptp.fast.has(f); }
function gardenRtcInfo() { return [..._glptp.by.values()].map(C => ({ f: C.f, open: C.open, rtt: C.rtt })); }
/** The road to a friend (with no f: the slowest of everybody's here): {f, on, st, ms, text, note}, or null when nobody is here. ms is there and back. */
function gardenRoad(f) {
  const who = f ? [f] : _gll.role === 'visit' ? [_glv.fid] : [...new Set([..._gll.actors.values()].map(A => A.f).filter(Boolean))];
  let out = null;
  for (const id of who) {
    const R = _glptp.road.get(id) || {}, C = _glptp.by.get(id), mute = !!(C && C.open && C.quiet && Date.now() - C.heard > _GLPTP.saySilentMs), on = !!((R.on && !mute) || R.direct),   // clock-ok: how long the channel has been silent
      first = String((typeof _gscFirst === 'function' && _gscFirst(id)) || 'your friend');
    const ms = R.on && !mute ? (C && C.rtt) || 0 : R.direct ? 0 : R.relay || (_gll.role === 'visit' && typeof _ow !== 'undefined' && _ow.known && _ow.rtt) || 0;
    const q = { f: id, on, st: mute ? 'try' : R.st || 'idle', ms: ms < 100 ? Math.round(ms) : Math.round(ms / 10) * 10, note: on ? 'Your two computers talk straight to each other.' : mute ? 'The direct connection went quiet: a computer went to sleep, or changed its network. A new way is being looked for, by itself.' : gardenRoadWhy(R, first) };
    q.text = mute && !on && !(Date.now() - (_gll.wordAt || 0) < _GLPTP.saySilentMs) ? 'Reconnecting…' :   // clock-ok: does the relay carry them meanwhile
      (on ? 'Direct' : 'Through the relay') + (q.ms ? ', ' + q.ms + ' ms' : '');
    if (!out || (out.on && !q.on) || (out.on === q.on && q.ms > out.ms)) out = q;
  }
  return out;
}
/** Why it is not direct, for a person: from the kinds of addresses each side had. */
function gardenRoadWhy(R, first) {
  const w = String(R.why || ''), m = /me ([a-z0-9+ ]+), they ([a-z0-9+ ]+), came to ([a-z]+)/.exec(w), net = (s) => /net[46]/.test(s);
  if (!R.able) return `Everything goes through the relay. A direct connection needs “Connect directly” switched on for both of you (Settings, Friends) and an up-to-date Freeflo at ${first}’s.`;
  if (R.st === 'try' && !w) return 'Looking for a direct way…';
  if (/this browser cannot/.test(w)) return 'This browser cannot make direct connections. Everything goes through the relay.';
  if (!m) return w ? 'The direct connection did not answer in time. Everything goes through the relay, and it is tried again by itself.' : 'Everything goes through the relay for now.';
  if (!net(m[1])) return 'This computer could not find its way out for a direct connection: a VPN, a firewall or a work network may be in the way.';
  if (m[2] === 'no answer') return `${first}’s computer did not answer in time. It is tried again by itself.`;
  if (!net(m[2])) return `${first}’s computer could not find its way out for a direct connection: a VPN, a firewall or a work or phone network there may be in the way.`;
  if (/^was open/.test(w)) return 'The direct connection was lost. It is tried again by itself.';
  return `The two routers did not let each other in. A phone’s hotspot, a VPN or a strict router on either side does that. It is tried again by itself.`;
}
/** "Try again": now, whatever went before. */
function gardenRoadAgain() { const f = _gll.role === 'visit' ? [_glv.fid] : [...new Set([..._gll.actors.values()].map(A => A.f).filter(Boolean))]; for (const id of f) if (id && !_glptp.by.has(id)) _glptpSay({ f: id, i: '' }, 'again').catch(() => {}); }
function _glptpSay(C, e, more) { return _gllApi('/api/garden-live/rtc', { tab: _GLL_TAB, e, f: C.f, i: C.i, ...(more || {}) }); }

function gardenRtcEvent(ev) {
  if (ev.tab && ev.tab !== _GLL_TAB) return;   // (another tab's)
  if (ev.e === 'fast') { if (ev.on) _glptp.fast.add(ev.f); else _glptp.fast.delete(ev.f); return; }
  if (ev.e === 'road') { const was = _glptp.road.get(ev.f); _glptp.road.set(ev.f, ev); if (was && was.on && !ev.on && typeof gardenLookOver === 'function') gardenLookOver('link', 0); if (typeof _glyPaint === 'function') _glyPaint(true); return; }
  const C = _glptp.by.get(ev.f);
  if (ev.e === 'env') { if (C && C.i === ev.i) _glptpOut(C, ev); return; }
  if (ev.e === 'close') { if (C && (!ev.i || C.i === ev.i)) { if (!C.open) _glptpSay(C, 'down', { why: _glptpWhy(C) }).catch(() => {}); _glptpClose(C); } return; }   // (their side gave up first: what this one saw is worth keeping)
  if (ev.e === 'answer') { if (C && C.i === ev.i) _glptpTheirs(C, _glptpUnpack(ev.d, 'answer')).catch(() => _glptpFail(C)); return; }
  if (ev.e === 'mend') { if (C && C.i === ev.i && C.quiet) _glptpMend(C, true); return; }   // (the relay's road is new: what was said about a new way before may have gone with the old one)
  if (ev.e === 'more') { if (C && C.i === ev.i) _glptpMoreIn(C, ev.d).catch(() => { /* what they said is no use: the rest may be */ }); return; }
  const mine = ev.e === 'start' ? _gll.role === 'visit' && _glv.fid === ev.f : ev.e === 'offer' && _gll.role === 'host' && _glh.on;
  if (!mine || (C && C.i === ev.i)) return;   // (it is said again until this page answers)
  if (C) _glptpClose(C);
  _glptpOpen(ev).catch(() => { const now = _glptp.by.get(ev.f); if (now && now.i === ev.i) _glptpFail(now); else if (!now) _glptpSay({ f: ev.f, i: ev.i }, 'down', { why: 'this browser cannot' }).catch(() => {}); });
}
async function _glptpOpen(ev) {
  const pc = new RTCPeerConnection({ iceServers: Array.isArray(ev.ice) ? ev.ice : [] });   // (a browser without it throws: the relay goes on)
  const C = { f: ev.f, i: ev.i, pc, v: ev.v === 2 ? 2 : 1, offers: ev.e === 'start', r: null, u: null, open: false, gone: false, at: Date.now(), heard: Date.now(), beatAt: 0, mendAt: 0, tickAt: 0, pingAt: 0, quiet: false, rtt: 0, t: 0, inq: [], busy: false, say: [], mine: [], theirs: [], out: [], outT: 0, sent: false, known: false, wait: [], best: 'new' };   // clock-ok: when they were last heard
  _glptp.by.set(C.f, C);
  _glptpSay(C, 'got').catch(() => {});
  C.r = pc.createDataChannel('r', { negotiated: true, id: 0 });
  C.u = pc.createDataChannel('u', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 });
  const up = () => {
    if (C.gone || C.open || C.r.readyState !== 'open' || C.u.readyState !== 'open') return;
    C.open = true; C.heard = Date.now();   // clock-ok: as above
    C.say.push('open'); _glptpPump(C);
    C.t = setInterval(() => _glptpTick(C), _GLPTP.tickMs); _glptpTick(C);
  };
  for (const ch of [C.r, C.u]) { ch.onopen = up; ch.onclose = () => _glptpFail(C); ch.onmessage = (m) => _glptpIn(C, m.data); }
  pc.onicecandidate = (e) => { if (e.candidate && e.candidate.candidate) { C.mine.push(e.candidate.candidate); if (C.v === 2 && !/ tcp /i.test(e.candidate.candidate)) _glptpMore(C, { c: [e.candidate.candidate] }); } };
  pc.oniceconnectionstatechange = () => { const s = pc.iceConnectionState; if (s !== 'closed' && s !== 'disconnected' && s !== 'failed') C.best = s; if (s === 'disconnected' && C.open) _glptpMend(C); };
  pc.onconnectionstatechange = () => { const s = pc.connectionState; if (s === 'closed' || (s === 'failed' && !(C.open && C.v === 2 && Date.now() - C.heard < _GLPTP.deadMs))) _glptpFail(C); };   // clock-ok: as above
  if (ev.e === 'offer') { await _glptpTheirs(C, _glptpUnpack(ev.d, 'offer')); await pc.setLocalDescription(await pc.createAnswer()); }
  else await pc.setLocalDescription(await pc.createOffer());
  if (C.v !== 2) await _glptpGather(pc);
  if (C.gone) return;
  const r = await _glptpSay(C, ev.e === 'offer' ? 'answer' : 'offer', { d: _glptpPack(pc.localDescription.sdp) });
  if (!r || r.own === false) { _glptpClose(C); return; }   // (another tab was first)
  C.sent = true; _glptpMoreGo(C);
}
/** Their description is in: what came of theirs before it can be used now. */
async function _glptpTheirs(C, d) {
  await C.pc.setRemoteDescription(d);
  C.known = true;
  for (const m of String(d.sdp).matchAll(/^a=(candidate:.*)$/gm)) if (C.theirs.length < 40) C.theirs.push(m[1].trim());
  for (const c of C.wait.splice(0)) _glptpTry(C, c);
  _glptpGuess(C);
}
/** Some routers give every road a port of its own (their outside port is not the one inside): the one they will use to here is mostly one of the next few. Those are tried too, after the real ones. */
function _glptpGuess(C) {
  if (C.guessed) return;
  const l = C.theirs.map(c => c.split(' ')), inside = new Set(l.filter(q => q[7] === 'host').map(q => q[5])), q = l.find(x => x[7] === 'srflx' && /^\d+\.\d+\.\d+\.\d+$/.test(x[4]));
  if (!q || !inside.size || inside.has(q[5])) return;
  C.guessed = true;
  for (let k = 1; k <= _GLPTP.guess; k++) if (Number(q[5]) + k < 65536) C.pc.addIceCandidate({ candidate: `candidate:${900 + k} 1 udp ${1000 - k} ${q[4]} ${Number(q[5]) + k} typ srflx raddr 0.0.0.0 rport 0`, sdpMid: '0', sdpMLineIndex: 0 }).catch(() => { /* a guess */ });
}
function _glptpTry(C, c) { if (C.theirs.length >= 40) return; C.theirs.push(c); C.pc.addIceCandidate({ candidate: c, sdpMid: '0', sdpMLineIndex: 0 }).catch(() => { /* one of a kind this browser has no use for */ }); }
/** To their page, beside the channel: c, addresses found since; o and a, a new way there (offer and answer); r, "please offer one". What is found close together goes together. */
function _glptpMore(C, o) {
  if (C.gone || C.v !== 2) return;
  C.out.push(o);
  if (C.sent && !C.outT) C.outT = setTimeout(() => _glptpMoreGo(C), _GLPTP.moreMs);
}
function _glptpMoreGo(C) {
  clearTimeout(C.outT); C.outT = 0;
  if (C.gone || !C.out.length) return;
  const o = {}, c = [];
  while (C.out.length && c.length < 8) { const q = C.out[0]; if ((q.o || q.a) && (o.o || o.a)) break; C.out.shift(); if (q.c) c.push(...q.c); else Object.assign(o, q); }
  if (c.length) o.c = c;
  _glptpSay(C, 'more', { d: btoa(JSON.stringify(o)) }).then((r) => { if (r && r.own === false) _glptpClose(C); }).catch(() => {});
  if (C.out.length) C.outT = setTimeout(() => _glptpMoreGo(C), _GLPTP.moreMs);
}
async function _glptpMoreIn(C, d) {
  const o = JSON.parse(atob(String(d || '')));
  if (!o || typeof o !== 'object') return;
  if (typeof o.o === 'string' && !C.offers) { await _glptpTheirs(C, { type: 'offer', sdp: o.o }); await C.pc.setLocalDescription(await C.pc.createAnswer()); _glptpMore(C, { a: _glptpBare(C.pc.localDescription.sdp) }); }
  if (typeof o.a === 'string' && C.offers && C.pc.signalingState === 'have-local-offer') await _glptpTheirs(C, { type: 'answer', sdp: o.a });
  for (const c of Array.isArray(o.c) ? o.c.slice(0, 8) : []) if (typeof c === 'string' && c.length < 300 && /^candidate:/.test(c)) { if (C.known) _glptpTry(C, c); else if (C.wait.length < _GLPTP.moreMax) C.wait.push(c); }
  if (C.known) _glptpGuess(C);
  if (o.r === 1 && C.offers) _glptpMend(C, true);
}
/** The channel is quiet, or this computer is on another network now: look for a new way to the same page. The visitor offers it, the host asks for it. */
function _glptpMend(C, soon) {
  const t = Date.now();   // clock-ok: spacing
  if (C.gone || !C.open || C.v !== 2 || t - C.mendAt < (soon ? _GLPTP.mendSoonMs : _GLPTP.mendMs)) return;
  C.mendAt = t; C.mends = (C.mends || 0) + 1;
  if (!C.offers) { _glptpMore(C, { r: 1 }); return; }
  (async () => { await C.pc.setLocalDescription(await C.pc.createOffer({ iceRestart: true })); _glptpMore(C, { o: _glptpBare(C.pc.localDescription.sdp) }); })().catch(() => { /* the silence ends it */ });
}
const _glptpBare = (sdp) => String(sdp).split(/\r?\n/).filter(x => x && !x.startsWith('a=candidate:')).join('\r\n') + '\r\n';
/** For an older app: the addresses this computer can be reached at, all in one message: until they are all known, or a moment after the first the router gives. */
function _glptpGather(pc) {
  return new Promise((res) => {
    if (pc.iceGatheringState === 'complete') { res(); return; }
    let t = setTimeout(res, _GLPTP.gatherMs);
    pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } });
    pc.addEventListener('icecandidate', (e) => { if (e.candidate && / typ srflx /.test(e.candidate.candidate)) { clearTimeout(t); t = setTimeout(res, _GLPTP.afterMs); } });
  });
}
/** One line on the wire. TCP addresses are no use here, and when there are too many the ones a router gave stay. */
function _glptpPack(sdp) {
  let l = String(sdp).split(/\r?\n/).filter(x => x && !/^a=candidate:\S+ \d+ tcp /i.test(x));
  const size = () => l.reduce((n, x) => n + x.length + 1, 0);
  while (size() > _GLPTP.sdp) { let i = l.findLastIndex(x => /^a=candidate:.* typ host/.test(x)); if (i < 0) i = l.findLastIndex(x => x.startsWith('a=candidate:')); if (i < 0) break; l.splice(i, 1); }
  return btoa(l.join('\n'));
}
function _glptpUnpack(d, type) { return { type, sdp: atob(String(d || '')).split('\n').join('\r\n') + '\r\n' }; }

function _glptpTick(C) {
  if (C.gone) return;
  const t = Date.now();   // clock-ok: when they were last heard
  if (C.tickAt && t - C.tickAt > _GLPTP.ownMs) C.heard = t;   // (it was this page that stood still: what they said meanwhile is still waiting to be read)
  C.tickAt = t;
  if (!C.quiet && t - C.heard > _GLPTP.asideMs) { C.quiet = true; C.quietAt = C.heard; C.say.push('quiet'); _glptpPump(C); }
  if (t - C.heard > _GLPTP.deadMs) { _glptpFail(C); return; }
  if (t - C.heard > _GLPTP.quietMs) _glptpMend(C);
  if (t - C.pingAt >= _GLPTP.pingMs || t - C.heard > _GLPTP.tickMs * .8) { C.pingAt = t; try { C.u.send('p' + Math.round(performance.now())); } catch (e) { /* the next one, or it is dead */ } }
  if (t - C.beatAt >= _GLPTP.beatMs) { C.beatAt = t; C.say.push('beat'); _glptpPump(C); }
}
function _glptpOut(C, ev) {
  if (C.gone || C.r.readyState !== 'open') return;
  try {
    if (ev.u) { if (C.u.readyState === 'open' && C.u.bufferedAmount < _GLPTP.late) C.u.send(JSON.stringify(ev.env)); return; }
    if (C.r.bufferedAmount > _GLPTP.stuck) { _glptpFail(C); return; }
    const s = JSON.stringify(ev.env); if (ev.d && s.length <= _GLPTP.twice && C.u.readyState === 'open' && C.u.bufferedAmount < _GLPTP.late) try { C.u.send(s); } catch (e) { /* the sure one goes */ }
    C.r.send(s);
  } catch (e) { _glptpFail(C); }
}
function _glptpIn(C, s) {
  if (C.gone || typeof s !== 'string' || s.length > 32 * 1024) return;
  C.heard = Date.now();   // clock-ok: as above
  if (C.quiet) { const ms = C.heard - C.quietAt; C.quiet = false; C.say.push('back'); _glptpPump(C); if (ms > 3000 && typeof gardenLookOver === 'function') gardenLookOver('line', ms); }
  if (s[0] === 'p') { try { C.u.send('q' + s.slice(1, 16)); } catch (e) { /* they ask again */ } return; }
  if (s[0] === 'q') { const d = performance.now() - Number(s.slice(1)); if (d >= 0 && d < 60000) C.rtt = C.rtt ? C.rtt * 0.7 + d * 0.3 : d; return; }
  if (C.inq.length >= _GLPTP.inMax) return;
  try { C.inq.push([JSON.parse(s), s.length]); } catch (e) { return; }
  _glptpPump(C);
}
/** One request, asked again when there was no answer (a busy moment): one that failed used to end a channel that was well. What the server gets twice it knows by its number. A refusal is an answer: that letter is dropped, and what was in it is asked for again. */
async function _glptpTell(C, e, more) {
  for (let n = 1; ; n++) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), _GLPTP.sayMs);
    try { return await _gllApi('/api/garden-live/rtc', { tab: _GLL_TAB, e, f: C.f, i: C.i, ...(more || {}) }, { signal: stop.signal }); }
    catch (err) { if (err && err.status >= 400 && err.status < 500) return null; if (C.gone || n >= _GLPTP.sayTries) throw err; }
    finally { clearTimeout(t); }
    await new Promise(r => setTimeout(r, 120 * n));
  }
}
/** To this computer's server, in the order it came, one request at a time; what comes meanwhile goes together in the next. */
async function _glptpPump(C) {
  if (C.busy) return;
  C.busy = true;
  try {
    while (!C.gone && (C.say.length || C.inq.length)) {
      let r = null;
      if (C.say.length) { const e = C.say.shift(); r = await _glptpTell(C, e, e === 'beat' ? { rtt: C.rtt } : null); }
      else {
        const l = []; let n = 0;
        while (C.inq.length && l.length < _GLPTP.batch && (!l.length || n + C.inq[0][1] <= _GLPTP.batchBytes)) { const q = C.inq.shift(); l.push(q[0]); n += q[1]; }
        r = await _glptpTell(C, 'in', { l });
      }
      if (r && r.own === false) { _glptpClose(C); return; }   // (it is over there, or that server restarted)
    }
  } catch (e) { _glptpFail(C); } finally { C.busy = false; }
}
function _glptpFail(C) { if (C.gone) return; const why = _glptpWhy(C); _glptpClose(C); _glptpSay(C, 'down', { why }).catch(() => {}); }
/** Why, in a few words for the counts and the sign: the kinds of addresses each side had and how far it came. Never an address. */
function _glptpWhy(C) {
  const kinds = (l) => {
    const s = new Set(), hostPorts = new Set(), out = [];
    for (const c of l) { const q = c.split(' '); if (q[7] === 'host') hostPorts.add(q[5]); }
    for (const c of l) { const q = c.split(' '), six = String(q[4]).includes(':'); if (/tcp/i.test(q[2])) continue; if (q[7] === 'host') s.add(/\.local$/.test(q[4]) ? 'name' : six ? 'lan6' : 'lan4'); else if (q[7] === 'srflx') { s.add(six ? 'net6' : 'net4'); if (!six) s.add(hostPorts.has(q[5]) ? 'kept' : 'moved'); } else s.add('turn'); }
    for (const k of ['net4', 'kept', 'moved', 'net6', 'lan4', 'lan6', 'name', 'turn']) if (s.has(k)) out.push(k);
    return out.join('+') || 'none';
  };
  return `me ${kinds(C.mine)}, they ${C.known ? kinds(C.theirs) : 'no answer'}, came to ${C.open ? 'open' : C.best}`;
}
function _glptpClose(C, now) {
  if (C.gone) return;
  C.gone = true; C.open = false; clearInterval(C.t); clearTimeout(C.outT);
  if (_glptp.by.get(C.f) === C) _glptp.by.delete(C.f);
  // (a goodbye may be the last thing in it: a moment to go)
  const end = () => { try { C.pc.close(); } catch (e) { /* closed */ } };
  if (now) end(); else setTimeout(end, 400);
}
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') window.addEventListener('pagehide', () => { for (const C of [..._glptp.by.values()]) _glptpClose(C, true); });   // (their page sees it at once, not after the silence)
/** This computer is on another network now (wifi to cable, a VPN on or off, back from sleep): the channels that stand look for a new way, the others are tried now. */
function _glptpNet() {
  for (const C of _glptp.by.values()) { _glptpMend(C); _glptpSay(C, 'net').catch(() => {}); }   // (their server asks its socket to the relay as well: the new way is arranged over it)
  _glptpSeek();
}
/** No channel to somebody who had one, or may have one: try now, not when its turn comes. */
function _glptpSeek() {
  for (const f of _glptp.road.keys()) if (!_glptp.by.has(f)) _glptpSay({ f, i: '' }, 'net').catch(() => {});
}
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  let t = 0; const soon = () => { clearTimeout(t); t = setTimeout(_glptpNet, 700); };
  window.addEventListener('online', soon);
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) _glptpSeek(); });   // (back at the garden: straight on)
  try { if (navigator.connection && navigator.connection.addEventListener) { let was = navigator.connection.type; navigator.connection.addEventListener('change', () => { const k = navigator.connection.type; if (k !== was) { was = k; soon(); } }); } } catch (e) { /* not every browser says */ }
}
