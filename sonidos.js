// sonidos
let listaSonidos;
let sonidos = [];
let golpesGrabando = [];

// lista
function cargarListaSonidos() {
  listaSonidos = loadJSON("sonidos/lista.json");
}

// mp3
function cargarSonidos() {
  for (let n = 0; n < listaSonidos.sonidos.length; n++) {
    let archivo = listaSonidos.sonidos[n].archivo;
    sonidos.push(loadSound("sonidos/" + archivo));
  }
}

// tecla
function sonidoDeTecla(tecla) {
  for (let n = 0; n < listaSonidos.sonidos.length; n++) {
    if (listaSonidos.sonidos[n].tecla == tecla) {
      return n;
    }
  }
  return -1;
}

// tocar
function tocarSonido(n, espera) {
  let s = sonidos[n];
  if (s.isLoaded() == false) {
    return;
  }
  s.play(espera, 1, sliderSonidos.value() / 100);
}

// pulsar
function pulsarSonido(n) {
  userStartAudio();
  tocarSonido(n, 0);

  // apuntar
  if (faseSeccion == "grabando") {
    let inicio = datosCancion.secciones[seccionSelector].inicio;
    golpesGrabando.push({ sonido: n, segundo: tiempoCancion() - inicio });
  }
}

// parar
function pararSonidos() {
  for (let n = 0; n < sonidos.length; n++) {
    if (sonidos[n].isLoaded() == true) {
      sonidos[n].stop();
    }
  }
}
