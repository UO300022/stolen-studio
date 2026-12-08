// botones
let botonMicro;
let botonGrabar;
let botonEscuchar;
let botonCancion;
let botonVersion;
let botonDescargar;

// canciones
let botonesCanciones = [];
let botonAnteriores;
let botonSiguientes;
let paginaCanciones = 0;

// efectos y sonidos
let botonesEfectos = [];
let botonesSonidos = [];

// sliders
let sliderRetraso;
let sliderMusica;
let sliderVoz;
let sliderTuVoz;
let sliderSonidos;

// valores
let textoRetraso;
let textoMusica;
let textoVoz;
let textoTuVoz;
let textoSonidos;

// carga
function preload() {
  cargarIndice();
  cargarListaSonidos();
}

function setup() {
  let lienzo = createCanvas(800, 500);

  // pagina
  let pagina = createDiv();
  pagina.id("pagina");
  lienzo.parent(pagina);

  let panel = createDiv();
  panel.parent(pagina);

  // canciones
  let grupoCanciones = crearGrupo("Canciones", panel);

  for (let k = 0; k < 10; k++) {
    let boton = createButton("");
    boton.parent(grupoCanciones);
    boton.mousePressed(function () {
      elegirCancion(paginaCanciones * 10 + k);
    });
    botonesCanciones.push(boton);
  }

  let pasar = createDiv();
  pasar.class("pasar");
  pasar.parent(grupoCanciones);

  botonAnteriores = createButton("Anteriores");
  botonAnteriores.parent(pasar);
  botonAnteriores.mousePressed(pulsarAnteriores);

  botonSiguientes = createButton("Siguientes");
  botonSiguientes.parent(pasar);
  botonSiguientes.mousePressed(pulsarSiguientes);

  mostrarCanciones();

  // microfono
  let grupoMicro = crearGrupo("Micrófono", panel);

  botonMicro = createButton("Activar micrófono");
  botonMicro.parent(grupoMicro);
  botonMicro.mousePressed(pulsarMicro);

  // cancion
  let grupoCancion = crearGrupo("Canción", panel);

  botonCancion = createButton("Empezar canción");
  botonCancion.parent(grupoCancion);
  botonCancion.mousePressed(pulsarCancion);

  botonGrabar = createButton("Grabar");
  botonGrabar.parent(grupoCancion);
  botonGrabar.mousePressed(pulsarGrabar);

  botonEscuchar = createButton("Escuchar toma");
  botonEscuchar.parent(grupoCancion);
  botonEscuchar.mousePressed(pulsarEscuchar);

  botonVersion = createButton("Escuchar mi versión");
  botonVersion.parent(grupoCancion);
  botonVersion.mousePressed(escucharVersion);
  botonVersion.hide();

  botonDescargar = createButton("Descargar");
  botonDescargar.parent(grupoCancion);
  botonDescargar.mousePressed(descargarVersion);
  botonDescargar.hide();

  // efecto
  let grupoEfecto = crearGrupo("Efecto", panel);
  let textosEfectos = ["Ninguno", "Eco", "Catedral", "Radio", "Distorsión"];

  for (let k = 0; k < nombresEfectos.length; k++) {
    let boton = createButton(textosEfectos[k]);
    boton.parent(grupoEfecto);
    boton.mousePressed(function () {
      boton.elt.blur();
      ponerEfecto(nombresEfectos[k]);
    });
    botonesEfectos.push(boton);
  }

  // sonidos
  let grupoSonidos = crearGrupo("Sonidos", panel);

  for (let n = 0; n < listaSonidos.sonidos.length; n++) {
    let datos = listaSonidos.sonidos[n];
    let boton = createButton(datos.tecla + " " + datos.nombre);
    boton.parent(grupoSonidos);
    boton.mousePressed(function () {
      boton.elt.blur();
      pulsarSonido(n);
    });
    botonesSonidos.push(boton);
  }

  // volumen
  let grupoVolumen = crearGrupo("Volumen", panel);

  textoMusica = crearFila("Música", grupoVolumen);
  sliderMusica = createSlider(0, 100, 100, 1);
  sliderMusica.parent(grupoVolumen);

  textoVoz = crearFila("Voz original", grupoVolumen);
  sliderVoz = createSlider(0, 100, 100, 1);
  sliderVoz.parent(grupoVolumen);

  textoTuVoz = crearFila("Tu voz", grupoVolumen);
  sliderTuVoz = createSlider(0, 100, 100, 1);
  sliderTuVoz.parent(grupoVolumen);

  textoSonidos = crearFila("Sonidos", grupoVolumen);
  sliderSonidos = createSlider(0, 100, 80, 1);
  sliderSonidos.parent(grupoVolumen);

  textoRetraso = crearFila("Retraso", grupoVolumen);
  sliderRetraso = createSlider(0, 300, 0, 5);
  sliderRetraso.parent(grupoVolumen);

  // teclas
  let grupoTeclas = crearGrupo("Teclas", panel);
  let lista = createDiv(
    "<b>← →</b> sección anterior / siguiente<br>" +
    "<b>Espacio</b> escuchar / parar<br>" +
    "<b>R</b> grabar<br>" +
    "<b>↑ ↓</b> original, silencio o tomas<br>" +
    "<b>G</b> usar en su grupo<br>" +
    "<b>E</b> efecto de la toma<br>" +
    "<b>1-9</b> sonidos<br>" +
    "<b>Enter</b> seguir la canción<br>" +
    "<b>Esc</b> cancelar grabación"
  );
  lista.parent(grupoTeclas);

  // selector
  iniciarSelector(0);
  crearEfectos();
  cargarSonidos();
}

// grupo
function crearGrupo(titulo, panel) {
  let grupo = createDiv();
  grupo.class("grupo");
  grupo.parent(panel);

  let t = createDiv(titulo);
  t.class("titulo");
  t.parent(grupo);

  return grupo;
}

// lista canciones
function mostrarCanciones() {
  for (let k = 0; k < 10; k++) {
    let boton = botonesCanciones[k];
    let n = paginaCanciones * 10 + k;

    if (n < indice.canciones.length) {
      let c = indice.canciones[n];
      boton.html(c.titulo + " - " + c.artista);
      boton.show();

      // cargada
      if (c.id == idCargada) {
        boton.addClass("cargada");
      } else {
        boton.removeClass("cargada");
      }
    } else {
      boton.hide();
    }
  }
}

function pulsarAnteriores() {
  botonAnteriores.elt.blur();

  if (paginaCanciones > 0) {
    paginaCanciones = paginaCanciones - 1;
    mostrarCanciones();
  }
}

function pulsarSiguientes() {
  botonSiguientes.elt.blur();

  if ((paginaCanciones + 1) * 10 < indice.canciones.length) {
    paginaCanciones = paginaCanciones + 1;
    mostrarCanciones();
  }
}

// nombre y valor
function crearFila(nombre, grupo) {
  let fila = createDiv();
  fila.class("fila");
  fila.parent(grupo);

  let n = createSpan(nombre);
  n.parent(fila);

  let valor = createSpan("");
  valor.parent(fila);

  return valor;
}

// efecto marcado
function mostrarEfecto() {
  let actual = "";
  if (hayCancion() == true && selectorActivo == true && vozDe(seccionSelector) != null) {
    actual = efectoDe(vozDe(seccionSelector));
  }

  for (let k = 0; k < botonesEfectos.length; k++) {
    if (nombresEfectos[k] == actual) {
      botonesEfectos[k].addClass("marcado");
    } else {
      botonesEfectos[k].removeClass("marcado");
    }
  }
}

function draw() {
  background(30);

  // valores
  textoMusica.html(sliderMusica.value() + " %");
  textoVoz.html(sliderVoz.value() + " %");
  textoTuVoz.html(sliderTuVoz.value() + " %");
  textoRetraso.html(sliderRetraso.value() + " ms");
  textoSonidos.html(sliderSonidos.value() + " %");
  mostrarEfecto();

  fill(255);
  textSize(22);
  textAlign(CENTER, CENTER);

  if (cargando == true) {
    text("Cargando...", width / 2, height / 2);
  } else if (microActivo == false) {
    text("Pulsa \"Activar micrófono\" para empezar", width / 2, height / 2);
  } else if (idCargada == "") {
    dibujarVolumen();
    dibujarBarras();
    fill(255);
    textSize(22);
    textAlign(CENTER, CENTER);
    text("Elige una canción en el panel", width / 2, 200);
  } else {
    actualizarCancion();

    if (versionLista == true) {
      botonVersion.show();
      botonDescargar.show();
    } else {
      botonVersion.hide();
      botonDescargar.hide();
    }

    dibujarVolumen();
    dibujarBarras();
    dibujarSecciones();
    dibujarLetra();
    dibujarEstadoCancion();

    // selector
    fill(220);
    rect(15, 70, 470, 56, 4);
    textSize(14);
    textAlign(LEFT, CENTER);
    dibujarSelector(20, 87);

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
  // sonidos siempre
  let n = sonidoDeTecla(key);
  if (n != -1) {
    pulsarSonido(n);
    return false;
  }

  if (microActivo == false || hayCancion() == false || modoVersion == "descargando") {
    return;
  }

  // grabando
  if (faseSeccion == "cuenta" || faseSeccion == "grabando") {
    if (key == "Escape") {
      cancelarGrabacion();
    }
    return false;
  }

  if (key == "ArrowLeft") {
    seccionAnterior();
    return false;
  }

  if (key == "ArrowRight") {
    seccionSiguiente();
    return false;
  }

  if (key == " ") {
    escucharSeccion();
    return false;
  }

  if (key == "r" || key == "R") {
    pulsarGrabar();
    return;
  }

  if (key == "ArrowUp" || key == "ArrowDown") {
    manejarTeclaSelector(key);
    return false;
  }

  manejarTeclaSelector(key);
}

// clic barra
function mousePressed() {
  if (microActivo == false || hayCancion() == false) {
    return;
  }

  if (mouseY < 140 || mouseY > 176 || mouseX < 20 || mouseX > width - 20) {
    return;
  }

  let t = (mouseX - 20) / (width - 40) * instrumental.duration();
  let i = seccionEn(t);

  if (datosCancion.secciones[i].cantable == true) {
    irASeccion(i);
  }
}

function pulsarMicro() {
  botonMicro.elt.blur();

  if (microActivo == false) {
    iniciarMicro();
  }
}

function pulsarGrabar() {
  botonGrabar.elt.blur();

  if (microActivo == false || mic.enabled == false || hayCancion() == false) {
    return;
  }

  if (selectorActivo == false || modoVersion == "descargando") {
    return;
  }

  if (faseSeccion == "cuenta" || faseSeccion == "grabando") {
    return;
  }

  grabarSeccion();
}

function pulsarEscuchar() {
  botonEscuchar.elt.blur();

  if (microActivo == false || hayCancion() == false || modoVersion == "descargando") {
    return;
  }

  if (faseSeccion == "cuenta" || faseSeccion == "grabando") {
    return;
  }

  escucharSeccion();
}

function pulsarCancion() {
  botonCancion.elt.blur();

  if (microActivo == false || hayCancion() == false || cancionSonando == true || selectorActivo == true) {
    return;
  }

  empezarCancion();
}
