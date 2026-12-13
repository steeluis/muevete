// Sonidos sintetizados (sin archivos): sonido("bien"), sonido("mal"), sonido("tic"), sonido("go"), sonido("boton"), sonido("record")
// Archivo normal de JavaScript (no módulo): todo lo de arriba del todo se comparte entre archivos.

let sonidoOn = true;
try { sonidoOn = localStorage.getItem("sonidoOn") !== "0"; } catch {}
let audioCtx = null;
// El navegador solo deja sonar después de un toque: se activa con el primero (el mismo que pone pantalla completa)
function activarAudio(){
  if (!window.AudioContext) return;
  if (!audioCtx) {
    audioCtx=new AudioContext();
    iniciarMusica(audioCtx);
  }
  if (audioCtx.state!=="running") audioCtx.resume().catch(()=>{});
}
document.addEventListener("pointerdown",activarAudio);
document.addEventListener("keydown",activarAudio);

// Notas: [frecuencia Hz, empieza en s, dura s]
const SONIDOS = {
  final:  { tipo:"sine", notas:[[523,0,.12],[659,.12,.14],[784,.24,.25]], vol:.15 },
  corte:  { tipo:"triangle", notas:[[330,0,.07],[740,.035,.12],[990,.075,.08]], vol:.18 },
  combo:  { tipo:"sine", notas:[[660,0,.10],[990,.05,.13],[1320,.10,.18]] },
  nota0:  { tipo:"sine", notas:[[523,0,.4]] },
  nota1:  { tipo:"sine", notas:[[659,0,.4]] },
  nota2:  { tipo:"sine", notas:[[784,0,.4]] },
  bien:   { tipo:"sine",     notas:[[880, 0, .08], [1320, .07, .12]] },
  mal:    { tipo:"square",   notas:[[220, 0, .12], [150, .1, .2]], vol:.12 },
  tic:    { tipo:"sine",     notas:[[660, 0, .1]] },
  go:     { tipo:"sine",     notas:[[990, 0, .3]] },
  boton:  { tipo:"triangle", notas:[[520, 0, .06], [780, .06, .1]] },
  paso:   { tipo:"triangle", notas:[[300, 0, .05]], vol:.15 },
  record: { tipo:"sine",     notas:[[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .3]] },
};

function sonido(nombre){
  if (!sonidoOn || !audioCtx || audioCtx.state !== "running") return;
  const s = SONIDOS[nombre], t = audioCtx.currentTime;
  for (const [f, ini, dur] of s.notas) {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = s.tipo; o.frequency.value = f;
    g.gain.setValueAtTime(s.vol ?? .25, t + ini);
    g.gain.exponentialRampToValueAtTime(.001, t + ini + dur);   // se apaga suave, sin chasquido
    o.connect(g).connect(audioCtx.destination);
    o.start(t + ini); o.stop(t + ini + dur);
  }
}

// Tema original a 136 pulsos por minuto. El reloj de audio mantiene el ritmo
// aunque el detector de la cámara vaya más despacio que la pantalla.
let musicaIdx=1;
try {
  const nivel=Number(localStorage.getItem("musicaIdx") ?? 1);
  if ([0,1,2].includes(nivel)) musicaIdx=nivel;
} catch {}
function iniciarMusica(audio){
  const mezcla=audio.createGain(), paso=60/136/4;
  mezcla.gain.value=0;
  mezcla.connect(audio.destination);
  const ruido=audio.createBuffer(1,Math.ceil(audio.sampleRate*.15),audio.sampleRate);
  const muestras=ruido.getChannelData(0);
  for (let i=0;i<muestras.length;i++) muestras[i]=Math.random()*2-1;
  function nota(t,hz,duracion,vol,tipo="triangle",fin){
    const fuente=hz ? audio.createOscillator() : audio.createBufferSource();
    const envolvente=audio.createGain();
    if (hz) {
      fuente.type=tipo;
      fuente.frequency.setValueAtTime(hz,t);
      if (fin) fuente.frequency.exponentialRampToValueAtTime(fin,t+duracion*.62);
      fuente.connect(envolvente);
    } else {
      fuente.buffer=ruido;
      const filtro=audio.createBiquadFilter();
      filtro.type="highpass"; filtro.frequency.value=duracion<.08 ? 6800 : 1600;
      fuente.connect(filtro).connect(envolvente);
    }
    envolvente.gain.setValueAtTime(0,t);
    envolvente.gain.linearRampToValueAtTime(vol,t+.006);
    envolvente.gain.exponentialRampToValueAtTime(.0001,t+duracion);
    envolvente.connect(mezcla);
    fuente.start(t); fuente.stop(t+duracion);
  }
  const bajos=[130.81,98,110,87.31]; // Do, Sol, La menor, Fa
  const melodia=[
    [523,659,784,880,784], [587,784,740,587,494],
    [523,659,880,988,880], [698,659,523,587,523]
  ];
  function tocar(i,t){
    const n=i%16, compas=Math.floor(i/16)%8, acorde=compas%4;
    if (n%4===0) nota(t,166,.21,.76,"sine",46);
    if (n===4 || n===12) {
      nota(t,0,.135,.26); nota(t,220,.1,.24,"sine",130);
    }
    if (n%4===2 || (compas===7 && n>12)) nota(t,0,.071,.19);
    if (n%4===2 || n===9) nota(t,bajos[acorde]*(n===9?2:1),.19,.47);
    const indice=(compas<4 ? [0,3,6,10,14] : [0,2,7,10,12]).indexOf(n);
    if (indice>=0) {
      const hz=melodia[acorde][indice];
      nota(t,hz,.24,.14); nota(t+.016,hz*2,.13,.048,"sine");
    }
  }
  let siguiente=0, i=0, anterior=0;
  function programar(){
    const t=audio.currentTime;
    const activo=mode && !document.hidden && !scene?.pausada && audio.state==="running";
    const nivel=activo ? [0,.16,.32][musicaIdx]*(scene?.esEco ? .14 : 1) : 0;
    if (anterior!==nivel) {
      mezcla.gain.setTargetAtTime(nivel,t,.025); anterior=nivel;
    }
    if (!nivel) { siguiente=t; return; }
    siguiente=Math.max(t,siguiente);
    while (siguiente<t+.16) { tocar(i++,siguiente); siguiente+=paso; }
  }
  setInterval(programar,40);
  document.addEventListener("visibilitychange",programar);
}
