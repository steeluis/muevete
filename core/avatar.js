// Avatar Muvi que copia tus movimientos
// Archivo normal de JavaScript (no módulo): todo lo de arriba del todo se comparte entre archivos.

// ---------- Avatar: "Muvi", un robotito que copia tus movimientos ----------
let showCam = false;
try { showCam = localStorage.getItem("showCam") === "1"; } catch {}
const AV = { body:"#39c6b0", dark:"#1f8f7e", light:"#8ff0df", face:"#0d1b2a", eye:"#ffffff" };
// Solo se ajusta el dibujo. Las colisiones y los cursores usan la posición medida.
function posturaMuvi(p,ref){
  const a=p[LSH], b=p[RSH], x=(a.x+b.x)/2, y=(a.y+b.y)/2;
  const ancho=Math.hypot(b.x-a.x,b.y-a.y);
  const sw=clamp(ref ? ref*.65 : ancho,.11*H,.275*H);
  const giro=clamp(Math.atan2(b.y-a.y,b.x-a.x),-.48,.48);
  const par=(i,j,cx,cy,r,g)=>{
    const dx=r*Math.cos(g), dy=r*Math.sin(g);
    p[i]={x:cx-dx,y:cy-dy}; p[j]={x:cx+dx,y:cy+dy};
  };
  par(LSH,RSH,x,y,sw*.5,giro);
  const limitar=(v,r)=>clamp(v,-sw*r,sw*r);
  const nariz=p[NOSE] || {x,y:y-sw*.55};
  p[NOSE]={x:x+limitar(nariz.x-x,.43), y:y+clamp(nariz.y-y,-sw*.63,-sw*.44)};
  const iz=p[LHIP], de=p[RHIP];
  const cx=iz && de ? x+limitar((iz.x+de.x)/2-x,.63) : x;
  const cy=iz && de ? y+clamp((iz.y+de.y)/2-y,.78*sw,1.53*sw) : y+1.25*sw;
  par(LHIP,RHIP,cx,cy,.38*sw,giro*.35);
  function acortar(i,j,max){
    const u=p[i], v=p[j];
    if (!u || !v) { p[j]=null; return; }
    const dx=v.x-u.x,dy=v.y-u.y,k=Math.min(1,max*sw/(Math.hypot(dx,dy)||1));
    p[j]={x:u.x+dx*k,y:u.y+dy*k};
  }
  for (const [c,r,t] of [[LHIP,LKN,LANK],[RHIP,RKN,RANK]]){
    acortar(c,r,1.22); acortar(r,t,1.22);
  }
  for (const [h,c,m] of [[LSH,LEL,LWR],[RSH,REL,RWR]]){
    if (!p[m]) { acortar(h,c,.95); continue; }
    acortar(h,m,1.96);
    const u=p[h],v=p[m],dx=v.x-u.x,dy=v.y-u.y,d=Math.hypot(dx,dy)||1;
    const mx=(u.x+v.x)/2,my=(u.y+v.y)/2;
    // Conservar la dirección del codo y limitar su flexión en los dos segmentos.
    const flex=p[c] ? ((p[c].y-my)*dx-(p[c].x-mx)*dy)/d : 0;
    const r=Math.min(.68*sw,Math.sqrt(Math.max(0,sw*sw-d*d/4)));
    const curva=clamp(flex,-r,r)/d;
    p[c]={x:mx-dy*curva,y:my+dx*curva};
  }
  return sw;
}

// Retención breve solo visual al perder una extremidad. Se guarda en coordenadas
// normalizadas para que los cambios de resolución no desplacen las articulaciones.
const memoriaExtremos=new Map();
function drawSkeleton(hl=null, alpha=1, recordar=true){
  if (!body || !vis(LSH) || !vis(RSH)) return;
  const now=performance.now();
  const puntos=body.map((q,i)=>{
    if (recordar && mode==="cam" && [LWR,RWR,LEL,REL,LKN,RKN,LANK,RANK].includes(i)) {
      if (vis(i)) memoriaExtremos.set(i,{q,t:now});
      else {
        const previa=memoriaExtremos.get(i);
        if (previa && now-previa.t<150) q=previa.q;
      }
    }
    return q.v>.5 ? {x:q.x*W,y:q.y*H} : null;
  });
  const P=i=>puntos[i], ok=i=>!!P(i);
  const referencia=CAL?.ref?.sw ? CAL.ref.sw*W/(CAL.x1-CAL.x0) : 0;
  const sw=recordar ? posturaMuvi(puntos,referencia) :
    Math.max(Math.hypot(P(LSH).x-P(RSH).x,P(LSH).y-P(RSH).y),.06*H);
  const ls=P(LSH),rs=P(RSH);
  const limbW = sw*.32;
  ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = "round"; ctx.lineJoin = "round";
  const outline = hl || AV.dark;
  // Brazo o pierna de un solo trazo (hombro-codo-muñeca, cadera-rodilla-tobillo): sin costuras en codos y rodillas.
  // Llega hasta donde se vea: si falta la muñeca o el tobillo, acaba en el codo o la rodilla.
  const limb = (pts, w) => { if (!ok(pts[0]) || !ok(pts[1])) return; const ps = (ok(pts[2]) ? pts : pts.slice(0, 2)).map(P);
    const trazo = () => { ctx.beginPath(); ctx.moveTo(ps[0].x, ps[0].y); for (const q of ps.slice(1)) ctx.lineTo(q.x, q.y); ctx.stroke(); };
    ctx.strokeStyle = outline; ctx.lineWidth = w + 6*DPR; trazo();
    ctx.strokeStyle = AV.body; ctx.lineWidth = w; trazo(); };
  // Piernas detrás del cuerpo
  limb([LHIP, LKN, LANK], limbW*1.05); limb([RHIP, RKN, RANK], limbW*1.05);
  for (const a of [LANK, RANK]) if (ok(a)) { const f = P(a);
    ctx.fillStyle = outline; ctx.beginPath(); ctx.ellipse(f.x, f.y+limbW*.2, limbW*.9, limbW*.55, 0, 0, 7); ctx.fill(); }
  // El cuello permanece unido al centro de los hombros incluso al inclinarse.
  const nose = ok(NOSE) ? P(NOSE) : { x:(ls.x+rs.x)/2, y:(ls.y+rs.y)/2 - sw*.9 };
  ctx.strokeStyle=outline; ctx.lineWidth=sw*.35;
  ctx.beginPath(); ctx.moveTo((ls.x+rs.x)/2,(ls.y+rs.y)/2);
  ctx.lineTo(nose.x,nose.y); ctx.stroke();
  // Cuerpo
  const hipsOk = ok(LHIP) && ok(RHIP);
  const lh = hipsOk ? P(LHIP) : { x: ls.x, y: ls.y + sw*1.4 }, rh = hipsOk ? P(RHIP) : { x: rs.x, y: rs.y + sw*1.4 };
  const pad = sw*.18;
  ctx.fillStyle = AV.body; ctx.strokeStyle = outline; ctx.lineWidth = pad + 6*DPR;
  ctx.beginPath(); ctx.moveTo(ls.x, ls.y); ctx.lineTo(rs.x, rs.y); ctx.lineTo(rh.x, rh.y); ctx.lineTo(lh.x, lh.y); ctx.closePath();
  ctx.stroke(); ctx.lineWidth = pad; ctx.strokeStyle = AV.body; ctx.stroke(); ctx.fill();
  // Insignia del traje, a juego con el rayo de la portada.
  const cx = (ls.x+rs.x+lh.x+rh.x)/4, cy = (ls.y+rs.y)/2*.6 + (lh.y+rh.y)/2*.4;
  ctx.save(); ctx.translate(cx,cy); ctx.scale(sw,sw);
  ctx.fillStyle=AV.light; ctx.beginPath(); ctx.arc(0,0,.22,0,7); ctx.fill();
  ctx.fillStyle="#224876"; ctx.beginPath(); ctx.arc(0,0,.18,0,7); ctx.fill();
  ctx.fillStyle=hl||"#ffe35b"; ctx.beginPath();
  ctx.moveTo(.04,-.15); ctx.lineTo(-.12,.025); ctx.lineTo(-.015,.025);
  ctx.lineTo(-.05,.15); ctx.lineTo(.12,-.034); ctx.lineTo(.018,-.034); ctx.fill(); ctx.restore();
  // Brazos delante
  limb([LSH, LEL, LWR], limbW*.95); limb([RSH, REL, RWR], limbW*.95);
  for (const w of [LWR, RWR]) if (ok(w)) { const h = P(w);
    ctx.fillStyle = outline; ctx.beginPath(); ctx.arc(h.x, h.y, limbW*.8, 0, 7); ctx.fill();
    ctx.fillStyle = AV.light; ctx.beginPath(); ctx.arc(h.x, h.y, limbW*.55, 0, 7); ctx.fill(); }
  // Cabeza: centrada sobre la nariz, inclinada según los hombros
  const hr = sw*.55, tilt = Math.atan2(rs.y-ls.y, rs.x-ls.x);
  ctx.translate(nose.x, nose.y - hr*.15); ctx.rotate(tilt);
  ctx.strokeStyle = outline; ctx.lineWidth = 4*DPR;
  ctx.beginPath(); ctx.moveTo(0, -hr); ctx.lineTo(0, -hr*1.45); ctx.stroke();
  ctx.fillStyle = hl || "#ff4d6d"; ctx.beginPath(); ctx.arc(0, -hr*1.5, hr*.14, 0, 7); ctx.fill();
  ctx.scale(hr,hr);
  const carcasa=ctx.createLinearGradient(0,-1,0,.8);
  carcasa.addColorStop(0,AV.light); carcasa.addColorStop(.4,AV.body); carcasa.addColorStop(1,AV.dark);
  ctx.fillStyle=carcasa; ctx.strokeStyle="#201f51"; ctx.lineWidth=.07;
  ctx.beginPath(); ctx.roundRect(-1,-1,2,1.8,.61); ctx.fill(); ctx.stroke();
  ctx.strokeStyle="#f2ffff"; ctx.lineWidth=.06;
  ctx.beginPath(); ctx.moveTo(-.72,-.74); ctx.quadraticCurveTo(-.6,-.9,-.35,-.9); ctx.lineTo(.02,-.9); ctx.stroke();
  const cristal=ctx.createLinearGradient(0,-.7,0,.56);
  cristal.addColorStop(0,"#3d4383"); cristal.addColorStop(.86,"#14173e");
  ctx.fillStyle=cristal; ctx.strokeStyle=AV.dark; ctx.lineWidth=.045;
  ctx.beginPath(); ctx.roundRect(-.82,-.68,1.64,1.23,.46); ctx.fill(); ctx.stroke();

  const feliz=recordar && scene?.alegreHasta>now;
  const blink=(now%3800)<125;
  for (const x of [-.35,.35]){
    ctx.fillStyle="#ff8aa7";
    ctx.beginPath(); ctx.ellipse(x*1.41,.16,.105,.052,0,0,7); ctx.fill();
    ctx.fillStyle=ctx.strokeStyle=AV.eye;
    if (feliz || blink) {
      ctx.lineWidth=.078; ctx.beginPath(); ctx.moveTo(x-.12,-.1);
      ctx.quadraticCurveTo(x,feliz ? -.38 : -.1,x+.12,-.1); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(x,-.15,.115,.187,0,0,7); ctx.fill();
    }
  }
  ctx.beginPath(); ctx.moveTo(-.19,.13); ctx.quadraticCurveTo(0,feliz ? .57 : .43,.19,.13);
  ctx.fillStyle="#ff80a3"; ctx.fill(); ctx.lineWidth=.048;
  ctx.beginPath(); ctx.moveTo(-.19,.13); ctx.quadraticCurveTo(0,.18,.19,.13); ctx.stroke();
  ctx.restore();
}
