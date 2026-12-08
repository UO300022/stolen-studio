// cancion
let datosCancion;
let instrumental;
let vozOriginal;

let cancionSonando = false;
let cancionTerminada = false;
let posicion = 0;
let momentoInicio = 0;
let siguienteParada = -1;
let volumenVoz = 1;
let volumenMusica = 1;
let volumenTuVoz = 1;

// fases
let faseSeccion = "nada";

// mi version
let modoVersion = "nada";
let grabadorVersion;
let archivoVersion;
let versionLista = false;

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

function seccionEn(t) {
  for (let i = 0; i < datosCancion.secciones.length; i++) {
    if (t < datosCancion.secciones[i].fin) {
      return i;
    }
  }
  return datosCancion.secciones.length - 1;
}

// volumen voz
function volumenVozEn(t) {
  let i = seccionEn(t);
  if (datosCancion.secciones[i].cantable == true && Selector.vozDe(i) != null) {
    return 0;
  }
  return sliderVoz.value() / 100;
}

// volumenes
function aplicarVolumenes(t) {
  let m = sliderMusica.value() / 100;
  if (m != volumenMusica) {
    instrumental.setVolume(m, 0.05);
    volumenMusica = m;
  }

  let v = volumenVozEn(t);
  if (v != volumenVoz) {
    vozOriginal.setVolume(v, 0.05);
    volumenVoz = v;
  }

  let tu = sliderTuVoz.value() / 100;
  if (tu != volumenTuVoz) {
    for (let i = 0; i < Selector.tomas.length; i++) {
      for (let j = 0; j < Selector.tomas[i].length; j++) {
        Selector.tomas[i][j].setVolume(tu, 0.05);
      }
    }
    volumenTuVoz = tu;
  }
}

// sonar
function sonarDesde(segundo, conVoz) {
  posicion = segundo;
  momentoInicio = getAudioContext().currentTime + 0.1;
  volumenMusica = sliderMusica.value() / 100;
  instrumental.play(0.1, 1, volumenMusica, segundo);

  if (conVoz == true) {
    volumenVoz = volumenVozEn(segundo);
    vozOriginal.play(0.1, 1, volumenVoz, segundo);
  }

  cancionSonando = true;
}

function pararCancion() {
  instrumental.stop();
  vozOriginal.stop();

  for (let i = 0; i < Selector.tomas.length; i++) {
    for (let j = 0; j < Selector.tomas[i].length; j++) {
      Selector.tomas[i][j].stop();
    }
  }

  cancionSonando = false;

  // cortar version
  if (modoVersion == "escuchando") {
    modoVersion = "nada";
    botonVersion.html("Escuchar mi versión");
  }
}

// tomas
function ponerToma(seccion, toma) {
  let inicio = datosCancion.secciones[seccion].inicio;
  let espera = momentoInicio - getAudioContext().currentTime + inicio - posicion;
  let retraso = sliderRetraso.value() / 1000;

  volumenTuVoz = sliderTuVoz.value() / 100;

  if (retraso < toma.duration()) {
    toma.play(espera, 1, volumenTuVoz, retraso);
  }
}

function ponerTomas() {
  for (let i = 0; i < datosCancion.secciones.length; i++) {
    let toma = Selector.vozDe(i);
    if (toma != null && datosCancion.secciones[i].inicio >= posicion) {
      ponerToma(i, toma);
    }
  }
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

function buscarCantableAntes(desde) {
  for (let i = desde; i >= 0; i--) {
    if (datosCancion.secciones[i].cantable == true) {
      return i;
    }
  }
  return -1;
}

function empezarCancion() {
  cancionTerminada = false;
  modoVersion = "nada";
  faseSeccion = "nada";
  siguienteParada = buscarCantable(0);
  sonarDesde(0, true);
  ponerTomas();
}

// grabar seccion
function grabarSeccion() {
  pararCancion();
  let inicio = datosCancion.secciones[Selector.seccion].inicio;
  faseSeccion = "cuenta";
  sonarDesde(max(0, inicio - 2), false);
}

// probar toma
function probarToma(seccion, toma) {
  if (faseSeccion == "cuenta" || faseSeccion == "grabando") {
    return;
  }

  pararCancion();
  posicion = datosCancion.secciones[seccion].inicio;
  faseSeccion = "probando";

  // sin toma
  if (toma == null) {
    sonarDesde(posicion, true);
    return;
  }

  sonarDesde(posicion, false);
  ponerToma(seccion, toma);
}

// espacio
function escucharSeccion() {
  if (Selector.activo == false) {
    return;
  }

  if (faseSeccion == "probando") {
    pararCancion();
    posicion = datosCancion.secciones[Selector.seccion].inicio;
    faseSeccion = "nada";
    return;
  }

  probarToma(Selector.seccion, Selector.vozDe(Selector.seccion));
}

// navegar
function irASeccion(i) {
  if (i == -1) {
    return;
  }

  if (faseSeccion == "cuenta" || faseSeccion == "grabando") {
    return;
  }

  if (modoVersion == "descargando") {
    return;
  }

  pararCancion();
  faseSeccion = "nada";
  cancionTerminada = false;
  posicion = datosCancion.secciones[i].inicio;
  siguienteParada = i;
  Selector.abrir(i);
}

function seccionActual() {
  if (Selector.activo == true) {
    return Selector.seccion;
  }
  return seccionEn(tiempoCancion());
}

function seccionSiguiente() {
  // sonando normal
  if (Selector.activo == false && cancionSonando == true && siguienteParada != -1) {
    irASeccion(siguienteParada);
    return;
  }

  let actual = seccionActual();
  let i = buscarCantable(actual + 1);
  if (i == -1 && datosCancion.secciones[actual].cantable == true) {
    i = actual;
  }
  irASeccion(i);
}

function seccionAnterior() {
  let actual = seccionActual();
  let i = buscarCantableAntes(actual - 1);
  if (i == -1 && datosCancion.secciones[actual].cantable == true) {
    i = actual;
  }
  irASeccion(i);
}

// esc
function cancelarGrabacion() {
  if (faseSeccion == "grabando") {
    tomaCancelada = true;
    pararGrabar();
  }

  pararCancion();
  posicion = datosCancion.secciones[Selector.seccion].inicio;
  faseSeccion = "nada";
}

// seguir
function seguirCancion(seccion, toma) {
  pararCancion();
  faseSeccion = "nada";
  siguienteParada = buscarCantable(seccion + 1);
  sonarDesde(datosCancion.secciones[seccion].inicio, true);
  ponerTomas();
}

// draw
function actualizarCancion() {
  if (cancionSonando == false) {
    return;
  }

  let t = tiempoCancion();
  aplicarVolumenes(t);

  if (faseSeccion != "nada") {
    let s = datosCancion.secciones[Selector.seccion];

    if (faseSeccion == "cuenta" && t >= s.inicio) {
      empezarGrabar();
      faseSeccion = "grabando";
    } else if (faseSeccion == "grabando" && t >= s.fin) {
      pararGrabar();
      pararCancion();
      posicion = s.inicio;
      faseSeccion = "nada";
    } else if (faseSeccion == "probando" && t >= s.fin) {
      pararCancion();
      posicion = s.inicio;
      faseSeccion = "nada";
    }
    return;
  }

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
    versionLista = true;

    if (modoVersion == "descargando") {
      grabadorVersion.stop();
    }
    modoVersion = "nada";
    botonVersion.html("Escuchar mi versión");
  }
}

// escuchar version
function escucharVersion() {
  botonVersion.elt.blur();

  if (modoVersion == "descargando") {
    return;
  }

  if (modoVersion == "escuchando") {
    pararCancion();
    posicion = instrumental.duration();
    modoVersion = "nada";
    botonVersion.html("Escuchar mi versión");
    return;
  }

  pararCancion();
  faseSeccion = "nada";
  modoVersion = "escuchando";
  botonVersion.html("Parar");
  siguienteParada = -1;
  sonarDesde(0, true);
  ponerTomas();
}

// descargar
function descargarVersion() {
  botonDescargar.elt.blur();

  if (modoVersion != "nada") {
    return;
  }

  if (grabadorVersion == null) {
    grabadorVersion = new p5.SoundRecorder();
  }
  pararCancion();
  faseSeccion = "nada";
  archivoVersion = new p5.SoundFile();
  grabadorVersion.record(archivoVersion, 0, guardarVersion);

  modoVersion = "descargando";
  siguienteParada = -1;
  sonarDesde(0, true);
  ponerTomas();
}

function guardarVersion() {
  saveSound(archivoVersion, "mi-version-toxic.wav");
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

    if (s.cantable == false) {
      fill(80);
    } else if (Selector.vozDe(i) != null) {
      fill(220, 130, 50);
    } else {
      fill(60, 170, 160);
    }

    if (Selector.activo == true && Selector.seccion == i) {
      stroke(255);
    } else {
      stroke(30);
    }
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
  textSize(16);

  let t = tiempoCancion();
  let texto = "";

  if (modoVersion == "descargando") {
    texto = "Grabando tu versión... (no toques nada)";
  } else if (modoVersion == "escuchando") {
    texto = "Sonando tu versión";
  } else if (faseSeccion == "cuenta") {
    let falta = datosCancion.secciones[Selector.seccion].inicio - t;
    texto = "Preparado... grabas en " + nf(max(0, falta), 1, 1) + " s   (Esc: cancelar)";
  } else if (faseSeccion == "grabando") {
    texto = "Grabando " + datosCancion.secciones[Selector.seccion].nombre + "   (Esc: cancelar)";
  } else if (faseSeccion == "probando") {
    let nombre = datosCancion.secciones[Selector.seccion].nombre;
    if (Selector.vozDe(Selector.seccion) == null) {
      texto = "Sonando: voz original en " + nombre;
    } else {
      texto = "Sonando: toma " + (Selector.elegida[Selector.seccion] + 1) + " de " + nombre;
    }
  } else if (cancionTerminada == true) {
    textSize(28);
    texto = "Fin de la canción";
  } else if (cancionSonando == true) {
    let i = seccionEn(t);
    let s = datosCancion.secciones[i];
    if (s.cantable == false) {
      texto = s.nombre;
    } else if (Selector.vozDe(i) != null) {
      texto = "Sonando: tu toma " + (Selector.elegida[i] + 1) + " en " + s.nombre;
    } else {
      texto = "Sonando: voz original en " + s.nombre;
    }
  } else if (posicion == 0 && Selector.activo == false) {
    texto = "Pulsa \"Empezar canción\"";
  }

  text(texto, width / 2, 205);

  // parado
  if (Selector.activo == true && faseSeccion == "nada" && cancionSonando == false) {
    fill(30, 230);
    rect(100, 195, 600, 140, 6);

    fill(255);
    textSize(28);
    text("Parado en: " + datosCancion.secciones[Selector.seccion].nombre, width / 2, 225);

    textSize(16);
    text("R: grabar    ESPACIO: escuchar    ← →: otra sección", width / 2, 265);
    text("↑ ↓: cambiar de toma    ENTER: seguir la canción", width / 2, 290);

    fill(170);
    textSize(14);
    text("Si no grabas nada, se queda la voz original", width / 2, 315);
  }
}
