/* REEL EIGHT: EVERYBODY SEWS */
{
const PI = Math.PI, R8 = FILM.r8;
FILM.reel(8, { title: 'Everybody Sews', scenes: [
{ at: 0, set: 'harbour', light: [[0, 'dim'],[6,'dawn']], cam: [[0, { p: [0, 22, 34], l: [0, 1, 6], fov: 40 }],[3, { p: [3, 5, 13], l: [0, 1, 6], fov: 40 }],[6,{ p: [0, 24, 30], l: [0, 1, 6], fov: 40 }],[9,{p:[0,30,40],l:[0,30,100],fov:24}]],
 cast: { moon: [[0,'sky',0,30,110],[0,'size',14],[0,'coat',.6],[0,'dim',.3],[12,'coat',1],[12,'dim',0],[12,'buttons',5]] },
 add(B) { const c = R8.coat(B, { size: 14, z: 8, h: (x, z) => .3 + .12*Math.sin(x*1.3)*Math.sin(z) }); const s = R8.sleeve(B, { r: 1.2, r1: .9, flat: .7 }); return { run(F, t) { s.set([[8.5,.8,5],[12,.9,7],[16,.9,5],[20,.9,9],[24,.9,8]]); R8.dressMoon(F); } }; } }
] });
}
