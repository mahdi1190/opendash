/* TRACKS AND LINES: every line something runs on, from end to end, a quarter of a step at a time, against the ground AS IT IS DRAWN (the sheets of
   src/vale3d/10-land.js, near and far), the floors, the water and everything that stands on the map.
     node tools/lines-check.mjs            counts by line and by fault, the worst place of each
       --only train,tram   only these      --all   every stretch      --lines   only the way itself (no bodies: no world needed, half a minute)
       --plant   lays a dozen faults of each kind and says how many are found
   THE CONTRACT: the rail lies on the drawn ground, a bridge, an embankment or in a tunnel with a mouth at both ends; a gentle rise; free height over it; no vehicle enters earth, wall, water or a thing;
   a boat has water under her everywhere. Nothing here knows a place by name: only kinds of line. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { loadWorld } from './world-stand.mjs';
const has = n => process.argv.includes('--' + n), arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; }, ZS = .8;
/** What is asked of each kind. head: the top of the rail over the line's own height; gauge: half; bed: [half width, its top there]; grade: most rise for a unit; bend: most change of the rise within a unit;
    air: how far its foot may stand over the ground without a bridge; far: how high the plain ribbon lies that is drawn from far off. */
export const ASK = {
  train: { head: .17, gauge: .36, bed: [.76, .045], grade: .1, bend: .035, air: .3, far: .05 },
  tram: { head: .02, gauge: .45, bed: [.6, .012], grade: .14, bend: .07, air: .16, far: .02 },
  cart: { head: .06, gauge: .3, bed: [.36, .02], grade: .25, bend: .3, air: .3, under: 1 },
  carter: { grade: .5, road: 1 }, boat: { deep: .5, hx: 1.3, hz: 4.6 }, punt: { deep: .12, hx: .62, hz: 1.2 }, raft: { deep: .05 /* (a rubber tube: it draws next to nothing) */, hx: .75, hz: 1.05 }, cable: { under: .25 }
};
/** Every line as { id, kind, S: [[x, z, y, yaw]...] } a quarter apart, with what is under each spot: g the ground as drawn close by, at both rails and at the edges of its bed, G the coarser sheets, f the floor, w the water. */
export async function lines(step = .25) {
  const { g, IN } = await loadWorld(); g.console = console; g.__step = step; g.__ask = JSON.stringify(ASK);
  return JSON.parse(IN(`(()=>{const ASK=JSON.parse(__ask),D=RK.data(),out=[],r3=v=>Math.round(v*1e3)/1e3;for(const p of RK.parts)if(p.build&&!/fair|passengers|riders/.test(p.name))p.build();
    for(let n=0;n<20000&&RK.jobs.length;n++){const j=RK.jobs[0];if(!j.g){const r=j.fn();j.g=r&&r.next?r:{next:()=>({done:true})};}if(j.g.next().done)RK.jobs.shift();}
    S.land=S.land||new THREE.Group();V.layTown(GardenCity7,{key:'city'});V.decks.length=0;crossings(GardenIslandLayout.data);boards(GardenIslandLayout.data);for(const d of D.trams)if(![...V.TRAMS.values()].some(T=>T.D&&T.D.id===d.id))V.tramLine(Object.assign({},d,{stops:d.stops.map(s=>[s.id,s.x,s.y,s.name])}),{key:d.id});
    /* the sheet of ground: corners every 1, 2, 4 and 8 samples of the land, two triangles a square (10-land.js: sheet, landLow) */
    const H=L.height,side=LS/16,low=(x,z)=>{const y=V.height(x,z/ZS);let i=Math.floor((x-L0)/LS*HN-.499),j=Math.floor((z/ZS-L0)/LS*HN-.499);i=clamp(i,0,HN-2);j=clamp(j,0,HN-2);const k=j*HN+i,a=H[k],b=H[k+1],c=H[k+HN],d=H[k+HN+1],lo=Math.min(a,b,c,d),hi=Math.max(a,b,c,d);return y+(Math.min(y,lo)-y)*sstep(.7,1.1,hi-lo)};
    const drawn=(x,z,lv)=>{const n=Math.round(HN/16/[1,2,4,8][lv]),st=side/n,a=(x-L0)/side,b=(z/ZS-L0)/side,A=Math.floor(a),B=Math.floor(b),u=(a-A)*n,v=(b-B)*n,i=Math.min(n-1,u|0),j=Math.min(n-1,v|0),p=u-i,q=v-j,X=L0+A*side,Z=L0+B*side,h=(i,j)=>low(X+i*st,(Z+j*st)*ZS),h1=h(i+1,j),h2=h(i,j+1);return p+q<=1?(h0=>h0+(h1-h0)*p+(h2-h0)*q)(h(i,j)):(h3=>h3+(h2-h3)*(1-p)+(h1-h3)*(1-q))(h(i+1,j+1))};
    const floor=(x,z,u)=>{const b=!u&&V.bridgeTop?V.bridgeTop(x,z):null,t=V.stand(x,z/ZS,u);return b!=null&&b>t?b:t};
    const spot=(o,x,z,y,yaw,a)=>{const c=Math.cos(yaw),n=Math.sin(yaw),at=(d)=>[x+c*d,z-n*d],row=[r3(x),r3(z),r3(y),r3(yaw)],e={};if(a.gauge){const G=a.gauge+.04,B=a.bed[0];e.r=[-G,G].map(d=>r3(drawn(...at(d),0)));e.b=[-B,B].map(d=>r3(drawn(...at(d),0)));e.F=[1,2,3].map(l=>r3(Math.max(drawn(...at(0),l),drawn(...at(G),l),drawn(...at(-G),l))));}e.g=r3(drawn(x,z,0));const b=V.bridgeTop&&V.bridgeTop(x,z),t=floor(x,z,a.under===1?1:0);e.f=r3(t);if(b!=null)e.d=r3(b);e.w=r3(V.waterY(x,z/ZS));if(o.dark){const m=[];for(const u of [-1,0,1])for(const v of [-1,0,1]){const k=v?.6:1,X=x+c*u*a.hx*k+n*v*a.hz*.95,Z=z-n*u*a.hx*k+c*v*a.hz*.95,h=o.pool&&o.pool.some(P=>inPool(P,X,Z))?null:gardenGroundTop(X,Z/ZS,1);m.push(h==null?1:y-h)}e.deep=r3(Math.min(...m))}else if(a.hx){const m=[];for(const u of [-1,0,1])for(const v of [-1,-.66,-.33,0,.33,.66,1]){const k=Math.abs(v)>.9?.35:Math.abs(v)>.6?.8:1,X=x+c*u*a.hx*k+n*v*a.hz,Z=z-n*u*a.hx*k+c*v*a.hz;m.push(V.waterY(X,Z/ZS)-Math.max(V.height(X,Z/ZS),drawn(X,Z,0)))}e.deep=r3(Math.min(...m))}row.push(e);o.S.push(row)};
    const inPool=(P,x,z)=>{let h=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])h=!h}return h},track=(id,kind,K,lift,dark,pool)=>{const a=ASK[kind],o={id,kind,S:[],dark,pool},n=Math.max(2,Math.round(K.len/__step)),q={};for(let i=0;i<=n;i++){K.at(K.len*i/n,q);spot(o,q.x,q.z,q.h+(lift||0),q.yaw,a)}delete o.pool;out.push(o);return o};
    for(const l of RK.trains||[])track(l.D.id,'train',l.K);for(const l of RK.boatsAll||[])if(l.K)track(l.D.id,'boat',l.K);for(const l of RK.rafts||[])if(l.K){const o=track(l.D.id,'raft',l.K)}
    for(const T of V.TRAMS.values())for(const [k,W] of [['out',T.way.A],['home',T.way.B]]){const o={id:T.key+' '+k,kind:'tram',S:[]},n=Math.round(W.len/__step),p=[0,0,0],q=[0,0,0];for(let i=0;i<=n;i++){const s=W.len*i/n;T.way.on(W,s,p);T.way.on(W,Math.min(W.len,s+.3),q);const e=s>W.len-.3?o.S[o.S.length-1][3]:Math.atan2(q[0]-p[0],q[2]-p[2]);spot(o,p[0],p[2],p[1],e,ASK.tram)}out.push(o)}
    for(const l of RK.cables||[]){const o={id:l.D.id,kind:'cable',S:[]},q={};for(let s=l.P.stops[0];s<=l.P.stops[1];s+=__step){l.K.at(s,q);for(const sd of [1,-1])spot(o,q.x+Math.cos(l.yaw)*sd*1.25,q.z-Math.sin(l.yaw)*sd*1.25,q.h-2.62,l.yaw,ASK.cable)}out.push(o)}
    if(UND.acts)try{for(const f of UND.acts)f(0,null)}catch(e){}for(const l of UND.rides?UND.rides():[])track(l.R.id,l.q.kind==='cart'?'cart':'punt',l.K,0,1,(l.room.water||[]).map(w=>w.poly).filter(Boolean));
    for(const r of gardenRides()){const {mid}=_m6RideMid(r,false),boat=/^ferry/.test(r.kind),K=gardenRideTrack(mid,{open:1,soft:0,level:1,ground:(x,y)=>boat?V.waterY(x,y):floor(x,y*ZS,0)}),o=track(r.id,boat?'punt':'carter',K);if(mid.length<=3)o.none=1}
    return JSON.stringify(out)})()`));
}
/** The faults of one line: [{ what, s, x, y, size, n (how many quarters) }] by stretch. */
export function faults(L) {
  const A = ASK[L.kind], S = L.S, out = [], open = {}, put = (what, i, size) => { const o = open[what]; if (o && i - o.to <= 3) { o.to = i; o.n++; if (size > o.size) Object.assign(o, { size, s: i / 4, x: S[i][0], y: S[i][1] / ZS }); } else out.push(open[what] = { line: L.id, kind: L.kind, what, from: i, to: i, n: 1, size, s: i / 4, x: S[i][0], y: S[i][1] / ZS }); };
  if (L.none) put('no way there', 0, 9);
  S.forEach((p, i) => { const [, , y, , e] = p, floor = Math.max(e.g, e.f), ends = i < 14 || i > S.length - 15;
    if (L.dark) { if (A.gauge && Math.abs(y - e.f) > .06) put(y < e.f ? 'rail under the floor' : 'hangs in the air', i, Math.abs(y - e.f)); if (e.g < y + 2) put('the tunnel comes out of the hill', i, y + 2 - e.g); if (A.deep && e.deep < .02) put('into the bank', i, .02 - e.deep); }
    else if (A.gauge) {
      const over = Math.max(...e.r) - (y + A.head - .015), deck = e.f > e.g + .1; if (over > .012) put('rail under the ground', i, over); else { const b = Math.max(...e.b) - (y + A.bed[1]); if (b > .03) put('ground over its bed', i, b); }
      const far = Math.max(...e.F.map((h, l) => h - (y + A.far) - [.03, .03, .06][l])); if (far > 0 && !A.under) put('hidden from far off', i, far);
      const air = y - floor; if (air > A.air) put('hangs in the air', i, air); if (e.f > y + A.head + .02 && !A.under) put('a floor over the rail', i, e.f - y - A.head);
      if (e.w > y - .02 && e.w > e.g + .03) put('rail under water', i, e.w - y); else if (e.w > e.g + .03 && !deck && e.d == null) put('over water without a bridge', i, e.w - e.g); }
    if (A.grade && i >= 4) { const q = S[i - 4], l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, gr = (y - q[2]) / l; if (Math.abs(gr) > A.grade) put('too steep', i, Math.abs(gr)); if (A.bend && i >= 8) { const t = S[i - 8], g0 = (q[2] - t[2]) / (Math.hypot(q[0] - t[0], q[1] - t[1]) || 1); if (Math.abs(gr - g0) > A.bend) put('a kink in the rise', i, Math.abs(gr - g0)); } }
    if (A.road && e.w > e.g + .1 && !(e.f > e.w)) put('through water', i, e.w - e.g); if (A.road && i) { const d = Math.abs(e.f - S[i - 1][4].f); if (d > .22) put('over a step', i, d); }
    if (A.deep && !L.dark && !(ends && A !== ASK.boat) && e.deep < A.deep) put('too little water', i, A.deep - e.deep);
    if (L.kind === 'cable' && !ends) { const d = floor - (y - A.under); if (d > 0 && i > 28 && i < S.length - 28) put('cabin near the ground', i, d); } });
  return out;
}
export const table = (F, all) => { const by = new Map(); for (const f of F) { const k = f.line + '|' + f.what, o = by.get(k); if (!o) by.set(k, Object.assign({}, f, { runs: 1 })); else { o.runs++; o.n += f.n; if (f.size > o.size) Object.assign(o, { size: f.size, x: f.x, y: f.y, other: f.other }); } } return [...by.values()].map(o => `${String(o.line).padEnd(20)} ${o.what.padEnd(28)} ${String(o.runs).padStart(3)} places ${String((o.n / 4).toFixed(1)).padStart(7)} units, worst ${o.size.toFixed(2).padStart(5)} at ${o.x.toFixed(1)},${o.y.toFixed(1)}${o.other ? '  ' + o.other : ''}`); };
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const t0 = performance.now(), only = arg('only') && arg('only').split(','), T = (await lines()).filter(l => !only || only.some(o => l.kind === o || l.id.startsWith(o))); if (arg('save')) fs.writeFileSync(arg('save'), JSON.stringify(T));
  const F = T.flatMap(faults); for (const l of T) console.log(`${l.kind.padEnd(7)} ${l.id.padEnd(20)} ${(l.S.length / 4).toFixed(0).padStart(4)} units`); console.log(''); console.log(table(F).join('\n')); if (has('all')) for (const f of F) console.log(`  ${f.line} ${f.what} s ${f.s.toFixed(1)} ${f.x.toFixed(2)},${f.y.toFixed(2)} ${f.size.toFixed(3)} (${(f.n / 4).toFixed(1)} units)`);
  console.log(`\n${F.length} faults on ${T.length} lines, ${(T.reduce((a, l) => a + l.S.length, 0) / 4).toFixed(0)} units (${((performance.now() - t0) / 1e3).toFixed(0)} s)`); process.exit(F.length ? 1 : 0);
}
