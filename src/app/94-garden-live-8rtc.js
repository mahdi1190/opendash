/* ============================================================
   PLAYING TOGETHER, page to page (docs/dev/GARDEN_TOGETHER.md section 4; the server's half is lib/friends/live-rtc.mjs).
   Two pages in one garden open a WebRTC data channel, so what they say need not go round by the relay. This page is only the wire: this
   computer's server hands it envelopes already sealed for the friend, and it hands theirs back unopened. Nothing here reads a message.

     gardenRtcEvent(ev)     ev.e: start, offer, answer, env, close, fast (from 94-garden-live-1core.js gardenLiveOnEvent)
     gardenRtcFast(f)       may walks go often? With no f: to anybody here
     gardenRtcInfo()        [{f, open, rtt}], for checks
   Two channels: r keeps order and loses nothing; u is for the steps of a walk, where only the newest matters.
   ============================================================ */
const _GLPTP = Object.freeze({ gatherMs: 2500, afterMs: 150, pingMs: 2000, deadMs: 8000, beatMs: 5000, stuck: 1024 * 1024, late: 16 * 1024, sdp: 2600, inMax: 600, batch: 24, batchBytes: 48 * 1024 });
const _glptp = { by: new Map(), fast: new Set() };   // friend id -> the channel to them
function gardenRtcFast(f) { return f === undefined ? _glptp.fast.size > 0 : _glptp.fast.has(f); }
function gardenRtcInfo() { return [..._glptp.by.values()].map(C => ({ f: C.f, open: C.open, rtt: C.rtt })); }
function _glptpSay(C, e, more) { return _gllApi('/api/garden-live/rtc', { tab: _GLL_TAB, e, f: C.f, i: C.i, ...(more || {}) }); }

function gardenRtcEvent(ev) {
  if (ev.tab && ev.tab !== _GLL_TAB) return;   // (another tab's)
  if (ev.e === 'fast') { if (ev.on) _glptp.fast.add(ev.f); else _glptp.fast.delete(ev.f); return; }
  const C = _glptp.by.get(ev.f);
  if (ev.e === 'env') { if (C && C.i === ev.i) _glptpOut(C, ev); return; }
  if (ev.e === 'close') { if (C && (!ev.i || C.i === ev.i)) _glptpClose(C); return; }
  if (ev.e === 'answer') { if (C && C.i === ev.i) C.pc.setRemoteDescription(_glptpUnpack(ev.d, 'answer')).catch(() => _glptpFail(C)); return; }
  const mine = ev.e === 'start' ? _gll.role === 'visit' && _glv.fid === ev.f : ev.e === 'offer' && _gll.role === 'host' && _glh.on;
  if (!mine) return;
  if (C) _glptpClose(C);
  _glptpOpen(ev).catch(() => { const now = _glptp.by.get(ev.f); if (now && now.i === ev.i) _glptpFail(now); else if (!now) _glptpSay({ f: ev.f, i: ev.i }, 'down').catch(() => {}); });
}
async function _glptpOpen(ev) {
  const pc = new RTCPeerConnection({ iceServers: Array.isArray(ev.ice) ? ev.ice : [] });   // (a browser without it throws: the relay goes on)
  const C = { f: ev.f, i: ev.i, pc, r: null, u: null, open: false, gone: false, heard: Date.now(), beatAt: 0, rtt: 0, t: 0, inq: [], busy: false, say: [] };   // clock-ok: when they were last heard
  _glptp.by.set(C.f, C);
  C.r = pc.createDataChannel('r', { negotiated: true, id: 0 });
  C.u = pc.createDataChannel('u', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 });
  const up = () => {
    if (C.gone || C.open || C.r.readyState !== 'open' || C.u.readyState !== 'open') return;
    C.open = true; C.heard = Date.now();   // clock-ok: as above
    C.say.push('open'); _glptpPump(C);
    C.t = setInterval(() => _glptpTick(C), _GLPTP.pingMs); _glptpTick(C);
  };
  for (const ch of [C.r, C.u]) { ch.onopen = up; ch.onclose = () => _glptpFail(C); ch.onmessage = (m) => _glptpIn(C, m.data); }
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' || pc.connectionState === 'closed') _glptpFail(C); };
  if (ev.e === 'offer') { await pc.setRemoteDescription(_glptpUnpack(ev.d, 'offer')); await pc.setLocalDescription(await pc.createAnswer()); }
  else await pc.setLocalDescription(await pc.createOffer());
  await _glptpGather(pc);
  if (C.gone) return;
  const r = await _glptpSay(C, ev.e === 'offer' ? 'answer' : 'offer', { d: _glptpPack(pc.localDescription.sdp) });
  if (!r || r.own === false) _glptpClose(C);   // (another tab was first)
}
/** The addresses this computer can be reached at, all of them in one message: until they are all known, or a moment after the one the router gives. */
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
  if (t - C.heard > _GLPTP.deadMs) { _glptpFail(C); return; }
  try { C.u.send('p' + Math.round(performance.now())); } catch (e) { /* the next one, or it is dead */ }
  if (t - C.beatAt >= _GLPTP.beatMs) { C.beatAt = t; C.say.push('beat'); _glptpPump(C); }
}
function _glptpOut(C, ev) {
  if (C.gone || C.r.readyState !== 'open') return;
  try {
    if (ev.u) { if (C.u.readyState === 'open' && C.u.bufferedAmount < _GLPTP.late) C.u.send(JSON.stringify(ev.env)); return; }
    if (C.r.bufferedAmount > _GLPTP.stuck) { _glptpFail(C); return; }
    C.r.send(JSON.stringify(ev.env));
  } catch (e) { _glptpFail(C); }
}
function _glptpIn(C, s) {
  if (C.gone || typeof s !== 'string' || s.length > 32 * 1024) return;
  C.heard = Date.now();   // clock-ok: as above
  if (s[0] === 'p') { try { C.u.send('q' + s.slice(1, 16)); } catch (e) { /* they ask again */ } return; }
  if (s[0] === 'q') { const d = performance.now() - Number(s.slice(1)); if (d >= 0 && d < 60000) C.rtt = C.rtt ? C.rtt * 0.7 + d * 0.3 : d; return; }
  if (C.inq.length >= _GLPTP.inMax) return;
  try { C.inq.push([JSON.parse(s), s.length]); } catch (e) { return; }
  _glptpPump(C);
}
/** To this computer's server, in the order it came, one request at a time; what comes meanwhile goes together in the next. */
async function _glptpPump(C) {
  if (C.busy) return;
  C.busy = true;
  try {
    while (!C.gone && (C.say.length || C.inq.length)) {
      let r = null;
      if (C.say.length) { const e = C.say.shift(); r = await _glptpSay(C, e, e === 'beat' ? { rtt: C.rtt } : null); }
      else {
        const l = []; let n = 0;
        while (C.inq.length && l.length < _GLPTP.batch && (!l.length || n + C.inq[0][1] <= _GLPTP.batchBytes)) { const q = C.inq.shift(); l.push(q[0]); n += q[1]; }
        r = await _glptpSay(C, 'in', { l });
      }
      if (r && r.own === false) { _glptpClose(C); return; }   // (it is over there, or that server restarted)
    }
  } catch (e) { _glptpFail(C); } finally { C.busy = false; }
}
function _glptpFail(C) { if (C.gone) return; _glptpClose(C); _glptpSay(C, 'down').catch(() => {}); }
function _glptpClose(C, now) {
  if (C.gone) return;
  C.gone = true; C.open = false; clearInterval(C.t);
  if (_glptp.by.get(C.f) === C) _glptp.by.delete(C.f);
  // (a goodbye may be the last thing in it: a moment to go)
  const end = () => { try { C.pc.close(); } catch (e) { /* closed */ } };
  if (now) end(); else setTimeout(end, 400);
}
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') window.addEventListener('pagehide', () => { for (const C of [..._glptp.by.values()]) _glptpClose(C, true); });   // (their page sees it at once, not after the silence)
