#!/usr/bin/env node
// tools/bad-line.mjs: a bad line between two test pages that play together. Never part of the app, never for the live install.
//
//   node tools/bad-line.mjs [--relay 5796:5797] [--pages 10743,10761] [--control 5798] [--delay 80] [--jitter 30] [--loss 2] [--minutes 30]
//   node tools/bad-line.mjs say <what> [name=value ...]       to the one that runs (--control <port> when it is not 5798)
//
// Two roads lead from page to page, and it stands in both:
//   the relay     --relay LISTEN:REAL  (start tools/relay-local.mjs with --port REAL --public-host 127.0.0.1:LISTEN)  it listens where the two gardens think the relay is, and passes everything to the real local relay.
//                 A lost piece there is not lost but late (that is what TCP does with it), and what comes behind it waits.
//   the direct    --pages PORT,PORT    the debugging ports of the two browsers. Each address the pages give each other for their direct channel is
//   channel       swapped for a door of this tool, so every packet passes here, the browser's own signs of life as well. A lost packet is lost.
//                 Attach it BEFORE they meet: a channel that stands already is not moved (say drop makes a new one).
//
//   delay   ms, one way, page to page       jitter  ms, up to this much more       loss  per cent       side  a or b: only what that one sends
//   say set delay=80 jitter=30 loss=2 [road=relay|direct]     say clear
//   say set cut=20                                            so many per cent of the new connections to the relay end before a word has passed (100: nobody gets through)
//   say gap ms=3000 [road=relay|direct] [side=a]              nothing passes for so long (relay: held; direct: lost)
//   say hide page=a ms=20000                                  another tab in front of that page, then it again
//   say stop page=a ms=4000                                   that page does nothing at all for so long (a long stop of the game)
//   say drop                                                  both relay sockets are cut (they dial again by themselves)
//   say move                                                  both homes have another address now: every way that stands is dead for good and nobody is told (no goodbye, no error); new ones work
//   say stats                                                 what passed, was late, was lost
// In a program: import { Line, badLine } from './tools/bad-line.mjs' (Line: the same line for a bench, with a clock and dice of its own).
import net from 'node:net'; import dgram from 'node:dgram'; import http from 'node:http'; import os from 'node:os'; import { pathToFileURL } from 'node:url';

/** One direction of one road. put(size, go): go is called when it arrives, or never. sure: nothing is lost and the order stays (TCP): a lost piece comes `again` ms later and holds up the rest. */
export class Line {
  constructor({ delay = 0, jitter = 0, loss = 0, sure = false, again = 220, rnd = Math.random, now = () => performance.now(), later = setTimeout } = {}) { Object.assign(this, { delay, jitter, loss, sure, again, rnd, now, later, shutTo: 0, last: 0, n: 0, late: 0, lost: 0 }); }
  set(o) { for (const k of ['delay', 'jitter', 'loss']) if (Number.isFinite(+o[k])) this[k] = Math.max(0, +o[k]); }
  gap(ms) { this.shutTo = Math.max(this.shutTo, this.now() + ms); }
  put(go) {
    if (this.dead) { this.n++; this.lost++; return false; }
    const t = this.now(); this.n++; let wait = this.delay + this.jitter * this.rnd(); const gone = this.rnd() * 100 < this.loss, shut = t < this.shutTo;
    if (!this.sure) { if (gone || shut) { this.lost++; return false; } } else {
      if (gone) { wait += this.again + this.delay * 2; this.late++; } if (shut) wait += this.shutTo - t;
      this.last = Math.max(this.last, t + wait); wait = this.last - t; (this.row || (this.row = [])).push(go); go = () => this.row.shift()();   // (each clock lets the next one in the row go: two clocks for the same moment do not always ring in their order, and a line's end that overtook its last words cut them off)
    }
    this.later(go, wait); return true;
  }
}
const num = (v, d) => (v !== undefined && Number.isFinite(+v) ? +v : d);

/** The relay's road: raw TCP, so the relay sees the same words. Each half of the way (page to relay, relay to page) has half of the delay. */
function relayRoad({ listen, real, opt, make }) {
  const all = new Set(), cuts = { n: 0 }; let order = 0;
  const server = net.createServer((c) => {
    if (Math.random() * 100 < (opt.cut || 0)) { cuts.n++; c.on('error', () => {}); setTimeout(() => c.destroy(), opt.delay); return; }   // (cut before a word has passed)
    const s = net.connect(real, '127.0.0.1'), id = ++order, L = { up: make(), down: make(), c, s }; all.add(L);
    const half = (l) => { l.set({ delay: opt.delay / 2, jitter: opt.jitter / 2, loss: opt.loss / 2 }); return l; }; half(L.up); half(L.down); L.half = half; L.id = id;
    const end = () => { if (L.up.dead) return; all.delete(L); c.destroy(); s.destroy(); };
    c.setNoDelay(true); s.setNoDelay(true);
    c.on('data', (d) => L.up.put(() => { if (!s.destroyed) s.write(d); })); s.on('data', (d) => L.down.put(() => { if (!c.destroyed) c.write(d); }));
    c.on('error', end); s.on('error', end); c.on('close', () => L.up.put(end)); s.on('close', () => L.down.put(end));
  });
  return { ready: new Promise((ok, no) => { server.once('error', no); server.listen(listen, '127.0.0.1', ok); }), all, cuts, lines: () => [...all].flatMap(L => [L.up, L.down]), reset: () => { for (const L of all) { L.half(L.up); L.half(L.down); } }, drop: () => { for (const L of all) { L.c.destroy(); L.s.destroy(); } }, close: () => { server.close(); for (const L of all) { L.c.destroy(); L.s.destroy(); } } };
}

const LAN = () => Object.values(os.networkInterfaces()).flat().filter(q => q && q.family === 'IPv4' && !q.internal && !q.address.startsWith('169.254.')).map(q => q.address);
/** A door for one address of one page: what comes in goes to that page, and its answers go back by the same door. */
function door({ port, hosts, to, back }) {
  let dead = false;
  const front = dgram.createSocket('udp4'), ways = new Map(); let real = null;
  front.on('message', (m, from) => {
    if (dead) return;
    const key = from.address + ':' + from.port; let W = ways.get(key);
    if (!W) {
      W = { from, sock: dgram.createSocket('udp4') }; ways.set(key, W);
      W.sock.on('message', (a, r) => { if (dead) return; real = r.address; back.put(() => { try { front.send(a, W.from.port, W.from.address); } catch { /* closed */ } }); }); W.sock.on('error', () => {});
    }
    to.put(() => { for (const h of real ? [real] : hosts) try { W.sock.send(m, port, h); } catch { /* closed */ } });
  });
  front.on('error', () => {});
  return new Promise((ok) => front.bind(0, '0.0.0.0', () => ok({ port: front.address().port, die: () => { dead = true; }, close: () => { for (const s of [front, ...[...ways.values()].map(w => w.sock)]) try { s.close(); } catch { /* closed */ } } })));
}

/** In the page: every address the other one gave goes to the tool first. */
function inPage() {
  if (window.__badLine || typeof RTCPeerConnection === 'undefined') return; const wait = new Map(); let n = 0;
  window.__badLine = { give: (id, c) => { const f = wait.get(id); wait.delete(id); if (f) f(c); } };
  const swap = (c) => new Promise((ok) => { const id = ++n; wait.set(id, ok); window.__badLineAsk(JSON.stringify({ id, c })); setTimeout(() => window.__badLine.give(id, ''), 4000); });
  const P = RTCPeerConnection.prototype, add = P.addIceCandidate, set = P.setRemoteDescription;
  P.addIceCandidate = async function (c) { const l = c && c.candidate; if (!l) return add.call(this, c); const to = await swap(l); if (to) return add.call(this, { candidate: to, sdpMid: c.sdpMid || '0', sdpMLineIndex: c.sdpMLineIndex || 0 }); };
  P.setRemoteDescription = async function (d) { const l = String(d.sdp).split('\r\n'), c = l.filter(x => x.startsWith('a=candidate:')).map(x => x.slice(2)); await set.call(this, { type: d.type, sdp: l.filter(x => !x.startsWith('a=candidate:')).join('\r\n') }); for (const x of c) this.addIceCandidate({ candidate: x, sdpMid: '0', sdpMLineIndex: 0 }).catch(() => {}); };
}
async function pageOf(port) {
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(), t = tabs.find(q => q.type === 'page'); if (!t) throw Error('no page on ' + port);
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; }); let id = 0; const w = new Map(), on = new Set();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { const f = w.get(d.id); w.delete(d.id); if (f) f(d.result || {}); } else for (const f of on) f(d); };
  return { port, id: t.id, on, close: () => ws.close(), send: (method, params = {}) => new Promise(r => { const n = ++id; w.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); }) };
}
async function directRoad({ pages, lines }) {
  const lan = LAN(), mine = lan[0] || '127.0.0.1', doors = [];
  const P = await Promise.all(pages.map(pageOf)), books = [];
  for (const [i, p] of P.entries()) {   // (page i asks for the address of the other one: what it sends there is line i)
    const known = new Map(); books.push(known);
    p.on.add(async (d) => {
      if (d.method !== 'Runtime.bindingCalled' || d.params.name !== '__badLineAsk') return; const { id, c } = JSON.parse(d.params.payload), q = c.split(' '); let out = '';
      if (/^udp$/i.test(q[2]) && q[7] === 'host' && !q[4].includes(':')) {
        const at = q[4] + ':' + q[5]; if (!known.has(at)) known.set(at, door({ port: +q[5], hosts: /^\d/.test(q[4]) ? [q[4]] : [...lan, '127.0.0.1'], to: lines[i], back: lines[1 - i] }).then(D => { doors.push(D); return D; }));
        const D = await known.get(at); q[4] = mine; q[5] = String(D.port); out = q.slice(0, 8).join(' ');
      }
      p.send('Runtime.evaluate', { expression: `__badLine.give(${id},${JSON.stringify(out)})` });
    });
    await p.send('Runtime.enable'); await p.send('Page.enable'); await p.send('Runtime.addBinding', { name: '__badLineAsk' });
    await p.send('Page.addScriptToEvaluateOnNewDocument', { source: `(${inPage})()` }); await p.send('Runtime.evaluate', { expression: `(${inPage})()` });
  }
  return { P, doors, move: () => { for (const k of books) k.clear(); for (const d of doors) d.die(); return doors.length; }, close: () => { for (const d of doors) d.close(); for (const p of P) p.close(); } };
}

export async function badLine({ relay = null, pages = null, control = 0, delay = 0, jitter = 0, loss = 0, log = console.log } = {}) {
  const opt = { relay: { delay, jitter, loss }, direct: { delay, jitter, loss } }, two = [new Line(opt.direct), new Line(opt.direct)];
  const R = relay ? relayRoad({ listen: relay[0], real: relay[1], opt: opt.relay, make: () => new Line({ sure: true }) }) : null; if (R) await R.ready;
  const D = pages ? await directRoad({ pages, lines: two }) : null;
  const sleep = (ms) => new Promise(r => setTimeout(r, ms)), page = (q) => { const p = D && D.P[q.page === 'b' ? 1 : 0]; if (!p) throw Error('no pages: give --pages'); return p; };
  const act = {
    set(q) { for (const k of ['relay', 'direct']) if (!q.road || q.road === k) for (const f of ['delay', 'jitter', 'loss']) opt[k][f] = Math.max(0, num(q[f], opt[k][f])); opt.relay.cut = Math.min(100, Math.max(0, num(q.cut, opt.relay.cut || 0))); if (R) R.reset(); two.forEach((l, i) => { if (!q.side || q.road === 'relay' || (q.side === 'a') === (i === 0)) l.set(opt.direct); }); return opt; },
    clear() { return act.set({ delay: 0, jitter: 0, loss: 0, cut: 0 }); },
    gap(q) { const ms = Math.min(120000, num(q.ms, 3000)); if (q.road !== 'direct' && R) for (const l of R.lines()) l.gap(ms); if (q.road !== 'relay') two.forEach((l, i) => { if (!q.side || (q.side === 'a') === (i === 0)) l.gap(ms); }); return { gap: ms }; },
    async hide(q) {   // (a real tab in front, so the browser itself slows the page down)
      const p = page(q), ms = Math.min(300000, num(q.ms, 20000)), hid = async () => { const r = await p.send('Runtime.evaluate', { expression: 'document.hidden', returnByValue: true }); return !!(r.result && r.result.value); };
      await p.send('Emulation.setFocusEmulationEnabled', { enabled: false }); const i = (await p.send('Target.getTargetInfo')).targetInfo || {}, t = await p.send('Target.createTarget', { url: 'about:blank', ...(i.browserContextId ? { browserContextId: i.browserContextId } : {}) }); await sleep(600); const was = await hid();   // (the tab must open in the page's own window; the page is never told to look focused again: that would hold for good)
      setTimeout(async () => { if (t.targetId) await p.send('Target.closeTarget', { targetId: t.targetId }); await p.send('Page.bringToFront'); }, ms);
      return { hidden: was, ms, ...(was ? {} : { note: 'still visible: another connection to this page has focus emulation on; switch it off there first' }) };
    },
    stop(q) { const p = page(q), ms = Math.min(120000, num(q.ms, 4000)); p.send('Runtime.evaluate', { expression: `{const t=performance.now();while(performance.now()-t<${ms});}` }); return { stopped: ms }; },
    drop() { if (R) R.drop(); return { dropped: !!R }; },
    move() { let n = 0; if (R) for (const L of R.all) { L.up.dead = L.down.dead = true; n++; } return { relay: n, doors: D ? D.move() : 0 }; },
    stats() { const s = (l) => ({ passed: l.n, late: l.late, lost: l.lost }); return { opt, relay: R ? { sockets: R.all.size, cut: R.cuts.n, ...s(R.lines().reduce((a, l) => ({ n: a.n + l.n, late: a.late + l.late, lost: a.lost + l.lost }), { n: 0, late: 0, lost: 0 })) } : null, direct: D ? { doors: D.doors.length, a: s(two[0]), b: s(two[1]) } : null }; },
  };
  const say = async (what, q = {}) => { if (!Object.hasOwn(act, what)) throw Error('say one of: ' + Object.keys(act).join(', ')); const r = await act[what](q); if (what !== 'stats') log(new Date().toTimeString().slice(0, 8), what, JSON.stringify(q), JSON.stringify(r)); return r; };
  let web = null;
  if (control) { web = http.createServer(async (rq, rs) => { const u = new URL(rq.url, 'http://x'); let r; try { r = await say(u.pathname.slice(1), Object.fromEntries(u.searchParams)); } catch (e) { rs.statusCode = 400; r = { error: e.message }; } rs.end(JSON.stringify(r)); }); await new Promise((ok, no) => { web.once('error', no); web.listen(control, '127.0.0.1', ok); }); }
  return { say, close: () => { if (web) web.close(); if (R) R.close(); if (D) D.close(); } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), arg = (n, d) => { const i = a.indexOf('--' + n); return i >= 0 ? a[i + 1] : d; }, control = num(arg('control'), 5798);
  if (a[0] === 'say') {
    const q = new URLSearchParams(a.slice(2).filter(x => /^\w+=/.test(x)).map(x => x.split('='))), r = await fetch(`http://127.0.0.1:${control}/${a[1] || 'stats'}?${q}`).catch(() => null);
    console.log(r ? await r.text() : 'no bad line runs on ' + control); process.exitCode = r && r.ok ? 0 : 1;
  } else {
    const two = (s) => (s ? s.split(/[:,]/).map(Number) : null), relay = two(arg('relay')), pages = two(arg('pages'));
    if (!relay && !pages) { console.log('Usage: node tools/bad-line.mjs --relay LISTEN:REAL --pages PORT,PORT [--delay ms --jitter ms --loss percent]   (what each word does: the top of the file)'); process.exit(2); }
    const B = await badLine({ relay, pages, control, delay: num(arg('delay'), 0), jitter: num(arg('jitter'), 0), loss: num(arg('loss'), 0) });
    console.log(`bad line: ${relay ? `relay ${relay[0]} -> ${relay[1]}` : 'no relay'}, ${pages ? `pages ${pages.join(' and ')}` : 'no pages'}; say it to ${control}`);
    const bye = () => { B.close(); process.exit(0); }; process.on('SIGINT', bye); process.on('SIGTERM', bye); setTimeout(bye, num(arg('minutes'), 30) * 60000);
  }
}
