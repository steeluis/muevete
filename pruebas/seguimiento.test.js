// Señales sintéticas para probar pérdidas, saltos y el dibujo sin cámara.
const assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm");
const canvas={getContext:()=>({})};
const entorno=vm.createContext({
  document:{getElementById:()=>canvas}, innerWidth:960,innerHeight:540,
  devicePixelRatio:1,addEventListener(){},assert
});
for (const archivo of ["motor","avatar"])
  vm.runInContext(fs.readFileSync(__dirname+"/../core/"+archivo+".js","utf8"),entorno);
vm.runInContext(`
function muestra(t,x,v=1){
  const pts=simBody();
  pts[RWR]={x,y:.45,v};
  const filtrada=filtrarPose(pts,t);
  assert.equal(pts[RWR].v,filtrada[RWR].v,"el gesto y el dibujo comparten validez");
  return filtrada[RWR];
}
assert.equal(muestra(0,.61).x,.61);
assert.equal(muestra(33,.12).v,0,"descartar un salto aislado");
assert.equal(muestra(66,.61).x,.61);
assert.equal(muestra(99,.03,.35).v,0);
assert.equal(muestra(132,.61).x,.61,"un punto oculto no arrastra el cursor");
const temblor=muestra(165,.615).x;
assert(temblor>.61 && temblor<.615,"suavizar sin anticipar");
assert.equal(muestra(198,.27).v,0);
assert(muestra(231,.26).x<.5,"aceptar un movimiento rápido confirmado");
assert.equal(muestra(600,.74).x,.74,"reiniciar tras una pérdida larga");

mouse={x:.15,y:.09};
const sim=simBody();
assert.notEqual(sim[RWR].y,sim[NOSE].y);
for (const lado of [-1,1]){
  const p=sim.map(q=>({x:q.x*W,y:q.y*H}));
  p[NOSE]={x:5000*lado,y:-500};
  p[RSH].y+=400;
  p[REL]=null;
  p[RWR]={x:lado*5000,y:-800};
  p[LHIP].x=2400;
  const sw=posturaMuvi(p,220);
  const distancia=(a,b)=>Math.hypot(p[a].x-p[b].x,p[a].y-p[b].y);
  assert(distancia(RSH,REL)<=sw*1.001 && distancia(REL,RWR)<=sw*1.001);
  assert(distancia(LSH,NOSE)<sw*1.35 && distancia(RSH,NOSE)<sw*1.35);
  assert(p[LHIP].x<p[RHIP].x && p[NOSE].y<p[LSH].y);
  assert(distancia(LHIP,LKN)<=sw*1.221);
}
`,entorno);
console.log("seguimiento: todo bien");
