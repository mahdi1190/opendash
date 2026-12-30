// server/routes/garden-live.mjs - playing together, live (docs/dev/GARDEN_TOGETHER.md): lib/friends/live.mjs over HTTP.
//
// Loads lib/friends/live.mjs at the top level, so its friends kinds (gl:*) are defined before the friends engine starts.
// The normal router: 127.0.0.1 only, the Host check (421), same-origin on every /api/ request (403), JSON bodies (415), small
// limits (413). Open tabs hear `event: garden` {type: 'live', ev} on /api/events. Answers carry ids, cells, numbers and first
// names (plain text: the page sets them with textContent only); never a key or a token.
//
//   GET  /api/garden-live                      -> {ok, on, v, open, groupLook, perms, posts, host, visit, budget, stats}
//   GET  /api/garden-live/net                  -> how the messages fared (numbers only), for the play log
//   POST /api/garden-live/here  {role: host|visit, on, f?, look?, name?, tab?, hidden?}   the page says where it is (and every 30 s while it stays; hidden: its tab is in the background, so a long silence does not mean it left); a host's answer says whether this tab is the host (`lead`)
//   POST /api/garden-live/send  {k: go|em|do|me|fx|tr|pp, body}                  a visitor's page to the garden it is in
//   POST /api/garden-live/host  {to?, k: go|em|res|d|fx|cr|tr|goal|pp|snap, body, tab?}   the host's page to who is there
//   POST /api/garden-live/say   {l: [{h: 1 host | 0 send, ...}]}                several of these two in one, in order -> {r: [answers]}
//   POST /api/garden-live/rtc   {tab, e: got|offer|answer|more|open|in|beat|down|net|again, f, i, d?, l?, rtt?, why?}   the channel between two pages (lib/friends/live-rtc.mjs)
//   POST /api/garden-live/post  {to, id, why, i?, d?, items?}                  something posted to a friend (durable)
//   POST /api/garden-live/applied {ids}
//   POST /api/garden-live/perm  {id, lv?, touch?, share?}   /prefs {open?, groupLook?, queue?}   /home {id}
//   POST /api/garden-live/queue {to, i, t, p, x, y, r?, at}   something done on the saved copy, to wait for them (the mailbox); /queued {ids}   the host's page has run these; /ask {to}   may I do more?

import { createGardenLive } from '../../lib/friends/live.mjs';
import { isSandbox } from '../../lib/sync/live/node-live.mjs';

/**
 * The two pages of a visit talk straight to each other when they can (lib/friends/live-rtc.mjs). A STUN server tells a page the address its
 * router gives it: asked only while a visit through the relay is on, and it sees that address and nothing else. DASHBOARD_FRIENDS_STUN:
 * others, separated by commas, or 'off' (then only the same network works). DASHBOARD_FRIENDS_P2P=off: none of this; so does
 * DASHBOARD_FRIENDS_DIRECT=off, unless P2P is 'on'. A throwaway data folder asks nobody.
 */
const STUN = 'stun:stun.cloudflare.com:3478';
function p2pSettings(env, dataDir) {
  const p2p = env.DASHBOARD_FRIENDS_P2P === 'on' || (env.DASHBOARD_FRIENDS_P2P !== 'off' && env.DASHBOARD_FRIENDS_DIRECT !== 'off');
  const own = env.DASHBOARD_FRIENDS_STUN, sandbox = isSandbox({ env, dataDir });
  const urls = (own === undefined ? (sandbox ? '' : STUN) : own === 'off' ? '' : own).split(',').map(x => x.trim()).filter(x => /^stuns?:[A-Za-z0-9.:[\]-]{1,120}$/.test(x)).slice(0, 4);
  return { p2p, iceServers: () => (urls.length ? [{ urls }] : []) };
}

export default function register(app) {
  const ctx = app.ctx;
  const root = (ctx.paths && ctx.paths.root) || ctx.dataDir;
  const sse = (event, data) => { const s = ctx.liveSync; if (s && typeof s.emit === 'function') s.emit(event, data); };
  let groupsAt = 0, groups = [];   // the friend's groups, a few seconds old at most: a message from a friend asks this
  // The state store invalidates local writes synchronously; the existing live
  // sync version also invalidates changes detected by its file watcher.
  let worldEpoch=0,worldCachedEpoch=-1,worldCachedVersion=-1,worldCached=null,worldRead=null;
  const unsubscribeWorld=ctx.store.onChange(()=>{worldEpoch++;});
  app.onClose(unsubscribeWorld);
  async function readHomeWorld(){
    const version=ctx.liveSync?.version,epoch=worldEpoch;
    const project=value=>value?.garden?{seen:{world:value.garden.seen?.world,worldLayout:value.garden.seen?.worldLayout}}:null;
    if(!Number.isFinite(version))return project(await ctx.store.readObject());
    if(worldCachedEpoch===epoch&&worldCachedVersion===version)return worldCached;
    if(worldRead?.epoch===epoch&&worldRead.version===version)return worldRead.promise;
    let promise;
    promise=ctx.store.readObject().then(value=>{
      if(epoch!==worldEpoch||version!==ctx.liveSync?.version){if(worldRead?.promise===promise)worldRead=null;return readHomeWorld();}
      worldCached=project(value);worldCachedEpoch=epoch;worldCachedVersion=version;return worldCached;
    }).finally(()=>{if(worldRead?.promise===promise)worldRead=null;});
    worldRead={epoch,version,promise};return promise;
  }
  const gl = createGardenLive({
    dataDir: root, ...p2pSettings(process.env, root),
    getGarden: readHomeWorld,
    friends: () => (ctx.friends && typeof ctx.friends.send === 'function' ? ctx.friends : null),
    emit: (data) => sse('garden', data),
    groupMember: async (id) => {
      const t = typeof ctx.togetherSpaces === 'function' ? ctx.togetherSpaces() : null;
      if (!t || typeof t.list !== 'function') return false;
      if (Date.now() - groupsAt > 5000) { const spaces = await t.list().catch(() => []); groups = Array.isArray(spaces) ? spaces : []; groupsAt = Date.now(); }   // clock-ok: a cache age
      return groups.some(sp => { const m = sp && sp.status === 'joined' && sp.value && sp.value.members && sp.value.members[id]; return !!m && !m.left && !m.removed; });   // (people who left or were removed keep a record there)
    },
    log: (lvl, msg) => { try { ctx.log?.(lvl, msg); } catch { /* no log */ } },
  });
  ctx.gardenLive = gl;
  app.onReady(async () => { gl.attach(); });

  const route = (path, method, fn, extra = {}) => app.route({
    path, method, methodError: `${method} only`, maxBody: 4096, ...extra,
    handler: async (c) => {
      try { gl.attach(); const out = await fn(c); return { ok: true, ...(out || {}) }; }
      catch (e) { if (e && (e.status === 400 || e.status === 409)) return c.json(e.status, { error: e.message, code: e.code }); throw e; }
    },
  });
  const body = async (c) => { const b = await c.body({ allowEmpty: true }); return b && typeof b === 'object' && !Array.isArray(b) ? b : {}; };
  const str = (v, max = 64) => (typeof v === 'string' ? v.slice(0, max) : undefined);

  // the fish's clock: a worker that only ticks, because a browser slows a hidden tab's own timers (94-garden-fish-6school.js). No data in it
  app.route({ path: '/garden-clock.js', method: 'GET', handler: (c) => c.send(200, 'var f = function () { postMessage(0); }, t = setInterval(f, 250); onmessage = function (e) { clearInterval(t); t = e.data > 0 ? setInterval(f, Math.max(20, e.data)) : 0; };\n', 'text/javascript; charset=utf-8', { 'Cache-Control': 'no-store' }) });
  route('/api/garden-live', 'GET', () => gl.view(), { quiet: true });
  route('/api/garden-live/net', 'GET', () => gl.net(), { quiet: true });
  route('/api/garden-live/here', 'POST', async (c) => {
    const b = await body(c);
    return gl.here({ v: b.v, wv: b.wv, lh: str(b.lh, 24), role: str(b.role, 8), on: b.on === 'again' ? 'again' : b.on === 'release' ? 'release' : b.on === 'gone' ? 'gone' : b.on === true, f: str(b.f, 20), look: b.look, name: str(b.name, 60), tab: str(b.tab, 24), was: str(b.was, 24), hidden: b.hidden === true, sees: Array.isArray(b.sees) ? b.sees.slice(0, 16) : undefined });
  }, { quiet: true, maxBody: 8192 });
  // What a page says has a number of its own (mid): a page that got no answer in time says it again, and it is still done only once.
  const said = new Map();
  const once = (mid, fn) => { if (!/^[a-z0-9]{6,24}$/.test(mid)) return fn(); const was = said.get(mid); if (was) return was; const p = fn(); said.set(mid, p); if (said.size > 400) said.delete(said.keys().next().value); return p; };
  const sayOne = (b) => once(str(b.mid, 24) || '', () => gl.visitSend({ k: str(b.k, 8), body: b.body, f: str(b.f, 20), gen: Number.isSafeInteger(b.gen) ? b.gen : undefined, boot: str(b.boot, 32) }));
  const hostOne = (b) => once(str(b.mid, 24) || '', () => gl.hostSend({ to: b.to === undefined ? 'all' : str(b.to, 20), k: str(b.k, 8), body: b.body, tab: str(b.tab, 24) }));
  route('/api/garden-live/send', 'POST', async (c) => sayOne(await body(c)), { quiet: true });
  route('/api/garden-live/host', 'POST', async (c) => hostOne(await body(c)), { quiet: true, maxBody: 64 * 1024 });
  // several words in one letter, done one after another as they were said; each is held to what it would be held to alone, and one that is refused does not stop the next
  route('/api/garden-live/say', 'POST', async (c) => {
    const b = await body(c), r = [];
    for (const w of Array.isArray(b.l) ? b.l.slice(0, 12) : []) {
      if (!w || typeof w !== 'object' || Array.isArray(w) || JSON.stringify(w).length > (w.h === 1 ? 64 * 1024 : 4096)) { r.push({ ok: false }); continue; }
      try { r.push({ ok: true, ...((await (w.h === 1 ? hostOne(w) : sayOne(w))) || {}) }); } catch (e) { r.push({ ok: false, error: e && (e.status === 400 || e.status === 409) ? e.message : 'not said', code: e && e.code }); }
    }
    return { r };
  }, { quiet: true, maxBody: 13 * 64 * 1024 });
  route('/api/garden-live/rtc', 'POST', async (c) => { const b = await body(c); return gl.rtcPage({ tab: str(b.tab, 24), e: str(b.e, 8), why: str(b.why, 120), f: str(b.f, 20), i: str(b.i, 64), d: str(b.d, 3700), l: Array.isArray(b.l) ? b.l : undefined, rtt: typeof b.rtt === 'number' ? b.rtt : undefined }); }, { quiet: true, maxBody: 128 * 1024 });
  route('/api/garden-live/post', 'POST', async (c) => { const b = await body(c); return gl.post({ to: str(b.to, 20), id: str(b.id, 64), why: str(b.why, 10), i: str(b.i, 64), d: str(b.d, 4), items: Array.isArray(b.items) ? b.items.slice(0, 4) : undefined }); });
  route('/api/garden-live/applied', 'POST', async (c) => { const b = await body(c); return gl.applied({ ids: Array.isArray(b.ids) ? b.ids.slice(0, 200).map(x => str(x, 64)) : [] }); }, { maxBody: 16384 });
  route('/api/garden-live/perm', 'POST', async (c) => { const b = await body(c); return gl.setPerm({ id: str(b.id, 20), lv: str(b.lv, 8), touch: typeof b.touch === 'boolean' ? b.touch : undefined, share: str(b.share, 8) }); });
  route('/api/garden-live/prefs', 'POST', async (c) => { const b = await body(c); return gl.setPrefs({ open: typeof b.open === 'boolean' ? b.open : undefined, groupLook: typeof b.groupLook === 'boolean' ? b.groupLook : undefined, queue: typeof b.queue === 'boolean' ? b.queue : undefined }); });
  route('/api/garden-live/queue', 'POST', async (c) => { const b = await body(c); return gl.queueSend({ wv: b.wv, lh: str(b.lh, 24), to: str(b.to, 20), i: str(b.i, 24), t: str(b.t, 8), p: str(b.p, 64), x: b.x, y: b.y, r: b.r, at: b.at }); });
  route('/api/garden-live/queued', 'POST', async (c) => { const b = await body(c); return gl.queued({ ids: Array.isArray(b.ids) ? b.ids.slice(0, 400).map(x => str(x, 64)) : [] }); }, { maxBody: 32768 });
  route('/api/garden-live/ask', 'POST', async (c) => { const b = await body(c); return gl.ask({ to: str(b.to, 20) }); });
  route('/api/garden-live/home', 'POST', async (c) => gl.sendHome({ id: str((await body(c)).id, 20) }));
  app.route({ prefix: '/api/garden-live/', method: '*', handler: (c) => c.json(404, { error: 'unknown garden route' }) });
}
