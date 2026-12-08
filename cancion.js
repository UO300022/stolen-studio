// cancion
let datosCancion;
let instrumental;
let vozOriginal;

let cancionSonando = false;
let cancionTerminada = false;
let posicion = 0;
let momentoInicio = 0;
let siguienteParada = -1;

// carga
function cargarCancion() {
  datosCancion = loadJSON("canciones/toxic/cancion.json");
  instrumental = loadSound("canciones/toxic/instrumental.mp3");
  vozOriginal = loadSound("canciones/toxic/voz.mp3");
}

// tiempo
function tiempoCancion() {
  if (cancionSonando == false) {
    return posicion;
  }

  let t = posicion + getAudioContext().currentTime - momentoInicio;
  if (t < posicion) {
    t = posicion;
  }
  return t;
}

// sonar
function sonarDesde(segundo) {
  posicion = segundo;
  momentoInicio = getAudioContext().currentTime + 0.1;
  instrumental.play(0.1, 1, 1, segundo);
  vozOriginal.play(0.1, 1, 1, segundo);
  cancionSonando = true;
}

function pararCancion() {
  instrumental.stop();
  vozOriginal.stop();
  cancionSonando = false;
}

// cantables
function buscarCantable(desde) {
  for (let i = desde; i < datosCancion.secciones.length; i++) {
    if (datosCancion.secciones[i].cantable == true) {
      return i;
    }
  }
  return -1;
}

function empezarCancion() {
  cancionTerminada = false;
  siguienteParada = buscarCantable(0);
  sonarDesde(0);
}

// seguir
function seguirCancion(seccion, toma) {
  for (let i = 0; i < Selector.tomas[seccion].length; i++) {
    Selector.tomas[seccion][i].stop();
  }

  siguienteParada = buscarCantable(seccion + 1);
  sonarDesde(posicion);
}

// paradas
function actualizarCancion() {
  if (cancionSonando == false) {
    return;
  }

  let t = tiempoCancion();

  if (siguienteParada != -1 && t >= datosCancion.secciones[siguienteParada].inicio) {
    pararCancion();
    posicion = datosCancion.secciones[siguienteParada].inicio;
    Selector.abrir(siguienteParada);
    return;
  }

  if (t >= instrumental.duration()) {
    pararCancion();
    posicion = instrumental.duration();
    cancionTerminada = true;
  }
}

// barra secciones
function dibujarSecciones() {
  let x0 = 20;
  let ancho = width - 40;
  let y = 140;
  let alto = 36;
  let duracion = instrumental.duration();

  textSize(12);
  textAlign(CENTER, CENTER);

  for (let i = 0; i < datosCancion.secciones.length; i++) {
    let s = datosCancion.secciones[i];
    let x = x0 + s.inicio / duracion * ancho;
    let w = (s.fin - s.inicio) / duracion * ancho;

    if (s.cantable == true) {
      fill(60, 170, 160);
    } else {
      fill(80);
    }
    stroke(30);
    strokeWeight(2);
    rect(x, y, w, alto);
    noStroke();

    if (textWidth(s.nombre) < w - 6) {
      fill(255);
      text(s.nombre, x + w / 2, y + alto / 2);
    }
  }

  let px = x0 + tiempoCancion() / duracion * ancho;
  fill(255);
  rect(px - 1, y - 5, 2, alto + 10);
}

// textos
function dibujarEstadoCancion() {
  fill(255);
  textAlign(CENTER, CENTER);

  if (cancionTerminada == true) {
    textSize(28);
    text("Fin de la canción", width / 2, 205);
  } else if (cancionSonando == false && posicion == 0) {
    textSize(16);
    text("Pulsa \"Empezar canción\"", width / 2, 205);
  }
}
