// botones
let botonMicro;
let botonGrabar;
let botonEscuchar;
let botonCancion;
let botonVersion;
let botonDescargar;
let botonAyuda;

// efectos y sonidos
let botonesEfectos = [];
let botonesSonidos = [];

// pestañas del panel
let botonesPestana = [];
let paginasPestana = [];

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

// pantalla de inicio
let pantallaInicio;
let inicioVisible = true;

// ventana de atajos
let ventanaAtajos;

// para no tocar el botón del micro en cada frame
let microMostrado = null;

// carga
function preload() {
  cargarIndice();
  cargarListaSonidos();
}

function setup() {
  let lienzo = createCanvas(800, 500);

  // pagina: rejilla con barra arriba, lienzo, acciones abajo y panel a la derecha
  let pagina = createDiv();
  pagina.id("pagina");

  // ---------- barra superior ----------
  let barra = createDiv();
  barra.class("barra-superior");
  barra.parent(pagina);

  let botonVolver = createButton("← Canciones");
  botonVolver.class("volver");
  botonVolver.parent(barra);
  botonVolver.mousePressed(function () {
    botonVolver.elt.blur();
    mostrarInicio();
  });

  let derecha = createDiv();
  derecha.class("barra-derecha");
  derecha.parent(barra);

  botonMicro = createButton("Activar micrófono");
  botonMicro.class("principal micro");
  botonMicro.parent(derecha);
  botonMicro.mousePressed(pulsarMicro);

  botonAyuda = createButton("?");
  botonAyuda.class("ayuda");
  botonAyuda.attribute("title", "Atajos de teclado");
  botonAyuda.parent(derecha);
  botonAyuda.mousePressed(function () {
    botonAyuda.elt.blur();
    ventanaAtajos.toggleClass("cerrado");
  });

  // ---------- lienzo ----------
  lienzo.parent(pagina);

  // ---------- barra de acciones (siempre visible) ----------
  let acciones = createDiv();
  acciones.class("barra-acciones");
  acciones.parent(pagina);

  botonCancion = createButton("Empezar canción");
  botonCancion.class("principal");
  botonCancion.parent(acciones);
  botonCancion.mousePressed(pulsarCancion);

  botonGrabar = createButton("Grabar <kbd>R</kbd>");
  botonGrabar.class("grabar");
  botonGrabar.parent(acciones);
  botonGrabar.mousePressed(pulsarGrabar);

  botonEscuchar = createButton("Escuchar toma <kbd>Espacio</kbd>");
  botonEscuchar.parent(acciones);
  botonEscuchar.mousePressed(pulsarEscuchar);

  botonVersion = createButton("Escuchar mi versión");
  botonVersion.parent(acciones);
  botonVersion.mousePressed(escucharVersion);
  botonVersion.hide();

  botonDescargar = createButton("Descargar");
  botonDescargar.parent(acciones);
  botonDescargar.mousePressed(descargarVersion);
  botonDescargar.hide();

  // ---------- panel lateral con pestañas ----------
  let panel = createDiv();
  panel.class("panel");
  panel.parent(pagina);

  crearPestanas(panel);

  // pestaña 1: sonidos (cuadrícula 3x3)
  let pads = createDiv();
  pads.class("pads");
  pads.parent(paginasPestana[0]);

  for (let n = 0; n < listaSonidos.sonidos.length; n++) {
    let datos = listaSonidos.sonidos[n];
    let boton = createButton(
      "<span class='tecla'>" + datos.tecla + "</span>" +
      "<span class='nombre'>" + datos.nombre + "</span>"
    );
    boton.class("pad");
    boton.parent(pads);
    boton.mousePressed(function () {
      boton.elt.blur();
      pulsarSonido(n);
    });
    botonesSonidos.push(boton);
  }

  // pestaña 2: efecto
  let pista = createP("Se aplica a la toma seleccionada (tecla E)");
  pista.class("pista");
  pista.parent(paginasPestana[1]);

  let opciones = createDiv();
  opciones.class("opciones");
  opciones.parent(paginasPestana[1]);

  let textosEfectos = ["Ninguno", "Eco", "Catedral", "Radio", "Distorsión"];

  for (let k = 0; k < nombresEfectos.length; k++) {
    let boton = createButton(textosEfectos[k]);
    boton.parent(opciones);
    boton.mousePressed(function () {
      boton.elt.blur();
      ponerEfecto(nombresEfectos[k]);
    });
    botonesEfectos.push(boton);
  }

  // pestaña 3: volumen
  let grupoVolumen = createDiv();
  grupoVolumen.class("volumen");
  grupoVolumen.parent(paginasPestana[2]);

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

  // al soltar un slider se le quita el foco, así las flechas del teclado no lo mueven
  let todosLosSliders = [sliderMusica, sliderVoz, sliderTuVoz, sliderSonidos, sliderRetraso];
  for (let s of todosLosSliders) {
    s.elt.addEventListener("change", function () {
      s.elt.blur();
    });
  }

  elegirPestana(0);

  // ---------- ventana de atajos (botón ?) ----------
  ventanaAtajos = createDiv();
  ventanaAtajos.id("atajos");
  ventanaAtajos.class("cerrado");
  ventanaAtajos.mousePressed(function () {
    ventanaAtajos.addClass("cerrado");
  });

  let caja = createDiv();
  caja.class("caja-atajos");
  caja.parent(ventanaAtajos);

  let tituloAtajos = createElement("h2", "Atajos de teclado");
  tituloAtajos.parent(caja);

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
  lista.class("teclas");
  lista.parent(caja);

  // selector
  iniciarSelector(0);
  crearEfectos();
  cargarSonidos();

  crearPantallaInicio();
}

// pestañas
function crearPestanas(panel) {
  let nombres = ["Sonidos", "Efecto", "Volumen"];

  let fila = createDiv();
  fila.class("pestanas");
  fila.parent(panel);

  for (let k = 0; k < nombres.length; k++) {
    let boton = createButton(nombres[k]);
    boton.parent(fila);
    boton.mousePressed(function () {
      boton.elt.blur();
      elegirPestana(k);
    });
    botonesPestana.push(boton);

    let pagina = createDiv();
    pagina.class("pagina-pestana");
    pagina.parent(panel);
    paginasPestana.push(pagina);
  }
}

function elegirPestana(k) {
  for (let i = 0; i < paginasPestana.length; i++) {
    if (i == k) {
      botonesPestana[i].addClass("activa");
      paginasPestana[i].addClass("activa");
    } else {
      botonesPestana[i].removeClass("activa");
      paginasPestana[i].removeClass("activa");
    }
  }
}

// pantalla de inicio
function crearPantallaInicio() {
  pantallaInicio = createDiv();
  pantallaInicio.id("inicio");

  let titulo = createElement("h1", "Stolen Studio");
  titulo.parent(pantallaInicio);

  let sub = createP("Elige una canción para empezar");
  sub.parent(pantallaInicio);

  let rejilla = createDiv();
  rejilla.class("rejilla");
  rejilla.parent(pantallaInicio);

  for (let n = 0; n < indice.canciones.length; n++) {
    let c = indice.canciones[n];

    let tarjeta = createDiv();
    tarjeta.class("tarjeta");
    // tonos vice city: rosa, morado, cian, naranja
    let tonos = [330, 280, 185, 20, 305, 200];
    tarjeta.style("--tono", tonos[n % tonos.length]);
    tarjeta.parent(rejilla);

    let numero = createDiv(nf(n + 1, 2));
    numero.class("numero");
    numero.parent(tarjeta);

    let t = createDiv(c.titulo);
    t.class("cancion-titulo");
    t.parent(tarjeta);

    let a = createDiv(c.artista);
    a.class("cancion-artista");
    a.parent(tarjeta);

    tarjeta.mousePressed(function () {
      elegirDesdeInicio(n);
    });
  }
}

function elegirDesdeInicio(n) {
  // el clic cuenta como gesto del usuario, necesario para el micrófono
  if (microActivo == false) {
    iniciarMicro();
  }

  elegirCancion(n);
  mostrarCanciones();
  ocultarInicio();
}

function mostrarInicio() {
  inicioVisible = true;
  pantallaInicio.removeClass("oculto");
}

function ocultarInicio() {
  inicioVisible = false;
  pantallaInicio.addClass("oculto");
}

// ya no hay lista en el panel (se deja vacía por si otro archivo la llama)
function mostrarCanciones() {}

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

// brillo breve en un pad (al usar el teclado)
function destello(n) {
  let boton = botonesSonidos[n];
  if (boton == undefined) {
    return;
  }

  boton.addClass("pulsado");
  setTimeout(function () {
    boton.removeClass("pulsado");
  }, 150);
}

// micrófono: botón grande si está apagado, indicador si está activo
function mostrarMicro() {
  if (microActivo == microMostrado) {
    return;
  }
  microMostrado = microActivo;

  if (microActivo == true) {
    botonMicro.html("● Micrófono activo");
    botonMicro.removeClass("principal");
    botonMicro.addClass("activo");
  } else {
    botonMicro.html("Activar micrófono");
    botonMicro.addClass("principal");
    botonMicro.removeClass("activo");
  }
}

// botones apagados cuando no se pueden usar, con una pista de por qué
function actualizarBotones() {
  let hayMicro = microActivo == true;
  let hayTema = hayMicro && hayCancion() == true;
  let motivo = "";

  if (hayMicro == false) {
    motivo = "Activa el micrófono primero";
  } else if (hayTema == false) {
    motivo = "Elige una canción primero";
  }

  let puedeGrabar = hayTema && selectorActivo == true && modoVersion != "descargando";
  let puedeEscuchar = hayTema && modoVersion != "descargando";
  let puedeEmpezar = hayTema && cancionSonando == false && selectorActivo == false;

  botonGrabar.elt.disabled = !puedeGrabar;
  botonEscuchar.elt.disabled = !puedeEscuchar;
  botonCancion.elt.disabled = !puedeEmpezar;

  botonGrabar.elt.title = puedeGrabar ? "" : motivo;
  botonEscuchar.elt.title = puedeEscuchar ? "" : motivo;
  botonCancion.elt.title = puedeEmpezar ? "" : motivo;

  // punto rojo parpadeante mientras graba
  if (hayTema && (faseSeccion == "cuenta" || faseSeccion == "grabando")) {
    botonGrabar.addClass("grabando");
  } else {
    botonGrabar.removeClass("grabando");
  }
}

function draw() {
  background(22, 10, 42);

  // valores
  textoMusica.html(sliderMusica.value() + " %");
  textoVoz.html(sliderVoz.value() + " %");
  textoTuVoz.html(sliderTuVoz.value() + " %");
  textoRetraso.html(sliderRetraso.value() + " ms");
  textoSonidos.html(sliderSonidos.value() + " %");
  mostrarEfecto();
  mostrarMicro();
  actualizarBotones();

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
    fill(240, 226, 255);
    stroke(255, 46, 147);
    strokeWeight(2);
    brillo("rgba(255, 46, 147, 0.55)", 14);
    rect(15, 70, 470, 56, 12);
    sinBrillo();
    noStroke();
    textSize(14);
    textAlign(LEFT, CENTER);
    dibujarSelector(20, 87);

    if (grabando == true) {
      fill(255, 46, 147);
      circle(width - 140, 80, 16 + 4 * sin(frameCount * 0.15));
      textSize(18);
      textAlign(LEFT, CENTER);
      text("GRABANDO", width - 120, 80);
    }
  }
}

// teclas
function keyPressed() {
  // pantalla de inicio abierta
  if (inicioVisible == true) {
    if (key == "Escape" && hayCancion() == true) {
      ocultarInicio();
    }
    return;
  }

  // ventana de atajos abierta: Esc la cierra
  if (ventanaAtajos.hasClass("cerrado") == false) {
    if (key == "Escape") {
      ventanaAtajos.addClass("cerrado");
    }
    return false;
  }

  // sonidos siempre
  let n = sonidoDeTecla(key);
  if (n != -1) {
    pulsarSonido(n);
    destello(n);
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