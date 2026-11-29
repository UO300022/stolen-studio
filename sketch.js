// Stolen Studio - pruebas del micrófono

let botonMicro;
let botonGrabar;
let botonEscuchar;

function setup() {
  createCanvas(800, 500);

  botonMicro = createButton("Activar micrófono");
  botonMicro.mousePressed(pulsarMicro);

  botonGrabar = createButton("Grabar");
  botonGrabar.mousePressed(pulsarGrabar);

  botonEscuchar = createButton("Escuchar grabación");
  botonEscuchar.mousePressed(pulsarEscuchar);
}

function draw() {
  background(30);

  if (microActivo == false) {
    fill(255);
    textSize(22);
    textAlign(CENTER, CENTER);
    text("Pulsa \"Activar micrófono\" para empezar", width / 2, height / 2);
  } else {
    dibujarVolumen();
    dibujarBarras();

    if (grabando == true) {
      fill(230, 50, 50);
      circle(width - 140, 80, 20);
      textSize(18);
      textAlign(LEFT, CENTER);
      text("GRABANDO", width - 120, 80);
    }
  }
}

function pulsarMicro() {
  if (microActivo == false) {
    iniciarMicro();
  }
}

function pulsarGrabar() {
  // sin micro no se puede grabar
  // (mic.enabled es false si el navegador no ha dado permiso todavia)
  if (microActivo == false || mic.enabled == false) {
    return;
  }

  if (grabando == false) {
    empezarGrabar();
    botonGrabar.html("Parar");
  } else {
    pararGrabar();
    botonGrabar.html("Grabar");
  }
}

function pulsarEscuchar() {
  // solo si hay algo grabado y no estamos grabando
  if (grabacion != null && grabando == false) {
    grabacion.play();
  }
}
