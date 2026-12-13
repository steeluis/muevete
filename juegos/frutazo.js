// Frutazo · corta la fruta al vuelo con cualquiera de las manos.
const DURACION_FRUTAZO = 45000;
const FRUTAS = [
  {piel:"#19b972", sombra:"#077f69", pulpa:"#ff4664", borde:"#dfffae"}, // sandía
  {piel:"#ffac1a", sombra:"#fb651f", pulpa:"#ff9719", borde:"#fff1b1"}, // naranja
  {piel:"#c68543", sombra:"#874631", pulpa:"#b3e934", borde:"#e8ff9b"}, // kiwi
];

function crearFrutazo(azar=Math.random){
  const lanzamientos=[];
  for (let t=0, tanda=0; t<DURACION_FRUTAZO-900; tanda++) {
    const grupo = t>22000 && tanda%3===0 ? 3 : t>5000 && tanda%2===1 ? 2 : 1;
    const centro = tanda===0 ? .5 : .31 + azar()*.38;
    const cima = .37 + azar()*.17;
    const desvio = (azar()-.5)*.24;
    for (let i=0; i<grupo; i++) {
      const lado = i-(grupo-1)/2;
      lanzamientos.push({ inicio:t+i*60, duracion:2550-t*.015, cima,
        x:centro+lado*.175, dx:desvio, radio:t<5000 ? .101 : .08, tipo:(tanda+i)%3 });
    }
    t+=1950-t*.016;
  }
  return { puntos:0, lanzamientos, frutas:[], cortes:[], rastros:[[],[]], ultimo:-Infinity, racha:0 };
}

// Parábola calculada con el reloj de partida, independiente de la frecuencia de dibujo.
function posicionFruta(f,ms){
  const t=(ms-f.inicio)/f.duracion;
  return { x:f.x+f.dx*(t-.5), y:f.cima+(1.12-f.cima)*(2*t-1)**2 };
}

function entradaFrutazo(){
  if (mode==="tacto") return {manos:[null,toque.punto], aspecto:W/H};
  // Mantener los dos índices fijos para no unir muñecas cuando una sale de plano.
  const manos=[LWR,RWR].map(i=>{
    if (!handVis(i) || (mode==="sim" && i===LWR)) return null;
    return {x:clamp(body[i].x,0,1),y:clamp(body[i].y,0,1)};
  });
  return {manos, aspecto:W/H};
}

// Distancia al segmento en el sistema de referencia de la fruta en movimiento.
// Así se detecta incluso un corte que pasa de lado a lado entre dos imágenes.
function cruzaFruta(f,a,b,aspecto){
  if (a.ms<f.inicio) return false;
  const p=posicionFruta(f,a.ms), q=posicionFruta(f,b.ms);
  const x=(a.x-p.x)*aspecto, y=a.y-p.y;
  const dx=(b.x-q.x)*aspecto-x, dy=b.y-q.y-y;
  const u=Math.max(0,Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy || 1)));
  return Math.hypot(x+dx*u,y+dy*u) <= f.radio+.018;
}

function avanzarFrutazo(e,{ms,valida,nueva,manos,aspecto}){
  if (!valida) {
    e.rastros=[[],[]]; e.ultimo=-Infinity; e.racha=0;
    return;
  }
  while (e.lanzamientos.length && e.lanzamientos[0].inicio<=ms) e.frutas.push(e.lanzamientos.shift());
  e.frutas=e.frutas.filter(f=>ms-f.inicio<f.duracion);
  e.cortes=e.cortes.filter(c=>ms-c.ms<670);
  if (!nueva) return;

  let efecto;
  for (const [i,mano] of manos.entries()) {
    const rastro=e.rastros[i];
    if (!mano) { rastro.length=0; continue; }
    while (rastro.length && ms-rastro[0].ms>160) rastro.shift();
    const anterior=rastro.at(-1), actual={...mano,ms};
    rastro.push(actual);
    if (!anterior || ms<=anterior.ms) continue;
    // Exigir un barrido amplio y movimiento reciente. No vale esperar bajo la fruta.
    const dx=(mano.x-anterior.x)*aspecto, dy=mano.y-anterior.y;
    if (Math.hypot(dx,dy)<.00035*(ms-anterior.ms)) continue;
    if (!rastro.some(p=>Math.hypot((mano.x-p.x)*aspecto,mano.y-p.y)>.055)) continue;

    e.frutas=e.frutas.filter(f=>{
      if (!cruzaFruta(f,anterior,actual,aspecto)) return true;
      e.racha=ms-e.ultimo<=400 ? e.racha+1 : 1;
      e.ultimo=ms;
      const premio=e.racha>1 ? 2 : 1;
      e.puntos+=premio;
      efecto=premio===2 ? "combo" : "corte";
      e.cortes.push({...posicionFruta(f,ms), tipo:f.tipo, radio:f.radio, ms, angulo:Math.atan2(dy,dx), premio});
      return false;
    });
  }
  return efecto;
}

function dibujarFruta(tipo,x,y,r,angulo,mitad=false){
  const {piel,sombra,pulpa,borde}=FRUTAS[tipo];
  ctx.save(); ctx.translate(x,y); ctx.rotate(angulo); ctx.scale(r,r);
  const disco=(x,y,r,color)=>{
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle=color; ctx.fill();
  };
  if (mitad) {
    ctx.beginPath(); ctx.rect(-1.1,0,2.2,1.1); ctx.clip();
  }
  disco(0,0,1.06,"#271743");
  disco(0,0,1,sombra);
  disco(-.04,-.075,.92,piel);
  if (mitad) {
    disco(0,0,.91,borde); disco(0,0,.83,pulpa);
    const n=tipo===2 ? 10 : 5;
    for(let i=0;i<n;i++){
      ctx.save(); ctx.rotate((i+.5)*Math.PI/n);
      if (tipo===1) {
        ctx.fillStyle=borde; ctx.fillRect(0,-.021,.84,.042);
      } else {
        ctx.fillStyle="#401635"; ctx.beginPath(); ctx.ellipse(tipo===2 ? .4 : .56,0,.076,.036,0,0,7); ctx.fill();
      }
      ctx.restore();
    }
    if (tipo!==0) disco(0,0,tipo===2 ? .25 : .13,"#fff9c9");
  } else {
    ctx.lineCap="round";
    if (tipo===0) {
      ctx.strokeStyle=sombra; ctx.lineWidth=.11;
      for(const d of [-1,0,1]){
        ctx.beginPath(); ctx.moveTo(d*.22,-.91); ctx.quadraticCurveTo(d*1.1,.05,d*.22,.91); ctx.stroke();
      }
    } else if (tipo===1) {
      ctx.fillStyle="#57e965"; ctx.strokeStyle="#124e4c"; ctx.lineWidth=.06;
      ctx.beginPath(); ctx.moveTo(0,-.86); ctx.quadraticCurveTo(.12,-1.47,.72,-1.25);
      ctx.quadraticCurveTo(.56,-.75,0,-.86); ctx.fill(); ctx.stroke();
    } else {
      for (let i=0;i<18;i++) disco(.72*Math.sin(i*7),.68*Math.cos(i*3),.038,"#754132");
    }
    ctx.lineWidth=.105; ctx.strokeStyle="#ffffc3";
    ctx.beginPath(); ctx.arc(0,0,.74,3.54,4.2); ctx.stroke();
    disco(-.73,-.08,.06,"white");
  }
  ctx.restore();
}

function dibujarCorte(c,edad){
  const t=edad/670, r=c.radio*H, x=c.x*W, y=c.y*H;
  ctx.save(); ctx.globalAlpha=Math.min(1,3*(1-t));
  for (const signo of [-1,1]){
    const a=c.angulo+(signo===1 ? 0 : Math.PI);
    const d=r*(.14+2.7*t);
    dibujarFruta(c.tipo,x-Math.sin(a)*d,y+Math.cos(a)*d+H*(.44*t*t-.17*t),r,a+signo*t*2,true);
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6, d=r*(.6+t*(2+i%4));
    ctx.beginPath(); ctx.arc(x+Math.cos(a)*d,y+Math.sin(a)*d+H*.27*t*t,r*(.05+i%3*.045),0,7);
    ctx.fillStyle=i%3 ? FRUTAS[c.tipo].pulpa : "#fff49e"; ctx.fill();
  }
  if (c.premio) text("+"+c.premio,c.x,c.y-.06-.17*t,.066,"#fff899");
  ctx.restore();
}

function dibujarFrutazo(e,ms){
  drawSkeleton(null,.45);
  for(const f of e.frutas){
    const p=posicionFruta(f,ms);
    dibujarFruta(f.tipo,p.x*W,p.y*H,f.radio*H,(ms-f.inicio)*.0015-1.6);
  }
  for(const c of e.cortes) dibujarCorte(c,ms-c.ms);
  ctx.save(); ctx.lineCap="round";
  e.rastros.forEach((puntos,i)=>{
    const color=i===0 ? "#65fff4" : "#ffe866";
    for(let j=1;j<puntos.length;j++){
      const a=puntos[j-1], b=puntos[j], fuerza=1-(ms-b.ms)/160;
      if (fuerza<=0) continue;
      ctx.beginPath(); ctx.moveTo(a.x*W,a.y*H); ctx.lineTo(b.x*W,b.y*H);
      ctx.globalAlpha=fuerza*.65; ctx.strokeStyle=color; ctx.lineWidth=H*.045*fuerza; ctx.stroke();
      ctx.globalAlpha=fuerza; ctx.strokeStyle="#fff"; ctx.lineWidth=H*.014*fuerza; ctx.stroke();
    }
    const p=puntos.at(-1);
    if (!p) return;
    ctx.globalAlpha=1; ctx.strokeStyle=color; ctx.lineWidth=.008*H;
    ctx.beginPath(); ctx.arc(p.x*W,p.y*H,.032*H,0,7); ctx.stroke();
  });
  ctx.restore();
  const combo=ms-e.ultimo<780 && e.racha>1;
  instruccion(combo ? `¡Combo de ${e.racha}!` : "¡Corta la fruta!",combo ? "#8affed" : "#ffe352",combo);
}

function juegoFrutazo(){
  return ronda({nombre:"Frutazo", ayuda:"Pasa la mano por la fruta para cortarla.", fondo:"tropical",
    segundos:DURACION_FRUTAZO/1000, crear:crearFrutazo, entrada:entradaFrutazo,
    actualizar:avanzarFrutazo, dibujar:dibujarFrutazo, repetir:juegoFrutazo});
}

// Muvi hace un barrido diagonal. El corte coincide con el cruce de la muñeca.
DEMOS.corte=[{
  palabra:"¡Corta!",
  pose:f=>{
    const t=Math.min(1,Math.max(0,(f-.2)/.5));
    return {rwr:[.12-.2*t,-.35+.31*t],rel:[.07-.08*t,-.14+.15*t]};
  },
  dibujar(f,cx){
    const x=cx+.11*.85*Math.min(1,1.8*H/W), y=.485;
    if(f<.45) dibujarFruta(0,x*W,y*H,.066*H,0);
    else dibujarCorte({x,y,radio:.066,tipo:0,angulo:2.35},(f-.45)*1200);
  }
}];
JUEGOS.push({label:"Frutazo",sub:"¡Corta!",icono:"sandia",color:"#ff8d97",make:juegoFrutazo,
  puntos:["hombros","brazos","manos"],demo:"corte"});
