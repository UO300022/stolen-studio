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

  Selector.iniciar();

  // cuando se graba una toma nueva o se cambia de toma, suena la elegida
  // (primero se paran las demas de esa seccion para que no suenen dos a la vez)
  Selector.alCambiar = function (seccion, toma) {
    Selector.tomas[seccion].forEach(function (t) {
      t.stop();
    });
    if (toma != null) {
      toma.play();
    }
  };

  // PRUEBA: abre la seccion 0 a mano porque todavia no hay cancion con marcas
  // OJO: quitar esta linea cuando la cancion llame a Selector.abrir(i)
  Selector.abrir(0);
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

    // en que seccion estamos y que toma esta elegida
    Selector.dibujar(20, 75);

    if (grabando == true) {
      fill(230, 50, 50);
      circle(width - 140, 80, 20);
      textSize(18);
      textAlign(LEFT, CENTER);
      text("GRABANDO", width - 120, 80);
    }
  }
}

function keyPressed() {
  // flechas arriba/abajo para cambiar de toma y Enter para el visto bueno
  // (si el selector esta cerrado no hace nada)
  Selector.manejarTecla(key);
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

  // solo se graba si el selector esta abierto, si no la toma se perderia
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

  // OJO: quita el foco del boton, si no al pulsar Enter se vuelve a pulsar "Grabar"
  botonGrabar.elt.blur();
}

function pulsarEscuchar() {
  // solo si hay algo grabado y no estamos grabando
  if (grabacion != null && grabando == false) {
    grabacion.play();
  }
}