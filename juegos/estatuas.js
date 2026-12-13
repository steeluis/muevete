// Juego: Estatuas
// Archivo normal de JavaScript (no módulo): todo lo de arriba del todo se comparte entre archivos.

// ---------- 3. Estatuas ----------
// Sale una postura; tienes 3 segundos para copiarla y mantenerla medio segundo.
const izqArriba = { lwr:[-.04,-.44], lel:[-.05,-.21] };
const derArriba = { rwr:[.04,-.44], rel:[.05,-.21] };
const POSES = [
  { name:"Brazos arriba", ejemplo:{ ...izqArriba, ...derArriba }, test: (b) => b[LWR].y < b[NOSE].y && b[RWR].y < b[NOSE].y },
  { name:"Avión (brazos en cruz)", ejemplo:{ lwr:[-.14,-.23], rwr:[.14,-.23], lel:[-.06,-.12], rel:[.06,-.12] }, test: (b) => {
      const sw = Math.abs(b[RSH].x - b[LSH].x);
      return Math.abs(b[LWR].y - b[LSH].y) < .09 && Math.abs(b[RWR].y - b[RSH].y) < .09 &&
             Math.abs(b[LWR].x - b[RWR].x) > sw*2.5; } },
  { name:"Mano izquierda arriba", ejemplo:izqArriba, test: (b) => b[LWR].y < b[NOSE].y && b[RWR].y > b[RSH].y },
  { name:"Mano derecha arriba", ejemplo:derArriba, test: (b) => b[RWR].y < b[NOSE].y && b[LWR].y > b[LSH].y },
  { name:"Manos abajo, firmes", ejemplo:{}, test: (b) => { const sw = Math.abs(b[RSH].x - b[LSH].x);
      return b[LWR].y > b[LSH].y + sw*1.3 && b[RWR].y > b[RSH].y + sw*1.3; } },
];
function gamePoses(){
  return withCountdown("Estatuas", "Copia la postura antes de que se acabe el tiempo.", (t0) => {
    let cx, score = 0, cur = null, curT = 0, holdT = null, result = null, resT = 0, lastIdx = -1;
    const end = t0 + ROUND_S*1000;
    const next = (now) => { let i; do i = Math.floor(rand(0, POSES.length)); while (i === lastIdx); lastIdx = i;
      cx = body && body[NOSE].x > .5 ? .19 : .81;
      cur = POSES[i]; curT = now; holdT = null; result = null; };
    next(t0);
    return { interrumpir(){ holdT = null; }, draw(now){
      const prog = 1 - (end-now)/(ROUND_S*1000), limit = 3200 - prog*1200;
      drawBg("poses", now);
      const need = [NOSE, LSH, RSH, LWR, RWR];
      const ok = (mode!=="tacto" || scene.control?.poseElegida) && body && need.every(vis) && handVis(LWR) && handVis(RWR) && !result && cur.test(body);
      const tactil=mode==="tacto";
      ctx.save();
      if (tactil) {
        ctx.translate(W*.5,H*.51); ctx.scale(.56,.56); ctx.translate(-W*.5,-H*.56);
      }
      drawSkeleton(ok ? "#3ddc97" : null);
      ctx.restore();
      if (!result) {
        if (ok) { holdT ??= now; if (poseNueva && now - holdT > 500) { result = "ok"; resT = now; sonido("bien"); score += 1 + Math.round((limit - (now-curT))/1000); } }
        else holdT = null;
        if (!result && now - curT > limit) { result = "fail"; resT = now; sonido("mal"); }
        // La pareja de Muvi se coloca al lado contrario para no tapar el cuerpo.
        dibujarEjemplo(cx,cur.ejemplo,1,mode==="tacto" ? .47 : .68);
        if (holdT !== null) {
          ctx.strokeStyle="#6effc7"; ctx.lineWidth=.014*H;
          ctx.beginPath(); ctx.arc(cx*W,.56*H,(tactil ? .18 : .30)*H,-Math.PI/2,-Math.PI/2+Math.min(1,(now-holdT)/500)*Math.PI*2); ctx.stroke();
        }
        instruccion(cur.name, "#3ddc97");
        const k = clamp((now-curT)/limit, 0, 1);
        ctx.fillStyle = "#2e3760"; ctx.fillRect(.034*W, .31*H, .013*W, .42*H);
        ctx.fillStyle = k > .7 ? "#ff4d6d" : "#3ddc97"; ctx.fillRect(.034*W, (.31+.42*k)*H, .013*W, .42*H*(1-k));
      } else {
        text(result === "ok" ? "¡Bien!" : "¡Tiempo!", .5, .25, .1, result === "ok" ? "#3ddc97" : "#ff4d6d");
        if (now - resT > 700) next(now);
      }
      hud(score, (end-now)/1000); noBodyWarning();
      if (now >= end) scene = resultScreen("Estatuas", score, gamePoses);
    }};
  }, "poses");
}


// Aparece en el menú
JUEGOS.push({ label:"Estatuas", icono:"teatro", sub:"¡Copia!", color:"#3ddc97", make: gamePoses,
  puntos:["cabeza","hombros","brazos"], demo:"posturas" });   // lo que se ve en la ventanita de encuadre durante el juego
