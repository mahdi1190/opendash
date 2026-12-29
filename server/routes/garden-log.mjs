// server/routes/garden-log.mjs - what went wrong while playing, written down on this computer and nowhere else.
//
//   POST /api/garden-log      { rows: [{ k, ... }] }  -> one line each at the end of data/logs/play/play-<day>.jsonl
//   POST /api/garden-log/pic  { id, jpg: data URL }   -> data/logs/play/<id>.jpg, the picture that goes with a note (F8)
//   GET  /garden-watch.js     -> the watcher: a worker the page tells what it is about to do; when the page hangs it writes a 'freeze' row itself
//   GET  /api/garden-log      -> the newest day as one file, to hand to somebody by hand
//
// The page writes it (src/app/94-garden-zz-9z-playlog.js), tools/play-log.mjs reads it. Places in the garden, times and the player's own
// notes; no names, no addresses. Never synced or shared by itself (data/logs stays out of both). Kept: seven days, two hundred pictures.
import { appendFile, mkdir, readFile, readdir, stat, unlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const DAY_MAX = 24 * 1024 * 1024, ROW_MAX = 1200, KEEP_DAYS = 7, KEEP_PICS = 200;
const DAY = /^play-\d{4}-\d{2}-\d{2}\.jsonl$/, PIC = /^\d{8}-\d{6}-[a-z0-9]{2,8}\.jpg$/;

/* What the page sends: a number (a part of the 3D garden, named once by { n, name }), a word ('fish', 'key KeyE', 'act bell'), { row } once a second (null: nothing to
   watch) and { here } as an answer. Four seconds of silence and it is asked; no answer in two and a half more, and it hangs.
   A part that follows a very short one is not marked, so the row also names those it may be instead (or): up to the furthest one heard of next the last eight times (far). */
function watcher() {
  const N = [], far = new Map(), last = {}; let row = null, rowAt = 0, on = 0, at = 0, asked = 0, told = 0, tick = performance.now();
  const say = (r) => fetch('/api/garden-log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rows: [r] }) }).catch(() => {});
  onmessage = (e) => {
    const d = e.data, now = performance.now(); at = now; asked = 0; if (told) { say({ ...row, k: 'thaw', ms: Math.round(now - told) }); told = 0; }
    if (typeof d === 'number') { const a = typeof on === 'number' ? on : -1; if (d > a) { const L = far.get(on) || []; L.push(d); if (L.length > 8) L.shift(); far.set(on, L); } on = d; } else if (typeof d === 'string') { on = d; const i = d.indexOf(' '), w = i < 0 ? d : d.slice(0, i); if (i > 0 || w === 'click') last[w] = [d.slice(i + 1), now]; }
    else if (d.name) N[d.n] = d.name; else if ('row' in d) { row = d.row; rowAt = now; }
  };
  setInterval(() => {
    const now = performance.now(), slept = now - tick > 5000; tick = now; if (slept) { at = now; asked = 0; return; } if (told || !row || now - at < 4000) return;
    if (!asked) { asked = now; postMessage('?'); return; } if (now - asked < 2500) return; told = at;
    const num = typeof on === 'number', part = num ? N[on] || '#' + on : on, or = N.slice(num ? on + 1 : 0, Math.max(num ? on + 1 : -1, ...(far.get(on) || [])) + 1).filter(Boolean).join(' ').slice(0, 560);
    const ev = Object.entries(last).filter(([, q]) => at - q[1] < 20000).sort((a, b) => b[1][1] - a[1][1]).map(([w, q]) => `${w} ${q[0]} ${((at - q[1]) / 1000).toFixed(1)}`.slice(0, 48));
    say({ ...row, k: 'freeze', part, ...(or ? { or } : {}), ev, after: Math.round(at - rowAt) });
  }, 1000);
}

export default function register(app) {
  app.route({ path: '/garden-watch.js', method: 'GET', handler: (c) => c.send(200, `(${watcher})();\n`, 'text/javascript; charset=utf-8', { 'Cache-Control': 'no-store' }) });
  const dir = () => join(dirname(app.ctx.paths.serverLog), 'play');
  const day = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `play-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.jsonl`; };   // clock-ok: the name of today's file
  let tidied = '';
  const tidy = async (now) => {
    if (tidied === now) return; tidied = now; const all = await readdir(dir()).catch(() => []);
    for (const [re, keep] of [[DAY, KEEP_DAYS], [PIC, KEEP_PICS]]) for (const f of all.filter(f => re.test(f)).sort().reverse().slice(keep)) await unlink(join(dir(), f)).catch(() => {});
  };
  app.route({
    path: '/api/garden-log', method: 'POST', methodError: 'GET or POST only', maxBody: 256 * 1024, quiet: true,
    handler: async (c) => {
      const b = await c.body({ allowEmpty: true }), rows = b && Array.isArray(b.rows) ? b.rows.slice(0, 600) : []; if (!rows.length) return { ok: true, n: 0 };
      const out = rows.filter(r => r && typeof r === 'object' && !Array.isArray(r) && typeof r.k === 'string').map(r => JSON.stringify(r)).filter(s => s.length < ROW_MAX); await mkdir(dir(), { recursive: true });
      const f = join(dir(), day()), s = await stat(f).catch(() => null); if (s && s.size > DAY_MAX) return { ok: true, n: 0, full: true };
      if (out.length) await appendFile(f, out.join('\n') + '\n'); await tidy(day()); return { ok: true, n: out.length };
    },
  });
  app.route({
    path: '/api/garden-log/pic', method: 'POST', methodError: 'POST only', maxBody: 1200 * 1024, quiet: true,
    handler: async (c) => {
      const b = await c.body({ allowEmpty: true }), m = b && typeof b.jpg === 'string' && /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(b.jpg), name = String(b && b.id || '') + '.jpg';
      if (!m || !PIC.test(name)) return c.json(400, { error: 'Not a picture of the garden.' }); await mkdir(dir(), { recursive: true }); await writeFile(join(dir(), name), Buffer.from(m[1], 'base64')); tidied = ''; await tidy(day()); return { ok: true };
    },
  });
  app.route({
    path: '/api/garden-log', method: 'GET', methodError: 'GET or POST only', quiet: true,
    handler: async (c) => { const all = (await readdir(dir()).catch(() => [])).filter(f => DAY.test(f)).sort(), f = all.pop(); if (!f) return c.json(404, { error: 'Nothing written down yet.' }); c.send(200, await readFile(join(dir(), f)), 'application/x-ndjson; charset=utf-8', { 'Content-Disposition': `attachment; filename="${f}"`, 'Cache-Control': 'no-store' }); return undefined; },
  });
}
