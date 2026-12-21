// canciones
let direccionCanciones = "https://raw.githubusercontent.com/Mestrangis/stolen-studio-songs/main/";
let indice;
let idCargada = "";
let cargando = false;
let piezas = 0;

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

// indice
function cargarIndice() {
  indice = loadJSON(direccionCanciones + "indice.json");
}

function hayCancion() {
  return idCargada != "" && cargando == false;
}

// elegir
function elegirCancion(n) {
  if (cargando == true || modoVersion == "descargando") {
    return;
  }

  // parar todo
  if (hayCancion() == true) {
    if (faseSeccion == "cuenta" || faseSeccion == "grabando") {
      cancelarGrabacion();
    }
    pararCancion();
  }

  // vaciar
  iniciarSelector(0);
  cancionSonando = false;
  cancionTerminada = false;
  versionLista = false;
  posicion = 0;
  siguienteParada = -1;
  faseSeccion = "nada";
  modoVersion = "nada";

  // cargar
  let id = indice.canciones[n].id;
  let carpeta = direccionCanciones + id + "/";
  idCargada = id;
  cargando = true;
  piezas = 0;
  datosCancion = loadJSON(carpeta + "cancion.json", piezaCargada, errorCarga);
  instrumental = loadSound(carpeta + "instrumental.mp3", piezaCargada, errorCarga);
  vozOriginal = loadSound(carpeta + "voz.mp3", piezaCargada, errorCarga);

  mostrarCanciones();
}

function piezaCargada() {
  piezas = piezas + 1;
  if (piezas == 3) {
    cargando = false;
    iniciarSelector(datosCancion.secciones.length);
  }
}

function errorCarga() {
  cargando = false;
  idCargada = "";
  mostrarCanciones();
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
  if (datosCancion.secciones[i].cantable == true && opcion[i] != "original") {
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
    for (let i = 0; i < tomas.length; i++) {
      for (let j = 0; j < tomas[i].length; j++) {
        tomas[i][j].setVolume(tu, 0.05);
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
  pararSonidos();

  for (let i = 0; i < tomas.length; i++) {
    for (let j = 0; j < tomas[i].length; j++) {
      tomas[i][j].stop();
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

  // cortar al final
  let s = datosCancion.secciones[seccion];
  let dura = min(toma.duration() - retraso, s.fin - s.inicio);

  if (retraso < toma.duration()) {
    conectarEfecto(toma, efectoDe(toma));
    toma.play(espera, 1, volumenTuVoz, retraso, dura);
  }

  // sonidos
  let golpes = golpesDe(toma);
  for (let k = 0; k < golpes.length; k++) {
    if (golpes[k].segundo < s.fin - s.inicio) {
      tocarSonido(golpes[k].sonido, espera + golpes[k].segundo);
    }
  }
}

function ponerTomas() {
  for (let i = 0; i < datosCancion.secciones.length; i++) {
    let toma = vozDe(i);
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
  let inicio = datosCancion.secciones[seccionSelector].inicio;
  faseSeccion = "cuenta";
  sonarDesde(max(0, inicio - 2), false);
}

// probar seccion
function probarSeccion(seccion) {
  if (faseSeccion == "cuenta" || faseSeccion == "grabando") {
    return;
  }

  pararCancion();
  posicion = datosCancion.secciones[seccion].inicio;
  faseSeccion = "probando";
  let toma = vozDe(seccion);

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
  if (selectorActivo == false) {
    return;
  }

  if (faseSeccion == "probando") {
    pararCancion();
    posicion = datosCancion.secciones[seccionSelector].inicio;
    faseSeccion = "nada";
    return;
  }

  probarSeccion(seccionSelector);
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
  abrirSelector(i);
}

function seccionActual() {
  if (selectorActivo == true) {
    return seccionSelector;
  }
  return seccionEn(tiempoCancion());
}

function seccionSiguiente() {
  // sonando normal
  if (selectorActivo == false && cancionSonando == true && siguienteParada != -1) {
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
  posicion = datosCancion.secciones[seccionSelector].inicio;
  faseSeccion = "nada";
}

// seguir
function seguirCancion(seccion) {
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
    let s = datosCancion.secciones[seccionSelector];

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
    abrirSelector(siguienteParada);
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
  saveSound(archivoVersion, "mi-version-" + idCargada + ".wav");
}

// brillo neon
function brillo(color, desenfoque) {
  drawingContext.shadowColor = color;
  drawingContext.shadowBlur = desenfoque;
}

function sinBrillo() {
  drawingContext.shadowBlur = 0;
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
    let colorTexto = color(255);

    if (s.cantable == false) {
      fill(58, 38, 92);
      colorTexto = color(185, 155, 220);
    } else if (opcion[i] == "toma") {
      fill(255, 46, 147);
    } else if (opcion[i] == "silencio") {
      fill(120, 80, 190);
    } else {
      fill(0, 214, 230);
      colorTexto = color(22, 10, 42);
    }

    if (selectorActivo == true && seccionSelector == i) {
      stroke(255);
      brillo("rgba(255, 255, 255, 0.9)", 14);
    } else {
      stroke(22, 10, 42);
    }
    strokeWeight(2);
    rect(x, y, w, alto, 5);
    sinBrillo();
    noStroke();

    if (textWidth(s.nombre) < w - 6) {
      fill(colorTexto);
      text(s.nombre, x + w / 2, y + alto / 2);
    }
  }

  let px = x0 + tiempoCancion() / duracion * ancho;
  fill(255, 240, 120);
  brillo("#ffd24d", 10);
  rect(px - 1, y - 5, 3, alto + 10, 2);
  sinBrillo();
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
    let falta = datosCancion.secciones[seccionSelector].inicio - t;
    texto = "Preparado... grabas en " + nf(max(0, falta), 1, 1) + " s   (Esc: cancelar)";
  } else if (faseSeccion == "grabando") {
    texto = "Grabando " + datosCancion.secciones[seccionSelector].nombre + "   (Esc: cancelar)";
  } else if (faseSeccion == "probando") {
    let nombre = datosCancion.secciones[seccionSelector].nombre;
    texto = "Sonando: " + textoOpcion(seccionSelector) + " en " + nombre;
  } else if (cancionTerminada == true) {
    textSize(28);
    texto = "Fin de la canción";
  } else if (cancionSonando == true) {
    let i = seccionEn(t);
    let s = datosCancion.secciones[i];
    if (s.cantable == false) {
      texto = s.nombre;
    } else {
      texto = "Sonando: " + textoOpcion(i) + " en " + s.nombre;
    }
  } else if (posicion == 0 && selectorActivo == false) {
    texto = "Pulsa \"Empezar canción\"";
  }

  text(texto, width / 2, 205);

  // parado
  if (selectorActivo == true && faseSeccion == "nada" && cancionSonando == false) {
    fill(22, 10, 42, 240);
    stroke(255, 46, 147, 140);
    strokeWeight(1);
    rect(60, 190, 680, 300, 14);
    noStroke();

    fill(255, 120, 185);
    brillo("#ff2e93", 14);
    textSize(26);
    text("Parado en: " + datosCancion.secciones[seccionSelector].nombre, width / 2, 215);
    sinBrillo();

    fill(255);

    textSize(14);
    text("R: grabar    ESPACIO: escuchar    ← →: otra sección", width / 2, 245);
    text("↑ ↓: original, silencio o tomas    G: usar en su grupo    ENTER: seguir", width / 2, 265);
    text("E: efecto de la toma    1-9: sonidos (si grabas, se quedan en la toma)", width / 2, 285);

    fill(185, 155, 220);
    textSize(13);
    text("Si no grabas nada, se queda la voz original", width / 2, 305);

    dibujarLetraSeccion(seccionSelector);
  }
}

// letra
function hayLetra() {
  return datosCancion.letra != null && datosCancion.letra.length > 0;
}

// linea actual
function lineaEn(t) {
  let n = -1;
  for (let i = 0; i < datosCancion.letra.length; i++) {
    if (datosCancion.letra[i].tiempo <= t) {
      n = i;
    }
  }
  return n;
}

// sonando
function dibujarLetra() {
  if (cancionSonando == false || hayLetra() == false) {
    return;
  }

  let letra = datosCancion.letra;
  let n = lineaEn(tiempoCancion());

  let actual = "";
  if (n != -1) {
    actual = letra[n].texto;
  }

  // siguiente
  let i = n + 1;
  while (i < letra.length && letra[i].texto == "") {
    i = i + 1;
  }
  let siguiente = "";
  if (i < letra.length) {
    siguiente = letra[i].texto;
  }

  fill(22, 10, 42, 235);
  stroke(255, 46, 147, 110);
  strokeWeight(1);
  rect(20, 225, width - 40, 75, 14);
  noStroke();

  textAlign(CENTER, CENTER);
  fill(255);
  brillo("#ff2e93", 16);
  textSize(26);
  text(actual, width / 2, 248);
  sinBrillo();

  fill(185, 155, 220);
  textSize(16);
  text(siguiente, width / 2, 282);
}

// parado
function dibujarLetraSeccion(seccion) {
  if (hayLetra() == false) {
    return;
  }

  let s = datosCancion.secciones[seccion];
  let lineas = [];
  for (let i = 0; i < datosCancion.letra.length; i++) {
    let l = datosCancion.letra[i];
    if (l.tiempo >= s.inicio && l.tiempo < s.fin && l.texto != "") {
      lineas.push(l.texto);
    }
  }

  let paso = min(20, 155 / lineas.length);
  fill(255, 190, 110);
  textSize(min(15, paso - 2));
  for (let i = 0; i < lineas.length; i++) {
    text(lineas[i], width / 2, 330 + i * paso);
  }
}