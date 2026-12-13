// Cruces entre fotogramas, manos independientes y combos sin cámara.
const assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm");
const juego=vm.createContext({JUEGOS:[],DEMOS:{}});
vm.runInContext(fs.readFileSync(__dirname+"/../juegos/frutazo.js","utf8"),juego);
const p=(x,y=.455)=>({x,y});
const crear=()=>juego.crearFrutazo(()=>.5);
const paso=(e,ms,a,b=null,nueva=true)=>juego.avanzarFrutazo(e,{ms,manos:[a,b],aspecto:16/9,valida:true,nueva});

for(const mano of [0,1]){
  const e=crear();
  const mover=(ms,x)=>paso(e,ms,mano===0?p(x):null,mano===1?p(x):null);
  mover(1220,.28);
  assert.equal(mover(1310,.72),"corte","cruza la fruta aunque no se vea la mano dentro");
  mover(1380,.28);
  assert.equal(e.puntos,1,"una fruta solo puntúa una vez");
}
{
  const e=crear();
  for(let ms=0;ms<2500;ms+=33) paso(e,ms,p(.5),p(.5+.006*Math.sin(ms)));
  assert.equal(e.puntos,0,"ni las manos quietas ni el temblor cortan");
}
for(const perdida of ["pausa","mano","otra mano","tiempo","repetida"]){
  const e=crear();
  paso(e,1100,p(.3));
  if(perdida==="pausa") juego.avanzarFrutazo(e,{valida:false});
  if(perdida==="mano") paso(e,1130,null);
  if(perdida==="otra mano") paso(e,1200,null,p(.7));
  else paso(e,perdida==="tiempo" ? 1350 : 1200,p(.7),null,perdida!=="repetida");
  assert.equal(e.puntos,0,perdida);
}
{
  const e=crear();
  e.lanzamientos.push({...e.lanzamientos[0],x:.69});
  e.lanzamientos.sort((a,b)=>a.inicio-b.inicio);
  paso(e,1230,p(.32),p(.81));
  assert.equal(paso(e,1330,p(.81),p(.32)),"combo");
  assert.equal(e.puntos,3,"dos frutas dan 1 y 2 puntos sin duplicarse por las dos manos");
  assert.equal(e.cortes.length,2);
  paso(e,2100,null);
  assert.equal(e.cortes.length,0);
}
{
  const e=crear();
  paso(e,1180,p(.31,.77));
  paso(e,1280,p(.72,.77));
  assert.equal(e.puntos,0,"un barrido fuera de la fruta no suma");
  assert.equal(crear().puntos,0);
}
console.log("Frutazo: todo bien");
