// Arranque: bucle principal, pantalla completa y botones de inicio
// Archivo normal de JavaScript (no módulo): todo lo de arriba del todo se comparte entre archivos.

// =================== Bucle principal ===================
function loop(now){
  if (innerHeight>innerWidth) { scene.pause?.(); soltarToque(); }
  if (mode==="tacto"){
    poseValida=poseNueva=true;
    body=scene.control?.leer() || null;
    scene.control?.acciones();
  } else {
    readBody(now);
    if (poseNueva) actualizarAcciones(now);
    else {
      ACC._ev.clear();
      if (!poseValida) ACC._nAg = ACC._nAire = 0;
    }
  }
  // Las escenas pintan todo el fondo. Conservamos el último dibujo para la pausa automática.
  scene.draw(now);
  if (mode==="tacto"){
    toque.pulsado=false;
    if (toque.soltar) soltarToque();
  }
  toqueMenu=null;
  if (ayudas && !scene.sinEncuadre) dibujarEncuadre(now);   // encuadre.js: ventanita con tu silueta
  if (innerHeight > innerWidth) {
    ctx.fillStyle = "rgba(5,8,20,.88)"; ctx.fillRect(0, 0, W, H);
    text("Gira el móvil", .5, .42, .09, "#ffd23f");
    text("Los juegos van en horizontal", .5, .52, .05);
  }
  requestAnimationFrame(loop);
}
function start(m){
  mode = m;
  if (m==="tacto"){ CAL=null; scene=menu(); }
  else empezarSesion();
  $("setup").classList.add("hidden");
  const help = $("help"); help.classList.toggle("hidden",m==="tacto");
  help.textContent = m === "sim"
    ? "Modo prueba: ratón = mano y desplazamiento · A/D = brazo izq./der. arriba · S = brazos en cruz · C = agacharse · J = saltar · ←/→ = inclinarse · espacio = correr · Esc = pausa"
    : "Toca la pantalla o usa el botón Pausa para salir de un juego";
  requestAnimationFrame(loop);
}
// Pantalla completa: hay que pedirla justo al tocar, antes de esperar a la cámara
function goFullscreen(){
  if (document.fullscreenElement) return;
  const el = document.documentElement;
  el.requestFullscreen?.({ navigationUI:"hide" }).then(() => screen.orientation?.lock?.("landscape").catch(() => {})).catch(() => {});
}
// Mantener la pantalla encendida mientras la página está abierta (si no, se corta el Chromecast)
let wakeLock = null;
async function keepAwake(){
  try { if ("wakeLock" in navigator && !wakeLock) {
    wakeLock = await navigator.wakeLock.request("screen");
    wakeLock.addEventListener("release", () => { wakeLock = null; });
  } } catch {}
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") keepAwake();
  else scene?.pause?.();
});
document.addEventListener("pointerdown", keepAwake);
keepAwake();
// Si se sale de pantalla completa, un toque en el juego la recupera
cv.addEventListener("pointerdown", goFullscreen);
$("btnCams").onclick = listCameras;
$("btnTouch").onclick = () => { goFullscreen(); start("tacto"); };
$("btnSim").onclick = () => { goFullscreen(); start("sim"); };
$("btnCam").onclick = async () => {
  goFullscreen();
  const botones = document.querySelectorAll("#setup button");
  botones.forEach(b=>b.disabled=true);
  say("Esperando permiso para usar la cámara…");
  try { await startCamera(); if (!landmarker) await loadPose(); say(""); start("cam"); }
  catch(e){
    video.srcObject?.getTracks().forEach(t=>t.stop());
    video.srcObject=null;
    say(e.name==="NotAllowedError" ? "Activa la cámara en tu navegador o juega sin cámara."
      : "No se pudo iniciar la cámara. Puedes reintentarlo o jugar sin cámara.");
  } finally { botones.forEach(b=>b.disabled=false); }
};
