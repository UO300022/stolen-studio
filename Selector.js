// selector
let selectorActivo = false;
let seccionSelector = -1;

// por seccion
let tomas = [];
let opcion = [];
let elegida = [];

// por toma
let efectoTomas = [];
let golpesTomas = [];

// vaciar
function iniciarSelector(numSecciones) {
  selectorActivo = false;
  seccionSelector = -1;
  tomas = [];
  opcion = [];
  elegida = [];
  efectoTomas = [];
  golpesTomas = [];

  for (let i = 0; i < numSecciones; i++) {
    tomas.push([]);
    opcion.push("original");
    elegida.push(null);
    efectoTomas.push([]);
    golpesTomas.push([]);
  }
}

// abrir
function abrirSelector(i) {
  seccionSelector = i;
  selectorActivo = true;
}

// cerrar
function cerrarSelector() {
  if (selectorActivo == false) {
    return;
  }

  selectorActivo = false;
  seguirCancion(seccionSelector);
}

// grupo
function grupoDe(i) {
  let g = datosCancion.secciones[i].grupo;
  if (g == null) {
    return "";
  }
  return g;
}

// voz
function vozDe(i) {
  if (opcion[i] == "toma") {
    return elegida[i];
  }
  return null;
}

// toma nueva
function añadirToma(audio, golpes) {
  if (selectorActivo == false) {
    return;
  }

  let i = seccionSelector;
  tomas[i].push(audio);
  efectoTomas[i].push("ninguno");
  golpesTomas[i].push(golpes);
  opcion[i] = "toma";
  elegida[i] = audio;
  probarSeccion(i);
}

// disponibles
function tomasDisponibles(i) {
  let lista = [];
  let g = grupoDe(i);

  for (let s = 0; s < tomas.length; s++) {
    if (s == i || (g != "" && grupoDe(s) == g)) {
      for (let j = 0; j < tomas[s].length; j++) {
        lista.push(tomas[s][j]);
      }
    }
  }
  return lista;
}

// flechas
function cambiarOpcion(dir) {
  if (selectorActivo == false) {
    return;
  }

  let i = seccionSelector;
  let lista = tomasDisponibles(i);
  let total = 2 + lista.length;

  // donde estamos
  let pos = 0;
  if (opcion[i] == "silencio") {
    pos = 1;
  }
  if (opcion[i] == "toma") {
    pos = 2 + lista.indexOf(elegida[i]);
  }

  pos = (pos + dir + total) % total;

  if (pos == 0) {
    opcion[i] = "original";
    elegida[i] = null;
  } else if (pos == 1) {
    opcion[i] = "silencio";
    elegida[i] = null;
  } else {
    opcion[i] = "toma";
    elegida[i] = lista[pos - 2];
  }

  probarSeccion(i);
}

// tecla g
function usarEnGrupo() {
  if (selectorActivo == false) {
    return;
  }

  let i = seccionSelector;
  let g = grupoDe(i);
  if (g == "") {
    return;
  }

  for (let s = 0; s < opcion.length; s++) {
    if (grupoDe(s) == g) {
      opcion[s] = opcion[i];
      elegida[s] = elegida[i];
    }
  }
}

// teclas
function manejarTeclaSelector(tecla) {
  if (selectorActivo == false) {
    return;
  }

  if (tecla == "ArrowUp") {
    cambiarOpcion(1);
  } else if (tecla == "ArrowDown") {
    cambiarOpcion(-1);
  } else if (tecla == "Enter") {
    cerrarSelector();
  } else if (tecla == "g" || tecla == "G") {
    usarEnGrupo();
  } else if (tecla == "e" || tecla == "E") {
    siguienteEfecto();
  }
}

// de donde
function seccionDeToma(audio) {
  for (let s = 0; s < tomas.length; s++) {
    if (tomas[s].indexOf(audio) != -1) {
      return s;
    }
  }
  return -1;
}

// efecto
function efectoDe(audio) {
  let s = seccionDeToma(audio);
  let j = tomas[s].indexOf(audio);
  return efectoTomas[s][j];
}

// golpes
function golpesDe(audio) {
  let s = seccionDeToma(audio);
  let j = tomas[s].indexOf(audio);
  return golpesTomas[s][j];
}

// boton efecto
function ponerEfecto(nombre) {
  if (selectorActivo == false || faseSeccion == "cuenta" || faseSeccion == "grabando") {
    return;
  }

  let audio = vozDe(seccionSelector);
  if (audio == null) {
    return;
  }

  let s = seccionDeToma(audio);
  let j = tomas[s].indexOf(audio);
  efectoTomas[s][j] = nombre;
  probarSeccion(seccionSelector);
}

// tecla e
function siguienteEfecto() {
  let audio = vozDe(seccionSelector);
  if (audio == null) {
    return;
  }

  let n = nombresEfectos.indexOf(efectoDe(audio));
  n = (n + 1) % nombresEfectos.length;
  ponerEfecto(nombresEfectos[n]);
}

// texto
function textoOpcion(i) {
  if (opcion[i] == "silencio") {
    return "silencio";
  }
  if (opcion[i] != "toma") {
    return "voz original";
  }

  let s = seccionDeToma(elegida[i]);
  let texto = "toma " + (tomas[s].indexOf(elegida[i]) + 1);
  if (s != i) {
    texto = texto + " (de " + datosCancion.secciones[s].nombre + ")";
  }
  if (efectoDe(elegida[i]) != "ninguno") {
    texto = texto + " · " + efectoDe(elegida[i]);
  }
  return texto;
}

// dibujar
function dibujarSelector(x, y) {
  fill(0);

  if (selectorActivo == false) {
    text("Selector cerrado (esperando la siguiente marca)", x, y);
    return;
  }

  let nombre = datosCancion.secciones[seccionSelector].nombre;
  text(nombre + " — " + textoOpcion(seccionSelector), x, y);
  text("↑ ↓: cambiar   G: usar en su grupo   E: efecto   Enter: seguir", x, y + 22);
}
