// Partida rápida con dedo o ratón. No cambia la calibración ni los perfiles de cámara.
const toque = { id:null, punto:null, pulsado:false, soltar:false };
function posicionToque(e){
  return {x:e.clientX/innerWidth, y:e.clientY/innerHeight};
}
cv.addEventListener("pointerdown", e=>{
  if (!mode || !e.isPrimary || e.button!==0 || innerHeight>innerWidth) return;
  const punto=posicionToque(e);
  if (!scene.pause || scene.pausada) { toqueMenu=punto; return; }
  if (mode==="cam" || scene.tocaPausa(punto)) { scene.pause(); return; }
  if (mode!=="tacto" || !scene.control || toque.id!==null) return;
  cv.setPointerCapture(e.pointerId);
  Object.assign(toque,{id:e.pointerId, punto, pulsado:true, soltar:false});
});
cv.addEventListener("pointermove", e=>{
  if (e.pointerId===toque.id) toque.punto=posicionToque(e);
});
cv.addEventListener("pointerup", e=>{
  // Conservar un toque breve hasta que el juego haya dibujado un fotograma.
  if (e.pointerId===toque.id) { toque.punto=posicionToque(e); toque.soltar=true; }
});
function soltarToque(){
  Object.assign(toque,{id:null, punto:null, pulsado:false, soltar:false});
}
cv.addEventListener("pointercancel",e=>{ if (e.pointerId===toque.id) soltarToque(); });
addEventListener("blur",soltarToque);

const AYUDA_TACTIL = {
  Frutazo:"Desliza el dedo por la fruta.",
  Estrellas:"Toca las estrellas. ¡Evita las bombas!",
  Esquiva:"Toca un lado para moverte o el centro para agacharte.",
  Estatuas:"Toca el robot que copia la postura.",
  Cohete:"Toca muchas veces para despegar.",
  Aros:"Toca el lado del aro y suelta.",
  Eco:"Mira las luces y tócalas en orden."
};

// Cada partida tiene su propio control, también al reiniciar.
function controlTactil(nombre){
  let carril=0, agachado=false, pose=-1, paso=1, lado=0, siguientePaso=false;
  return {
    leer(){
      const p=toque.punto;
      const pulsar=toque.pulsado && p;
      siguientePaso=false;
      if (nombre==="Esquiva") {
        if (pulsar) { carril=p.x<1/3 ? -1 : p.x>2/3 ? 1 : 0; agachado=carril===0; }
        return poseSombra(.5+.27*carril,{bajar:carril===0 && agachado ? .16 : 0});
      }
      if (nombre==="Estatuas"){
        if (pulsar && p.y>.745) pose=Math.min(4,Math.floor(p.x*5));
        return poseSombra(.5,POSES[pose]?.ejemplo || {});
      }
      if (nombre==="Cohete"){
        if (pulsar) { paso*=-1; siguientePaso=true; }
        return poseSombra(.29,{lwr:[0,-.12+paso*.11],rwr:[0,-.12-paso*.11]});
      }
      if (nombre==="Aros"){
        lado=p ? (p.x<.5 ? -1 : 1) : 0;
        return poseSombra(.5,{inclinar:.085*lado});
      }
      // En los juegos de puntería solo cuenta el contacto real con la pantalla.
      const b=poseSombra(.5,{});
      if (p) {
        const [h,c,m]=p.x<.5 ? [LSH,LEL,LWR] : [RSH,REL,RWR];
        b[m]={...p,v:1};
        b[c]={x:(p.x+b[h].x)/2,y:(p.y+b[h].y)/2+.06,v:1};
      }
      return b;
    },
    acciones(){
      ACC._ev.clear();
      ACC.inclinacion=lado;
      ACC.agachado=agachado;
      if (siguientePaso) ACC._ev.add("paso");
    },
    dibujar(){
      if (nombre==="Esquiva"){
        ["←","↓","→"].forEach((flecha,i)=>{
          const x=(i+.5)/3;
          roundRect(x-.081,.864,.162,.116,.045);
          ctx.fillStyle=i===carril+1 && (carril || agachado) ? "#097867" : "#161444ee"; ctx.fill();
          text(flecha,x,.915,.095);
        });
      }
      if (nombre==="Estatuas"){
        for (let i=0;i<POSES.length;i++){
          const x=(i+.5)/5;
          roundRect(x-.09,.755,.18,.228,.03);
          ctx.fillStyle=i===pose ? "#04655b" : "#201a50"; ctx.fill();
          ctx.strokeStyle=i===pose ? "#91ffce" : "#b2a1ff"; ctx.lineWidth=.005*H; ctx.stroke();
          ctx.save(); ctx.translate(0,H*.30);
          dibujarEjemplo(x,POSES[i].ejemplo,1,.245);
          ctx.restore();
        }
      }
    },
    get poseElegida(){return pose>=0;}
  };
}
