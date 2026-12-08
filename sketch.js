// botones
let botonMicro;
let botonGrabar;
let botonEscuchar;
let botonCancion;
let sliderRetraso;
let botonVersion;
let botonDescargar;

// carga
function preload() {
  cargarCancion();
}

function setup() {
  createCanvas(800, 500);

  botonMicro = createButton("Activar micrófono");
  botonMicro.mousePressed(pulsarMicro);

  botonGrabar = createButton("Grabar");
  botonGrabar.mousePressed(pulsarGrabar);

  botonEscuchar = createButton("Escuchar grabación");
  botonEscuchar.mousePressed(pulsarEscuchar);

  botonCancion = createButton("Empezar canción");
  botonCancion.mousePressed(pulsarCancion);

  // fin
  botonVersion = createButton("Escuchar mi versión");
  botonVersion.mousePressed(escucharVersion);
  botonVersion.hide();

  botonDescargar = createButton("Descargar");
  botonDescargar.mousePressed(descargarVersion);
  botonDescargar.hide();

  // retraso
  createSpan(" Retraso ");
  sliderRetraso = createSlider(0, 300, 0, 5);

  // selector
  Selector.iniciar();

  Selector.alCambiar = probarToma;

  Selector.alCerrar = seguirCancion;
}

function draw() {
  background(30);

  if (microActivo == false) {
    fill(255);
    textSize(22);
    textAlign(CENTER, CENTER);
    text("Pulsa \"Activar micrófono\" para empezar", width / 2, height / 2);
  } else {
    actualizarCancion();

    if (cancionTerminada == true) {
      botonVersion.show();
      botonDescargar.show();
    } else {
      botonVersion.hide();
      botonDescargar.hide();
    }

    dibujarVolumen();

    fill(255);
    textSize(14);
    textAlign(RIGHT, CENTER);
    text("Retraso: " + sliderRetraso.value() + " ms", width - 20, 55);

    dibujarBarras();
    dibujarSecciones();
    dibujarEstadoCancion();

    // selector
    fill(220);
    rect(15, 70, 470, 56, 4);
    textSize(14);
    textAlign(LEFT, CENTER);
    Selector.dibujar(20, 87);

    if (grabando == true) {
      fill(230, 50, 50);
      circle(width - 140, 80, 20);
      textSize(18);
      textAlign(LEFT, CENTER);
      text("GRABANDO", width - 120, 80);
    }
  }
}

// teclas
function keyPressed() {
  if (faseSeccion == "cuenta" || faseSeccion == "grabando") {
    return;
  }

  if (key == "r" || key == "R") {
    pulsarGrabar();
    return;
  }

  Selector.manejarTecla(key);
}

function pulsarMicro() {
  botonMicro.elt.blur();

  if (microActivo == false) {
    iniciarMicro();
  }
}

function pulsarGrabar() {
  botonGrabar.elt.blur();

  if (microActivo == false || mic.enabled == false) {
    return;
  }

  if (Selector.activo == false) {
    return;
  }

  if (faseSeccion == "cuenta" || faseSeccion == "grabando") {
    return;
  }

  grabarSeccion();
}

function pulsarEscuchar() {
  botonEscuchar.elt.blur();

  if (Selector.activo == false) {
    return;
  }

  probarToma(Selector.seccion, Selector.vozDe(Selector.seccion));
}

function pulsarCancion() {
  botonCancion.elt.blur();

  if (microActivo == false || cancionSonando == true || Selector.activo == true) {
    return;
  }

  empezarCancion();
}
