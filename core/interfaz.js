// Textos, botones de mano, menú, ajustes, pausa y resultados
// Archivo normal de JavaScript (no módulo): todo lo de arriba del todo se comparte entre archivos.

function text(t, x, y, size, color="#f4f6ff", align="center", maxW=.92){
  const S = Math.min(H, W*.56);
  ctx.font = `800 ${size*S}px Fredoka, system-ui, sans-serif`; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillText(t, x*W+3*DPR, y*H+3*DPR, maxW*W);
  ctx.fillStyle = color; ctx.fillText(t, x*W, y*H, maxW*W);
}
function roundRect(x,y,w,h,r){ ctx.beginPath(); ctx.roundRect(x*W, y*H, w*W, h*H, r*H); }
function hud(score, timeLeft, extra=""){
  if (score>(scene.ultimoMarcador||0)) scene.alegreHasta=performance.now()+520;
  scene.ultimoMarcador=score;
  const urgente=timeLeft<=5;
  roundRect(.018,.021,.155,.095,.044); ctx.fillStyle="#141437ee"; ctx.fill();
  figura("estrella",W*.052,H*.067,H*.033);
  text(String(score),.118,.066,.059,"#ffe463","center",.09);
  roundRect(.846,.021,.135,.095,.044); ctx.fillStyle=urgente ? "#92274c" : "#141437ee"; ctx.fill();
  ctx.save(); ctx.translate(.883*W,.068*H); ctx.scale(H,H);
  ctx.strokeStyle=urgente ? "#ffde7b" : "#a8ffed"; ctx.lineWidth=.005; ctx.lineCap="round";
  ctx.beginPath(); ctx.arc(0,0,.026,0,7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0,-.016); ctx.lineTo(0,0); ctx.lineTo(.011,.006); ctx.stroke(); ctx.restore();
  text(String(Math.max(0,Math.ceil(timeLeft))),.94,.066,.059);
  if (extra) text(extra, .29, .07, .045, "#fff", "center", .21);
}
// Instrucción corta arriba en el centro: qué movimiento hay que hacer AHORA («¡Agáchate!»)
function instruccion(t, color="#ffd23f", esencial=false){
  if (!ayudas && !esencial) return;
  const S = Math.min(H, W*.56), fs = .05*S;
  ctx.font = `900 ${fs}px Fredoka, system-ui, sans-serif`;
  const bw = ctx.measureText(t).width + fs*1.6, bh = fs*1.7, bx = W/2 - bw/2, by = .15*H;
  ctx.fillStyle = "rgba(5,8,20,.75)"; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, bh/2); ctx.fill();
  ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(t, W/2, by + bh/2);
}
function noBodyWarning(){ if (mode!=="tacto" && !body) text("No te veo: colócate delante de la cámara", .5, .5, .05, "#ff4d6d"); }

// Botones que se pulsan dejando la mano encima
let ultimaPulsacion = null, toqueMenu = null;
// Usar el espacio visible en píxeles CSS, también tras girar o entrar en pantalla completa.
function medidasBoton(b){
  b.base ??= {x:b.x, y:b.y, w:b.w, h:b.h};
  const {x,y,w,h}=b.base;
  if (!pantallaPequena()) return Object.assign(b,b.base);
  const dh=h<=.12 ? clamp(44*DPR/H-h,.025,.04) : .018;
  return Object.assign(b,{x:x-.008,y:y-dh/2,w:w+.016,h:h+dh});
}
function dentro(p,b){
  return p.x>=b.x && p.x<=b.x+b.w && p.y>=b.y && p.y<=b.y+b.h;
}
function holdButtons(btns, now, soloCerca = false){
  // soloCerca: en los juegos, la mano solo se dibuja al acercarla al botón (si no, flota suelta sobre el juego)
  // Solo se carga UN botón a la vez. Si ya hay uno cargándose, manda ese mientras alguna mano siga encima.
  // Si no hay ninguno, empieza el de la mano más alta (la que se ha levantado para elegir).
  btns.forEach(medidasBoton);
  const directo=toqueMenu && btns.find(b=>dentro(toqueMenu,b));
  if (directo) {
    toqueMenu=null;
    btns.forEach(b=>b.t0=null);
    sonido("boton"); directo.onPick(); return true;
  }
  const hs = mode!=="tacto" && poseValida && W>=H ? handsList() : [];
  // No encadenar dos pantallas por dejar la mano en el mismo sitio.
  const quieta = h => ultimaPulsacion && Math.hypot((h.x-ultimaPulsacion.x)*W/H,h.y-ultimaPulsacion.y)<.085;
  if (poseNueva && !hs.some(quieta)) ultimaPulsacion = null;
  const inside = (h, b) => !quieta(h) && dentro(h,b);
  let act = btns.find(b => b.t0 && hs.some(h => inside(h, b)));
  if (!act) {
    const mano = [...hs].sort((a, c) => a.y - c.y).find(h => btns.some(b => inside(h, b)));
    act = mano ? btns.find(b => inside(mano, b)) : null;
  }
  const cursor = act ? hs.filter(h => inside(h, act)).sort((a, c) => a.y - c.y)[0] : null;
  for (const b of btns) {
    if (b === act) b.t0 ??= now; else b.t0 = null;
    const over = b === act;
    const k = b.t0 ? clamp((now-b.t0)/HOLD_MS, 0, 1) : 0;
    if (b.icono) ficha(b, over, now);
    else {
      roundRect(b.x, b.y+.009, b.w, b.h, .035); ctx.fillStyle="#120e38"; ctx.fill();
      roundRect(b.x,b.y,b.w,b.h,.035); ctx.fillStyle=over ? "#4d4297" : "#211c56"; ctx.fill();
      ctx.lineWidth = .005*H; ctx.strokeStyle = b.color || "#5ab4ff"; ctx.stroke();
      // (la carga se ve solo en el anillo de la mano; el botón solo se ilumina)
      text(b.label, b.x+b.w/2, b.y+b.h*(b.sub ? .38 : .5), (b.size || .05)*(pantallaPequena()?1.17:1), "#f4f6ff", "center", b.w*.9);
      if (b.sub) text(b.sub, b.x+b.w/2, b.y+b.h*.72, .03, "#c9d1f0", "center", b.w*.9);
    }
    if (k >= 1 && poseNueva) {
      ultimaPulsacion = cursor;
      b.t0 = null; sonido("boton"); b.onPick(); return true;
    }
  }
  const cerca = (h) => btns.some(b => h.x > b.x - .12 && h.x < b.x+b.w + .12 && h.y > b.y - .12 && h.y < b.y+b.h + .15);
  for (const p of hs) {
    if (soloCerca && !cerca(p)) continue;
    // Cursor de cada mano; el anillo de carga solo en la mano que está eligiendo
    const k = p === cursor && act?.t0 ? clamp((now - act.t0)/HOLD_MS, 0, 1) : 0, r = .045*H;
    ctx.globalAlpha = p === cursor || !act ? 1 : .4;
    ctx.fillStyle = "#3ddc97"; ctx.beginPath(); ctx.arc(p.x*W, p.y*H, r*.45, 0, 7); ctx.fill();
    ctx.lineWidth = 8*DPR; ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.arc(p.x*W, p.y*H, r, 0, 7); ctx.stroke();
    if (k > 0) { ctx.strokeStyle = "#3ddc97"; ctx.beginPath(); ctx.arc(p.x*W, p.y*H, r, -Math.PI/2, -Math.PI/2 + k*2*Math.PI); ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (quieta(p)) text("↔",p.x,p.y,.07);
  }
  return false;
}

// =================== Escenas ===================
let scene = null;
// Cada archivo de juegos/ añade aquí su ficha con JUEGOS.push({...})
const JUEGOS = [];

// ---------- Ajustes (se guardan en el móvil) ----------
const HOLD_OPTIONS = [1100, 1800, 3000];
let holdIdx = 1;
try { holdIdx = clamp(+(localStorage.getItem("holdIdx") ?? 1), 0, 2); } catch {}
HOLD_MS = HOLD_OPTIONS[holdIdx];
let ayudas=true;
try { ayudas=localStorage.getItem("ayudasTacto")!=="0"; } catch {}
const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

// Botón estándar: misma forma y tamaño en todas las pantallas
const BTN = (x, y, label, onPick, color="#5ab4ff", w=.26, h=.15, extra={}) =>
  ({ x, y, w, h, label, onPick, color, size:.05, ...extra });

let paginaMenu = 0;
function menu(){
  const paginas = Math.ceil(JUEGOS.length/4);
  const juegos = JUEGOS.slice(paginaMenu*4, paginaMenu*4+4);
  const btns = juegos.map((g,i) => ({
    x:i === juegos.length-1 && i%2 === 0 ? .29 : .065 + (i%2)*.45,
    y:.21 + Math.floor(i/2)*.29, w:.42, h:.25,
    label:g.label, sub:g.sub, icono:g.icono, color:g.color, onPick: () => { scene = play(g.make); }
  }));
  if (mode==="tacto") btns.push(BTN(.065,.8,"Inicio",()=>location.reload(),"#3ddc97",.26,.12));
  else btns.push(BTN(.065, .8, "Cambiar jugadora", () => { paginaMenu=0; empezarSesion(); }, "#3ddc97", .26, .12));
  if (paginas > 1) {
    const siguiente = (paginaMenu+1)%paginas;
    btns.push(BTN(.35,.8,siguiente ? "Más juegos →" : "← Volver", () => {
      paginaMenu=siguiente; scene=menu();
    }, "#ffe466", .3, .12));
  }
  btns.push(BTN(.675, .8, "Ajustes", () => { scene = settings(); }, "#a899ff", .19, .12));
  return { draw(now){
    drawBg("menu", now); drawSkeleton(null, .23);
    text("Muévete", .5, .09, .08, "#ffd23f");
    if (paginas > 1) {
      roundRect(.85,.048,.12,.08,.04); ctx.fillStyle="#211755"; ctx.fill();
      text(`${paginaMenu+1} / ${paginas}`,.91,.09,.045);
    }
    if (PERFIL) text(`Juega: ${PERFIL.color}`, .04, .06, .04, AV.body, "left", .3);
    if (ayudas) text(mode==="tacto" ? "Toca un juego para empezar" : "Toca un juego o deja la mano encima", .5, .16, .038, "#c9d1f0");
    holdButtons(btns, now);
  }};
}

function settings(camara=false){
  const btns=[];
  function opcion(x,y,label,cambiar,color){
    const boton=BTN(x,y,label(),()=>{
      cambiar(); boton.label=label();
    },color,.33,.15);
    btns.push(boton);
  }
  if (!camara) {
    opcion(.15,.23,()=>ayudas ? "Ayudas activadas" : "Sin ayudas",()=>{
      ayudas=!ayudas;
      if (PERFIL) { PERFIL.ayudas=ayudas; guardarPerfiles(); }
      else save("ayudasTacto", Number(ayudas));
      $("help").classList.toggle("hidden",!ayudas || mode==="tacto");
    },"#51ffca");
    opcion(.52,.23,()=>["Sin música","Música suave","Música normal"][musicaIdx],()=>{
      musicaIdx=(musicaIdx+1)%3; save("musicaIdx",musicaIdx);
    },"#ffe463");
    opcion(.15,.43,()=>sonidoOn ? "Con efectos" : "Sin efectos",()=>{
      sonidoOn=!sonidoOn; save("sonidoOn",Number(sonidoOn));
    },"#ffa453");
    if (mode!=="tacto"){
      opcion(.52,.43,()=>"Elegir en "+String(HOLD_MS/1000).replace(".",",")+" s",()=>{
        holdIdx=(holdIdx+1)%HOLD_OPTIONS.length;
        HOLD_MS=HOLD_OPTIONS[holdIdx]; save("holdIdx",holdIdx);
      },"#8acfff");
      btns.push(BTN(.52,.63,"Cámara y perfil",()=>{scene=settings(true);},"#bda4ff",.33));
    }
  } else {
    opcion(.15,.23,()=>showCam ? "Vídeo visible" : "Vídeo oculto",()=>{
      showCam=!showCam; save("showCam",Number(showCam));
    },"#51ffca");
    opcion(.52,.23,()=>"Suavizado "+SUAVIZADO[suaveIdx].name.toLowerCase(),()=>{
      suaveIdx=(suaveIdx+1)%SUAVIZADO.length; save("suaveIdx",suaveIdx);
    },"#ffe463");
    if (PERFIL) btns.push(
      BTN(.15,.43,"Volver a medir",()=>{scene=calibrar(()=>settings(true));},"#bda4ff",.33),
      BTN(.52,.43,"Borrar jugadora",()=>{scene=borrarPerfil();},"#ff698b",.33));
    btns.push(BTN(.52,.63,"Diagnóstico",()=>{scene=diagnostico();},"#8acfff",.33));
  }
  btns.push(BTN(mode==="tacto" ? .52 : .15,mode==="tacto" ? .43 : .63,"Volver",()=>{
    scene=camara ? settings() : menu();
  },"#a899ff",.33));
  return { draw(now){
    drawBg("menu", now); drawSkeleton(null,.23);
    text(camara ? "Cámara y perfil" : "Ajustes",.5,.118,.083,"#ffd23f");
    if (!camara) text(PERFIL ? "Las ayudas se guardan para cada color" : "Toca una opción para cambiarla",.5,mode==="tacto" ? .69 : .865,.04);
    holdButtons(btns,now);
  }};
}

function resultScreen(title, score, again){
  const AUTO_S = 20, t0 = performance.now();
  const registro = mode==="tacto" ? "tacto_"+title : title;
  const btns = [
    BTN(.2, .6, "Otra vez", () => { scene = play(again); }, "#3ddc97"),
    BTN(.54, .6, "Menú", () => { scene = menu(); }),
  ];
  let best = 0;
  try { best = leerRecord(registro); } catch {}
  guardarRecord(registro, Math.max(score, best));           // récord de la jugadora actual (perfiles.js)
  const record=score>best;
  sonido(record ? "record" : "final");
  const juego=JUEGOS.find(j=>j.make===again);
  const color=juego?.color || "#ffe362";
  const unidad=title==="Cohete" ? "m" : score===1 ? "punto" : "puntos";
  return { draw(now){
    const t=Math.max(0,now-t0);
    drawBg("menu", now);
    celebracion(t,color,record);
    drawSkeleton(null,.2);
    roundRect(.245,.085,.51,.45,.065);
    ctx.fillStyle="#191747f5"; ctx.fill(); ctx.lineWidth=.006*H; ctx.strokeStyle=color; ctx.stroke();
    if (juego?.icono) figura(juego.icono,.5*W,.11*H,.082*H,-.2);
    text(title,.5,.228,.051,color);
    text(`${score} ${unidad}`,.5,.335,.106,"#ffdf55","center",.45);
    text(record ? "¡Nuevo récord!" : score ? `Tu récord es ${best}` : "¡Vamos a por otra!",.5,.455,.049,"#a4ffea");
    const left=AUTO_S-t/1000;
    text(`Vuelta al menú en ${Math.max(0,Math.ceil(left))} s`,.5,.86,.036);
    if (holdButtons(btns, now)) return;
    if (left <= 0) scene = menu();
  }};
}

// ---------- Partida con pausa ----------
// Envuelve un juego: reloj propio (se congela en pausa) y botón de pausa arriba en el centro.
function play(make){
  const inner = make();
  let perdidoDesde = null, paused = false, reloj = null, anterior = null, snap = null;
  const capturar = () => {
    if (snap) return;
    snap = document.createElement("canvas"); snap.width = W; snap.height = H;
    snap.getContext("2d").drawImage(cv, 0, 0);
    inner.interrumpir?.();
  };
  const pauseBtn = BTN(.42, .02, "II Pausa", () => pause(), "#ffffff", .16, .1, { size:.035 });
  const pause = () => {
    if (paused) return;
    paused = true; capturar(); pauseBtn.t0 = null;
  };
  const resume = () => { paused = false; perdidoDesde = null; anterior = null; };
  const menuBtns = [
    BTN(.06, .55, "Seguir", resume, "#3ddc97"),
    BTN(.37, .55, "Reiniciar", () => { scene = play(make); }, "#ffd23f"),
    BTN(.68, .55, "Salir", () => { scene = menu(); }, "#ff4d6d"),
  ];
  const self = {
    pause,
    get pausada(){return paused;},
    esEco:JUEGOS.some(j=>j.make===make && j.label==="Eco"),
    tocaPausa:p=>dentro(p,medidasBoton(pauseBtn)),
    get control(){ return paused ? null : inner.control; },
    encuadrePuntos: JUEGOS.find(j => j.make === make)?.puntos || null,   // encuadre.js: ventanita pequeña
    draw(now){
      reloj ??= now;
      if (!paused && !poseValida) {
        perdidoDesde ??= now;
        anterior = pauseBtn.t0 = null;
        capturar();
        if (now - perdidoDesde < 1500) {
          ctx.drawImage(snap, 0, 0);
          noBodyWarning();
          return;
        }
        pause();
      }
      if (!paused) {
        if (anterior !== null) reloj += now - anterior;
        anterior = now; perdidoDesde = null;
        if (snap) { ACC._ev.clear(); snap = null; }
        inner.draw(reloj);
        if (scene === self) holdButtons([pauseBtn], now, true);   // el juego pudo terminar y cambiar de escena
        return;
      }
      if (snap) ctx.drawImage(snap, 0, 0);
      ctx.fillStyle = "rgba(5,8,20,.75)"; ctx.fillRect(0, 0, W, H);
      drawSkeleton(null, .5);
      text("Pausa", .5, .22, .1, "#ffd23f");
      if (ayudas) text(mode==="tacto" ? "Toca una opción" : "Toca o elige con la mano", .5, .34, .04, "#c9d1f0");
      holdButtons(menuBtns, now);
    }
  };
  return self;
}

// Cuenta atrás común antes de cada juego
function withCountdown(name, howTo, run, bgKind="menu"){
  let t0 = null, started = null, ultimoTic = 0;
  const control=mode==="tacto" ? controlTactil(name) : null;
  if (control) howTo=AYUDA_TACTIL[name] || howTo;
  return { get control(){ return started ? control : null; }, interrumpir(){ started?.interrumpir?.(); }, draw(now){
    t0 ??= now;
    const k = (now - t0)/1000;
    if (k < 4) {
      if (Math.ceil(4-k) !== ultimoTic) { ultimoTic = Math.ceil(4-k); sonido("tic"); }
      // Cuenta atrás: a la izquierda el nombre y el número; a la derecha la «sombra» enseña el movimiento (demo.js)
      const demo = ayudas && JUEGOS.find(j => j.label === name)?.demo;
      const tx = demo ? .36 : .5, mw = demo ? .6 : .92;
      drawBg(bgKind, now); drawSkeleton(null, demo ? .5 : 1);
      if (demo) dibujarDemo(demo, now - t0);
      roundRect(tx-mw/2,.205,mw,.29,.05); ctx.fillStyle="#141438df"; ctx.fill();
      text(name,tx,ayudas ? .298 : .35,.092,"#ffdf56","center",mw*.93);
      if (ayudas) text(howTo,tx,.415,.041,"#f4f6ff","center",mw*.9);
      text(String(Math.ceil(4-k)), tx, .62, .16); return; }
    if (!started) { reiniciarAcciones(); sonido("go"); started = run(now); }
    started.draw(now);
    if (scene.control===control) control?.dibujar();
  }};
}


// Adaptador para juegos con reglas independientes del dibujo. El reloj ya excluye las pausas.
function ronda({nombre, ayuda, fondo, segundos, crear, entrada, actualizar, dibujar, repetir}){
  return withCountdown(nombre, ayuda, (inicio) => {
    const estado = crear();
    let terminado = false;
    return {
      interrumpir(){ actualizar(estado, {valida:false}); },
      draw(now){
        if (terminado) return;
        const ms = now - inicio, restante = segundos - ms/1000;
        if (restante <= 0) {
          terminado = true;
          scene = resultScreen(nombre,estado.puntos,repetir);
          return;
        }
        const datos = entrada();
        const sonidoActual = actualizar(estado, {ms, nueva:poseNueva, valida:poseValida, ...datos});
        if (sonidoActual) sonido(sonidoActual);
        drawBg(fondo,now);
        dibujar(estado,ms,datos);
        hud(estado.puntos,restante);
        noBodyWarning();
      }
    };
  }, fondo);
}
