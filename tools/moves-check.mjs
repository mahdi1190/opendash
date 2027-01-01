/* Finds where what moves runs into what stands: train, tram, cable car, boats, raft and balloon are sent round once by the game's own sums (a round is all there
   is: the clock repeats it), and the body of each car is held against everything that stands on the map (the world of tools/world-check.mjs) and against the ground.
   Those on foot go through a whole day, and through every town's evening, the same way.
     node tools/moves-check.mjs            by ride and by kind of thing, the deepest first (about half a minute once the world is there)
       --only train,tram   only these      --rides   nobody on foot      --plant   puts posts on every line and says how many it finds      --all   every one
   A fault: { ride, what, kind, id, x, y (cells), deep (how far inside the body), h (over its foot) }. What is meant is allowed by KIND in MEANT, with the reason. */
import { looked } from './looked.mjs'; import fs from 'node:fs'; import v8 from 'node:v8'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { loadWorld } from './world-stand.mjs'; import { World, together } from './world-check.mjs';
const has = n => process.argv.includes('--' + n), arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; }, ZS = .8, t0 = performance.now();
/* [ride or folk, kind of thing, why, and how deep it may be] */
const MEANT = [
  [/^folk$/, /^(bush|tree)-/, 'leaves and boughs give way to a sleeve', .1],
  [/^folk$/, /^stall-/, 'a keeper stands close behind the counter and touches it', .08],
  [/^folk$/, /./, 'a sleeve brushes past: less than half of the .1 round the middle of a body', .05],
];
/* how much of it is body, from its foot up; wide: more than its hull where it bulges (paddle boxes) */
const BODY = { train: [.34, 2.05], tram: [.3, 2.3], cable: [.02, 2], steamer: [.05, 2.6], ferry: [.05, 2.6], raft: [.05, .9], balloon: [.12, 2.1], bag: [3.2, 9.3] };
/** Every place each car is in during one round, as far apart as `step`. */
export async function rounds(step = .12) {
  const { g, IN } = await loadWorld(); g.console = console; g.__step = step;
  return JSON.parse(IN(`(()=>{const D=RK.data(),out=[];for(const p of RK.parts)if(p.build&&!/fair|passengers|riders/.test(p.name))p.build();
    for(let n=0;n<20000&&RK.jobs.length;n++){const j=RK.jobs[0];if(!j.g){const r=j.fn();j.g=r&&r.next?r:{next:()=>({done:true})};}if(j.g.next().done)RK.jobs.shift();}
    V.layTown(GardenCity7,{key:'city'}); /* (its bridges first: the rails lie on their decks) */
    for(const d of D.trams)if(![...V.TRAMS.values()].some(T=>T.D&&T.D.id===d.id))V.tramLine(Object.assign({},d,{stops:d.stops.map(s=>[s.id,s.x,s.y,s.name])}),{key:d.id});
    const walk=(id,kind,per,parts,at)=>{parts.forEach((p,k)=>{const L=[];let l=null;const q={};for(let t=0;t<per;t+=.05){at(k,t,q);if(l&&Math.hypot(q.x-l[0],q.z-l[2])<__step&&Math.abs(q.yaw-l[3])<.03&&Math.abs(q.y-l[1])<.08)continue;l=[q.x,q.y,q.z,q.yaw,q.pitch||0];L.push(l.map(v=>Math.round(v*1e3)/1e3));}out.push({id,kind,part:k,hx:p.hx,hz:p.hz,L});});};
    for(const R of _ride.rides.values()){const per=R.folk&&R.folk.period||R.period;if(per)walk(R.id,R.kind,per,R.parts,(k,t,q)=>R.place(0,k,t,q));else out.push({id:R.id,kind:R.kind,none:1});}
    /* the raft: down the whole river, as far to either side as the crew can bring it; a balloon sent up and let down as low as it goes, its basket and its bag; those that only drift */
    const fly=(id,hx,hz,hi,round,n,at)=>{const L=[],q={};for(let i=0;i<=n;i++){at(i/n,q);L.push([q.x,q.y,q.z,q.yaw,q.pitch||0].map(v=>Math.round(v*1e3)/1e3))}out.push({id,kind:round?'bag':'balloon',part:0,hx,hz,round,L})};
    out.splice(0,out.length,...out.filter(q=>!q.none));for(const l of RK.rafts){const R=l.R,L=[],q={};for(let s=R.s0;s<=R.s1;s+=.12){const w=Math.max(0,R.wide(s)-.78);for(const lat of [-w,-w/2,0,w/2,w]){R.go={t0:0,s,lat,v:0,vl:0,spin:0};R.place(0,0,1,q);L.push([q.x,q.y,q.z,q.yaw,q.pitch].map(v=>Math.round(v*1e3)/1e3))}}R.go=null;out.push({id:R.id,kind:'raft',part:0,hx:.75,hz:1.05,L})}
    for(const l of RK.balloons){if(l.ride){const at=(u,q)=>{l.R.fl={t0:0,at:0,off:-5,v:0,b:0,n:0};l.R.place(0,0,Math.max(.01,u*l.R.dur*.9999),q)};fly(l.R.id,.62,.62,0,0,900,at);fly(l.R.id,2.9,2.9,0,2.9,900,at);l.R.fl=null}
      else{const n=l.H.length,at=(u,q)=>{const v=u*n,a=Math.floor(v)%n,b=(a+1)%n,k=v-Math.floor(v);l.K.at(u*l.K.len,q);q.y=l.H[a]+(l.H[b]-l.H[a])*k*k*(3-2*k)-1.2;q.yaw=0;q.pitch=0};fly('balloon '+l.i,.62,.62,0,0,900,at);fly('balloon '+l.i,2.9,2.9,0,2.9,900,at)}}
    for(const T of V.TRAMS.values())walk(T.key,'tram',T.period,[{hx:.78,hz:2.4}],(k,t,q)=>{const w=T.way.at(t,{});q.x=w.x;q.y=w.y;q.z=w.z;q.yaw=w.yaw;q.pitch=-(w.pitch||0);});
    return JSON.stringify(out);})()`));
}
/* a boat is no box: her bow and stern draw in, her paddle boxes stand out (56r-ride-3boat.js) */
const SHIP = { hx: 1.86, hz: 4.7, side: z => z < 1.12 ? 1.86 : 1.3 * Math.pow(Math.max(0, 1 - Math.pow(z / 4.75, 2.7)), .72) + .06 };
/** What of the world is inside a body on its way. */
export function clash(W, R0, extra) {
  const R = /steamer|ferry/.test(R0.kind) ? Object.assign({}, R0, SHIP) : R0.round ? Object.assign({}, R0, { side: z => Math.sqrt(Math.max(0, R0.round * R0.round - z * z)) }) : R0;
  const [lo, hi] = BODY[R.kind], C = .5, hit = new Map(), cells = new Map(), r = Math.hypot(R.hx, R.hz), key = (a, b) => a * 4096 + b;
  R.L.forEach((p, i) => { const n = Math.ceil(R.hz / .3); for (let a = -n; a <= n; a++) for (let b = -2; b <= 2; b++) { const lx = R.hx * b / 2, lz = R.hz * a / n, k = key(Math.floor((p[0] + Math.cos(p[3]) * lx + Math.sin(p[3]) * lz) / C), Math.floor((p[2] - Math.sin(p[3]) * lx + Math.cos(p[3]) * lz) / C)); let s = cells.get(k); if (!s) cells.set(k, s = []); if (s[s.length - 1] !== i) s.push(i); } });
  const point = (x, y, z, name, p) => { const s = cells.get(key(Math.floor(x / C), Math.floor(z / C))); if (!s) return; let o = hit.get(name); for (const i of s) { const q = R.L[i], dx = x - q[0], dz = z - q[2], c = Math.cos(q[3]), n = Math.sin(q[3]), lz = dx * n + dz * c, ez = R.hz - Math.abs(lz); if (ez < .04) continue; const ex = (R.side ? R.side(Math.abs(lz)) : R.hx) - Math.abs(dx * c - dz * n); if (ex < .04) continue; const h = y - q[1] - lz * Math.tan(q[4]); if (h < lo || h > hi) continue; const d = Math.min(ex, ez, h - lo + .04); if (!o) hit.set(name, o = { ride: R.id, part: R.part, kind: p.kind, src: p.src, id: p.id, deep: 0 }); if (d > o.deep) Object.assign(o, { deep: d, x, y: z / ZS, h: h }); } };
  let bx0 = 1e9, bx1 = -1e9, bz0 = 1e9, bz1 = -1e9; for (const p of R.L) { bx0 = Math.min(bx0, p[0] - r); bx1 = Math.max(bx1, p[0] + r); bz0 = Math.min(bz0, p[2] - r); bz1 = Math.max(bz1, p[2] + r); }
  for (const p of W.pieces) { const b = p.box; if (b && (b[3] < bx0 || b[0] > bx1 || b[5] < bz0 || b[2] > bz1)) continue; const P = p.soup.P, name = p.src + '/' + p.id + '/' + p.kind;
    for (let o = p.n0 * 9; o < p.n1 * 9; o += 9) { const x0 = Math.min(P[o], P[o + 3], P[o + 6]), x1 = Math.max(P[o], P[o + 3], P[o + 6]), z0 = Math.min(P[o + 2], P[o + 5], P[o + 8]), z1 = Math.max(P[o + 2], P[o + 5], P[o + 8]); if (x1 < bx0 || x0 > bx1 || z1 < bz0 || z0 > bz1) continue;
      let on = false; for (let a = Math.floor(x0 / C); a <= Math.floor(x1 / C) && !on; a++) for (let c = Math.floor(z0 / C); c <= Math.floor(z1 / C); c++) if (cells.has(key(a, c))) { on = true; break; } if (!on) continue;
      const m = Math.max(1, Math.ceil(Math.max(Math.hypot(P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]), Math.hypot(P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]), Math.hypot(P[o + 6] - P[o + 3], P[o + 7] - P[o + 4], P[o + 8] - P[o + 5])) / .12)); for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const u = i / m, v = j / m, w = 1 - u - v; point(P[o] * w + P[o + 3] * u + P[o + 6] * v, P[o + 1] * w + P[o + 4] * u + P[o + 7] * v, P[o + 2] * w + P[o + 5] * u + P[o + 8] * v, name, p); } } }
  for (const e of extra || []) for (let y = 0; y < 1.5; y += .1) point(e.x, e.y0 + y, e.z, e.id, { kind: 'planted', src: 'plant', id: e.id });
  /* the ground itself */
  const G = W.G; for (const k of cells.keys()) { const a = Math.floor(k / 4096), c = k % 4096; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = (a + (i + .5) / 4) * C, z = (c + (j + .5) / 4) * C, h = G.H[Math.min(G.M - 1, Math.round(z * 8)) * G.N + Math.min(G.N - 1, Math.round(x * 8))]; point(x, h, z, 'ground/' + (x / 4 | 0) + ',' + (z / 4 | 0), { kind: 'the ground', src: 'ground', id: '' }); } }
  return [...hit.values()];
}
/* ---------- those on foot ----------
   Everybody's whole day (cityLegs: the plan each page follows by itself) and every evening's people: the lines they walk and the spots they stand on. Four parts side by side; kept with the world. */
const FOLK4 = 4, STEP = .1;
async function folkPart(n, file) {
  const { IN, g } = await loadWorld(); g.console = console; g.__wood = JSON.stringify(v8.deserialize(fs.readFileSync(path.join(path.dirname(file), 'nature.bin'))).solids.filter(b => /^(bush|tree)-/.test(b[0]) && !b[1]));   /* (as in the game: feet, stalls and posts go round what has grown, bushes too) */
  const r = IN(`(()=>{window.Vale3D=window.Vale3D||V;V.layTown(GardenCity7,{key:'city'});{const L=_m6Data();let k=0;for(const b of JSON.parse(__wood)){if(L.list[0].some(o=>o.grow&&Math.abs(o.x-b[2])<.1&&Math.abs(o.z-b[3])<.1))continue;_m6Put(L,0,{kind:b[0],id:'',x:b[2],z:b[3],hx:b[4],hz:b[5],c:b[6],s:b[7],round:!!b[8],h:b[9],grow:1});k++}_fos.grew=k;}for(let k=0;k<300&&!_ctyReady(500);k++);const T=Object.assign({},cityClock()),out={lines:[],spots:[],eve:[],ids:0},had=new Set(),ids=_ctyIds(),r=v=>Math.round(v*100)/100;
    for(let i=${n};i<ids.length;i+=${FOLK4}){const id=ids[i];out.ids++;let last=-1;for(let s=450;s<86400;s+=900){if(s<last)continue;T.s=s;const q=cityLegs(id,T);if(!q||!q.L||!q.L.length)continue;last=Math.max(s,q.L[q.L.length-1].t1);for(const l of q.L){if(l.W){const P=l.W.P,a=P[0],b=P[P.length-1],k=[a[0],a[1],b[0],b[1],P.length].map(r).join();if(!had.has(k)){had.add(k);out.lines.push([id,P.map(p=>[r(p[0]),r(p[1])])])}}else if(!l.room&&l.x!=null&&!l.seat){const k=r(l.x)+','+r(l.y);if(!had.has(k)){had.add(k);out.spots.push([id,r(l.x),r(l.y),l.pose||'',l.tight||0])}}}}}
    if(!${n})for(const t of playTowns()){const S=eveSet(t);for(const c of S.C){out.spots.push(['evening '+t.i,r(c.x),r(c.y),'',0]);if(c.x!==c.ex||c.y!==c.ey)out.lines.push(['evening '+t.i,[[r(c.x),r(c.y)],[r(c.ex),r(c.ey)]]])}for(const [k,L,rad] of [['stall',S.stalls,.85],['fire',[S.fire],1.1],['battery',[S.battery],.5],['pole',S.ring,.1]])for(const q of L)if(q)out.eve.push([k+' '+t.i,r(q.x),r(q.y),rad])}
    return JSON.stringify(out)})()`); fs.writeFileSync(file, r); }
async function folk(dir) {
  const files = Array.from({ length: FOLK4 }, (_, i) => path.join(dir, 'folk-w' + i + '.json')); await Promise.all(files.map((f, i) => fs.existsSync(f) ? 0 : new Promise((ok, no) => spawn(process.execPath, ['--max-old-space-size=2500', fileURLToPath(import.meta.url), '--folk-part', String(i), f], { stdio: 'inherit' }).on('exit', c => c ? no(Error('folk ' + i)) : ok()))));
  const all = { lines: [], spots: [], eve: [], ids: 0 }; for (const f of files) { const q = JSON.parse(fs.readFileSync(f)); for (const k of ['lines', 'spots', 'eve']) for (const v of q[k]) all[k].push(v); all.ids += q.ids; } return all;
}
/** What a body walks through: the middle of it (REACH wide) in something as high as its knee to its head. */
const REACH = .1, END = 1.2;
export function onFoot(W, F, posts) {
  const N = 3840, M = 3072, who = new Int32Array(N * M).fill(-1), names = W.pieces.concat(W.grown), mark = (x, y, z, i) => { const a = x / STEP | 0, b = z / STEP | 0; if (a < 0 || b < 0 || a >= N || b >= M) return; const h = y - W.stand(x, z); if (h > .4 && h < 1.3) who[b * N + a] = i; };
  names.forEach((p, i) => { if (p.soft || p.floor === 1 || p.src === 'street') return; const P = p.soup.P; for (let o = p.n0 * 9; o < p.n1 * 9; o += 9) { const lo = Math.min(P[o + 1], P[o + 4], P[o + 7]), hi = Math.max(P[o + 1], P[o + 4], P[o + 7]), g = W.stand((P[o] + P[o + 3] + P[o + 6]) / 3, (P[o + 2] + P[o + 5] + P[o + 8]) / 3); if (hi < g - .5 || lo > g + 3) continue; const L = Math.max(Math.hypot(P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]), Math.hypot(P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]), Math.hypot(P[o + 6] - P[o + 3], P[o + 7] - P[o + 4], P[o + 8] - P[o + 5])), m = Math.min(160, Math.max(1, Math.ceil(L / .08)));
    for (let a = 0; a <= m; a++) for (let b = 0; b <= m - a; b++) { const u = a / m, v = b / m, w = 1 - u - v; mark(P[o] * w + P[o + 3] * u + P[o + 6] * v, P[o + 1] * w + P[o + 4] * u + P[o + 7] * v, P[o + 2] * w + P[o + 5] * u + P[o + 8] * v, i); } } });
  (posts || []).forEach((q, n) => { const i = names.push({ kind: 'planted', id: 'post' + n, src: 'plant' }) - 1; for (let h = .5; h < 1.3; h += .1) mark(q[0], W.stand(q[0], q[1]) + h, q[1], i); });
  const hit = new Map(), see = (id, x, z, r, how) => { const R = Math.ceil(r / STEP); for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const i = Math.floor(x / STEP) + a, j = Math.floor(z / STEP) + b; if (i < 0 || j < 0 || i >= N || j >= M) continue; const d = Math.hypot((i + .5) * STEP - x, (j + .5) * STEP - z), k = who[j * N + i]; if (k < 0 || d > r) continue; const p = names[k], key = how + k, o = hit.get(key); if (!o) hit.set(key, { ride: how, src: p.src, kind: p.kind, id: p.id, x, y: z / ZS, deep: r - d, h: 0, who: new Set([id]) }); else { o.who.add(id); if (r - d > o.deep) Object.assign(o, { deep: r - d, x, y: z / ZS }); } } };
  /* (the last step to a door, a seat or a counter is into it: END of each way is left out; many go the same stretch, it is walked once) */
  const done = new Set(); for (const [id, P] of F.lines) { const D = [0]; for (let n = 1; n < P.length; n++) D.push(D[n - 1] + Math.hypot(P[n][0] - P[n - 1][0], (P[n][1] - P[n - 1][1]) * ZS)); const all = D[D.length - 1]; for (let n = 1; n < P.length; n++) { const [ax, ay] = P[n - 1], [bx, by] = P[n], l = D[n] - D[n - 1], whole = D[n - 1] >= END && D[n] <= all - END, key = whole && ax + ',' + ay + ',' + bx + ',' + by; if (D[n] < END || D[n - 1] > all - END || whole && done.has(key)) continue; if (whole) done.add(key); const m = Math.max(1, Math.ceil(l / STEP)); for (let k = 0; k <= m; k++) { const d = D[n - 1] + l * k / m; if (d >= END && d <= all - END) see(id, ax + (bx - ax) * k / m, (ay + (by - ay) * k / m) * ZS, REACH, 'walks through'); } } }
  for (const [id, x, y, pose] of F.spots) if (!/^(sit|lie|sleep|lean)/.test(pose)) see(id, x, y * ZS, REACH, 'stands in'); for (const [id, x, y, r] of F.eve) see(id, x, y * ZS, r, id.split(' ')[0] + ' of an evening in');
  return [...hit.values()].map(o => Object.assign(o, { ride0: 'folk', n: o.who.size, who: [...o.who].slice(0, 3).join(' ') }));
}
const meant = f => MEANT.some(([r, k, , deep = 9]) => r.test(f.ride0) && k.test(f.kind) && f.deep <= deep);
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (has('folk-part')) { await folkPart(+arg('folk-part'), process.argv[process.argv.indexOf('--folk-part') + 2]); process.exit(0); }
  const dir = await together(), F0 = has('rides') ? null : folk(dir), W = new World(typeof dir === 'string' ? dir : dir.dir), RR = await rounds(), only = arg('only') && arg('only').split(','); let F = [], miss = 0, all = 0, went = 0; const T = [];
  for (const R of RR) { if (only && !only.includes(R.kind)) continue; if (R.none) { T.push(`${R.id}: goes only when somebody sends it, not looked at`); continue; }
    went += R.L.length > 1; let extra = null; if (has('plant')) { extra = []; for (let i = 5; i < 25; i++) { const p = R.L[Math.floor(R.L.length * i / 30)]; extra.push({ x: p[0], y0: p[1] + BODY[R.kind][0], z: p[2], id: 'post' + i }); } }
    const L = clash(W, R, extra); if (extra) { all += 20; miss += 20 - L.filter(f => f.kind === 'planted').length; } T.push(`${R.id} ${R.part}: ${R.L.length} places`); for (const f of L) { f.ride0 = R.kind; if (f.kind !== 'planted' && !meant(f)) F.push(f); } }
  if (F0 && !only) { const D = await F0; looked(D.ids, 'people'); looked(D.lines.length, 'ways they walk'); went++; let posts = null; if (has('plant')) { posts = []; for (let i = 0; i < 40; i++) { const P = D.lines[Math.floor((i + .5) * D.lines.length / 40)][1], q = P[P.length >> 1]; posts.push([q[0], q[1] * ZS]); } } const L = onFoot(W, D, posts); if (posts) { all += 40; miss += 40 - new Set(L.filter(f => f.kind === 'planted').map(f => f.id)).size; } T.push(`${D.ids} people: ${D.lines.length} ways, ${D.spots.length} spots, ${D.eve.length} things of the evenings`); for (const f of L) if (f.kind !== 'planted' && !meant(f)) F.push(f); }
  /* one line for a thing, whichever cars touch it */
  const by = new Map(); for (const f of F) { const k = f.ride + f.src + f.id + f.kind + (f.src === 'ground' ? Math.round(f.x / 4) + ',' + Math.round(f.y / 4) : ''), o = by.get(k); if (!o || o.deep < f.deep) by.set(k, f); } F = [...by.values()].sort((a, b) => b.deep - a.deep);
  looked(W.pieces.length, 'things that stand on the map'); looked(went, 'rides and crowds sent round'); console.log(T.join('\n')); if (has('plant')) console.log(`planted posts found: ${all - miss} of ${all}`); console.log(`${F.length} things in the way, ${Math.round((performance.now() - t0) / 1e3)} s`); for (const f of F.slice(0, has('all') ? 1e9 : 60)) console.log(`  ${f.ride} ${f.src} ${f.kind} ${f.id}  ${f.x.toFixed(2)},${f.y.toFixed(2)}  deep ${f.deep.toFixed(2)} at height ${f.h.toFixed(2)}${f.n ? `  ${f.n} people, ${f.who}` : ''}`); process.exit(F.length ? 1 : 0);
}
