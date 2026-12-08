// botones
let botonMicro;
let botonGrabar;
let botonEscuchar;
let botonCancion;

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

  // selector
  Selector.iniciar();

  Selector.alCambiar = function (seccion, toma) {
    Selector.tomas[seccion].forEach(function (t) {
      t.stop();
    });
    if (toma != null) {
      toma.play();
    }
  };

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

    dibujarVolumen();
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
  if (grabando == true) {
    return;
  }

  Selector.manejarTecla(key);
}

function pulsarMicro() {
  if (microActivo == false) {
    iniciarMicro();
  }
}

function pulsarGrabar() {
  if (microActivo == false || mic.enabled == false) {
    return;
  }

  if (Selector.activo == false) {
    return;
  }

  if (grabando == false) {
    empezarGrabar();
    botonGrabar.html("Parar");
  } else {
    pararGrabar();
    botonGrabar.html("Grabar");
  }

  botonGrabar.elt.blur();
}

function pulsarEscuchar() {
  if (grabacion != null && grabando == false) {
    grabacion.play();
  }
}

function pulsarCancion() {
  if (microActivo == false || cancionSonando == true || Selector.activo == true) {
    return;
  }

  empezarCancion();
}
