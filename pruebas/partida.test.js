// Motor real con cámara y reloj controlados. Uso: node pruebas/partida.test.js
const assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm");
const canvas = { getContext: () => new Proxy({}, {get: () => () => {}}) };
const video = {readyState:2, currentTime:1};
const entorno = vm.createContext({
  document:{getElementById:id=>id === "video" ? video : canvas, createElement:()=>canvas},
  innerWidth:960, innerHeight:540, devicePixelRatio:1, addEventListener(){},
  mapPoint:p=>p, sonido(){}, drawSkeleton(){}, CAL:null, videoPrueba:video, assert,
});
for (const archivo of ["motor", "acciones", "interfaz"])
  vm.runInContext(fs.readFileSync(__dirname + "/../core/" + archivo + ".js","utf8"), entorno);

vm.runInContext(`
mode = "cam";
const puntos = simBody().map(({x,y,v})=>({x:1-x,y,visibility:v}));
let visible = true;
landmarker = {detectForVideo:()=>({landmarks:visible ? [puntos] : []})};
let t = 1000, cortes = 0;
const tiempos = [];
scene = play(()=>({draw:now=>tiempos.push(now), interrumpir(){ cortes++; }}));
function avanzar(ms, nueva=true){
  if (nueva) videoPrueba.currentTime += .033;
  t += ms; readBody(t); scene.draw(t);
}
avanzar(0); avanzar(33);
avanzar(16,false);
assert(poseValida && !poseNueva);
visible=false; avanzar(17);
assert(body && !poseValida, "se conserva el dibujo, no la entrada");
visible=true; avanzar(130);
assert.deepEqual(tiempos,[1000,1033,1049,1049]);
avanzar(450,false);
assert(!body && !poseValida, "el vídeo congelado debe caducar");
avanzar(1600,false);
assert.equal(cortes,2);
mode="sim"; mouse={x:.18,y:.62};
avanzar(100); avanzar(HOLD_MS+1); avanzar(16); avanzar(33);
assert.deepEqual(tiempos.slice(-2),[1049,1082],"la pausa no consume tiempo de juego");
// El cursor sigue sobre Seguir. Cambiar de escena no debe pulsar un botón bajo la misma mano.
let elegidos = 0;
const siguiente = BTN(.09,.54,"Otro",()=>elegidos++);
holdButtons([siguiente],t);
holdButtons([siguiente],t+=HOLD_MS+1);
assert.equal(elegidos,0);
mouse={x:.5,y:.3}; readBody(++t); holdButtons([siguiente],t);
mouse={x:.18,y:.62}; readBody(++t); holdButtons([siguiente],t);
holdButtons([siguiente],t+=HOLD_MS+1);
assert.equal(elegidos,1);
for (const lado of [-1,0,1]) {
  keys.arrowleft=lado===-1; keys.arrowright=lado===1;
  readBody(t+=33); actualizarAcciones(t);
  assert.equal(ACC.inclinacion,lado);
}
// Menú con siete juegos. Cambiar de página, soltar la mano y volver.
const PERFIL = null;
function drawBg(){}
const fichas = [];
function ficha(b){ fichas.push(b.label); }
for (let i=0;i<7;i++) JUEGOS.push({label:String(i), icono:"prueba"});
scene=menu(); mouse={x:.5,y:.86};
avanzar(33);
assert.deepEqual(fichas.splice(0),["0","1","2","3"]);
avanzar(HOLD_MS+1);
fichas.length=0;
avanzar(33);
assert.deepEqual(fichas.splice(0),["4","5","6"]);
avanzar(HOLD_MS+1);
assert.equal(paginaMenu,1,"mantener la mano no vuelve a la primera página");
mouse={x:.5,y:.15}; avanzar(33);
mouse={x:.5,y:.86}; avanzar(33); avanzar(HOLD_MS+1);
assert.equal(paginaMenu,0);
// Un toque funciona incluso sin postura y se consume una sola vez.
mode="cam"; poseValida=poseNueva=false;
assert.equal(HOLD_MS,1800);
let toques=0;
const boton=BTN(.2,.3,"Tocar",()=>toques++,"#fff",.2,.12);
innerWidth=640; innerHeight=320; devicePixelRatio=3; resize();
toqueMenu={x:.196,y:.4}; // margen que solo existe en el botón ampliado
holdButtons([boton],t++);
holdButtons([boton],t++);
assert.equal(toques,1);
assert(boton.h*H/DPR>=44 && boton.w>.2);
innerWidth=1280; innerHeight=720; resize();
holdButtons([boton],t++);
assert.equal(boton.w,.2);
assert.equal(boton.h,.12);
`, entorno);
console.log("partida: todo bien");
