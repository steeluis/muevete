// Juego: Cohete
// Archivo normal de JavaScript (no módulo): todo lo de arriba del todo se comparte entre archivos.

// ---------- 4. Cohete ----------
// Corre en el sitio levantando las rodillas: cada zancada alterna sube el cohete.
function gameRocket(){
  const SECS = 30;
  return withCountdown("Cohete", "Corre en el sitio (o bracea si estás cerca). ¡30 segundos!", (t0) => {
    let steps = 0, alt = 0, vel = 0, stars = Array.from({length:60}, () => ({ x:rand(0,1), y:rand(0,1), s:rand(1,3) }));
    let prev = t0;
    const end = t0 + SECS*1000;
    return { draw(now){
      const dt = Math.min(.05, (now-prev)/1000); prev = now;
      // Cada paso corriendo en el sitio (o braceando) empuja el cohete: lo detecta acciones.js
      if (ACC.evento("paso")) { sonido("paso"); steps++; vel = Math.min(vel + 1.2, 12); }
      vel = Math.max(0, vel - dt*4); alt += vel*dt*10;
      // Fondo espacial
      ctx.drawImage(bgLayer("rocket"), 0, 0);
      for (const s of stars) { s.y += vel*dt*.03*s.s; if (s.y > 1) { s.y = 0; s.x = rand(0,1); }
        ctx.fillStyle = "#cfd8ff"; ctx.fillRect(s.x*W, s.y*H, s.s*DPR*1.5, s.s*DPR*1.5); }
      if (showCam) drawCamera(.25); drawSkeleton(null, .7);
      // Cohete
      const rx = .5*W, ry = (.62 - Math.min(vel,12)*.012)*H, sz = .09*H;
      const score = Math.round(alt);
      // Cada 200 metros, el cohete llega a otro planeta. La estela responde al ritmo.
      for (let i=0; i<Math.floor(vel); i++) {
        const f = (now/450 + i*.27)%1;
        ctx.globalAlpha = 1-f;
        ctx.fillStyle = i%2 ? "#ffac30" : "#fff49e";
        ctx.beginPath(); ctx.arc(rx+Math.sin(i*8)*sz*.28,ry+sz*(.7+f*2.7),sz*(1-f)*.23,0,7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      figura("cohete",rx,ry,sz*1.35,Math.sin(now/300)*.08);
      roundRect(.31,.82,.38,.032,.016); ctx.fillStyle="#373267"; ctx.fill();
      roundRect(.31,.82,.38*(score%200)/200,.032,.016); ctx.fillStyle="#65efd0"; ctx.fill();
      hud(score, (end-now)/1000, `${steps} zancadas`);
      text(`Planeta ${1+Math.floor(score/200)} · ${200-score%200} m`, .5, .90, .049, "#f7eaff");
      instruccion(vel < 3 ? (mode==="tacto" ? "¡Toca para subir!" : "¡Corre o bracea!") : vel < 8 ? "¡Más rápido!" : "¡Genial, sigue así!", vel < 8 ? "#ffd23f" : "#3ddc97");
      noBodyWarning();
      if (now >= end) scene = resultScreen("Cohete", score, gameRocket);
    }};
  }, "rocket");
}


// Aparece en el menú
JUEGOS.push({ label:"Cohete", icono:"cohete", sub:"¡Corre!", color:"#b68cff", make: gameRocket,
  puntos:["hombros","manos","piernas"], demo:"correr" });   // lo que se ve en la ventanita de encuadre durante el juego
