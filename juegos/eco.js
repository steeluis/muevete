// Tres notas con posición y forma propias. La melodía también se puede seguir sin sonido.
const TECLAS = [
  {x:.23, y:.61, color:"#50e9ee", forma:"●"},
  {x:.50, y:.46, color:"#ffdc54", forma:"▲"},
  {x:.77, y:.61, color:"#ff93c5", forma:"■"},
];
const NOTA_MS = 850;

function crearEco(azar = Math.random){
  const notas = [];
  for (let i=0;i<60;i++){
    const n = Math.floor(azar()*3);
    notas.push(n === notas[i-1] ? (n+1)%3 : n);
  }
  return { notas, puntos:0, inicio:400, longitud:1, paso:0, libres:false,
    luz:-1, hasta:0, aviso:"", ultima:-1, espera:null };
}

function avanzarEco(e,{ms,valida,nueva,tecla}){
  if (!valida) { e.libres=false; return; }
  const i = Math.floor((ms-e.inicio)/NOTA_MS);
  if (i<0) return;
  if (i<e.longitud) {
    e.aviso="¡Mira!";
    if (i!==e.ultima) {
      e.ultima=i; e.luz=e.notas[e.puntos+i]; e.hasta=e.inicio+i*NOTA_MS+610;
      return "nota"+e.luz;
    }
    return;
  }
  e.aviso="¡Tu turno!";
  e.espera ??= ms;
  // Repite la misma pista si hay dudas. No se pierde lo conseguido.
  if (ms-e.espera>4500) return repetir("¡Mira otra vez!");
  if (!nueva) return;
  if (tecla===-1) { e.libres=true; return; }
  if (!e.libres) return;
  e.libres=false;
  if (tecla!==e.notas[e.puntos+e.paso]) return repetir("¡Otra vez!");
  e.luz=tecla; e.hasta=ms+400; e.paso++; e.espera=ms;
  if (e.paso===e.longitud) {
    e.puntos+=e.longitud;
    e.longitud=Math.min(4,1+Math.floor(Math.sqrt(e.puntos)));
    repetir("¡Genial!");
  }
  return "nota"+tecla;

  function repetir(aviso){
    e.aviso=aviso; e.inicio=ms+900; e.ultima=-1; e.paso=0; e.espera=null; e.libres=false;
  }
}

function radioEco(){ return Math.min(.13*H,.11*W); }
function entradaEco(){
  const manos=handsList();
  const tecla=TECLAS.findIndex(t=>manos.some(h=>Math.hypot((h.x-t.x)*W,(h.y-t.y)*H)<radioEco()));
  return {manos,tecla};
}
function dibujarEco(e,ms,{manos,tecla}){
  drawSkeleton(null,.46);
  const turno = ms>=e.inicio+NOTA_MS*e.longitud;
  TECLAS.forEach(({x,y,color,forma},i)=>{
    const activa = e.luz===i && ms<e.hasta;
    const r=radioEco();
    for(const [radio,relleno] of [[r*1.14,"#161444"],[r*1.06,activa?"#fff":color],[r*.92,activa?color:"#30215f"]]){
      ctx.beginPath(); ctx.arc(x*W,y*H,radio,0,Math.PI*2); ctx.fillStyle=relleno; ctx.fill();
    }
    text(forma,x,y,activa ? .15 : .1,activa?"#191447":color);
    if (activa) text("♫",x,y-.21,.10,color);
  });
  for (const h of manos) {
    ctx.beginPath(); ctx.arc(h.x*W,h.y*H,H*.043,0,Math.PI*2);
    ctx.fillStyle="#fff"; ctx.fill(); ctx.lineWidth=H*.009; ctx.strokeStyle="#231952"; ctx.stroke();
  }
  for(let i=0;i<e.longitud;i++){
    const x=.5+(i-(e.longitud-1)/2)*.07;
    text(i<e.paso ? "★" : "○",x,.86,.065,i<e.paso?"#ffdb59":"#fff");
  }
  instruccion(turno && !e.libres && tecla!==-1 ? "¡Suelta!" : e.aviso || "¡Mira!", turno ? "#6effd6" : "#ffda50",true);
}
function juegoEco(){
  return ronda({nombre:"Eco", ayuda:"Mira las luces. Tócalas en el mismo orden.", fondo:"stars", segundos:45,
    crear:crearEco, entrada:entradaEco, actualizar:avanzarEco, dibujar:dibujarEco, repetir:juegoEco});
}

JUEGOS.push({label:"Eco", sub:"¡Repite!", icono:"eco", color:"#ff96ca", make:juegoEco,
  puntos:["hombros","manos"], demo:"manos"});
