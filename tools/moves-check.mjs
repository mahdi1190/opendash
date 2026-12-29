/* Finds where what moves runs into what stands: train, tram, cable car, boats, raft and balloon are sent round once by the game's own sums (a round is all there
   is: the clock repeats it), and the body of each car is held against everything that stands on the map (the world of tools/world-check.mjs) and against the ground.
     node tools/moves-check.mjs            by ride and by kind of thing, the deepest first (about half a minute once the world is there)
       --only train,tram   only these      --plant   puts posts on every line and says how many it finds      --all   every one
   A fault: { ride, what, kind, id, x, y (cells), deep (how far inside the body), h (over its foot) }. What is meant is allowed by KIND in MEANT, with the reason. */
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { loadWorld } from './world-stand.mjs'; import { World, together } from './world-check.mjs';
const has = n => process.argv.includes('--' + n), arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; }, ZS = .8, t0 = performance.now();
/* [ride, kind of thing, why] */
const MEANT = [
];
/* how much of it is body, from its foot up; wide: more than its hull where it bulges (paddle boxes) */
const BODY = { train: [.34, 2.05], tram: [.3, 2.3], cable: [.02, 2], steamer: [.05, 2.6], ferry: [.05, 2.6], raft: [.05, .9], balloon: [.05, 4.5] };
/** Every place each car is in during one round, as far apart as `step`. */
export async function rounds(step = .12) {
  const { g, IN } = await loadWorld(); g.console = console; g.__step = step;
  return JSON.parse(IN(`(()=>{const D=RK.data(),out=[];for(const p of RK.parts)if(p.build&&!/fair|passengers|riders/.test(p.name))p.build();
    for(let n=0;n<20000&&RK.jobs.length;n++){const j=RK.jobs[0];if(!j.g){const r=j.fn();j.g=r&&r.next?r:{next:()=>({done:true})};}if(j.g.next().done)RK.jobs.shift();}
    V.layTown(GardenCity7,{key:'city'}); /* (its bridges first: the rails lie on their decks) */
    for(const d of D.trams)if(![...V.TRAMS.values()].some(T=>T.D&&T.D.id===d.id))V.tramLine(Object.assign({},d,{stops:d.stops.map(s=>[s.id,s.x,s.y,s.name])}),{key:d.id});
    const walk=(id,kind,per,parts,at)=>{parts.forEach((p,k)=>{const L=[];let l=null;const q={};for(let t=0;t<per;t+=.05){at(k,t,q);if(l&&Math.hypot(q.x-l[0],q.z-l[2])<__step&&Math.abs(q.yaw-l[3])<.03&&Math.abs(q.y-l[1])<.08)continue;l=[q.x,q.y,q.z,q.yaw,q.pitch||0];L.push(l.map(v=>Math.round(v*1e3)/1e3));}out.push({id,kind,part:k,hx:p.hx,hz:p.hz,L});});};
    for(const R of _ride.rides.values()){const per=R.folk&&R.folk.period||R.period;if(per)walk(R.id,R.kind,per,R.parts,(k,t,q)=>R.place(0,k,t,q));else out.push({id:R.id,kind:R.kind,none:1});}
    for(const T of V.TRAMS.values())walk(T.key,'tram',T.period,[{hx:.78,hz:2.4}],(k,t,q)=>{const w=T.way.at(t,{});q.x=w.x;q.y=w.y;q.z=w.z;q.yaw=w.yaw;q.pitch=-(w.pitch||0);});
    return JSON.stringify(out);})()`));
}
/* a boat is no box: her bow and stern draw in, her paddle boxes stand out (56r-ride-3boat.js) */
const SHIP = { hx: 1.86, hz: 4.7, side: z => z < 1.12 ? 1.86 : 1.3 * Math.pow(Math.max(0, 1 - Math.pow(z / 4.75, 2.7)), .72) + .06 };
/** What of the world is inside a body on its way. */
export function clash(W, R0, extra) {
  const R = /steamer|ferry/.test(R0.kind) ? Object.assign({}, R0, SHIP) : R0;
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
const meant = f => MEANT.some(([r, k]) => r.test(f.ride0) && k.test(f.kind));
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = await together(), W = new World(typeof dir === 'string' ? dir : dir.dir), RR = await rounds(), only = arg('only') && arg('only').split(','); let F = [], miss = 0, all = 0; const T = [];
  for (const R of RR) { if (only && !only.includes(R.kind)) continue; if (R.none) { T.push(`${R.id}: goes only when somebody sends it, not looked at`); continue; }
    let extra = null; if (has('plant')) { extra = []; for (let i = 5; i < 25; i++) { const p = R.L[Math.floor(R.L.length * i / 30)]; extra.push({ x: p[0], y0: p[1] + BODY[R.kind][0], z: p[2], id: 'post' + i }); } }
    const L = clash(W, R, extra); if (extra) { all += 20; miss += 20 - L.filter(f => f.kind === 'planted').length; } T.push(`${R.id} ${R.part}: ${R.L.length} places`); for (const f of L) { f.ride0 = R.kind; if (f.kind !== 'planted' && !meant(f)) F.push(f); } }
  /* one line for a thing, whichever cars touch it */
  const by = new Map(); for (const f of F) { const k = f.ride + f.src + f.id + f.kind + (f.src === 'ground' ? Math.round(f.x / 4) + ',' + Math.round(f.y / 4) : ''), o = by.get(k); if (!o || o.deep < f.deep) by.set(k, f); } F = [...by.values()].sort((a, b) => b.deep - a.deep);
  console.log(T.join('\n')); if (has('plant')) console.log(`planted posts found: ${all - miss} of ${all}`); console.log(`${F.length} things in the way, ${Math.round((performance.now() - t0) / 1e3)} s`); for (const f of F.slice(0, has('all') ? 1e9 : 60)) console.log(`  ${f.ride} ${f.src} ${f.kind} ${f.id}  ${f.x.toFixed(2)},${f.y.toFixed(2)}  deep ${f.deep.toFixed(2)} at height ${f.h.toFixed(2)}`); process.exit(F.length ? 1 : 0);
}
