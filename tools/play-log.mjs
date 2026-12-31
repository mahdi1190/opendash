#!/usr/bin/env node
// tools/play-log.mjs - what went wrong while playing, worst first, out of the play log the garden keeps (data/logs/play).
//
//   node tools/play-log.mjs <play-....jsonl | folder> [the other player's file] [--last <minutes>] [--json]
//
// With two files it also lays them side by side on the shared clock and says where the two screens did not agree about where somebody stood.
// Places are put together in squares of 6 by 6, so one bad corner is one line however often you pass it.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; }, last = Number(opt('--last')) || 0, js = args.includes('--json'), files = args.filter(a => !a.startsWith('--'));
if (!files.length) { console.error('Which log? node tools/play-log.mjs <file or folder> [other file]'); process.exit(2); }
const read = (p) => {
  if (statSync(p).isDirectory()) { const f = readdirSync(p).filter(f => /^play-.*\.jsonl$/.test(f)).sort().pop(); if (!f) { console.error('No play log in ' + p); process.exit(2); } p = join(p, f); }
  const R = []; for (const l of readFileSync(p, 'utf8').split('\n')) if (l) try { R.push(JSON.parse(l)); } catch { /* a torn line */ }
  if (!last || !R.length) return R; const end = Math.max(...R.map(r => r.t)); return R.filter(r => r.t > end - last * 60);
};
const A = read(files[0]), B = files[1] ? read(files[1]) : null, SQ = 6, out = {};
const med = (L) => L.length ? [...L].sort((a, b) => a - b)[L.length >> 1] : 0, sum = (L) => L.reduce((a, b) => a + b, 0), r1 = (v) => Math.round(v * 10) / 10;
const where = (r) => r.room ? 'room ' + r.room : `${Math.round(r.x / SQ) * SQ},${Math.round(r.y / SQ) * SQ}` + (r.layer ? ' under' : '');
const group = (L, f) => { const m = new Map(); for (const r of L) { const k = f(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return [...m]; };
const S = A.filter(r => r.k === 's');
out.session = { from: A[0] && A[0].at, to: A.length ? A[A.length - 1].at : '', minutes: r1(S.length * 2 / 60), fps: med(S.map(r => r.fps)), worstTenth: S.length ? [...S].sort((a, b) => a.fps - b.fps)[Math.floor(S.length / 10)].fps : 0, late: r1(sum(S.map(r => r.over)) / (S.length || 1)) + '%', calls: med(S.map(r => r.calls)), gfx: [...new Set(S.map(r => r.gfx).filter(Boolean))].join(',') };
out.slowPlaces = group(S, where).filter(([, L]) => L.length > 2).map(([at, L]) => ({ at, fps: med(L.map(r => r.fps)), max: Math.max(...L.map(r => r.max)), calls: med(L.map(r => r.calls)), kTris: med(L.map(r => r.tris)), sec: L.length * 2 })).sort((a, b) => a.fps - b.fps).slice(0, 12);
const slow = A.filter(r => r.k === 'slow'), AV = S.filter(r => Array.isArray(r.avg));
if (AV.length) out.picture = Object.fromEntries(['tick', 'draw', 'turn', 'out'].map((k, i) => [k, med(AV.map(r => r.avg[i]))]));   // (ms of an ordinary picture: the 3D garden, the drawing, the rest of the turn, everything between two pictures)
{ const H = A.filter(r => r.k === 'hid'); if (H.length) out.hidden = H.map(r => ({ at: r.at, sec: r.sec, with: r.with, beats: r.beats, longestWait: r.wait })); }
out.freezes = { n: slow.length, seconds: r1(sum(slow.map(r => r.ms)) / 1000), by: group(slow, r => r.draw > r.ms * .5 ? 'drawing' : r.pms > r.ms * .3 ? 'part ' + r.part : r.tick > r.ms * .5 ? 'many parts' : r.out == null ? 'outside the garden\'s own work' : r.turn > r.ms * .4 ? 'the rest of the picture (people, creatures, board)' : r.gc ? 'garbage' : r.still > r.ms * .4 ? 'the card or another program' : r.lay > r.ms * .4 ? 'page layout' : r.by ? 'script ' + r.by.split(', ')[0].replace(/ \d+$/, '') : 'outside the picture').map(([by, L]) => ({ by, n: L.length, worst: Math.max(...L.map(r => r.ms)), at: where(L.reduce((a, r) => r.ms > a.ms ? r : a)) })).sort((a, b) => b.n * b.worst - a.n * a.worst).slice(0, 10) };
{ // a page that stopped for good: 'freeze' (the watcher, while it hung), 'thaw' (it came back), 'cut' (read at the next start; the same page's freeze says more)
  const Z = A.filter(r => r.k === 'freeze'), T = A.filter(r => r.k === 'thaw'), one = (r) => ({ at: (r.d ? r.d + ' ' : '') + r.at, x: r.x, y: r.y, h: r.h, room: r.room, pose: r.pose, act: r.act, ride: r.lp, with: r.with, fps: r.fps, mb: r.mb });
  out.stopped = [...Z.map(r => { const t = T.find(q => q.s === r.s && q.n === r.n); return { ...one(r), in: r.part, or: r.or, before: (r.ev || []).join(', '), ended: t ? `came back after ${r1(t.ms / 1000)} s` : 'never came back' }; }), ...A.filter(r => r.k === 'cut' && !Z.some(z => z.s === r.s)).map(r => ({ ...one(r), slowest: r.long, ended: 'the page went without a goodbye' }))]; }
for (const k of ['hole', 'stuck', 'inside', 'jump', 'cam', 'friendjump']) out[k] = group(A.filter(r => r.k === k), where).map(([at, L]) => ({ at, n: L.length, x: L[0].x, y: L[0].y, h: L[0].h, pose: L[0].pose, ...(L[0].d ? { d: Math.max(...L.map(r => r.d)) } : {}) })).sort((a, b) => b.n - a.n).slice(0, 15);
out.card = A.filter(r => r.k === 'gl').map(r => ({ at: r.at, x: r.x, y: r.y, room: r.room, is: r.is, n: r.n, whileOpening: r.open === 0 ? 'yes' : undefined, ms: r.ms }));   // (the graphics card let go of the picture, and when it was back)
out.slowOpenings = A.filter(r => r.k === 'open').map(r => ({ at: r.at, ms: r.ms, stages: r.by, programs: r.made }));   // (from 7 s on)
out.links = A.filter(r => r.k === 'link' || r.k === 'friend').map(r => `${r.at} ${r.k === 'link' ? r.is + (r.ms ? ' ' + r.ms + ' ms' : '') : 'friend ' + r.is}`);
{ const N = A.filter(r => r.k === 'net'), of = (k) => sum(N.map(r => r[k] || 0));
  // messages: over the limit (waited), given up (lost), asked for again (ask, again), never had (gone), said again by the page (again2)
  if (N.length) out.messages = { times: N.length, out: of('out'), in: of('in'), waited: of('waited'), lost: of('lost'), outOfTurn: of('late'), askedAgain: of('ask'), saidAgain: of('again'), neverCame: of('gone'), errors: of('err'), pageSaidAgain: of('again2'), pageGaveUp: of('failed'), storesDiffered: of('sums'), longestQueue: Math.max(...N.map(r => r.high || 0)), lostBy: N.map(r => r.by).filter(Boolean).pop() || '', worst: [...N].sort((a, b) => (b.gone || 0) + (b.lost || 0) - (a.gone || 0) - (a.lost || 0)).slice(0, 3).map(r => `${r.at}: ${(r.lost || 0) + (r.gone || 0)} gone, ${r.waited || 0} waited`).join('; ') }; }
out.errors = group(A.filter(r => r.k === 'error'), r => r.m).map(([m, L]) => ({ m, n: L.length, at: L[0].at }));
const words = new Map(A.filter(r => r.k === 'words').map(r => [r.pic, r.said]));   // (F8 pressed a second time)
out.notes = A.filter(r => r.k === 'note').map(r => ({ at: r.at, x: r.x, y: r.y, h: r.h, room: r.room, pose: r.pose, said: words.get(r.pic) || r.said || '', pic: r.pic + '.jpg', look: r.look ? r.look.join(',') : undefined, eye: r.eye ? r.eye.join(',') : undefined, middle: r.mid, near: r.near ? r.near.map(q => q[1] + ' ' + q[2] + ' (' + q[0] + ')').join(', ') : undefined }));
if (B) {   // where I stood, and where the other screen showed me at that moment
  const lay = (P, Q) => { const s = P.filter(r => r.k === 's' && !r.room), D = []; for (const q of Q) { if (q.k !== 's' || q.fx == null || q.room) continue; let lo = 0, hi = s.length - 1; while (lo < hi) { const m = lo + hi >> 1; if (s[m].t < q.t) lo = m + 1; else hi = m; } const b = s[lo], a = s[lo - 1]; if (!a || !b || b.t - a.t > 4) continue; const k = (q.t - a.t) / (b.t - a.t || 1), d = Math.hypot(a.x + (b.x - a.x) * k - q.fx, (a.y + (b.y - a.y) * k - q.fy) * .8); D.push({ d, r: q }); } return { pairs: D.length, usual: r1(med(D.map(q => q.d))), apart: group(D.filter(q => q.d > 4).map(q => ({ ...q.r, d: q.d })), where).map(([at, L]) => ({ at, n: L.length, most: r1(Math.max(...L.map(r => r.d))), from: L[0].at })).sort((a, b) => b.n - a.n).slice(0, 10) }; };
  out.together = { firstOnSecond: lay(A, B), secondOnFirst: lay(B, A) };
}
if (js) console.log(JSON.stringify(out, null, 1)); else for (const [k, v] of Object.entries(out)) { const L = Array.isArray(v) ? v : null; if (L && !L.length) { console.log(`${k}: none`); continue; } console.log(`\n${k}`); if (L) for (const r of L) console.log('  ' + (typeof r === 'string' ? r : Object.entries(r).filter(([, q]) => q !== undefined && q !== '').map(([a, b]) => `${a} ${b}`).join('  '))); else for (const [a, b] of Object.entries(v)) if (b && typeof b === 'object') { if (Array.isArray(b)) for (const q of b) console.log('  ' + Object.entries(q).map(([c, d]) => `${c} ${d}`).join('  ')); else console.log(`  ${a}: ${JSON.stringify(b)}`); } else console.log(`  ${a}: ${b}`); }
