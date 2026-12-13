// Ilustraciones en coordenadas locales. El radio se expresa en píxeles de lienzo.
function figura(tipo, x, y, radio, giro=0){
  ctx.save();
  ctx.translate(x,y); ctx.rotate(giro); ctx.scale(radio/50,radio/50);
  ctx.lineJoin = ctx.lineCap = "round";
  const tinta = "#23194f";
  function trazo(d, fondo, borde=tinta, grosor=4){
    const p = new Path2D(d);
    if (fondo) { ctx.fillStyle = fondo; ctx.fill(p); }
    if (borde) { ctx.strokeStyle = borde; ctx.lineWidth = grosor; ctx.stroke(p); }
  }
  function bola(x,y,r,color,borde){
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle=color; ctx.fill();
    if (borde) { ctx.lineWidth=4; ctx.strokeStyle=borde; ctx.stroke(); }
  }
  if (tipo === "estrella") {
    trazo("M-8-42Q0-58 8-42L19-22 42-18Q57-15 45-3L29 13 32 36Q35 50 20 43L0 33-20 43Q-35 50-32 36L-29 13-45-3Q-57-15-42-18L-19-22Z","#ffac23");
    trazo("M0-44L15-17 44-12 24 6 25 32 0 23-25 34-24 6-43-13-15-17Z","#ffdf3f",null);
    trazo("M-35-11L-13-15-3-34",null,"#fff9b4",5);
    trazo("M-12-5v7 M12-5v7",null,tinta,7);
    trazo("M-6 7Q0 14 6 7",null);
  } else if (tipo === "sandia") {
    trazo("M-49-16A50 50 0 0 0 49 4Z","#43d798");
    trazo("M-42-15A43 43 0 0 0 42 3Z","#ff4968","#fff6ac",5);
    trazo("M-28-3l-2 4M-13 12l-1 5M4 5v4M17 16l2 4M29 9l2 3",null,tinta,5);
    trazo("M-33-28L42-14",null,"white",6);
    trazo("M4-34l4-13M23-29l8-10M-14-36l-4-10",null,"#ffdf49",5);
  } else if (tipo === "cohete") {
    trazo("M-10 26Q-11 45 0 58Q11 45 10 26","#ff8739");
    trazo("M-6 28L0 47 6 28","#ffef76",null);
    trazo("M-14-4Q-39 7-35 39L-14 24 14 24 35 39Q39 7 14-4","#ff547a");
    trazo("M-15 29Q-32-18 0-51Q32-18 15 29Z","#fff7eb");
    trazo("M0-48Q23-19 10 26H-1Q13-18 0-48","#b8b2ff",null);
    trazo("M-15-27Q-10-42 0-51Q10-42 15-27Z","#ff547a");
    bola(0,-5,13,"#32dfe7",tinta); bola(-4,-9,4,"#fff");
    trazo("M-16 29H16",null,tinta,7);
  } else if (tipo === "teatro") {
    trazo("M-48-28Q-33-19-6-33L-3 15Q-45 53-48-28Z","#ffbb42");
    trazo("M-38-5l7-1M-22-9l7-1M-31 10q5-7 12-3",null);
    trazo("M-6-30Q21-17 51-32Q51 26 19 42Q-10 29-6-30Z","#35e6c6");
    trazo("M4-7Q10-18 16-7M29-7Q35-18 41-7",null);
    trazo("M6 4Q22 10 36 4Q19 37 6 4",tinta);
  } else if (tipo === "esquiva") {
    trazo("M-35-25L-12-44H36V16L12 36H-35Z","#478eff");
    trazo("M-35-25L-12-44H36L12-25Z","#86faff");
    trazo("M12-25V36L36 16V-44Z","#5160d8");
    trazo("M-8-11L-30 6-8 23V13H6V-1H-8Z","#fff",null);
    trazo("M-51-19H-42M-56-6H-44M-54 8H-47",null,"#fff",5);
  } else if (tipo === "aros") {
    for (const [ancho,color] of [[22,tinta],[14,"#ff9730"],[8,"#ffe454"]]) {
      ctx.beginPath(); ctx.ellipse(0,0,31,43,0,0,7); ctx.strokeStyle=color; ctx.lineWidth=ancho; ctx.stroke();
    }
    trazo("M-20 7L42-23 13 27 3 10Z","#fff");
    trazo("M3 10L42-23 13 27Z","#80f1f8");
  } else if (tipo === "eco") {
    trazo("M-21 17V-30L39-44V16H24V-19L-7-12V22Z","#ff81c7");
    bola(-24,22,17,"#ff81c7",tinta); bola(21,17,17,"#ff81c7",tinta);
    bola(-30,16,5,"#ffd9f2"); bola(15,11,5,"#ffd9f2");
  }
  ctx.restore();
}

function ficha(b, activa, now){
  const {x,y,w,h,color,icono} = b;
  ctx.save();
  const grad = ctx.createLinearGradient(0,y*H,0,(y+h)*H);
  grad.addColorStop(0, activa ? "#5545bb" : "#302b79");
  grad.addColorStop(1,"#171744");
  roundRect(x,y+.012,w,h,.043); ctx.fillStyle="#151244"; ctx.fill();
  roundRect(x,y,w,h,.043); ctx.fillStyle=grad; ctx.fill();
  ctx.lineWidth = (activa ? .009 : .005)*H; ctx.strokeStyle=activa ? "#fff" : color; ctx.stroke();
  ctx.clip();
  const r = Math.min(w*W*.19,h*H*.37), cx = (x+w*.222)*W, cy = (y+h*.5)*H;
  ctx.fillStyle=color;
  ctx.globalAlpha=activa ? .52 : .22;
  ctx.beginPath(); ctx.arc(cx,cy,r*1.23,0,7); ctx.fill();
  ctx.globalAlpha=1;
  const giro = icono === "cohete" ? .55 : -.16;
  figura(icono,cx,cy,r*(activa?1.12:1),giro + (activa ? Math.sin(now/125)*.12 : 0));
  text(b.label,x+w*.69,y+h*.37,pantallaPequena() ? .069 : .058,"white","center",w*.52);
  text(b.sub,x+w*.69,y+h*.68,pantallaPequena() ? .045 : .036,color,"center",w*.51);
  ctx.restore();
}

// El confeti solo dura al principio del resultado. Las estrellas enmarcan la puntuación.
function celebracion(ms,color,record){
  const quieto=matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const lado of [-1,1]){
    for (let i=0;i<3;i++){
      const grande=i===1;
      const flotar=quieto ? 0 : .014*Math.sin(ms/440+i*2+lado);
      figura("estrella",(.5+lado*(grande ? .35 : .305))*W,(.17+.157*i+flotar)*H,
        (grande ? .099 : .048)*H,lado*(.24+flotar*5));
    }
  }
  if (quieto || ms>3500) return;
  const colores=[color,"#ffed68","#ff89ad","#69f8dc","#f6f7ff"];
  ctx.save();
  for(let i=0;i<(record ? 88 : 42);i++){
    const t=(ms-i*11)/2350;
    if (t<0 || t>1) continue;
    const x=(i*.61803)%1+.05*Math.sin(t*7+i);
    ctx.save(); ctx.translate(x*W,(t*1.26-.1)*H); ctx.rotate(t*10+i);
    ctx.fillStyle=colores[i%5]; ctx.fillRect(-.006*H,-.013*H,.012*H,.026*H); ctx.restore();
  }
  ctx.restore();
}
