// Señales reproducibles sin cámara, navegador ni dependencias. Uso: node pruebas/juegos.test.js
const assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm");
const juegos = vm.createContext({JUEGOS:[]});
for (const nombre of ["aros","eco"])
  vm.runInContext(fs.readFileSync(__dirname+"/../juegos/"+nombre+".js","utf8"),juegos);

const aros = juegos.crearAros(()=>.8);
const inclinar = (ms,lado,nueva=true)=>juegos.avanzarAros(aros,{ms,lado,nueva,valida:true});
inclinar(0,0); inclinar(50,-1); inclinar(80,1,false);
assert.equal(aros.puntos,0,"ni el lado incorrecto ni una postura retenida puntúan");
assert.equal(inclinar(120,1),"bien");
inclinar(170,1); inclinar(1200,1);
assert.equal(aros.puntos,1,"mantenerse inclinado no encadena dos aros");
inclinar(1250,0); inclinar(1300,1);
assert.equal(aros.puntos,2,"tras el centro se admite el mismo lado");
inclinar(1500,0); inclinar(2400,0);
juegos.avanzarAros(aros,{valida:false});
inclinar(2600,1);
assert.equal(aros.puntos,2);
inclinar(2700,0); inclinar(3100,1);
assert.equal(aros.puntos,3);
assert.equal(juegos.crearAros(()=>.8).puntos,0);

const eco = juegos.crearEco(()=>0);
const tocar = (ms,tecla=-1,nueva=true)=>juegos.avanzarEco(eco,{ms,tecla,nueva,valida:true});
assert.equal(tocar(400,0),"nota0");
assert.equal(tocar(510,0),undefined);
tocar(1300,0);
assert.equal(eco.puntos,0,"una mano que ya estaba encima no toca la nota");
tocar(1350); tocar(1400,0,false);
assert.equal(eco.puntos,0);
assert.equal(tocar(1500,0),"nota0");
assert.equal(eco.puntos,1);
assert.equal(tocar(2400),"nota1");
assert.equal(tocar(3250),"nota0");
tocar(4100); tocar(4200,1); tocar(4300,1);
assert.equal(eco.paso,1);
tocar(4400); juegos.avanzarEco(eco,{valida:false});
tocar(4500,0);
assert.equal(eco.puntos,1,"tras la interrupción la mano debe salir");
tocar(4600); tocar(4700,0);
assert.equal(eco.puntos,3);
tocar(5600); tocar(6450); tocar(7300); tocar(7400,2);
assert.equal(eco.puntos,3,"un error repite la pista sin quitar puntos");
assert.equal(tocar(8300),"nota1");
console.log("Aros y Eco: todo bien");
