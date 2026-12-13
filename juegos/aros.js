// Cada aro admite un único acierto. Muvi debe enderezarse entre dos maniobras.
function crearAros(azar = Math.random){
  return { puntos:0, inicio:0, duracion:3300, turno:0, listo:false, acierto:null,
    lados:Array.from({length:44}, () => azar()<.5 ? -1 : 1) };
}

function avanzarAros(e, {ms,nueva,valida,lado}){
  if (!valida) { e.listo=false; return; }
  const vencido = e.acierto === null ? ms-e.inicio >= e.duracion : ms-e.acierto >= 850;
  if (vencido) {
    if (lado !== 0) e.listo=false;
    e.inicio=ms; e.turno++; e.acierto=null;
    e.duracion=Math.max(2100,3300-e.puntos*90);
  }
  if (!nueva) return;
  if (lado === 0) { e.listo=true; return; }
  if (!e.listo || e.acierto !== null || lado !== e.lados[e.turno]) return;
  e.acierto=ms; e.puntos++; e.listo=false;
  return "bien";
}

function dibujarAros(e, ms, {lado}){
  const objetivo = e.lados[e.turno], ganado = e.acierto !== null;
  const x = (.5+objetivo*.27)*W, y=.55*H;
  const avance = (ms-e.inicio)/e.duracion;
  const r = H*(.125+.065*avance);
  drawSkeleton(null,.25);
  // El aro se acerca. El hueco y las flechas indican hacia dónde inclinarse.
  for (const [grosor,color] of [[.055,"#342066"],[.039,ganado?"#65ffda":"#ffad38"],[.013,"#fff4a8"]]){
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
    ctx.strokeStyle=color; ctx.lineWidth=grosor*H; ctx.stroke();
  }
  if (ganado) {
    for(let i=0; i<6; i++){
      const a=i*Math.PI/3, d=r+(ms-e.acierto)*.00008*H;
      figura("estrella",x+Math.cos(a)*d,y+Math.sin(a)*d,.036*H,a*.1);
    }
  } else if (ayudas && e.listo) {
    text(objetivo<0 ? "←" : "→",x/W,.55,.16,"#fff");
  }
  if (ayudas && !e.listo) text("→   ←",.5,.79,.095);
  const px=(.5+lado*.27)*W;
  figura("cohete",px,y+Math.sin(ms/200)*H*.012,.095*H,lado*.77);
  instruccion(!e.listo ? (mode==="tacto" ? "¡Suelta!" : "¡Al centro!") : ganado ? "¡Muy bien!" : "¡Pasa por el aro!",ganado ? "#9affdb" : "#ffe565");
}

function juegoAros(){
  return ronda({ nombre:"Aros", ayuda:"Inclínate hacia el aro y vuelve al centro.", fondo:"menu", segundos:36,
    crear:crearAros, entrada:()=>({lado:ACC.inclinacion}), actualizar:avanzarAros, dibujar:dibujarAros, repetir:juegoAros });
}

JUEGOS.push({label:"Aros", sub:"¡Inclínate!", icono:"aros", color:"#ffc475", make:juegoAros,
  puntos:["cabeza","hombros"], demo:"inclinar"});
