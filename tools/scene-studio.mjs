#!/usr/bin/env node
// The scene studio: work on how a painted (world, v3) scene looks, and render it (docs/dev/WORLD_LOOK.md). Node >= 20, no dependencies; Chrome or
// Edge must be installed. Never the live server, never the data folder.
//
//   node tools/scene-studio.mjs studio <ref> [--out=file.html] [--open]
//        one self-contained page with the scene PLAYING and a panel: the hour (the light moves live), the day, the weather and every number of the
//        look, each beside what the scene would choose by itself; before / after; save a picture; copy the `look` to paste into the scene's spec
//   node tools/scene-studio.mjs looks <ref[,ref]> [--moments=dawn,noon,golden,dusk,night,rain,fog,snow] [--plain] [--size=1600x900] [--out=file.png]
//        a contact sheet: each scene at each moment, finished (--plain: the unfinished frame beside each)
//   node tools/scene-studio.mjs film <ref> [--at=golden | ISO] [--wx=rain] [--seconds=12] [--fps=30] [--size=1920x1080] [--push=1.06] [--out=file.webm]
//        the scene as a video, frame by frame at full quality however slow this computer is (every frame is drawn, none dropped). --push: a slow move in
//   --soft: draw without the graphics card (a machine that has none does so by itself)
// <ref>: 'fleet-canal-4-w3', with or without the 'world-test/' and the '-w3'.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { loadEngine, resolveRef } from './lib/world/convert.mjs';
import { scenePageHtml, repoRoot, stageChromeArgs } from './lib/scene-page.mjs';
import { composeSheet } from './lib/world/sheet.mjs';
import { webmFile } from './lib/world/webm.mjs';

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; }));
const [cmd, ref] = argv.filter(a => !a.startsWith('--')), root = repoRoot(), out = (s) => process.stdout.write(s + '\n');
const D = Math.PI / 180, home = join(tmpdir(), 'freeflo-studio');
const sizeOf = (s, d) => { const m = /^(\d{2,4})x(\d{2,4})$/.exec(String(s || '')); return m ? { w: +m[1], h: +m[2] } : d; };

let E = null;
function specOf(r) {
  E = E || loadEngine({ root });
  const hit = ['world-test/' + r + '-w3', 'world-test/' + r, r].map(x => resolveRef(E, x)).find(Boolean);
  const spec = hit && E.worldHostSpec ? E.worldHostSpec(hit.item) : null;
  if (!spec) throw new Error(`'${r}' is not a world (v3) scene`);
  return { id: hit.item.id, label: hit.item.label || hit.item.id, spec, lat: spec.place && spec.place.lat != null ? spec.place.lat : 51.5, lon: spec.place && spec.place.lon != null ? spec.place.lon : -0.1 };
}
/** The sun's elevation (degrees) at a time: the low-precision solar position, good to a fraction of a degree. */
function sunAlt(ms, lat, lon) {
  const n = ms / 864e5 + 2440587.5 - 2451545, g = (357.529 + 0.98560028 * n) * D, q = 280.459 + 0.98564736 * n, l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D, e = 23.439 * D;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dec = Math.asin(Math.sin(e) * Math.sin(l)), st = (18.697374558 + 24.06570982441908 * n) * 15 * D + lon * D;
  return Math.asin(Math.sin(lat * D) * Math.sin(dec) + Math.cos(lat * D) * Math.cos(dec) * Math.cos(st - ra)) / D;
}
/** A named moment of a scene's own place: dawn and golden are found from its sun, not from a clock. */
function momentOf(name, s) {
  const day = (iso) => Date.parse(iso + 'T00:00:00Z') - s.lon / 15 * 36e5, scan = (d, from, to, alt) => { let best = d, gap = 1e9; for (let h = from; h <= to; h += 1 / 12) { const t = d + h * 36e5, q = Math.abs(sunAlt(t, s.lat, s.lon) - alt); if (q < gap) { gap = q; best = t; } } return best; };
  const at = { dawn: () => scan(day('2026-05-06'), 0, 12, 4), noon: () => day('2026-07-10') + 13 * 36e5, golden: () => scan(day('2026-10-12'), 12, 24, 5), dusk: () => scan(day('2026-09-10'), 12, 24, -4), night: () => day('2026-11-20') + 20.5 * 36e5,
    rain: () => day('2026-10-02') + 14 * 36e5, fog: () => day('2026-11-05') + 9.5 * 36e5, snow: () => day('2026-01-18') + 13 * 36e5 }[name];
  if (at) return { at: new Date(at()).toISOString(), wx: ['rain', 'fog', 'snow'].includes(name) ? name : null };
  const ms = Date.parse(name);
  if (!Number.isFinite(ms)) throw new Error(`unknown moment '${name}'`);
  return { at: new Date(ms).toISOString(), wx: null };
}
const pageOf = (s, m, size) => scenePageHtml({ root, size, dpr: 1, still: false, governor: false, renderer: 'stage', at: m.at, wx: m.wx || undefined, location: [s.lat, s.lon],
  data: `worldHostData(${JSON.stringify(s.spec)}, { id: ${JSON.stringify(s.id)}, sync: true })` });
async function chromeFor() {
  const { launchChrome } = await import('./release-chrome.mjs');
  return launchChrome({ extraArgs: flags.soft || process.platform === 'linux' ? [...stageChromeArgs] : ['--enable-gpu', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
}
const REC = '[..._schHosts.values()].find(r => r.r)';
async function open(chrome, s, m, size) {
  await chrome.emulateMedia([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  await chrome.screenshot({ html: pageOf(s, m, size), width: size.w, height: size.h, scale: 1, transparent: false });
  const r = await chrome.evaluate(`(async () => { const late = new Promise(r => setTimeout(() => r('timeout'), 90000)); if (await Promise.race([window.__sceneReady, late]) !== true) return 'the scene did not get ready';
    for (let i = 0; i < 1200; i++) { const rec = ${REC}; if (rec && rec.r.ready && !rec.r.baking) { rec.r.stop(); return rec.r.engine === 'phaser' ? null : 'the graphics card could not draw it: ' + (rec.r.stats().stage.why || rec.r.engine); } await new Promise(r => setTimeout(r, 50)); } return 'the scene did not finish'; })()`);
  if (r) throw new Error(`${s.id}: ${r}`);
}
/** Scene time u: the world's clock pinned there, the frame drawn. */
const AT = (id) => `(u) => { const live = worldHostLive(${JSON.stringify(id + '~w3')}); if (live) live.clock.pin(u); }`;
async function shot(chrome, s, plain) {
  const b64 = await chrome.evaluate(`(async () => { const rec = ${REC}, pin = ${AT(s.id)}; for (const u of [1, 2, 3, 4]) { pin(u); rec.r.frame(u); }
    const c = ${plain ? 'rec.r.baker' : 'rec.r'}.snapshot(4), b = await c.convertToBlob({ type: 'image/png' }), a = new Uint8Array(await b.arrayBuffer()); let t = ''; for (let i = 0; i < a.length; i += 32768) t += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(t); })()`);
  return Buffer.from(b64, 'base64');
}

async function looks() {
  const list = ref.split(',').map(specOf), names = String(typeof flags.moments === 'string' ? flags.moments : 'dawn,noon,golden,dusk,night,rain').split(','), size = sizeOf(flags.size, { w: 1600, h: 900 });
  const file = resolve(typeof flags.out === 'string' ? flags.out : join(home, list[0].id + '-looks.png')), dir = dirname(file), cells = [], jobs = [];
  mkdirSync(dir, { recursive: true });
  list.forEach((s, si) => names.forEach((nm, i) => jobs.push({ s, si, nm, i })));
  // two browsers side by side: a page is mostly one thread
  const work = async () => {
    const chrome = await chromeFor();
    try {
      for (let j; (j = jobs.shift());) {
        await open(chrome, j.s, momentOf(j.nm, j.s), size);
        const kinds = flags.plain ? [['plain', true], ['finished', false]] : [['', false]];
        for (const [k, plain] of kinds) {
          const f = join(dir, `${j.s.id}-${j.nm.replace(/[^\w-]/g, '_')}${plain ? '-plain' : ''}.png`); writeFileSync(f, await shot(chrome, j.s, plain));
          const n = kinds.length === 2 ? j.si * names.length + j.i : 0, w = Math.min(3, names.length), rows = Math.ceil(names.length / w);
          cells.push(kinds.length === 2 ? { row: n, col: plain ? 0 : 1, label: `${j.nm} ${k}`, file: f } : { row: j.si * rows + Math.floor(j.i / w), col: j.i % w, label: j.nm, file: f });
        }
        out(`  ${j.s.id} ${j.nm}`);
      }
    } finally { await chrome.close(); }
  };
  await Promise.all(jobs.length > 1 ? [work(), work()] : [work()]);
  const chrome = await chromeFor();
  try { writeFileSync(file, await composeSheet(chrome, cells.sort((a, b) => a.row - b.row || a.col - b.col), { title: list.map(s => s.label).join(', '), thumb: { w: 800, h: Math.round(800 * size.h / size.w) } })); } finally { await chrome.close(); }
  out(file);
}

async function film() {
  const s = specOf(ref), m = momentOf(typeof flags.at === 'string' ? flags.at : 'golden', s), size = sizeOf(flags.size, { w: 1920, h: 1080 }), fps = Math.max(5, Math.min(60, Number(flags.fps) || 30)), n = Math.round(fps * Math.max(0.5, Math.min(300, Number(flags.seconds) || 12))), push = Math.max(1, Math.min(1.5, Number(flags.push) || 1));
  if (typeof flags.wx === 'string') m.wx = flags.wx;
  const file = resolve(typeof flags.out === 'string' ? flags.out : join(home, s.id + '.webm'));
  mkdirSync(dirname(file), { recursive: true });
  const chrome = await chromeFor(), t0 = Date.now();
  try {
    await open(chrome, s, m, size);
    const codec = await chrome.evaluate(`(async () => {
      if (typeof VideoEncoder !== 'function') return null;
      const W = ${size.w} & ~1, H = ${size.h} & ~1, base = { width: W, height: H, bitrate: Math.round(W * H * ${fps} * 0.16), framerate: ${fps}, latencyMode: 'quality' };
      for (const [codec, id] of [['vp09.00.51.08', 'V_VP9'], ['vp8', 'V_VP8']]) { const q = await VideoEncoder.isConfigSupported({ ...base, codec }).catch(() => null); if (!q || !q.supported) continue;
        const F = window.__film = { W, H, got: [], c: new OffscreenCanvas(W, H) }; F.g = F.c.getContext('2d', { alpha: false }); F.g.imageSmoothingQuality = 'high';
        F.enc = new VideoEncoder({ output: (k) => { const b = new Uint8Array(k.byteLength); k.copyTo(b); let t = ''; for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); F.got.push([k.timestamp, k.type === 'key', btoa(t)]); }, error: (e) => { F.err = String(e && e.message); } });
        F.enc.configure({ ...base, codec }); return id; }
      return null; })()`);
    if (!codec) throw new Error('this browser cannot encode video');
    const chunks = [];
    for (let i = 0; i < n; i += 15) {
      const part = await chrome.evaluate(`(async () => { const F = window.__film, rec = ${REC}, pin = ${AT(s.id)};
        for (let i = ${i}; i < ${Math.min(n, i + 15)}; i++) { const u = 1 + i / ${fps}; pin(u); const c = rec.r.snapshot(u), k = i / ${Math.max(1, n - 1)}, z = 1 + ${push - 1} * k * k * (3 - 2 * k), w = c.width / z, h = c.height / z;
          F.g.drawImage(c, (c.width - w) / 2, (c.height - h) * 0.55, w, h, 0, 0, F.W, F.H);
          const f = new VideoFrame(F.c, { timestamp: Math.round(i * 1e6 / ${fps}), duration: Math.round(1e6 / ${fps}) }); F.enc.encode(f, { keyFrame: i % ${fps * 4} === 0 }); f.close(); }
        ${i + 15 >= n ? 'await F.enc.flush();' : 'while (F.enc.encodeQueueSize > 4) await new Promise(r => setTimeout(r, 5));'}
        if (F.err) throw new Error(F.err); return F.got.splice(0); })()`);
      for (const [us, key, b] of part) chunks.push({ ms: us / 1000, key, data: Buffer.from(b, 'base64') });
      if (process.stdout.isTTY) process.stdout.write(`\r  ${Math.min(n, i + 15)} of ${n} frames`);
    }
    if (process.stdout.isTTY) out('');
    writeFileSync(file, webmFile({ width: size.w & ~1, height: size.h & ~1, codec, fps, chunks }));
    out(`${file}  (${(n / fps).toFixed(1)} s, ${n} frames, drawn in ${Math.round((Date.now() - t0) / 1000)} s)`);
  } finally { await chrome.close(); }
}

/** The studio's panel (it runs in the page: the scene's own functions are its globals). */
function panel(S) {
  const q = new URLSearchParams(location.hash.slice(1)), $ = (t, p, h) => { const e = document.createElement(t); Object.assign(e, p || {}); (h || []).forEach(c => e.append(c)); return e; };
  const rec = () => [..._schHosts.values()].find(r => r.r), set = {}, rows = {};
  let plain = false;
  const box = document.querySelector('.sp-box'), fit = () => { const w = innerWidth - 330, k = Math.min(w / S.w, innerHeight / S.h); box.style.transformOrigin = '0 0'; box.style.transform = `translate(${Math.max(0, (w - S.w * k) / 2)}px,${Math.max(0, (innerHeight - S.h * k) / 2)}px) scale(${k})`; };
  addEventListener('resize', fit); fit();
  const push = () => { window.__worldLook = plain ? { set: S.plain } : { set: { ...set } }; };
  const css = $('style'); css.textContent = `body{background:#15171c!important}#st{position:fixed;inset:0 0 0 auto;width:330px;box-sizing:border-box;overflow:auto;padding:16px;background:#1d2027;color:#e6e8ee;font:13px/1.4 system-ui,sans-serif}
#st h1{font-size:16px;margin:0 0 12px}#st h2{font-size:13px;margin:18px 0 6px;color:#9aa3b5;font-weight:600}#st label{display:grid;grid-template-columns:1fr auto;gap:2px 8px;margin:7px 0}#st input[type=range]{grid-column:1/-1;width:100%;margin:0;accent-color:#7cc4ff}
#st output{font-variant-numeric:tabular-nums;color:#9aa3b5}#st .on output{color:#7cc4ff}#st button,#st select,#st input[type=date]{font:inherit;color:inherit;background:#2b303a;border:1px solid #3d4452;border-radius:6px;padding:6px 10px}#st button{cursor:pointer}#st button:hover{background:#363c49}#st :focus-visible{outline:2px solid #7cc4ff;outline-offset:1px}#st .r{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}#st p{margin:6px 0;color:#9aa3b5}`;
  document.head.append(css);
  const day = $('input', { type: 'date', value: S.at.slice(0, 10), ariaLabel: 'Day' }), wx = $('select', { ariaLabel: 'Weather' }, ['its own', 'clear', 'cloud', 'rain', 'fog', 'snow'].map(v => $('option', { value: v === 'its own' ? '' : v, textContent: 'Weather: ' + v })));
  wx.value = q.get('wx') || '';
  const reload = () => { const p = new URLSearchParams({ at: day.value + S.at.slice(10), wx: wx.value }); location.hash = p; location.reload(); };
  day.onchange = () => { if (day.value) reload(); }; wx.onchange = reload;
  const mins = (d) => Math.round((Date.parse(d) + S.lon / 15 * 36e5) % 864e5 / 6e4), hh = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const time = $('input', { type: 'range', min: 0, max: 1435, step: 5, value: mins(S.at) }), tOut = $('output', { textContent: hh(+time.value) });
  let tm = 0, poll = 0;
  // the new light is painted in the time frames leave free: the scene rests meanwhile, so it comes soon on a slow machine too
  const relight = () => { const r = rec(); if (!r) return; clearInterval(poll); r.r.stop(); say.textContent = 'Relighting…'; poll = setInterval(() => { if (r.r.baking || !r.r.baker.ready) return; clearInterval(poll); say.textContent = ''; r.r.start(); }, 50); };
  time.oninput = () => { tOut.textContent = hh(+time.value); clearTimeout(tm); tm = setTimeout(() => { const ms = Date.parse(S.at.slice(0, 10) + 'T00:00:00Z') - S.lon / 15 * 36e5 + time.value * 6e4; S.at = S.at.slice(0, 10) + new Date(ms).toISOString().slice(10); history.replaceState(null, '', '#' + new URLSearchParams({ at: S.at, wx: wx.value })); window.__sceneForceSky(ms); relight(); }, 120); };
  const say = $('p', { role: 'status' }), sliders = $('div');
  for (const [id, [lo, hi, name]] of Object.entries(WORLD_LOOK_PARAMS)) {
    const o = $('output'), r = $('input', { type: 'range', min: lo, max: hi, step: 0.01 }), l = $('label', { title: 'Double-click for the scene’s own choice' }, [name, o, r]);
    r.oninput = () => { set[id] = +r.value; l.className = 'on'; o.textContent = (+r.value).toFixed(2); push(); };
    l.ondblclick = () => { delete set[id]; l.className = ''; push(); };
    rows[id] = { o, r, l }; sliders.append(l);
  }
  // a number left alone follows the light: the sliders show what the scene chooses
  setInterval(() => { const k = !plain && worldLookNow(); if (k) for (const id in rows) if (!(id in set)) { rows[id].r.value = k[id]; rows[id].o.textContent = k[id].toFixed(2); } }, 250);
  const ba = $('button', { textContent: 'Show without the look', onclick: () => { plain = !plain; ba.textContent = plain ? 'Show with the look' : 'Show without the look'; push(); } });
  const pic = $('button', { textContent: 'Save a picture', onclick: async () => { const r = rec().r, c = r.snapshot((worldHostLive(S.id + '~w3').clock.now || (() => 4))() || 4), a = $('a', { href: URL.createObjectURL(await c.convertToBlob({ type: 'image/png' })), download: S.id + '.png' }); a.click(); say.textContent = 'Saved ' + S.id + '.png.'; } });
  const copy = $('button', { textContent: 'Copy the look', onclick: async () => { const t = 'look: { set: ' + JSON.stringify(set) + ' },'; try { await navigator.clipboard.writeText(t); say.textContent = 'Copied. Paste it into the scene’s spec, beside camera.'; } catch (e) { say.textContent = t; } } });
  const reset = $('button', { textContent: 'Reset the look', onclick: () => { for (const id in set) { delete set[id]; rows[id].l.className = ''; } push(); } });
  document.body.append($('aside', { id: 'st' }, [$('h1', { textContent: S.label }), $('div', { className: 'r' }, [day, wx]), $('label', {}, ['Hour', tOut, time]), $('h2', { textContent: 'Look' }), sliders, $('div', { className: 'r' }, [ba, reset, copy, pic]), say]));
  window.__sceneReady.then(() => { const r = rec(); if (r && r.r.engine !== 'phaser') say.textContent = 'This browser draws the scene without the graphics card, so the look is not shown.'; });
}
async function studio() {
  const s = specOf(ref), m = momentOf(typeof flags.at === 'string' ? flags.at : 'golden', s), size = { w: 1600, h: 900 }, file = resolve(typeof flags.out === 'string' ? flags.out : join(home, s.id + '-studio.html'));
  const S = { id: s.id, label: s.label, at: m.at, lon: s.lon, w: size.w, h: size.h, plain: { exposure: 1, contrast: 0, saturation: 1, warmth: 0, cool: 0, lift: 0, glow: 0, threshold: 1, shafts: 0, veil: 0, mist: 0, clouds: 0, clarity: 0, vignette: 0 } };
  const boot = `<script>window.__studio=${JSON.stringify(S).replace(/</g, '\\u003c')};(function(){const q=new URLSearchParams(location.hash.slice(1)),o=window.__sceneOpts,S=window.__studio;if(Number.isFinite(Date.parse(q.get('at'))))S.at=o.at=q.get('at');if(q.get('wx'))o.wx=q.get('wx');})();</script>`;
  let html = pageOf(s, m, size);
  const a = html.indexOf('</script>', html.indexOf('window.__sceneOpts=')) + 9;
  html = html.slice(0, a) + boot + html.slice(a);
  html = html.replace(/<\/body><\/html>\s*$/, () => `<script>(${panel.toString()})(window.__studio);</script></body></html>`);
  mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, html);
  out(file);
  if (flags.open) { const [c, a2] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', file]] : process.platform === 'darwin' ? ['open', [file]] : ['xdg-open', [file]]; spawn(c, a2, { detached: true, stdio: 'ignore' }).on('error', () => out('Open that file in Chrome or Edge.')).unref(); }
}

const cmds = { studio, looks, film };
if (!cmds[cmd] || !ref) { out('usage: node tools/scene-studio.mjs studio | looks | film <ref> [flags] (see the top of this file)'); process.exitCode = 2; }
else cmds[cmd]().catch((e) => { out('error: ' + (e && e.message || e)); process.exitCode = 1; });
